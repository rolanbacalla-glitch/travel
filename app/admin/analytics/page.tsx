"use client";

import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Download,
  RefreshCw,
  Trash2,
  Eye,
  Users,
  Search,
  CheckCircle2,
  Database,
  HardDrive,
  Info,
  SlidersHorizontal,
} from "lucide-react";
import {
  AnalyticsEventRecord,
  fetchAnalyticsEvents,
  clearLocalEvents,
  exportEventsToCsv,
} from "@/lib/analytics";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

type DateRangeKey = "7d" | "30d" | "all";

const DATE_RANGES: { id: DateRangeKey; label: string }[] = [
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "all", label: "All Time" },
];

const KEY_ACTION_EVENTS = new Set([
  "hero_cta_click",
  "destination_search",
  "destination_view",
  "onboarding_complete",
  "verify_complete",
  "trust_passport_open",
  "kin_video_check_request",
  "sos_countdown_start",
  "sos_alert_triggered",
  "safety_practice_complete",
  "sign_up_success",
  "login_success",
]);

export default function AdminAnalyticsPage() {
  const { analyticsEnabled, openSettings } = useCookieConsent();

  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [source, setSource] = useState<"firestore" | "local" | "merged">("local");
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [range, setRange] = useState<DateRangeKey>("30d");
  const [eventFilter, setEventFilter] = useState<string>("all");
  const [tableQuery, setTableQuery] = useState<string>("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAnalyticsEvents(500);
      setEvents(result.events);
      setSource(result.source);
      setFirestoreError(result.firestoreError);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleClearLocal = () => {
    clearLocalEvents();
    loadData();
  };

  const rangedEvents = useMemo(() => {
    if (range === "all") return events;
    const days = range === "7d" ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return events.filter((ev) => new Date(ev.createdAt).getTime() >= cutoff);
  }, [events, range]);

  const stats = useMemo(() => {
    const pageViews = rangedEvents.filter((e) => e.event === "page_view");
    const uniqueSessions = new Set(rangedEvents.map((e) => e.sessionId));
    const searches = rangedEvents.filter((e) => e.event === "destination_search");
    const onboardingDone = rangedEvents.filter((e) => e.event === "onboarding_complete");
    const verifiedDone = rangedEvents.filter((e) => e.event === "verify_complete");

    // Daily trend series
    const dayBuckets = new Map<string, { label: string; pageViews: number; keyActions: number }>();
    const ordered = [...rangedEvents].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
    for (const ev of ordered) {
      const dt = new Date(ev.createdAt);
      if (Number.isNaN(dt.getTime())) continue;
      const isoDay = dt.toISOString().slice(0, 10);
      const label = dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
      if (!dayBuckets.has(isoDay)) {
        dayBuckets.set(isoDay, { label, pageViews: 0, keyActions: 0 });
      }
      const bucket = dayBuckets.get(isoDay)!;
      if (ev.event === "page_view") {
        bucket.pageViews += 1;
      } else if (KEY_ACTION_EVENTS.has(ev.event)) {
        bucket.keyActions += 1;
      }
    }
    const trendData = Array.from(dayBuckets.values());

    // Funnel by unique sessions
    const sessionsByEvent = (eventName: string) =>
      new Set(rangedEvents.filter((e) => e.event === eventName).map((e) => e.sessionId)).size;

    const funnel = [
      { label: "Page Views", count: sessionsByEvent("page_view") },
      { label: "Destination View", count: sessionsByEvent("destination_view") },
      { label: "Onboarding Done", count: sessionsByEvent("onboarding_complete") },
      { label: "Verified Kin", count: sessionsByEvent("verify_complete") },
    ];

    // Top pages
    const pageMap = new Map<string, number>();
    for (const ev of pageViews) {
      const p = ev.path.split("?")[0] || "/";
      pageMap.set(p, (pageMap.get(p) || 0) + 1);
    }
    const topPages = Array.from(pageMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Top searches
    const searchMap = new Map<string, number>();
    for (const ev of searches) {
      const raw = ev.properties?.query;
      if (typeof raw === "string" && raw.trim()) {
        const key = raw.trim().toLowerCase();
        searchMap.set(key, (searchMap.get(key) || 0) + 1);
      }
    }
    const topSearches = Array.from(searchMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Top destinations
    const destMap = new Map<string, number>();
    for (const ev of rangedEvents) {
      if (ev.event !== "destination_view") continue;
      const raw = ev.properties?.destination_id;
      if (typeof raw === "string" && raw.trim()) {
        destMap.set(raw, (destMap.get(raw) || 0) + 1);
      }
    }
    const topDestinations = Array.from(destMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Device split
    const devices = { desktop: 0, mobile: 0, tablet: 0 };
    for (const ev of rangedEvents) {
      if (ev.deviceType === "mobile") devices.mobile += 1;
      else if (ev.deviceType === "tablet") devices.tablet += 1;
      else devices.desktop += 1;
    }

    return {
      pageViews: pageViews.length,
      uniqueSessions: uniqueSessions.size,
      searches: searches.length,
      conversions: onboardingDone.length + verifiedDone.length,
      onboardingCount: onboardingDone.length,
      verifiedCount: verifiedDone.length,
      trendData,
      funnel,
      topPages,
      topSearches,
      topDestinations,
      devices,
    };
  }, [rangedEvents]);

  const distinctEventNames = useMemo(() => {
    return Array.from(new Set(rangedEvents.map((e) => e.event))).sort();
  }, [rangedEvents]);

  const filteredTableEvents = useMemo(() => {
    const q = tableQuery.trim().toLowerCase();
    return rangedEvents
      .filter((ev) => {
        if (eventFilter !== "all" && ev.event !== eventFilter) return false;
        if (!q) return true;
        return (
          ev.event.toLowerCase().includes(q) ||
          ev.path.toLowerCase().includes(q) ||
          ev.deviceType.toLowerCase().includes(q) ||
          JSON.stringify(ev.properties).toLowerCase().includes(q)
        );
      })
      .slice(0, 100);
  }, [rangedEvents, eventFilter, tableQuery]);

  const funnelBase = Math.max(1, stats.funnel[0]?.count || 0);
  const totalDeviceEvents = Math.max(
    1,
    stats.devices.desktop + stats.devices.mobile + stats.devices.tablet
  );

  return (
    <div className="p-6 sm:p-8 max-w-7xl space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-extrabold text-slate tracking-tight">Analytics</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate/10 text-[11px] font-bold text-slate/70">
              {source === "firestore" ? (
                <Database className="w-3 h-3 text-ocean" />
              ) : (
                <HardDrive className="w-3 h-3 text-sunset" />
              )}
              {source === "firestore" ? "Firestore" : "This browser"}
            </span>
          </div>
          <p className="text-sm text-slate/65 font-medium">
            PII-free product usage, search demand, and verification funnel metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Date Range Segmented Control */}
          <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl">
            {DATE_RANGES.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  range === opt.id
                    ? "bg-slate text-white"
                    : "text-slate/65 hover:text-slate"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate hover:bg-slate/[0.03] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          {source === "local" && events.length > 0 && (
            <button
              type="button"
              onClick={handleClearLocal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate/10 text-xs font-bold text-slate/70 hover:text-red-600 hover:border-red-200 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Buffer
            </button>
          )}

          <button
            type="button"
            onClick={() => exportEventsToCsv(filteredTableEvents)}
            disabled={filteredTableEvents.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors disabled:opacity-45"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Contextual Notice Banners */}
      {!analyticsEnabled && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-amber-950 font-medium">
            <SlidersHorizontal className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <span>
              Analytics cookies are currently turned off in this browser, so your own navigation will not be tracked until you opt in.
            </span>
          </div>
          <button
            type="button"
            onClick={openSettings}
            className="px-3.5 py-2 rounded-lg bg-white border border-amber-300 text-xs font-bold text-amber-950 hover:bg-amber-100 transition-colors shrink-0"
          >
            Cookie Settings
          </button>
        </div>
      )}

      {firestoreError && (
        <div className="p-4 rounded-xl bg-white border border-slate/15 flex items-start gap-2.5 text-xs text-slate/75 font-medium">
          <Info className="w-4 h-4 text-ocean shrink-0 mt-0.5" />
          <span>{firestoreError}</span>
        </div>
      )}

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          label="Page Views"
          value={loading ? null : stats.pageViews.toLocaleString()}
          icon={Eye}
          sub={`${rangedEvents.length.toLocaleString()} total events`}
        />
        <StatCard
          label="Unique Sessions"
          value={loading ? null : stats.uniqueSessions.toLocaleString()}
          icon={Users}
          sub="Anonymized session IDs"
        />
        <StatCard
          label="Destination Searches"
          value={loading ? null : stats.searches.toLocaleString()}
          icon={Search}
          sub={`${stats.topSearches.length} distinct queries`}
        />
        <StatCard
          label="Onboarding & Verify"
          value={loading ? null : stats.conversions.toLocaleString()}
          icon={CheckCircle2}
          sub={`${stats.onboardingCount} onboarded · ${stats.verifiedCount} verified`}
        />
      </div>

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 bg-white border border-slate/10 rounded-2xl animate-pulse" />
          <div className="h-80 bg-white border border-slate/10 rounded-2xl animate-pulse" />
        </div>
      ) : rangedEvents.length === 0 ? (
        /* Empty State */
        <div className="bg-white border border-slate/10 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-slate/5 text-slate/50 flex items-center justify-center mx-auto">
            <Eye className="w-6 h-6" strokeWidth={1.75} />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-lg font-bold text-slate">No events recorded in this period</h2>
            <p className="text-xs text-slate/65 font-medium leading-relaxed">
              Travel Kin only captures anonymized events after a visitor opts in to analytics via the cookie banner. Accept analytics and browse a few pages to populate these charts.
            </p>
          </div>
          <div className="flex items-center justify-center gap-3 pt-1">
            {!analyticsEnabled && (
              <button
                type="button"
                onClick={openSettings}
                className="px-4 py-2.5 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-colors"
              >
                Open Cookie Settings
              </button>
            )}
            <button
              type="button"
              onClick={() => setRange("all")}
              className="px-4 py-2.5 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/[0.03] transition-colors"
            >
              Show All Time
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Trend Chart + Funnel */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-slate/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate">Activity Over Time</h2>
                  <p className="text-xs text-slate/60 font-medium">
                    Daily page views compared with key product actions.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[11px] font-bold text-slate/65">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-sunset" />
                    Page Views
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm bg-terra" />
                    Key Actions
                  </span>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.trendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="tkPageViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0B6E75" stopOpacity={0.24} />
                        <stop offset="95%" stopColor="#0B6E75" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="tkActions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#B84A27" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#B84A27" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,28,0.08)" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "rgba(15,23,28,0.55)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: "rgba(15,23,28,0.55)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#FFFFFF",
                        borderColor: "rgba(15,23,28,0.12)",
                        borderRadius: "10px",
                        fontSize: "12px",
                        boxShadow: "0 8px 24px rgba(15,23,28,0.08)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="pageViews"
                      name="Page Views"
                      stroke="#0B6E75"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#tkPageViews)"
                    />
                    <Area
                      type="monotone"
                      dataKey="keyActions"
                      name="Key Actions"
                      stroke="#B84A27"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#tkActions)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white border border-slate/10 rounded-2xl p-6 space-y-5">
              <div>
                <h2 className="text-sm font-bold text-slate">Conversion Funnel</h2>
                <p className="text-xs text-slate/60 font-medium">
                  Unique sessions reaching each milestone.
                </p>
              </div>
              <div className="space-y-4">
                {stats.funnel.map((step) => {
                  const pct = Math.min(100, Math.round((step.count / funnelBase) * 100));
                  return (
                    <div key={step.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate">{step.label}</span>
                        <span className="font-bold text-slate/70 tabular-nums">
                          {step.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate/5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-sunset transition-all duration-300"
                          style={{ width: `${step.count > 0 ? Math.max(pct, 4) : 0}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate/10 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55">
                  Device Split
                </h3>
                {(
                  [
                    { label: "Desktop", count: stats.devices.desktop, color: "bg-slate" },
                    { label: "Mobile", count: stats.devices.mobile, color: "bg-ocean" },
                    { label: "Tablet", count: stats.devices.tablet, color: "bg-sunset" },
                  ] as const
                ).map((d) => {
                  const pct = Math.round((d.count / totalDeviceEvents) * 100);
                  return (
                    <div key={d.label} className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-slate/75">
                        <span className={`w-2 h-2 rounded-full ${d.color}`} />
                        {d.label}
                      </span>
                      <span className="font-bold text-slate tabular-nums">
                        {d.count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Breakdown Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <BreakdownCard
              title="Top Pages"
              emptyText="No page views yet."
              items={stats.topPages}
            />
            <BreakdownCard
              title="Top Search Queries"
              emptyText="No destination searches recorded yet."
              items={stats.topSearches}
            />
            <BreakdownCard
              title="Top Destinations"
              emptyText="No destination detail views recorded yet."
              items={stats.topDestinations}
            />
          </div>

          {/* Recent Events Table */}
          <div className="bg-white border border-slate/10 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate">Recent Events</h2>
                <p className="text-xs text-slate/60 font-medium tabular-nums">
                  Showing {filteredTableEvents.length} of {rangedEvents.length} events
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tableQuery}
                    onChange={(e) => setTableQuery(e.target.value)}
                    placeholder="Search path or property..."
                    className="pl-8 pr-3 py-2 rounded-lg bg-slate/[0.03] border border-slate/10 text-xs font-medium text-slate placeholder:text-slate/45 focus:outline-none focus:ring-2 focus:ring-sunset/20 focus:bg-white w-52"
                  />
                </div>
                <select
                  aria-label="Filter by event name"
                  value={eventFilter}
                  onChange={(e) => setEventFilter(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-slate/[0.03] border border-slate/10 text-xs font-bold text-slate focus:outline-none focus:ring-2 focus:ring-sunset/20"
                >
                  <option value="all">All events</option>
                  {distinctEventNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate/10 text-[11px] font-bold uppercase tracking-wider text-slate/55 bg-slate/[0.015]">
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Path</th>
                    <th className="px-4 py-3">Device</th>
                    <th className="px-6 py-3">Properties</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate/5 text-xs">
                  {filteredTableEvents.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate/60 font-medium">
                        No events match your current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredTableEvents.map((ev) => {
                      const propSummary = Object.entries(ev.properties || {})
                        .map(([k, v]) => `${k}=${String(v)}`)
                        .join(", ");
                      return (
                        <tr key={ev.id} className="hover:bg-slate/[0.02]">
                          <td className="px-6 py-3 text-slate/60 tabular-nums whitespace-nowrap">
                            {new Date(ev.createdAt).toLocaleString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </td>
                          <td className="px-4 py-3 font-bold text-slate whitespace-nowrap">
                            {ev.event}
                          </td>
                          <td className="px-4 py-3 text-slate/75 font-medium truncate max-w-[200px]">
                            {ev.path}
                          </td>
                          <td className="px-4 py-3 text-slate/60 capitalize whitespace-nowrap">
                            {ev.deviceType}
                          </td>
                          <td
                            className="px-6 py-3 text-slate/60 font-mono text-[11px] truncate max-w-[280px]"
                            title={propSummary}
                          >
                            {propSummary || "—"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
}: {
  label: string;
  value: string | null;
  icon: React.ElementType;
  sub: string;
}) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate/10 flex flex-col gap-2.5">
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
      <p className="text-xs font-medium text-slate/55">{sub}</p>
    </div>
  );
}

function BreakdownCard({
  title,
  emptyText,
  items,
}: {
  title: string;
  emptyText: string;
  items: [string, number][];
}) {
  const maxVal = Math.max(1, items[0]?.[1] || 0);
  return (
    <div className="bg-white border border-slate/10 rounded-2xl p-6 space-y-4">
      <h2 className="text-sm font-bold text-slate">{title}</h2>
      {items.length === 0 ? (
        <p className="text-xs text-slate/55 font-medium py-4">{emptyText}</p>
      ) : (
        <div className="space-y-3">
          {items.map(([label, count]) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate/85 truncate">{label}</span>
                <span className="font-bold text-slate tabular-nums shrink-0">{count}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-ocean"
                  style={{ width: `${Math.max(6, Math.round((count / maxVal) * 100))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
