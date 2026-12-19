"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { collection, getDocs } from "firebase/firestore";
import {
  MapPin,
  Users,
  Eye,
  Activity,
  ArrowRight,
  BarChart3,
  RefreshCw,
  ShieldCheck,
  ListChecks,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { destinations as fallbackDestinations } from "@/lib/data";
import { fetchAnalyticsEvents, AnalyticsEventRecord } from "@/lib/analytics";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

export default function AdminDashboardPage() {
  const { analyticsEnabled, openSettings } = useCookieConsent();

  const [loading, setLoading] = useState(true);
  const [destinationCount, setDestinationCount] = useState<number>(fallbackDestinations.length);
  const [userCount, setUserCount] = useState<number | null>(null);
  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [dataSource, setDataSource] = useState<"firestore" | "local" | "merged">("local");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [destRes, userRes, analyticsRes] = await Promise.allSettled([
        db && typeof db === "object" ? getDocs(collection(db, "destinations")) : Promise.reject(new Error("no-db")),
        db && typeof db === "object" ? getDocs(collection(db, "users")) : Promise.reject(new Error("no-db")),
        fetchAnalyticsEvents(500),
      ]);

      if (destRes.status === "fulfilled" && destRes.value.size > 0) {
        setDestinationCount(destRes.value.size);
      } else {
        setDestinationCount(fallbackDestinations.length);
      }

      if (userRes.status === "fulfilled") {
        setUserCount(userRes.value.size);
      } else {
        setUserCount(null);
      }

      if (analyticsRes.status === "fulfilled") {
        setEvents(analyticsRes.value.events);
        setDataSource(analyticsRes.value.source);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const pageViews = events.filter((e) => e.event === "page_view").length;
  const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;
  const recentEvents = events.slice(0, 6);

  return (
    <div className="p-6 sm:p-8 max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate tracking-tight">Overview</h1>
          <p className="text-slate/65 text-sm font-medium mt-1">
            Live snapshot of Travel Kin destinations, accounts, and opted-in usage analytics.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate hover:bg-slate/[0.03] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/admin/roadmap"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors"
          >
            <ListChecks className="w-3.5 h-3.5" />
            Launch Roadmap
          </Link>
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors"
          >
            <BarChart3 className="w-3.5 h-3.5" />
            View Full Analytics
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard
          label="Destinations"
          value={loading ? null : destinationCount.toLocaleString()}
          icon={MapPin}
          meta="Published hubs"
        />
        <KpiCard
          label="Registered Users"
          value={loading ? null : userCount !== null ? userCount.toLocaleString() : "—"}
          icon={Users}
          meta={userCount !== null ? "Firestore accounts" : "Admin auth required"}
        />
        <KpiCard
          label="Page Views"
          value={loading ? null : pageViews.toLocaleString()}
          icon={Eye}
          meta={dataSource === "firestore" ? "Shared Firestore log" : "This browser buffer"}
        />
        <KpiCard
          label="Unique Sessions"
          value={loading ? null : uniqueSessions.toLocaleString()}
          icon={Activity}
          meta={`${events.length.toLocaleString()} total events`}
        />
      </div>

      {/* Secondary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate/10 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate">Recent Activity</h2>
              <p className="text-xs text-slate/60 font-medium">
                Latest anonymized events recorded with user consent.
              </p>
            </div>
            <Link
              href="/admin/analytics"
              className="text-xs font-bold text-sunset hover:underline inline-flex items-center gap-1 shrink-0"
            >
              Open Analytics
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-9 bg-slate/5 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : recentEvents.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-bold text-slate">No analytics events recorded yet</p>
              <p className="text-xs text-slate/60 font-medium max-w-sm mx-auto">
                Events are recorded only after visitors accept analytics in the cookie banner.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate/10 text-[11px] font-bold uppercase tracking-wider text-slate/55">
                    <th className="px-6 py-3">Event</th>
                    <th className="px-4 py-3">Path</th>
                    <th className="px-4 py-3">Device</th>
                    <th className="px-6 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate/5 text-xs">
                  {recentEvents.map((ev) => (
                    <tr key={ev.id} className="hover:bg-slate/[0.02]">
                      <td className="px-6 py-3 font-bold text-slate whitespace-nowrap">
                        {ev.event}
                      </td>
                      <td className="px-4 py-3 text-slate/70 font-medium truncate max-w-[200px]">
                        {ev.path}
                      </td>
                      <td className="px-4 py-3 text-slate/60 capitalize whitespace-nowrap">
                        {ev.deviceType}
                      </td>
                      <td className="px-6 py-3 text-slate/55 tabular-nums text-right whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate/10 p-6 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-slate/5 text-slate flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-sm font-bold text-slate">UK PECR &amp; Consent Status</h2>
              <p className="text-xs text-slate/65 leading-relaxed font-medium">
                Analytics are strictly opt-in and strip personal identifiers (email, phone, name, GPS coordinates) before storage.
              </p>
            </div>
            <div className="pt-2 border-t border-slate/10 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate/60 font-medium">This browser</span>
                <span
                  className={`font-bold ${
                    analyticsEnabled ? "text-green-700" : "text-amber-700"
                  }`}
                >
                  {analyticsEnabled ? "Opted in" : "Opted out"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate/60 font-medium">Data source</span>
                <span className="font-bold text-slate capitalize">{dataSource}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openSettings}
            className="w-full py-2.5 px-4 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/[0.03] transition-colors"
          >
            Manage Cookie Preferences
          </button>
        </div>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon: Icon,
  meta,
}: {
  label: string;
  value: string | null;
  icon: React.ElementType;
  meta: string;
}) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate/10 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate/60">
          {label}
        </span>
        <Icon className="w-4 h-4 text-slate/45" strokeWidth={1.75} />
      </div>
      {value === null ? (
        <div className="h-9 w-20 bg-slate/5 rounded-lg animate-pulse" />
      ) : (
        <p className="text-3xl font-extrabold text-slate tracking-tight tabular-nums">
          {value}
        </p>
      )}
      <p className="text-xs font-medium text-slate/55">{meta}</p>
    </div>
  );
}
