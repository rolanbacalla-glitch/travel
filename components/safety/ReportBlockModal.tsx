"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, Flag, ShieldCheck, Loader2, Lock } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  REPORT_CATEGORIES,
  submitSafetyReportAndOptionalBlock,
  type ModerationTargetType,
  type ReportCategory,
} from "@/lib/safety/moderation";
import { cn } from "@/lib/utils";

interface ReportBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  reporterId: string | null;
  reporterName: string;
  targetType: ModerationTargetType;
  targetId: string;
  targetName: string;
  contextLabel?: string;
  onSubmitted?: (result: { alsoBlocked: boolean; persisted: boolean }) => void;
}

export function ReportBlockModal({
  isOpen,
  onClose,
  reporterId,
  reporterName,
  targetType,
  targetId,
  targetName,
  contextLabel,
  onSubmitted,
}: ReportBlockModalProps) {
  const [category, setCategory] = useState<ReportCategory>(
    targetType === "live_spot" ? "venue_safety" : "unsafe_behavior"
  );
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const isGuest = !reporterId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reporterId) return;

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await submitSafetyReportAndOptionalBlock({
        reporterId,
        reporterName,
        targetType,
        targetId,
        targetName,
        contextLabel,
        category,
        details,
        alsoBlock,
      });
      setDetails("");
      onSubmitted?.({ alsoBlocked: alsoBlock, persisted: true });
      onClose();
    } catch (err) {
      console.error("Failed to submit safety report:", err);
      setErrorMsg(
        err instanceof Error && !err.message.startsWith("{")
          ? err.message
          : "Could not submit your report right now. Please try again shortly."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate/55 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-block-title"
          className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-slate/10 shadow-2xl"
        >
          <div className="flex items-start justify-between gap-3 p-5 sm:p-6 border-b border-slate/10">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-red-50 text-red-600 shrink-0">
                <Flag className="w-4 h-4" />
              </div>
              <div>
                <h3 id="report-block-title" className="text-lg font-bold text-slate">
                  Report {targetType === "live_spot" ? "Live Spot" : targetName}
                </h3>
                <p className="text-xs text-slate/65 mt-0.5">
                  Reports are private and sent directly to Travel Kin moderators.
                  {targetType === "live_spot" && targetName ? ` · ${targetName}` : ""}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close report dialog"
              className="p-2 rounded-full hover:bg-slate/5 text-slate/65 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isGuest ? (
            <div className="p-6 space-y-4">
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>
                  Sign in to submit a report to our moderation queue and save blocked items to your account. For immediate danger, always call local emergency services (911 in the Philippines).
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onSubmitted?.({ alsoBlocked: true, persisted: false });
                    onClose();
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5"
                >
                  Hide locally for now
                </button>
                <Link
                  href="/login"
                  className="px-5 py-2.5 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark"
                >
                  Sign In to Report
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate/65 block">
                  What happened?
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {REPORT_CATEGORIES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCategory(item.id)}
                      className={cn(
                        "p-3 rounded-xl border text-left transition-all",
                        category === item.id
                          ? "border-red-300 bg-red-50/70"
                          : "border-slate/10 bg-[#F9F8F6] hover:border-slate/25"
                      )}
                    >
                      <span className="text-xs font-bold text-slate block">{item.label}</span>
                      <span className="text-[11px] text-slate/60 block mt-0.5 leading-snug">
                        {item.description}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="report-details"
                  className="text-xs font-bold uppercase tracking-wider text-slate/65 block"
                >
                  Extra context (optional)
                </label>
                <textarea
                  id="report-details"
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="Share anything that helps our team review this quickly (never include passwords or private IDs)."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs text-slate font-medium outline-none focus:bg-white focus:border-ocean resize-none"
                />
                <p className="text-[11px] text-slate/50 text-right tabular-nums">
                  {details.length} / 1000
                </p>
              </div>

              <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10 cursor-pointer">
                <input
                  type="checkbox"
                  checked={alsoBlock}
                  onChange={(e) => setAlsoBlock(e.target.checked)}
                  className="w-4 h-4 accent-red-600 mt-0.5 shrink-0"
                />
                <span className="text-xs text-slate/80 leading-snug">
                  <strong className="text-slate block">
                    {targetType === "live_spot"
                      ? "Hide this Live Spot from my feed"
                      : `Block & hide ${targetName} from my feeds`}
                  </strong>
                  You can undo this anytime inside your crew hub.
                </span>
              </label>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate/10">
                <span className="text-[11px] text-slate/55 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-ocean shrink-0" />
                  In immediate danger? Call 911.
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Submit Report
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
