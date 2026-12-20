"use client";

import React, { useEffect, useState } from "react";
import { collection, query, orderBy, limit, onSnapshot, doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { AlertTriangle, CheckCircle2, ExternalLink, MapPin, Plus, Radio, Shield, ShieldCheck, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { OperationType, handleFirestoreError } from "@/lib/firestoreErrors";
import type { SosBeaconRecord } from "@/lib/safety/cloudSafety";
import { fetchDispatchStatus, type DispatchGatewayStatus } from "@/lib/safety/dispatchClient";
import {
  subscribeSafetyPins,
  createSafetyPin,
  deleteSafetyPin,
  type SafetyPinRecord,
} from "@/lib/safety/safetyPins";
import { cn } from "@/lib/utils";

export default function AdminSafetyBeaconsPage() {
  const [beacons, setBeacons] = useState<SosBeaconRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [gateway, setGateway] = useState<DispatchGatewayStatus | null>(null);
  const [pins, setPins] = useState<SafetyPinRecord[]>([]);
  const [pinType, setPinType] = useState<"safezone" | "report">("safezone");
  const [pinName, setPinName] = useState("");
  const [pinDesc, setPinDesc] = useState("");
  const [pinLat, setPinLat] = useState("9.7892");
  const [pinLng, setPinLng] = useState("126.1558");
  const [pinRadius, setPinRadius] = useState("450");
  const [pinScore, setPinScore] = useState("9.0");
  const [pinSaving, setPinSaving] = useState(false);

  useEffect(() => {
    void fetchDispatchStatus().then(setGateway);
    const unsubPins = subscribeSafetyPins(setPins, () => {});
    if (!db) {
      setLoading(false);
      return () => unsubPins();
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

    return () => {
      unsubscribe();
      unsubPins();
    };
  }, []);

  const handleAddPin = async (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(pinLat);
    const lng = Number(pinLng);
    const radius = Number(pinRadius);
    if (!pinName.trim() || !pinDesc.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) return;
    setPinSaving(true);
    try {
      await createSafetyPin({
        type: pinType,
        name: pinName,
        desc: pinDesc,
        lat,
        lng,
        radius: Number.isFinite(radius) ? radius : 450,
        safetyScore: pinType === "safezone" ? Number(pinScore) || 9 : undefined,
        hubId: "siargao",
        updatedBy: "Admin",
      });
      setPinName("");
      setPinDesc("");
    } catch {
      setErrorMsg("Could not publish safety map pin. Check coordinates and rules.");
    } finally {
      setPinSaving(false);
    }
  };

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

      {/* Safety Map Pins Manager */}
      <section className="pt-6 border-t border-slate/10 space-y-4">
        <div>
          <h2 className="text-lg font-extrabold text-slate">Safety Map Pins</h2>
          <p className="text-xs text-slate/65">
            Publish verified SafeZones and safety advisories shown live on the Safety map.
          </p>
        </div>

        <form
          onSubmit={handleAddPin}
          className="p-5 bg-white rounded-2xl border border-slate/10 shadow-sm space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              aria-label="Pin type"
              value={pinType}
              onChange={(e) => setPinType(e.target.value as "safezone" | "report")}
              className="px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-bold text-slate"
            >
              <option value="safezone">SafeZone Hub</option>
              <option value="report">Safety Advisory</option>
            </select>
            <input
              type="text"
              required
              placeholder="Location name..."
              value={pinName}
              onChange={(e) => setPinName(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate"
            />
            <input
              type="number"
              min="50"
              max="5000"
              placeholder="Radius (m)"
              value={pinRadius}
              onChange={(e) => setPinRadius(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate tabular-nums"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              step="any"
              required
              placeholder="Latitude (e.g. 9.7892)"
              value={pinLat}
              onChange={(e) => setPinLat(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate tabular-nums"
            />
            <input
              type="number"
              step="any"
              required
              placeholder="Longitude (e.g. 126.1558)"
              value={pinLng}
              onChange={(e) => setPinLng(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate tabular-nums"
            />
            {pinType === "safezone" ? (
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                placeholder="Safety score (0-10)"
                value={pinScore}
                onChange={(e) => setPinScore(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate tabular-nums"
              />
            ) : (
              <div className="text-[11px] text-slate/55 flex items-center px-2">
                Advisories render in amber/red on the public map.
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="Brief helpful guidance (e.g. 24/7 lit tourism desk & tricycle rank)..."
              value={pinDesc}
              onChange={(e) => setPinDesc(e.target.value)}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate"
            />
            <button
              type="submit"
              disabled={pinSaving}
              className="px-4 py-2 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-50 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Publish Pin
            </button>
          </div>
        </form>

        {pins.length === 0 ? (
          <div className="p-6 bg-white rounded-2xl border border-slate/10 text-xs text-slate/60 text-center">
            No published safety map pins yet. Add one above to display it on the live map.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pins.map((p) => (
              <div
                key={p.id}
                className="p-4 bg-white rounded-2xl border border-slate/10 flex items-start justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "p-1.5 rounded-lg text-white shrink-0",
                        p.type === "safezone" ? "bg-ocean" : "bg-red-500"
                      )}
                    >
                      {p.type === "safezone" ? (
                        <Shield className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                    </span>
                    <p className="text-xs font-bold text-slate truncate">{p.name}</p>
                  </div>
                  <p className="text-[11px] text-slate/65">{p.desc}</p>
                  <p className="text-[11px] text-slate/50 tabular-nums">
                    {p.lat}, {p.lng} · {p.radius}m
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteSafetyPin(p.id)}
                  aria-label={`Delete ${p.name}`}
                  className="p-1.5 rounded-lg text-slate/45 hover:text-red-600 hover:bg-red-50 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
