"use client";

import React, { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Analytics as VercelAnalytics } from "@vercel/analytics/react";
import { trackEvent } from "@/lib/analytics";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

function PageViewTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { analyticsEnabled } = useCookieConsent();
  const lastTrackedRef = useRef<string | null>(null);

  const searchString = searchParams?.toString() || "";
  const fullPath = searchString ? `${pathname}?${searchString}` : pathname;

  useEffect(() => {
    if (!analyticsEnabled) return;
    if (lastTrackedRef.current === fullPath) return;
    lastTrackedRef.current = fullPath;

    trackEvent("page_view", {
      page_path: pathname,
      page_search: searchString ? `?${searchString}` : "",
      page_title: typeof document !== "undefined" ? document.title.slice(0, 120) : "",
    });
  }, [fullPath, pathname, searchString, analyticsEnabled]);

  useEffect(() => {
    const onConsentGranted = () => {
      lastTrackedRef.current = fullPath;
      trackEvent("page_view", {
        page_path: pathname,
        page_search: searchString ? `?${searchString}` : "",
        page_title: typeof document !== "undefined" ? document.title.slice(0, 120) : "",
      });
    };
    window.addEventListener("travelkin:consent-granted", onConsentGranted);
    return () => window.removeEventListener("travelkin:consent-granted", onConsentGranted);
  }, [fullPath, pathname, searchString]);

  return null;
}

export default function AnalyticsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { analyticsEnabled } = useCookieConsent();

  return (
    <>
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
      {children}
      {analyticsEnabled && <VercelAnalytics />}
    </>
  );
}
