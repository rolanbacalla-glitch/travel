"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Heart,
  MapPin,
  Zap,
  Navigation,
  Clock,
  Sparkles,
  Send,
  X,
  Plus,
  Users,
  Trash2,
  Lock,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { UserTier, getTierPermissions, type VerifyReason } from "@/lib/access";
import { VerifyPromptModal } from "@/components/safety/VerifyPromptModal";
import { ReputationLine } from "@/components/safety/ReputationLine";
import type { MemberReputation } from "@/lib/profiles/reputation";
import {
  subscribeCommunityPosts,
  createCommunityPost,
  togglePostLike,
  toggleTripSeatJoin,
  deleteCommunityPost,
  type CommunityPostRecord,
} from "@/lib/community/posts";

type FilterType = "All" | "Shared Trips" | "Hangouts" | "Local Tips";

interface CommunityFeedProps {
  tier?: UserTier;
  currentUserId?: string | null;
  currentUserName?: string;
  currentUserAvatar?: string;
  selectedHub?: string;
  isAdmin?: boolean;
  reputationMap?: Record<string, MemberReputation>;
}

export function CommunityFeed({
  tier = "guest",
  currentUserId = null,
  currentUserName = "Traveller",
  currentUserAvatar = "",
  selectedHub = "all",
  isAdmin = false,
  reputationMap,
}: CommunityFeedProps) {
  const perms = getTierPermissions(tier);

  const [items, setItems] = useState<CommunityPostRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPosting, setIsPosting] = useState(false);
  const [postType, setPostType] = useState<"ping" | "drop" | "intel">(
    perms.canHostHangouts ? "ping" : "intel"
  );
  const [verifyPromptReason, setVerifyPromptReason] = useState<VerifyReason | null>(null);
  const [newPostContent, setNewPostContent] = useState("");
  const [newLocation, setNewLocation] = useState("General Luna, Siargao");
  const [newSplitCost, setNewSplitCost] = useState("£15 / person");
  const [newMaxSeats, setNewMaxSeats] = useState(4);
  const [filter, setFilter] = useState<FilterType>("All");
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!currentUserId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeCommunityPosts(
      (rows) => {
        setItems(rows);
        setLoading(false);
      },
      () => {
        setNotice("Unable to load group board posts right now.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [currentUserId]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesHub = selectedHub === "all" || !item.hubId || item.hubId === selectedHub;
      if (!matchesHub) return false;
      if (filter === "All") return true;
      if (filter === "Hangouts") return item.type === "ping";
      if (filter === "Shared Trips") return item.type === "drop";
      if (filter === "Local Tips") return item.type === "intel";
      return true;
    });
  }, [items, filter, selectedHub]);

  const effectiveReputationMap = useMemo(() => {
    const tripCounts: Record<string, number> = {};
    for (const post of items) {
      if (post.type === "drop" || post.type === "ping") {
        tripCounts[post.authorId] = (tripCounts[post.authorId] || 0) + 1;
      }
    }
    const merged: Record<string, MemberReputation> = reputationMap ? { ...reputationMap } : {};
    for (const [authorId, count] of Object.entries(tripCounts)) {
      const prev = merged[authorId];
      if (!prev) {
        merged[authorId] = {
          userId: authorId,
          hostedSpots: 0,
          hostedTrips: count,
          hostedTotal: count,
          vouchCount: 0,
          showUpCount: 0,
          vouches: [],
        };
      } else if (count > prev.hostedTrips) {
        const diff = count - prev.hostedTrips;
        merged[authorId] = {
          ...prev,
          hostedTrips: count,
          hostedTotal: prev.hostedTotal + diff,
        };
      }
    }
    return merged;
  }, [items, reputationMap]);

  const crewDemand = useMemo(() => {
    const activeDrops = filteredItems.filter((i) => i.type === "drop");
    const activePings = filteredItems.filter((i) => i.type === "ping");
    const openSeats = activeDrops.reduce(
      (sum, d) => sum + Math.max(0, (d.seatsTotal ?? 4) - (d.seatsFilled ?? 1)),
      0
    );
    return {
      tripCount: activeDrops.length,
      hangoutCount: activePings.length,
      openSeats,
    };
  }, [filteredItems]);

  const handleCreatePost = async () => {
    if (!currentUserId || !perms.canPostUpdate) {
      showNotice("Sign in to post on the group board.");
      return;
    }
    if (postType === "ping" && !perms.canHostHangouts) {
      setVerifyPromptReason("host_hangout");
      return;
    }
    if (postType === "drop" && !perms.canJoinTripSplits) {
      setVerifyPromptReason("create_crew_trip");
      return;
    }
    if (!newPostContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      await createCommunityPost({
        type: postType,
        authorId: currentUserId,
        authorName: currentUserName,
        authorAvatar: currentUserAvatar,
        authorVibe: postType === "intel" ? "Local Tip" : "Traveller",
        content: newPostContent,
        location: newLocation,
        hubId: selectedHub !== "all" ? selectedHub : undefined,
        tags: postType === "drop" ? ["SharedTrip"] : postType === "intel" ? ["LocalTip"] : ["Hangout"],
        splitCost: postType === "drop" ? newSplitCost : undefined,
        seatsTotal: postType === "drop" ? newMaxSeats : undefined,
      });
      setNewPostContent("");
      setIsPosting(false);
    } catch {
      showNotice("Could not publish post. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!currentUserId || !perms.canUpvote) {
      showNotice("Sign in to like posts.");
      return;
    }
    try {
      await togglePostLike(postId, currentUserId);
    } catch {
      showNotice("Could not update like right now.");
    }
  };

  const handleToggleJoin = async (postId: string) => {
    if (!currentUserId) {
      showNotice("Sign in to reserve seats on shared trips.");
      return;
    }
    if (!perms.canJoinTripSplits) {
      setVerifyPromptReason("join_crew_trip");
      return;
    }
    try {
      await toggleTripSeatJoin(postId, currentUserId, currentUserName);
    } catch (err) {
      showNotice(err instanceof Error ? err.message : "Could not update seat reservation.");
    }
  };

  const handleDelete = async (postId: string) => {
    try {
      await deleteCommunityPost(postId);
    } catch {
      showNotice("Could not delete this post.");
    }
  };

  const getTypeMeta = (type: string) => {
    switch (type) {
      case "ping":
        return { label: "Hangout", icon: <Zap className="w-3.5 h-3.5" strokeWidth={1.75} /> };
      case "drop":
        return { label: "Shared Trip", icon: <MapPin className="w-3.5 h-3.5" strokeWidth={1.75} /> };
      default:
        return { label: "Local Tip", icon: <Sparkles className="w-3.5 h-3.5" strokeWidth={1.75} /> };
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-20 relative">
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 bg-slate text-white rounded-xl shadow-xl text-xs sm:text-sm font-semibold flex items-center gap-3 border border-white/10"
          >
            <Lock className="w-4 h-4 text-sunset shrink-0" />
            <span>{notice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl text-slate font-bold">Group Board</h2>
          <p className="text-slate/65 text-sm font-medium">
            Real-time shared boat rides, airport vans, and tips from signed-in travellers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (!currentUserId || !perms.canPostUpdate) {
              showNotice("Sign in to write a post on the group board.");
              return;
            }
            if (!perms.canHostHangouts && postType !== "intel") {
              setPostType("intel");
            }
            setIsPosting(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-sunset text-white rounded-full font-bold text-xs shadow-sm hover:bg-sunset-dark transition-all shrink-0 w-fit"
        >
          {currentUserId && perms.canPostUpdate ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          New Post
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white rounded-xl w-fit border border-slate/10">
        {(["All", "Shared Trips", "Hangouts", "Local Tips"] as FilterType[]).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              "px-4 py-2 rounded-lg text-xs font-bold transition-all",
              filter === tab ? "bg-slate text-white" : "text-slate/65 hover:text-slate hover:bg-slate/5"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Live Crew Demand Preview Strip for Standard Members */}
      {currentUserId && !perms.canJoinTripSplits && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-ocean/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-ocean tabular-nums">
              {crewDemand.tripCount > 0 || crewDemand.hangoutCount > 0
                ? `${crewDemand.tripCount} shared ${crewDemand.tripCount === 1 ? "trip" : "trips"} · ${crewDemand.openSeats} open ${crewDemand.openSeats === 1 ? "seat" : "seats"}${crewDemand.hangoutCount > 0 ? ` · ${crewDemand.hangoutCount} ${crewDemand.hangoutCount === 1 ? "hangout" : "hangouts"}` : ""}`
                : "Local Tips are open · Crew Trips & Hangouts require ID"}
            </p>
            <p className="text-xs text-slate/70 leading-relaxed">
              Post Local Tips anytime as a Standard Member. Verify your ID once (~2 mins) to reserve seats on at-cost boat/van splits or host a Hangout.
            </p>
          </div>
          <Link
            href="/verify?reason=create_crew_trip"
            className="px-4 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors whitespace-nowrap shrink-0 text-center"
          >
            Verify ID
          </Link>
        </div>
      )}

      {!currentUserId ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center space-y-4">
          <Lock className="w-8 h-8 text-slate/40 mx-auto" />
          <div className="space-y-1">
            <p className="text-base font-bold text-slate">Sign in to view the live Group Board</p>
            <p className="text-xs text-slate/65">
              Posts are shared directly between real signed-in Travel Kin members.
            </p>
          </div>
          <div className="flex justify-center gap-2.5">
            <Link href="/login?next=%2Fdashboard%3Ftab%3Dpulse" className="px-5 py-2.5 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark">
              Sign In
            </Link>
            <Link href="/onboarding" className="px-5 py-2.5 rounded-xl border border-slate/15 text-slate text-xs font-bold hover:bg-slate/5">
              Join Free
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center text-sm text-slate/60">
          Loading group board posts...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center space-y-3">
          <Sparkles className="w-8 h-8 text-slate/35 mx-auto" />
          <p className="text-base font-bold text-slate">No posts here yet</p>
          <p className="text-xs text-slate/65">
            Be the first to share a local tip, hangout invite, or boat/van split.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredItems.map((item) => {
            const meta = getTypeMeta(item.type);
            const canDelete = isAdmin || item.authorId === currentUserId;
            return (
              <div
                key={item.id}
                className="relative bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-11 h-11 rounded-full overflow-hidden border border-slate/10 bg-slate/10 flex items-center justify-center text-sm font-bold text-slate shrink-0">
                      {item.authorAvatar ? (
                        <Image
                          src={item.authorAvatar}
                          alt={item.authorName}
                          fill
                          sizes="44px"
                          referrerPolicy="no-referrer"
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        item.authorName.slice(0, 1).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate truncate">{item.authorName}</h3>
                        {item.type !== "intel" ? (
                          <ReputationLine
                            isVerified
                            reputation={effectiveReputationMap[item.authorId]}
                            context="host"
                          />
                        ) : item.authorVibe ? (
                          <span className="text-xs font-medium text-slate/55">
                            · {item.authorVibe}
                          </span>
                        ) : null}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate/60 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          {item.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {item.createdAt && typeof item.createdAt.toDate === "function"
                            ? item.createdAt.toDate().toLocaleString("en-GB", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "Just now"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate/5 text-slate/75 border border-slate/10 text-xs font-bold">
                      {meta.icon}
                      {meta.label}
                    </span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        aria-label="Delete post"
                        className="p-1.5 rounded-lg text-slate/45 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate/85 leading-relaxed font-medium whitespace-pre-wrap">
                  {item.content}
                </p>

                {item.type === "drop" && (
                  <div className="p-4 bg-[#F9F8F6] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-slate/10">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-white border border-slate/10 flex items-center justify-center text-slate shrink-0">
                        <Navigation className="w-4 h-4" />
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate/10 font-bold text-slate">
                          {item.splitCost || "Cost split"}
                        </span>
                        <span className="font-semibold text-slate/70 inline-flex items-center gap-1 tabular-nums">
                          <Users className="w-3.5 h-3.5" />
                          {item.seatsFilled ?? 1}/{item.seatsTotal ?? 4} seats filled
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleJoin(item.id)}
                      className="px-4 py-2 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark transition-all shrink-0"
                    >
                      Join / Leave Seat
                    </button>
                  </div>
                )}

                <div className="pt-3 border-t border-slate/10 flex items-center justify-between gap-4">
                  <button
                    type="button"
                    onClick={() => void handleToggleLike(item.id)}
                    className="flex items-center gap-1.5 text-slate/65 hover:text-sunset transition-colors"
                  >
                    <Heart className="w-4 h-4" />
                    <span className="text-xs font-bold tabular-nums">{item.likeCount}</span>
                  </button>
                  {item.tags && item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.map((tag) => (
                        <span key={tag} className="text-[11px] font-semibold text-slate/60 bg-slate/5 px-2 py-0.5 rounded-md">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Post Modal */}
      <AnimatePresence>
        {isPosting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPosting(false)}
              className="absolute inset-0 bg-slate/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate/10 p-7 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate">Write a Post</h3>
                <button type="button" onClick={() => setIsPosting(false)} className="p-2 hover:bg-slate/5 rounded-full">
                  <X className="w-5 h-5 text-slate/70" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 p-1 bg-slate/5 rounded-xl">
                {(
                  [
                    { id: "intel", label: "Local Tip", locked: false },
                    { id: "ping", label: "Hangout", locked: !perms.canHostHangouts },
                    { id: "drop", label: "Shared Trip", locked: !perms.canJoinTripSplits },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (t.locked) {
                        setVerifyPromptReason(
                          t.id === "drop" ? "create_crew_trip" : "host_hangout"
                        );
                        return;
                      }
                      setPostType(t.id);
                    }}
                    className={cn(
                      "py-2.5 px-2 rounded-lg text-xs font-bold transition-all inline-flex items-center justify-center gap-1.5",
                      postType === t.id
                        ? "bg-white text-slate shadow-sm"
                        : t.locked
                        ? "text-slate/45 hover:text-slate/70"
                        : "text-slate/65 hover:text-slate"
                    )}
                  >
                    {t.locked && <Lock className="w-3 h-3 text-sunset shrink-0" />}
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>

              {!perms.canHostHangouts && (
                <div className="p-3 rounded-xl bg-ocean/5 border border-ocean/15 text-[11px] font-medium text-slate/75 flex items-center justify-between gap-2">
                  <span>
                    <strong className="text-slate">Local Tips</strong> are open to every member. Hosting a Hangout or Shared Crew Trip requires a quick ID check.
                  </span>
                  <Link
                    href="/verify?reason=create_crew_trip"
                    className="text-ocean font-bold hover:underline shrink-0"
                  >
                    Verify ID
                  </Link>
                </div>
              )}

              <div className="space-y-3.5">
                <input
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Area or meeting point"
                  className="w-full px-4 py-2.5 bg-[#F9F8F6] rounded-xl border border-slate/10 text-xs font-semibold text-slate"
                />
                <textarea
                  autoFocus
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  maxLength={600}
                  placeholder={
                    postType === "intel"
                      ? "Share a restaurant tip, ferry update, hidden waterfall, or travel advice..."
                      : postType === "drop"
                      ? "Share your boat/van route, departure time, and cost split details..."
                      : "Invite verified travellers to coffee, sunset drinks, or a surf session..."
                  }
                  className="w-full h-28 p-4 bg-[#F9F8F6] rounded-xl border border-slate/10 focus:bg-white outline-none text-slate font-medium resize-none text-sm"
                />
                {postType === "drop" && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={newSplitCost}
                        onChange={(e) => setNewSplitCost(e.target.value)}
                        placeholder="£15 / person (at-cost split)"
                        className="px-3.5 py-2.5 bg-[#F9F8F6] border border-slate/10 rounded-xl text-xs font-bold text-slate"
                      />
                      <input
                        type="number"
                        min={2}
                        max={12}
                        value={newMaxSeats}
                        onChange={(e) => setNewMaxSeats(Number(e.target.value) || 4)}
                        className="px-3.5 py-2.5 bg-[#F9F8F6] border border-slate/10 rounded-xl text-xs font-bold text-slate"
                      />
                    </div>
                    <p className="text-[11px] font-medium text-slate/60">
                      Peer crew trips are at-cost splits (boats, vans, shared charters) — not for-profit commercial tours.
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void handleCreatePost()}
                  disabled={!newPostContent.trim() || submitting}
                  className="w-full py-3.5 bg-sunset text-white rounded-xl font-bold text-sm hover:bg-sunset-dark flex items-center justify-center gap-2 disabled:opacity-40"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? "Publishing..." : "Post Now"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <VerifyPromptModal
        isOpen={Boolean(verifyPromptReason)}
        onClose={() => setVerifyPromptReason(null)}
        reason={verifyPromptReason || "general"}
        isSignedIn={Boolean(currentUserId)}
        previewContext={
          crewDemand.tripCount > 0 || crewDemand.hangoutCount > 0
            ? `${crewDemand.tripCount} shared ${crewDemand.tripCount === 1 ? "trip" : "trips"} (${crewDemand.openSeats} open seats) and ${crewDemand.hangoutCount} ${crewDemand.hangoutCount === 1 ? "hangout" : "hangouts"} active on the Group Board.`
            : undefined
        }
      />
    </div>
  );
}
