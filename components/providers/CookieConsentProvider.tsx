"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { CONSENT_STORAGE_KEY, StoredConsent, getStoredConsent } from "@/lib/analytics";
import { enableFirebaseAnalytics } from "@/lib/firebase";

const CONSENT_VERSION = "2.2";

interface CookieConsentContextValue {
  consent: StoredConsent | null;
  hasDecided: boolean;
  analyticsEnabled: boolean;
  preferencesEnabled: boolean;
  gpcDetected: boolean;
  isBannerOpen: boolean;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  acceptAll: () => void;
  rejectNonEssential: () => void;
  savePreferences: (prefs: { analytics: boolean; preferences: boolean }) => void;
}

const CookieConsentContext = createContext<CookieConsentContextValue | undefined>(undefined);

export function CookieConsentProvider({ children }: { children: React.ReactNode }) {
  const [consent, setConsent] = useState<StoredConsent | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [gpcDetected, setGpcDetected] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const gpc = Boolean(
      (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl
    );
    setGpcDetected(gpc);

    const existing = getStoredConsent();
    if (existing) {
      setConsent(existing);
      if (existing.analytics) {
        enableFirebaseAnalytics();
      }
    } else if (gpc) {
      const gpcConsent: StoredConsent = {
        necessary: true,
        analytics: false,
        preferences: false,
        decidedAt: new Date().toISOString(),
        version: CONSENT_VERSION,
        source: "gpc",
      };
      setConsent(gpcConsent);
    }

    setInitialized(true);
  }, []);

  const persistConsent = useCallback(
    (analytics: boolean, preferences: boolean, source: "banner" | "preferences") => {
      const next: StoredConsent = {
        necessary: true,
        analytics,
        preferences,
        decidedAt: new Date().toISOString(),
        version: CONSENT_VERSION,
        source,
      };
      setConsent(next);
      setIsSettingsOpen(false);

      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage write errors
        }
        if (analytics) {
          enableFirebaseAnalytics();
          // Dispatch custom event so AnalyticsProvider logs the current landing page view right away
          window.dispatchEvent(new CustomEvent("travelkin:consent-granted"));
        }
      }
    },
    []
  );

  const acceptAll = useCallback(() => persistConsent(true, true, "banner"), [persistConsent]);
  const rejectNonEssential = useCallback(
    () => persistConsent(false, false, "banner"),
    [persistConsent]
  );
  const savePreferences = useCallback(
    (prefs: { analytics: boolean; preferences: boolean }) =>
      persistConsent(prefs.analytics, prefs.preferences, "preferences"),
    [persistConsent]
  );

  const value: CookieConsentContextValue = {
    consent,
    hasDecided: consent !== null,
    analyticsEnabled: consent?.analytics === true,
    preferencesEnabled: consent?.preferences === true,
    gpcDetected,
    isBannerOpen: initialized && consent === null && !isSettingsOpen,
    isSettingsOpen,
    openSettings: () => setIsSettingsOpen(true),
    closeSettings: () => setIsSettingsOpen(false),
    acceptAll,
    rejectNonEssential,
    savePreferences,
  };

  return (
    <CookieConsentContext.Provider value={value}>
      {children}
    </CookieConsentContext.Provider>
  );
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return ctx;
}
