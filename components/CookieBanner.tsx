"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

export function CookieBanner() {
  const {
    isBannerOpen,
    isSettingsOpen,
    analyticsEnabled,
    preferencesEnabled,
    gpcDetected,
    acceptAll,
    rejectNonEssential,
    savePreferences,
    openSettings,
    closeSettings,
  } = useCookieConsent();

  const [draftAnalytics, setDraftAnalytics] = useState(analyticsEnabled);
  const [draftPreferences, setDraftPreferences] = useState(preferencesEnabled);

  useEffect(() => {
    if (isSettingsOpen) {
      setDraftAnalytics(analyticsEnabled);
      setDraftPreferences(preferencesEnabled);
    }
  }, [isSettingsOpen, analyticsEnabled, preferencesEnabled]);

  return (
    <>
      {/* UK PECR Bottom Consent Bar (Equal prominence for Accept / Reject) */}
      <AnimatePresence>
        {isBannerOpen && (
          <motion.aside
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label="Cookie and analytics preferences"
            className="fixed bottom-4 inset-x-4 z-[90] max-w-4xl mx-auto bg-white text-slate border border-slate/15 rounded-2xl shadow-2xl p-4 sm:p-5"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <p className="text-sm font-bold text-slate flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-slate shrink-0" strokeWidth={1.75} />
                  Your privacy choices
                </p>
                <p className="text-xs text-slate/70 leading-relaxed">
                  We use strictly necessary storage to run Travel Kin. With your permission, we also collect anonymous usage analytics to improve safety and routes. No personal contact details or GPS data are tracked.{" "}
                  <Link href="/cookie-policy" className="text-ocean font-semibold hover:underline">
                    Cookie Policy
                  </Link>
                </p>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={openSettings}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate/75 hover:text-slate hover:bg-slate/5 transition-colors whitespace-nowrap"
                >
                  Manage
                </button>
                <button
                  type="button"
                  onClick={rejectNonEssential}
                  className="px-4 py-2 rounded-lg border border-slate/20 bg-white hover:bg-slate/5 text-slate text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Reject non-essential
                </button>
                <button
                  type="button"
                  onClick={acceptAll}
                  className="px-4 py-2 rounded-lg bg-slate hover:bg-slate-mid text-white text-xs font-bold transition-colors whitespace-nowrap"
                >
                  Accept analytics
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Granular Cookie Preferences Modal */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate/50 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Manage cookie preferences"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate/10 overflow-hidden"
            >
              <div className="px-6 py-5 border-b border-slate/10 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate">Cookie &amp; Analytics Preferences</h2>
                  <p className="text-xs text-slate/65 mt-0.5">
                    Managed in compliance with UK PECR &amp; UK GDPR.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeSettings}
                  aria-label="Close cookie preferences"
                  className="p-2 rounded-lg text-slate/60 hover:text-slate hover:bg-slate/5 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-6 space-y-5">
                {gpcDetected && (
                  <div className="p-3.5 rounded-xl bg-mist border border-ocean/15 text-xs text-slate/80">
                    Your browser sent a <strong>Global Privacy Control (GPC)</strong> signal, so non-essential analytics were turned off by default.
                  </div>
                )}

                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate/10">
                  <div>
                    <p className="text-sm font-bold text-slate">Strictly Necessary</p>
                    <p className="text-xs text-slate/65 mt-1 leading-relaxed">
                      Required for sign-in, session security, and saving your privacy preferences.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate/60 whitespace-nowrap pt-0.5">
                    Always active
                  </span>
                </div>

                <label className="flex items-start justify-between gap-4 pb-4 border-b border-slate/10 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-slate">Performance &amp; Analytics</p>
                    <p className="text-xs text-slate/65 mt-1 leading-relaxed">
                      Aggregated page views, destination searches, and onboarding completion stats with no personal data stored.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftAnalytics}
                    onChange={(e) => setDraftAnalytics(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-sunset rounded cursor-pointer shrink-0"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-slate">Functional Preferences</p>
                    <p className="text-xs text-slate/65 mt-1 leading-relaxed">
                      Remembers your preferred filters, hub selection, and display settings.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draftPreferences}
                    onChange={(e) => setDraftPreferences(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-sunset rounded cursor-pointer shrink-0"
                  />
                </label>
              </div>

              <div className="px-6 py-4 bg-slate/[0.02] border-t border-slate/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={rejectNonEssential}
                  className="text-xs font-semibold text-slate/70 hover:text-slate"
                >
                  Reject non-essential
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeSettings}
                    className="px-4 py-2 rounded-lg border border-slate/15 text-xs font-semibold text-slate hover:bg-slate/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      savePreferences({
                        analytics: draftAnalytics,
                        preferences: draftPreferences,
                      })
                    }
                    className="px-4 py-2 rounded-lg bg-slate hover:bg-slate-mid text-white text-xs font-bold transition-colors"
                  >
                    Save preferences
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
