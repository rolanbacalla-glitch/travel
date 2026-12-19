"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  collection,
  getDocs,
  doc,
  setDoc,
  serverTimestamp,
  query,
  limit,
} from "firebase/firestore";
import {
  CheckCircle2,
  Circle,
  Clock,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Save,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import {
  LAUNCH_ROADMAP_TASKS,
  BASELINE_LIVE_ITEMS,
  ROADMAP_PHASE_META,
  RoadmapPhase,
  RoadmapStatus,
  RoadmapProgressRecord,
} from "@/lib/data/launchRoadmap";
import { cn } from "@/lib/utils";

type FilterMode = "all" | "open" | "done" | RoadmapPhase;

const STATUS_OPTIONS: { value: RoadmapStatus; label: string }[] = [
  { value: "todo", label: "To Do" },
  { value: "in_progress", label: "In Progress" },
  { value: "done", label: "Done" },
];

export default function AdminLaunchRoadmapPage() {
  const { user } = useAuthContext();
  const [progress, setProgress] = useState<Record<string, RoadmapProgressRecord>>({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [filter, setFilter] = useState<FilterMode>("all");
  const [expandedId, setExpandedId] = useState<string | null>(LAUNCH_ROADMAP_TASKS[0]?.id ?? null);
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [showBaseline, setShowBaseline] = useState(false);

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const q = query(collection(db, "launch_roadmap"), limit(100));
      const snap = await getDocs(q);
      const next: Record<string, RoadmapProgressRecord> = {};
      const notes: Record<string, string> = {};

      snap.forEach((docSnap) => {
        const data = docSnap.data();
        const status: RoadmapStatus =
          data.status === "done" || data.status === "in_progress" ? data.status : "todo";
        const noteStr = typeof data.notes === "string" ? data.notes : "";
        let updatedIso: string | undefined;
        if (data.updatedAt && typeof data.updatedAt.toDate === "function") {
          updatedIso = data.updatedAt.toDate().toISOString();
        }
        next[docSnap.id] = {
          status,
          notes: noteStr,
          updatedBy: typeof data.updatedBy === "string" ? data.updatedBy : undefined,
          updatedAt: updatedIso,
        };
        notes[docSnap.id] = noteStr;
      });

      setProgress(next);
      setDraftNotes(notes);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, "launch_roadmap");
      setFeedback({
        type: "error",
        text: "Could not load saved checklist progress. Check your connection or permissions.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const getStatus = (id: string): RoadmapStatus => progress[id]?.status ?? "todo";

  const saveTask = async (taskId: string, nextStatus: RoadmapStatus, rawNotes: string) => {
    const cleanNotes = rawNotes.slice(0, 1000);
    setSavingId(taskId);
    setFeedback(null);
    try {
      const payload: Record<string, unknown> = {
        status: nextStatus,
        notes: cleanNotes,
        updatedAt: serverTimestamp(),
      };
      if (user?.email) {
        payload.updatedBy = user.email.slice(0, 200);
      }

      await setDoc(doc(db, "launch_roadmap", taskId), payload);

      const nowIso = new Date().toISOString();
      setProgress((prev) => ({
        ...prev,
        [taskId]: {
          status: nextStatus,
          notes: cleanNotes,
          updatedBy: user?.email ?? undefined,
          updatedAt: nowIso,
        },
      }));
      setDraftNotes((prev) => ({ ...prev, [taskId]: cleanNotes }));
      setFeedback({ type: "ok", text: "Saved to Firestore." });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `launch_roadmap/${taskId}`);
      setFeedback({ type: "error", text: "Failed to save update. Please try again." });
    } finally {
      setSavingId(null);
    }
  };

  const cycleStatus = (taskId: string) => {
    const current = getStatus(taskId);
    const next: RoadmapStatus =
      current === "todo" ? "in_progress" : current === "in_progress" ? "done" : "todo";
    const notes = draftNotes[taskId] ?? progress[taskId]?.notes ?? "";
    void saveTask(taskId, next, notes);
  };

  const totalCount = LAUNCH_ROADMAP_TASKS.length;
  const doneCount = LAUNCH_ROADMAP_TASKS.filter((t) => getStatus(t.id) === "done").length;
  const inProgressCount = LAUNCH_ROADMAP_TASKS.filter(
    (t) => getStatus(t.id) === "in_progress"
  ).length;
  const pct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const visibleTasks = LAUNCH_ROADMAP_TASKS.filter((task) => {
    const st = getStatus(task.id);
    if (filter === "all") return true;
    if (filter === "open") return st !== "done";
    if (filter === "done") return st === "done";
    return task.phase === filter;
  });

  const phases: RoadmapPhase[] = ["P0", "P1", "P2"];

  return (
    <div className="p-6 sm:p-8 max-w-6xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate tracking-tight">Launch Roadmap</h1>
          <p className="text-slate/65 text-sm font-medium mt-1">
            Track every safety blocker, cloud-sync upgrade, and placeholder before public release.
          </p>
        </div>
        <button
          type="button"
          onClick={loadProgress}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate hover:bg-slate/[0.03] transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
          Refresh
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={cn(
            "px-4 py-3 rounded-xl text-xs font-semibold border",
            feedback.type === "ok"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Overall Readiness Summary */}
      <div className="bg-white border border-slate/10 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
              Pre-Launch Readiness
            </p>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate tabular-nums">{pct}%</span>
              <span className="text-sm font-medium text-slate/65 tabular-nums">
                {doneCount} of {totalCount} done · {inProgressCount} in progress
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6 text-left sm:text-right">
            {phases.map((p) => {
              const items = LAUNCH_ROADMAP_TASKS.filter((t) => t.phase === p);
              const done = items.filter((t) => getStatus(t.id) === "done").length;
              return (
                <div key={p}>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate/55">
                    {ROADMAP_PHASE_META[p].shortLabel}
                  </p>
                  <p className="text-base font-extrabold text-slate tabular-nums">
                    {done}/{items.length}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="h-2.5 w-full rounded-full bg-slate/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-sunset transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate/10 rounded-xl w-fit">
        {(
          [
            { id: "all", label: `All (${totalCount})` },
            { id: "open", label: `Open (${totalCount - doneCount})` },
            { id: "done", label: `Done (${doneCount})` },
            { id: "P0", label: "P0 Blockers" },
            { id: "P1", label: "P1 Cloud Sync" },
            { id: "P2", label: "P2 Hygiene" },
          ] as { id: FilterMode; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap",
              filter === tab.id
                ? "bg-slate text-white"
                : "text-slate/65 hover:text-slate hover:bg-slate/5"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Grouped Task Lists */}
      {loading ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-12 flex items-center justify-center gap-2 text-sm font-semibold text-slate/60">
          <Loader2 className="w-4 h-4 animate-spin text-sunset" />
          Loading launch checklist...
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-10 text-center space-y-1">
          <p className="text-sm font-bold text-slate">No tasks match this filter</p>
          <p className="text-xs text-slate/60">Switch back to All to view the full roadmap.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {phases.map((phase) => {
            const group = visibleTasks.filter((t) => t.phase === phase);
            if (group.length === 0) return null;
            const meta = ROADMAP_PHASE_META[phase];
            const phaseDone = group.filter((t) => getStatus(t.id) === "done").length;

            return (
              <section key={phase} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1 px-1">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate tracking-tight">
                      {meta.label}
                    </h2>
                    <p className="text-xs text-slate/60 font-medium">{meta.description}</p>
                  </div>
                  <span className="text-xs font-bold text-slate/55 tabular-nums">
                    {phaseDone} of {group.length} shown done
                  </span>
                </div>

                <div className="bg-white border border-slate/10 rounded-2xl divide-y divide-slate/10 overflow-hidden">
                  {group.map((task) => {
                    const status = getStatus(task.id);
                    const isExpanded = expandedId === task.id;
                    const isSaving = savingId === task.id;
                    const record = progress[task.id];
                    const currentNote = draftNotes[task.id] ?? record?.notes ?? "";
                    const notesDirty = currentNote !== (record?.notes ?? "");

                    return (
                      <div key={task.id} className="transition-colors">
                        <div className="p-4 sm:p-5 flex items-start gap-4">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => cycleStatus(task.id)}
                            aria-label={`Change status for ${task.title}`}
                            title="Click to cycle status (To Do → In Progress → Done)"
                            className="mt-0.5 shrink-0 disabled:opacity-50"
                          >
                            {isSaving ? (
                              <Loader2 className="w-5 h-5 animate-spin text-sunset" />
                            ) : status === "done" ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            ) : status === "in_progress" ? (
                              <Clock className="w-5 h-5 text-amber-600" />
                            ) : (
                              <Circle className="w-5 h-5 text-slate/30 hover:text-slate/60" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : task.id)}
                            className="flex-1 text-left min-w-0 space-y-1"
                          >
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                              <h3
                                className={cn(
                                  "text-sm sm:text-base font-bold",
                                  status === "done" ? "text-slate/50 line-through" : "text-slate"
                                )}
                              >
                                {task.title}
                              </h3>
                              <span
                                className={cn(
                                  "text-[11px] font-bold tracking-wide",
                                  status === "done"
                                    ? "text-emerald-700"
                                    : status === "in_progress"
                                    ? "text-amber-700"
                                    : "text-slate/50"
                                )}
                              >
                                {status === "done"
                                  ? "Done"
                                  : status === "in_progress"
                                  ? "In Progress"
                                  : "To Do"}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate/65 leading-relaxed">
                              {task.summary}
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : task.id)}
                            aria-label={isExpanded ? "Collapse details" : "Expand details"}
                            className="p-1.5 rounded-lg text-slate/45 hover:text-slate hover:bg-slate/5 shrink-0"
                          >
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="px-5 pb-5 pl-14 space-y-4 bg-slate/[0.015] border-t border-slate/5 pt-4">
                            <ul className="space-y-1.5 text-xs sm:text-sm text-slate/75 list-disc pl-4">
                              {task.details.map((line) => (
                                <li key={line}>{line}</li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate/60">
                              <span className="font-semibold text-slate/75">
                                Files: <span className="font-mono font-normal">{task.files.join(", ")}</span>
                              </span>
                              {task.previewHref && (
                                <Link
                                  href={task.previewHref}
                                  className="inline-flex items-center gap-1 font-bold text-sunset hover:underline"
                                >
                                  {task.previewLabel || "Preview Page"}
                                  <ExternalLink className="w-3 h-3" />
                                </Link>
                              )}
                            </div>

                            {/* Status Switcher + Notes */}
                            <div className="pt-2 space-y-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-slate/60 mr-1">Status:</span>
                                {STATUS_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    disabled={isSaving}
                                    onClick={() => void saveTask(task.id, opt.value, currentNote)}
                                    className={cn(
                                      "px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors disabled:opacity-50",
                                      status === opt.value
                                        ? "bg-slate text-white border-slate"
                                        : "bg-white text-slate/70 border-slate/15 hover:bg-slate/5"
                                    )}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>

                              <div className="space-y-2">
                                <label
                                  htmlFor={`notes-${task.id}`}
                                  className="block text-xs font-bold text-slate/65"
                                >
                                  Notes / Provider Decisions
                                </label>
                                <textarea
                                  id={`notes-${task.id}`}
                                  rows={2}
                                  maxLength={1000}
                                  value={currentNote}
                                  onChange={(e) =>
                                    setDraftNotes((prev) => ({
                                      ...prev,
                                      [task.id]: e.target.value,
                                    }))
                                  }
                                  placeholder="e.g. Shortlisted Stripe Identity vs Veriff, awaiting pricing check..."
                                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate/15 text-xs sm:text-sm text-slate placeholder:text-slate/40 focus:outline-none focus:ring-2 focus:ring-sunset/30 focus:border-sunset"
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="text-[11px] text-slate/50 tabular-nums">
                                    {record?.updatedAt
                                      ? `Last saved ${new Date(record.updatedAt).toLocaleString("en-GB", {
                                          day: "2-digit",
                                          month: "short",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        })}${record.updatedBy ? ` · ${record.updatedBy}` : ""}`
                                      : "Not saved yet"}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={isSaving || !notesDirty}
                                    onClick={() => void saveTask(task.id, status, currentNote)}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                  >
                                    <Save className="w-3.5 h-3.5" />
                                    Save Note
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* Already Live Baseline */}
      <section className="bg-white border border-slate/10 rounded-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBaseline((v) => !v)}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate/[0.02] transition-colors"
        >
          <div className="flex items-center gap-3 text-left">
            <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <h2 className="text-sm font-bold text-slate">
                Already Live ({BASELINE_LIVE_ITEMS.length} baseline checks)
              </h2>
              <p className="text-xs text-slate/60">
                Features already wired to real backends or verified browser behaviour.
              </p>
            </div>
          </div>
          {showBaseline ? (
            <ChevronUp className="w-4 h-4 text-slate/50" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate/50" />
          )}
        </button>

        {showBaseline && (
          <div className="px-6 pb-5 border-t border-slate/10 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            {BASELINE_LIVE_ITEMS.map((item) => (
              <div key={item.title} className="space-y-0.5">
                <p className="text-xs font-bold text-slate flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {item.title}
                </p>
                <p className="text-xs text-slate/60 pl-5">{item.detail}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
