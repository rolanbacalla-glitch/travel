"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  BadgeCheck,
  CheckCircle2,
  XCircle,
  Trash2,
  Loader2,
  RefreshCw,
  ArrowUpRight,
  MapPin,
  Users,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import {
  deleteDestinationRequest,
  fetchDestinationQueue,
  groupDestinationRequests,
  promoteRequestGroupToDestination,
  updateRequestGroupStatus,
  type DestinationRequestGroup,
  type DestinationRequestRecord,
  type DestinationRequestStatus,
} from "@/lib/destinations/requests";
import { cn } from "@/lib/utils";

type FilterStatus = "pending" | "approved" | "dismissed" | "all";

export default function AdminDestinationQueuePage() {
  const [items, setItems] = useState<DestinationRequestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterStatus>("pending");
  const [notesBySlug, setNotesBySlug] = useState<Record<string, string>>({});
  const [imageBySlug, setImageBySlug] = useState<Record<string, string>>({});
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>({});
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchDestinationQueue();
      setItems(data);
    } catch {
      setBanner("Could not load destination queue right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const groups = useMemo(() => groupDestinationRequests(items), [items]);

  const tabCounts = useMemo(() => {
    return {
      pending: groups.filter((g) => g.pendingCount > 0).length,
      approved: groups.filter((g) => g.pendingCount === 0 && g.approvedCount > 0).length,
      dismissed: groups.filter(
        (g) => g.pendingCount === 0 && g.approvedCount === 0 && g.dismissedCount > 0
      ).length,
      all: groups.length,
    };
  }, [groups]);

  const filteredGroups = useMemo(() => {
    switch (filter) {
      case "pending":
        return groups.filter((g) => g.pendingCount > 0);
      case "approved":
        return groups.filter((g) => g.pendingCount === 0 && g.approvedCount > 0);
      case "dismissed":
        return groups.filter(
          (g) => g.pendingCount === 0 && g.approvedCount === 0 && g.dismissedCount > 0
        );
      default:
        return groups;
    }
  }, [groups, filter]);

  const totalPendingRequests = useMemo(
    () => items.filter((i) => i.status === "pending").length,
    [items]
  );

  const handlePromoteGroup = async (group: DestinationRequestGroup) => {
    setBusyKey(group.slug);
    setBanner(null);
    try {
      const slug = await promoteRequestGroupToDestination(group, {
        reviewerNotes: notesBySlug[group.slug],
        imageUrl: imageBySlug[group.slug],
      });
      const countLabel =
        group.pendingCount > 1 ? ` (${group.pendingCount} grouped requests approved)` : "";
      setBanner(
        `Approved and added "${group.title}" to Destinations (/destinations/${slug})${countLabel}.`
      );
      await loadQueue();
    } catch {
      setBanner("Could not promote destination. Check image URL format and permissions.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleGroupStatus = async (
    group: DestinationRequestGroup,
    status: DestinationRequestStatus
  ) => {
    const targets = group.requests.filter((r) => r.status === "pending");
    if (targets.length === 0) return;
    setBusyKey(group.slug);
    setBanner(null);
    try {
      await updateRequestGroupStatus(
        targets,
        status,
        notesBySlug[group.slug] ?? group.primary.reviewerNotes
      );
      setBanner(
        `Marked ${targets.length} ${targets.length === 1 ? "request" : "requests"} for "${group.title}" as ${status}.`
      );
      await loadQueue();
    } catch {
      setBanner("Could not update request group status.");
    } finally {
      setBusyKey(null);
    }
  };

  const handleDeleteSingle = async (item: DestinationRequestRecord) => {
    setBusyKey(item.id);
    setBanner(null);
    try {
      await deleteDestinationRequest(item.id);
      setItems((prev) => prev.filter((x) => x.id !== item.id));
    } catch {
      setBanner("Could not delete request.");
    } finally {
      setBusyKey(null);
    }
  };

  const toggleExpanded = (slug: string) => {
    setExpandedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  return (
    <div className="p-6 sm:p-10 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate tracking-tight">
            Destination Queue
          </h1>
          <p className="text-sm text-slate/65">
            Duplicate searches are grouped by place and ranked by ID-Verified Member input and traveller demand.
            {totalPendingRequests > 0
              ? ` ${totalPendingRequests} pending ${totalPendingRequests === 1 ? "submission" : "submissions"} across ${tabCounts.pending} ${tabCounts.pending === 1 ? "place" : "places"}.`
              : ""}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/destinations"
            className="px-4 py-2.5 rounded-xl bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 inline-flex items-center gap-1.5"
          >
            Destinations Manager
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="px-4 py-2.5 rounded-xl bg-slate text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-slate/90"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", loading && "animate-spin")} />
            Refresh
          </button>
        </div>
      </div>

      {banner && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-semibold text-emerald-900">
          {banner}
        </div>
      )}

      {/* Filter tabs */}
      <div className="inline-flex items-center p-1 bg-white border border-slate/10 rounded-xl shadow-sm">
        {(
          [
            { id: "pending", label: "Pending" },
            { id: "approved", label: "Approved" },
            { id: "dismissed", label: "Dismissed" },
            { id: "all", label: "All" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-colors tabular-nums",
              filter === tab.id
                ? "bg-slate text-white"
                : "text-slate/65 hover:text-slate"
            )}
          >
            {tab.label} ({tabCounts[tab.id]})
          </button>
        ))}
      </div>

      {/* Grouped queue list */}
      {loading ? (
        <div className="py-16 flex items-center justify-center text-slate/60 gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading destination queue…
        </div>
      ) : filteredGroups.length === 0 ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-12 text-center space-y-2">
          <MapPin className="w-7 h-7 text-slate/35 mx-auto" />
          <h2 className="text-lg font-bold text-slate">
            No {filter === "all" ? "" : filter} places right now
          </h2>
          <p className="text-xs sm:text-sm text-slate/60">
            When travellers or ID-verified members search for an unlisted place and submit it, grouped requests will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredGroups.map((group) => {
            const busy = busyKey === group.slug;
            const groupStatus: DestinationRequestStatus =
              group.pendingCount > 0
                ? "pending"
                : group.approvedCount > 0
                ? "approved"
                : "dismissed";
            const isExpanded = Boolean(expandedSlugs[group.slug]);
            const primary = group.primary;

            return (
              <div
                key={group.slug}
                className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span
                        className={cn(
                          "px-2.5 py-0.5 rounded-full uppercase tracking-wider text-[11px]",
                          groupStatus === "pending"
                            ? "bg-amber-100 text-amber-800"
                            : groupStatus === "approved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate/10 text-slate/65"
                        )}
                      >
                        {groupStatus}
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate/75 tabular-nums">
                        <Users className="w-3.5 h-3.5 text-ocean" />
                        {group.requestCount}{" "}
                        {group.requestCount === 1 ? "request" : "requests"}
                        {group.uniqueContributors > 1
                          ? ` · ${group.uniqueContributors} travellers`
                          : ""}
                      </span>
                      {group.localGuideCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {group.localGuideCount} ID-Verified{" "}
                          {group.localGuideCount === 1 ? "Member" : "Members"}
                        </span>
                      )}
                      {group.hasDraft && (
                        <span className="inline-flex items-center gap-1 text-ocean">
                          <Sparkles className="w-3.5 h-3.5" />
                          Drafted
                        </span>
                      )}
                      {group.spendTier && (
                        <span className="text-slate/60">· {group.spendTier}</span>
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-slate">{group.title}</h2>
                    <p className="text-xs text-slate/60 font-medium">
                      {group.region} · {group.tag}
                      {group.pendingCount > 0 && group.pendingCount < group.requestCount
                        ? ` · ${group.pendingCount} pending of ${group.requestCount}`
                        : ""}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpanded(group.slug)}
                    className="px-3 py-1.5 rounded-lg border border-slate/10 text-xs font-bold text-slate/70 hover:text-slate hover:bg-slate/5 inline-flex items-center gap-1.5"
                  >
                    <span>
                      {group.requestCount}{" "}
                      {group.requestCount === 1 ? "submission" : "submissions"}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {primary.description && (
                  <p className="text-sm text-slate/80 leading-relaxed">{primary.description}</p>
                )}

                {group.localInsights.length > 0 && (
                  <div className="space-y-2">
                    {group.localInsights.map((insight) => (
                      <div
                        key={insight.requestId}
                        className={cn(
                          "p-4 rounded-xl border space-y-1",
                          insight.isLocalGuide
                            ? "bg-emerald-50/80 border-emerald-200/80"
                            : "bg-slate-50 border-slate/10"
                        )}
                      >
                        <p
                          className={cn(
                            "text-xs font-bold inline-flex items-center gap-1.5",
                            insight.isLocalGuide ? "text-emerald-900" : "text-slate"
                          )}
                        >
                          {insight.isLocalGuide && (
                            <BadgeCheck className="w-3.5 h-3.5 text-emerald-700" />
                          )}
                          {insight.isLocalGuide ? "Verified Insight" : "Traveller Note"} from{" "}
                          {insight.authorName}
                        </p>
                        <p className="text-xs sm:text-sm text-slate/85 leading-relaxed">
                          {insight.text}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {(primary.highlightsSummary || primary.logisticsSummary) && (
                  <div className="grid sm:grid-cols-2 gap-3 text-xs text-slate/75">
                    {primary.highlightsSummary && (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate/5 space-y-1">
                        <p className="font-bold text-slate">Draft Highlights</p>
                        <p className="leading-relaxed">{primary.highlightsSummary}</p>
                      </div>
                    )}
                    {primary.logisticsSummary && (
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate/5 space-y-1">
                        <p className="font-bold text-slate">Draft Logistics</p>
                        <p className="leading-relaxed">{primary.logisticsSummary}</p>
                      </div>
                    )}
                  </div>
                )}

                {primary.reviewerNotes && group.pendingCount === 0 && (
                  <p className="text-xs text-slate/65 bg-slate-50 px-3.5 py-2 rounded-lg">
                    <strong>Admin note:</strong> {primary.reviewerNotes}
                  </p>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-slate/10 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
                      Individual submissions
                    </p>
                    <div className="divide-y divide-slate/5 rounded-xl border border-slate/10 overflow-hidden">
                      {group.requests.map((req) => (
                        <div
                          key={req.id}
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-50/50 text-xs"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <p className="font-semibold text-slate truncate">
                              {req.submittedByName}
                              {req.submittedByIsLocalGuide ? " · ID-Verified Member" : ""}
                              {req.hasDraft ? " · With draft" : ""}
                            </p>
                            <p className="text-slate/60 truncate">
                              Searched &ldquo;{req.query}&rdquo; · Status: {req.status}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={busyKey === req.id}
                            onClick={() => void handleDeleteSingle(req)}
                            aria-label={`Delete submission from ${req.submittedByName}`}
                            className="p-1.5 rounded-lg text-slate/45 hover:text-red-600 hover:bg-red-50 transition-colors shrink-0 disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {group.pendingCount > 0 && (
                  <div className="pt-3 border-t border-slate/10 space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        value={imageBySlug[group.slug] ?? ""}
                        onChange={(e) =>
                          setImageBySlug((prev) => ({
                            ...prev,
                            [group.slug]: e.target.value,
                          }))
                        }
                        placeholder="Verified cover image URL (https://... or /images/...)"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate/15 text-xs outline-none focus:border-ocean"
                      />
                      <input
                        value={notesBySlug[group.slug] ?? ""}
                        onChange={(e) =>
                          setNotesBySlug((prev) => ({
                            ...prev,
                            [group.slug]: e.target.value,
                          }))
                        }
                        placeholder="Optional reviewer note (applied to group)"
                        className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate/15 text-xs outline-none focus:border-ocean"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handlePromoteGroup(group)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve &amp; Add to Destinations
                        {group.pendingCount > 1 ? ` (${group.pendingCount})` : ""}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleGroupStatus(group, "approved")}
                        className="px-4 py-2.5 rounded-xl bg-white border border-slate/15 text-slate hover:bg-slate/5 text-xs font-bold disabled:opacity-50"
                      >
                        Mark Approved Only
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleGroupStatus(group, "dismissed")}
                        className="px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        Dismiss{group.pendingCount > 1 ? ` All (${group.pendingCount})` : ""}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
