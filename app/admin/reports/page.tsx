"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Flag,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldAlert,
  Loader2,
  CircleOff,
  Ban,
  ExternalLink,
} from "lucide-react";
import { useAuthContext } from "@/components/providers/AuthProvider";
import {
  REPORT_ACTION_LABELS,
  REPORT_CATEGORY_LABELS,
  closeReportedLiveSpot,
  isSamplePreviewKinId,
  subscribeSafetyReportsAdmin,
  suspendReportedUser,
  updateSafetyReportDecision,
  type ModerationTargetType,
  type ReportStatus,
  type SafetyReportRecord,
} from "@/lib/safety/moderation";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | ReportStatus;
type TypeFilter = "all" | ModerationTargetType;

const STATUS_META: Record<ReportStatus, { label: string; className: string }> = {
  open: {
    label: "Open",
    className: "bg-red-50 text-red-700 border-red-200",
  },
  reviewing: {
    label: "Reviewing",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  resolved: {
    label: "Resolved",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  dismissed: {
    label: "Dismissed",
    className: "bg-slate/5 text-slate/65 border-slate/15",
  },
};

export default function AdminReportsPage() {
  const { user } = useAuthContext();
  const [reports, setReports] = useState<SafetyReportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("open");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [acting, setActing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setErrorMsg(null);
    const unsub = subscribeSafetyReportsAdmin(
      (list) => {
        setReports(list);
        setLoading(false);
        setSelectedId((prev) => prev || (list[0]?.id ?? null));
      },
      () => {
        setErrorMsg("Unable to load safety reports. Check deployed Firestore rules.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, []);

  const selectedReport = useMemo(
    () => reports.find((r) => r.id === selectedId) ?? null,
    [reports, selectedId]
  );

  useEffect(() => {
    setReviewerNotes(selectedReport?.reviewerNotes ?? "");
  }, [selectedReport?.id, selectedReport?.reviewerNotes]);

  const counts = useMemo(
    () => ({
      open: reports.filter((r) => r.status === "open").length,
      reviewing: reports.filter((r) => r.status === "reviewing").length,
      resolved: reports.filter((r) => r.status === "resolved").length,
      dismissed: reports.filter((r) => r.status === "dismissed").length,
    }),
    [reports]
  );

  const filteredReports = useMemo(() => {
    const term = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (typeFilter !== "all" && r.targetType !== typeFilter) return false;
      if (!term) return true;
      return (
        r.targetName.toLowerCase().includes(term) ||
        r.reporterName.toLowerCase().includes(term) ||
        r.category.toLowerCase().includes(term) ||
        r.details.toLowerCase().includes(term) ||
        (r.contextLabel ?? "").toLowerCase().includes(term)
      );
    });
  }, [reports, statusFilter, typeFilter, search]);

  const formatTimestamp = (ts?: SafetyReportRecord["createdAt"]) => {
    if (!ts || typeof ts.toDate !== "function") return "Just now";
    return ts.toDate().toLocaleString("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleStatusUpdate = async (nextStatus: ReportStatus) => {
    if (!selectedReport) return;
    setActing(true);
    setFeedback(null);
    try {
      await updateSafetyReportDecision({
        reportId: selectedReport.id,
        status: nextStatus,
        reviewerNotes,
        actionTaken:
          nextStatus === "resolved" || nextStatus === "dismissed"
            ? selectedReport.actionTaken || "none"
            : undefined,
      });
      setFeedback(`Report marked as ${STATUS_META[nextStatus].label.toLowerCase()}.`);
    } catch {
      setFeedback("Could not update report status right now.");
    } finally {
      setActing(false);
    }
  };

  const handleCloseSpot = async () => {
    if (!selectedReport || selectedReport.targetType !== "live_spot") return;
    setActing(true);
    setFeedback(null);
    try {
      await closeReportedLiveSpot({
        reportId: selectedReport.id,
        spotId: selectedReport.targetId,
        reviewerNotes,
      });
      setFeedback("Live Spot closed and report resolved.");
    } catch {
      setFeedback("Could not close that Live Spot (it may already be deleted).");
    } finally {
      setActing(false);
    }
  };

  const handleSuspendUser = async () => {
    if (!selectedReport || selectedReport.targetType !== "user" || !user?.uid) return;
    setActing(true);
    setFeedback(null);
    try {
      await suspendReportedUser({
        reportId: selectedReport.id,
        userId: selectedReport.targetId,
        adminUserId: user.uid,
        reviewerNotes,
      });
      setFeedback("Account suspended and report resolved.");
    } catch (err) {
      setFeedback(
        err instanceof Error && !err.message.startsWith("{")
          ? err.message
          : "Could not suspend account right now."
      );
    } finally {
      setActing(false);
    }
  };

  const canSuspendTarget =
    selectedReport?.targetType === "user" &&
    !isSamplePreviewKinId(selectedReport.targetId) &&
    selectedReport.targetId !== user?.uid;

  return (
    <div className="p-6 lg:p-10 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-red-600 uppercase tracking-wider mb-1">
            <Flag className="w-3.5 h-3.5" />
            Moderation Queue
          </div>
          <h1 className="text-3xl font-extrabold text-slate tracking-tight">
            Safety Reports
          </h1>
          <p className="text-sm text-slate/65 mt-1">
            Review member and Live Spot reports, log reviewer notes, close unsafe spots, or suspend accounts.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <span className="px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200">
            {counts.open} open
          </span>
          <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            {counts.reviewing} reviewing
          </span>
          <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            {counts.resolved} resolved
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate/10 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "open", "reviewing", "resolved", "dismissed"] as StatusFilter[]).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-bold transition-colors capitalize",
                  statusFilter === st
                    ? "bg-slate text-white"
                    : "bg-slate/5 text-slate/70 hover:bg-slate/10"
                )}
              >
                {st === "all" ? "All" : STATUS_META[st].label}
              </button>
            )
          )}
          <select
            aria-label="Filter by report target type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="px-3 py-2 rounded-xl bg-slate/5 border border-slate/10 text-xs font-bold text-slate outline-none"
          >
            <option value="all">All Types</option>
            <option value="user">Members</option>
            <option value="live_spot">Live Spots</option>
          </select>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, category, details…"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-medium text-slate outline-none focus:bg-white focus:border-ocean"
          />
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="py-20 flex items-center justify-center gap-2 text-sm text-slate/60">
          <Loader2 className="w-5 h-5 animate-spin text-ocean" />
          Loading safety reports…
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-12 text-center space-y-2 shadow-sm">
          <ShieldAlert className="w-8 h-8 text-slate/30 mx-auto" />
          <h2 className="text-base font-bold text-slate">No reports match this view</h2>
          <p className="text-xs text-slate/60">
            New member or Live Spot reports filed inside Travel Kin appear here in real time.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Queue List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredReports.map((rpt) => {
              const active = rpt.id === selectedReport?.id;
              return (
                <button
                  key={rpt.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(rpt.id);
                    setFeedback(null);
                  }}
                  className={cn(
                    "w-full text-left p-4 rounded-2xl border transition-all space-y-2",
                    active
                      ? "bg-white border-ocean shadow-md"
                      : "bg-white border-slate/10 hover:border-slate/25"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[11px] font-bold border",
                        STATUS_META[rpt.status].className
                      )}
                    >
                      {STATUS_META[rpt.status].label}
                    </span>
                    <span className="text-[11px] text-slate/50 tabular-nums">
                      {formatTimestamp(rpt.createdAt)}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate truncate">{rpt.targetName}</p>
                    <p className="text-xs text-slate/65">
                      {REPORT_CATEGORY_LABELS[rpt.category]} ·{" "}
                      {rpt.targetType === "live_spot" ? "Live Spot" : "Member"} · Reported by{" "}
                      {rpt.reporterName}
                    </p>
                  </div>
                  {rpt.details && (
                    <p className="text-xs text-slate/70 line-clamp-2">{rpt.details}</p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Detail & Moderation Controls */}
          <div className="lg:col-span-7">
            {selectedReport ? (
              <div className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate/10">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold mb-1">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full border",
                          STATUS_META[selectedReport.status].className
                        )}
                      >
                        {STATUS_META[selectedReport.status].label}
                      </span>
                      <span className="text-slate/55">
                        {selectedReport.targetType === "live_spot" ? "Live Spot" : "Member Report"}
                      </span>
                      {selectedReport.alsoBlocked && (
                        <span className="text-ocean">· Reporter blocked target</span>
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-slate">{selectedReport.targetName}</h2>
                    {selectedReport.contextLabel && (
                      <p className="text-xs text-slate/60 mt-0.5">{selectedReport.contextLabel}</p>
                    )}
                  </div>
                  {selectedReport.targetType === "live_spot" && (
                    <Link
                      href={`/spot/${selectedReport.targetId}`}
                      target="_blank"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean hover:underline"
                    >
                      Open Spot
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>

                {feedback && (
                  <div className="p-3 rounded-xl bg-slate text-white text-xs font-semibold">
                    {feedback}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/5 space-y-1">
                    <span className="text-slate/55 font-bold uppercase tracking-wider block">
                      Category
                    </span>
                    <span className="text-slate font-bold text-sm">
                      {REPORT_CATEGORY_LABELS[selectedReport.category]}
                    </span>
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/5 space-y-1">
                    <span className="text-slate/55 font-bold uppercase tracking-wider block">
                      Reporter
                    </span>
                    <span className="text-slate font-bold text-sm">
                      {selectedReport.reporterName}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate/60">
                    Reporter Notes
                  </h3>
                  <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/5 text-sm text-slate/80 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.details || "No extra details provided."}
                  </div>
                </div>

                {selectedReport.actionTaken && (
                  <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-2 rounded-xl">
                    Recorded action: {REPORT_ACTION_LABELS[selectedReport.actionTaken]}
                  </p>
                )}

                <div className="space-y-2">
                  <label
                    htmlFor="mod-notes"
                    className="text-xs font-bold uppercase tracking-wider text-slate/60 block"
                  >
                    Moderator Notes
                  </label>
                  <textarea
                    id="mod-notes"
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    maxLength={600}
                    rows={3}
                    placeholder="Record findings, actions taken, or reason for dismissal."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs text-slate font-medium outline-none focus:bg-white focus:border-ocean resize-none"
                  />
                </div>

                {/* Status Decisions */}
                <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-slate/10">
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => handleStatusUpdate("reviewing")}
                    className="px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    Mark Reviewing
                  </button>
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => handleStatusUpdate("resolved")}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Resolve
                  </button>
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => handleStatusUpdate("dismissed")}
                    className="px-4 py-2.5 rounded-xl border border-slate/15 text-slate/75 text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate/5 disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Dismiss
                  </button>
                </div>

                {/* Enforcement Actions */}
                <div className="pt-3 border-t border-slate/10 flex flex-wrap items-center gap-2.5">
                  {selectedReport.targetType === "live_spot" && (
                    <button
                      type="button"
                      disabled={acting}
                      onClick={handleCloseSpot}
                      className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <CircleOff className="w-3.5 h-3.5" />
                      Close Live Spot &amp; Resolve
                    </button>
                  )}

                  {canSuspendTarget && (
                    <button
                      type="button"
                      disabled={acting}
                      onClick={handleSuspendUser}
                      className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      Suspend Account &amp; Resolve
                    </button>
                  )}

                  {selectedReport.targetType === "user" &&
                    isSamplePreviewKinId(selectedReport.targetId) && (
                      <span className="text-[11px] text-slate/55">
                        Sample preview profile — account suspension applies to real registered members only.
                      </span>
                    )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
