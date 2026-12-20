"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  ShieldCheck,
  XCircle,
  AlertTriangle,
  Phone,
  FileText,
} from "lucide-react";
import {
  subscribeAllVerificationRequests,
  reviewVerificationRequest,
  type VerificationRequestRecord,
  type VerificationStatus,
} from "@/lib/safety/verification";
import { cn } from "@/lib/utils";

const DOC_LABELS: Record<string, string> = {
  passport: "Passport",
  uk_driving_licence: "UK Driving Licence",
  national_id: "National ID Card",
};

export default function AdminVerificationsPage() {
  const [requests, setRequests] = useState<VerificationRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [notesByUid, setNotesByUid] = useState<Record<string, string>>({});
  const [busyUid, setBusyUid] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAllVerificationRequests(
      (rows) => {
        setRequests(rows);
        setErrorMsg(null);
        setLoading(false);
      },
      () => {
        setErrorMsg("Unable to load verification requests. Check deployed Firestore rules.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const handleDecision = async (req: VerificationRequestRecord, status: VerificationStatus) => {
    setBusyUid(req.userId);
    setErrorMsg(null);
    try {
      await reviewVerificationRequest({
        userId: req.userId,
        displayName: req.displayName,
        status,
        reviewerNotes: notesByUid[req.userId] ?? req.reviewerNotes,
      });
    } catch {
      setErrorMsg("Could not update verification decision. Please try again.");
    } finally {
      setBusyUid(null);
    }
  };

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="p-6 md:p-10 max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
            <ShieldCheck className="w-4 h-4 text-ocean" />
            Identity Review Queue
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate">
            ID Verification Requests
          </h1>
          <p className="text-sm text-slate/65">
            Approve or reject member verification requests. Raw ID images are never stored in Firestore.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate">
          {pendingCount} Pending · {requests.length} Total
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="p-10 bg-white rounded-2xl border border-slate/10 text-center text-sm text-slate/60">
          Loading verification requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="p-10 bg-white rounded-2xl border border-slate/10 text-center space-y-2">
          <ShieldCheck className="w-10 h-10 text-slate/30 mx-auto" />
          <p className="text-sm font-bold text-slate">No verification requests yet</p>
          <p className="text-xs text-slate/60">
            Requests submitted from /verify will appear here for manual approval.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requests.map((req) => {
            const busy = busyUid === req.userId;
            return (
              <div
                key={req.userId}
                className="p-6 bg-white rounded-2xl border border-slate/10 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-slate">{req.displayName}</h2>
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider",
                          req.status === "approved"
                            ? "bg-green-100 text-green-800"
                            : req.status === "rejected"
                            ? "bg-red-100 text-red-800"
                            : req.status === "needs_changes"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate/10 text-slate"
                        )}
                      >
                        {req.status === "approved" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : req.status === "rejected" ? (
                          <XCircle className="w-3 h-3" />
                        ) : req.status === "needs_changes" ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {req.status.replace("_", " ")}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate/65 font-medium">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3.5 h-3.5" />
                        {req.phoneE164}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        {DOC_LABELS[req.docType] || req.docType} · {req.issuingCountry}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate/50 font-medium">
                    {req.updatedAt && typeof req.updatedAt.toDate === "function"
                      ? req.updatedAt.toDate().toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Just now"}
                  </span>
                </div>

                {req.note && (
                  <p className="text-xs text-slate/75 bg-[#F9F8F6] border border-slate/10 rounded-xl p-3 font-medium">
                    Applicant note: {req.note}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate/10">
                  <input
                    type="text"
                    placeholder="Optional reviewer note (shown to applicant)..."
                    value={notesByUid[req.userId] ?? req.reviewerNotes ?? ""}
                    onChange={(e) =>
                      setNotesByUid((prev) => ({ ...prev, [req.userId]: e.target.value }))
                    }
                    className="flex-1 min-w-0 px-3.5 py-2 rounded-xl bg-[#F9F8F6] border border-slate/15 text-xs font-medium text-slate outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDecision(req, "approved")}
                      className="px-4 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold disabled:opacity-50"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDecision(req, "needs_changes")}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold disabled:opacity-50"
                    >
                      Needs Info
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDecision(req, "rejected")}
                      className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
