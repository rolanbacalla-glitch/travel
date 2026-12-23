"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, CheckCircle2, Lock, X, ArrowRight } from "lucide-react";
import { VERIFY_REASON_COPY, type VerifyReason } from "@/lib/access";

interface VerifyPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: VerifyReason;
  isSignedIn?: boolean;
  previewContext?: string;
}

export function VerifyPromptModal({
  isOpen,
  onClose,
  reason = "general",
  isSignedIn = true,
  previewContext,
}: VerifyPromptModalProps) {
  const copy = VERIFY_REASON_COPY[reason] || VERIFY_REASON_COPY.general;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="verify-prompt-title"
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate/10 p-6 sm:p-7 space-y-5"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="absolute top-4 right-4 p-2 rounded-full text-slate/55 hover:text-slate hover:bg-slate/5"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{copy.badge}</span>
              </p>
              <h3 id="verify-prompt-title" className="text-xl font-bold text-slate leading-snug pr-6">
                {copy.title}
              </h3>
              <p className="text-sm text-slate/70 leading-relaxed font-medium">
                {copy.summary}
              </p>
              {previewContext && (
                <p className="text-xs font-semibold text-slate bg-ocean/5 border border-ocean/15 rounded-xl px-3.5 py-2.5 tabular-nums">
                  {previewContext}
                </p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-2.5 text-xs">
              <p className="font-bold text-slate text-xs">
                How Travel Kin keeps verification fair
              </p>
              <div className="flex items-start gap-2 text-slate/75 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate">Already free with your account:</strong> Local tips, personal stop ideas (no meetup point or cost split), trip photos, voting, and personal SOS tools.
                </span>
              </div>
              <div className="flex items-start gap-2 text-slate/75 font-medium">
                <Lock className="w-4 h-4 text-ocean shrink-0 mt-0.5" />
                <span>
                  <strong className="text-slate">Zero ID images stored by us:</strong> Hosted ID + live selfie verification confirms you are real without saving passport photos in our database.
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {isSignedIn ? (
                <Link
                  href={`/verify?reason=${encodeURIComponent(reason)}`}
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors"
                >
                  <span>Verify Identity</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(`/verify?reason=${reason}`)}`}
                  onClick={onClose}
                  className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors"
                >
                  <span>Sign In to Verify</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl border border-slate/15 text-slate text-xs font-bold hover:bg-slate/5 transition-colors"
              >
                Maybe Later
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
