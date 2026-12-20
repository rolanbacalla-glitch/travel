"use client";

import React, { useEffect, useState } from "react";
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { AlertTriangle, CheckCircle2, ExternalLink, MapPin, Radio, ShieldCheck } from "lucide-react";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";
import type { SosBeaconRecord } from "@/lib/safety/cloudSafety";
import { fetchDispatchStatus, type DispatchGatewayStatus } from "@/lib/safety/dispatchClient";
import { cn } from "@/lib/utils";

export default function AdminSafetyBeaconsPage() {
  const [beacons, setBeacons] = useState<SosBeaconRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gateway, setGateway] = useState<DispatchGatewayStatus | null>(null);

  useEffect(() => {
    void fetchDispatchStatus().then(setGateway);
    if (!db) {
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, "sos_beacons"),
      orderBy("updatedAt", "desc"),
      limit(30)
    );

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          token: d.id,
          ...(d.data() as Omit<SosBeaconRecord, "token">),
        }));
        setBeacons(items);
        setErrorMsg(null);
        setLoading(false);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, "sos_beacons");
        } catch {
          setErrorMsg("Unable to load live safety beacons. Check deployed Firestore rules.");
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  const handleMarkResolved = async (token: string) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, "sos_beacons", token), {
        status: "resolved",
        note: "Marked resolved by Travel Kin admin.",
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Failed to resolve beacon:", err);
    }
  };

  const activeCount = beacons.filter((b) => b.status !== "resolved").length;

  return (
    <div className="p-6 md:p-10 max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
            <Radio className="w-4 h-4 text-red-600" />
            Live Monitoring
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate">Safety Beacons</h1>
          <p className="text-sm text-slate/65">
            Unlisted SOS, Quiet Share, and Arrival Timer links shared by signed-in travellers.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate">
          {activeCount} Active · {beacons.length} Total Recent
        </div>
      </div>

      {/* Server SMS Gateway Readiness */}
      <div className="p-5 bg-white rounded-2xl border border-slate/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-slate">Carrier SMS Escalation Gateway</h2>
          <p className="text-xs text-slate/60">
            Configure server environment secrets in <code>.env</code> / Settings → Secrets to activate automated SMS dispatch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0 text-[11px] font-bold">
          <span
            className={cn(
              "px-3 py-1 rounded-full border",
              gateway?.providers.twilio
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-slate/5 text-slate/60 border-slate/10"
            )}
          >
            Twilio: {gateway?.providers.twilio ? "Ready" : "Not set"}
          </span>
          <span
            className={cn(
              "px-3 py-1 rounded-full border",
              gateway?.providers.semaphore
                ? "bg-green-50 text-green-800 border-green-200"
                : "bg-slate/5 text-slate/60 border-slate/10"
            )}
          >
            Semaphore PH: {gateway?.providers.semaphore ? "Ready" : "Not set"}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="p-10 bg-white rounded-2xl border border-slate/10 text-center text-sm text-slate/60">
          Loading safety beacons...
        </div>
      ) : beacons.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-slate/10 text-center space-y-2">
          <ShieldCheck className="w-10 h-10 text-green-600 mx-auto" />
          <p className="text-sm font-bold text-slate">No safety beacons recorded</p>
          <p className="text-xs text-slate/60">Active SOS, Quiet Share, and Arrival Timer links will appear here in real time.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {beacons.map((b) => {
            const isActive = b.status !== "resolved";
            const isUrgent = b.status === "active" || b.status === "overdue";
            return (
              <div
                key={b.token}
                className={cn(
                  "p-5 bg-white rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4",
                  isUrgent ? "border-red-300 bg-red-50/40" : isActive ? "border-amber-300 bg-amber-50/30" : "border-slate/10"
                )}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider",
                        isUrgent
                          ? "bg-red-600 text-white"
                          : isActive
                          ? "bg-amber-500 text-white"
                          : "bg-green-100 text-green-800"
                      )}
                    >
                      {isUrgent ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                      {b.status.replace("_", " ")}
                    </span>
                    <span className="text-sm font-bold text-slate">{b.displayName}</span>
                    {b.destination && (
                      <span className="text-xs text-slate/60">· {b.destination}</span>
                    )}
                  </div>
                  <p className="text-xs text-slate/75 font-medium">{b.note}</p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate/55 font-medium">
                    {typeof b.lat === "number" && typeof b.lng === "number" && (
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <MapPin className="w-3 h-3" />
                        {b.lat}, {b.lng}
                        {typeof b.accuracy === "number" ? ` (±${b.accuracy}m)` : ""}
                      </span>
                    )}
                    <span>
                      Updated:{" "}
                      {b.updatedAt && typeof b.updatedAt.toDate === "function"
                        ? b.updatedAt.toDate().toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Just now"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`/sos/${b.token}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-slate hover:bg-slate-mid text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Live Link</span>
                  </a>
                  {isActive && (
                    <button
                      type="button"
                      onClick={() => void handleMarkResolved(b.token)}
                      className="px-3.5 py-2 rounded-xl bg-white border border-slate/15 hover:bg-green-50 text-green-800 text-xs font-bold transition-colors"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
