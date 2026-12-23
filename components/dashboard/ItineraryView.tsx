"use client";

import React, { useState } from "react";
import { useEffect } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  Plus,
  CheckCircle2,
  Utensils,
  Camera,
  Palmtree,
  ThumbsUp,
  X,
  Send,
  Trash2,
  Lock,
  Check,
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { UserTier, getTierPermissions, type VerifyReason } from "@/lib/access";
import { VerifyPromptModal } from "@/components/safety/VerifyPromptModal";
import { cn } from "@/lib/utils";
import {
  subscribeTripPlanItems,
  createTripPlanItem,
  updateTripPlanItem,
  toggleTripPlanVote,
  deleteTripPlanItem,
  type TripPlanRecord,
} from "@/lib/plans/itinerary";

interface ItineraryViewProps {
  tier?: UserTier;
  currentUserId?: string | null;
  currentUserName?: string;
  selectedHub?: string;
  isAdmin?: boolean;
}

export function ItineraryView({
  tier = "guest",
  currentUserId = null,
  currentUserName = "Traveller",
  selectedHub = "all",
  isAdmin = false,
}: ItineraryViewProps) {
  const perms = getTierPermissions(tier);

  const [items, setItems] = useState<TripPlanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifyPromptReason, setVerifyPromptReason] = useState<VerifyReason | null>(null);
  const [newItem, setNewItem] = useState({
    title: "",
    location: "",
    meetingPoint: "",
    time: "",
    duration: "1.5 hrs",
    splitCost: "",
    description: "",
    category: "activity" as "food" | "activity" | "nature" | "photos",
  });

  useEffect(() => {
    if (!currentUserId) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const unsub = subscribeTripPlanItems(
      (rows) => {
        setItems(rows);
        setLoading(false);
      },
      () => {
        setNotice("Unable to load trip plan stops right now.");
        setLoading(false);
      }
    );
    return () => unsub();
  }, [currentUserId]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 3500);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUserId || !perms.canEditItinerary) {
      showNotice("Sign in for free to save stop ideas to your Trip Plan.");
      return;
    }
    if (!newItem.title.trim() || !newItem.location.trim() || !newItem.time.trim()) return;
    const hasSharedDetails = Boolean(newItem.meetingPoint.trim() || newItem.splitCost.trim());
    if (hasSharedDetails && !perms.canJoinTripSplits) {
      setVerifyPromptReason("shared_plan_details");
      return;
    }
    setSaving(true);
    try {
      await createTripPlanItem({
        ...newItem,
        meetingPoint: perms.canJoinTripSplits ? newItem.meetingPoint : "",
        splitCost: perms.canJoinTripSplits ? newItem.splitCost : "",
        hub: selectedHub !== "all" ? selectedHub : "siargao",
        createdById: currentUserId,
        suggestedBy: currentUserName,
      });
      setIsAdding(false);
      setNewItem({
        title: "",
        location: "",
        meetingPoint: "",
        time: "",
        duration: "1.5 hrs",
        splitCost: "",
        description: "",
        category: "activity",
      });
    } catch {
      showNotice("Could not save stop. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleVote = async (itemId: string) => {
    if (!currentUserId || !perms.canUpvote) {
      showNotice("Sign in to vote on group trip stops.");
      return;
    }
    try {
      await toggleTripPlanVote(itemId, currentUserId);
    } catch {
      showNotice("Could not update vote right now.");
    }
  };

  const handleToggleDone = async (item: TripPlanRecord) => {
    if (!currentUserId || (!isAdmin && item.createdById !== currentUserId)) {
      showNotice("Only the stop creator or an admin can mark this stop done.");
      return;
    }
    try {
      await updateTripPlanItem(item.id, { isDone: !item.isDone });
    } catch {
      showNotice("Could not update stop status.");
    }
  };

  const handleDelete = async (itemId: string) => {
    try {
      await deleteTripPlanItem(itemId);
    } catch {
      showNotice("Could not delete stop.");
    }
  };

  const getIcon = (cat: TripPlanRecord["category"]) => {
    switch (cat) {
      case "food":
        return <Utensils className="w-4 h-4" strokeWidth={1.75} />;
      case "nature":
        return <Palmtree className="w-4 h-4" strokeWidth={1.75} />;
      case "photos":
        return <Camera className="w-4 h-4" strokeWidth={1.75} />;
      default:
        return <Clock className="w-4 h-4" strokeWidth={1.75} />;
    }
  };

  const visibleItems = items.filter(
    (item) => selectedHub === "all" || item.hub.toLowerCase() === selectedHub.toLowerCase()
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 relative">
      <AnimatePresence>
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-3 bg-slate text-white rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border border-white/10"
          >
            <Lock className="w-4 h-4 text-sunset shrink-0" />
            <span>{notice}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-slate/70 font-bold tracking-wider text-xs uppercase bg-white rounded-full px-3 py-1 border border-slate/10">
            <Calendar className="w-3.5 h-3.5" />
            Trip Plan
          </div>
          <h2 className="text-2xl sm:text-3xl text-slate font-bold">Trip Plan</h2>
          <p className="text-slate/65 text-sm font-medium">
            Save personal stop ideas freely. Verify your ID to publish meeting points or cost splits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!currentUserId || !perms.canEditItinerary) {
              showNotice("Sign in for free to save stop ideas to your Trip Plan.");
              return;
            }
            setIsAdding(true);
          }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-bold w-fit shrink-0"
        >
          {currentUserId && perms.canEditItinerary ? <Plus className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          <span>Add Stop</span>
        </button>
      </div>

      {!currentUserId ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center space-y-4">
          <Calendar className="w-8 h-8 text-slate/35 mx-auto" />
          <div className="space-y-1">
            <p className="text-base font-bold text-slate">Sign in to build your Trip Plan</p>
            <p className="text-xs text-slate/65">
              Personal stop ideas are free for Standard Members. Verify your ID to publish meeting points or cost splits.
            </p>
          </div>
          <div className="flex justify-center gap-2.5">
            <Link href="/login?next=%2Fdashboard%3Ftab%3Dplans" className="px-5 py-2.5 rounded-xl bg-sunset text-white text-xs font-bold hover:bg-sunset-dark">
              Sign In
            </Link>
            <Link href="/onboarding" className="px-5 py-2.5 rounded-xl border border-slate/15 text-slate text-xs font-bold hover:bg-slate/5">
              Join Free
            </Link>
          </div>
        </div>
      ) : loading ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center text-sm text-slate/60">
          Loading trip plan stops...
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="p-10 bg-white border border-slate/10 rounded-2xl text-center space-y-2">
          <Calendar className="w-8 h-8 text-slate/30 mx-auto" />
          <p className="text-base font-bold text-slate">No stops planned yet</p>
          <p className="text-xs text-slate/65">
            Tap &ldquo;Add Stop&rdquo; above to propose a meal, beach sunset, or group outing.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleItems.map((item) => {
            const canManage = isAdmin || item.createdById === currentUserId;
            const hasSharedDetails = Boolean(item.meetingPoint || item.splitCost);
            const canViewSharedDetails = perms.canJoinTripSplits || canManage;
            return (
              <div
                key={item.id}
                className={cn(
                  "p-5 bg-white border rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-start justify-between gap-4",
                  item.isDone ? "border-green-200 bg-green-50/30" : "border-slate/10"
                )}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate/5 text-slate flex items-center justify-center shrink-0 mt-0.5">
                    {getIcon(item.category)}
                  </div>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={cn("text-base font-bold text-slate", item.isDone && "line-through text-slate/60")}>
                        {item.title}
                      </h3>
                      <span className="px-2 py-0.5 rounded-full bg-slate/5 text-slate/65 text-[11px] font-bold capitalize">
                        {item.category}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-bold",
                          hasSharedDetails
                            ? "bg-ocean/10 text-ocean"
                            : "bg-emerald-50 text-emerald-700"
                        )}
                      >
                        {hasSharedDetails ? "Shared Meetup / Split" : "Personal Idea"}
                      </span>
                      {item.isDone && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-[11px] font-bold">
                          <Check className="w-3 h-3" /> Done
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate/65">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {item.time}{item.duration ? ` · ${item.duration}` : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.location}
                      </span>
                      {item.splitCost && canViewSharedDetails && (
                        <span className="font-bold text-terra">{item.splitCost}</span>
                      )}
                    </div>
                    {item.description && (
                      <p className="text-xs text-slate/75 leading-relaxed">{item.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate/50 font-medium">
                      <span>Suggested by {item.suggestedBy}</span>
                      {hasSharedDetails &&
                        (canViewSharedDetails ? (
                          item.meetingPoint ? <span>· Meet at {item.meetingPoint}</span> : null
                        ) : (
                          <button
                            type="button"
                            onClick={() => setVerifyPromptReason("shared_plan_details")}
                            className="inline-flex items-center gap-1 text-ocean font-bold hover:underline"
                          >
                            <Lock className="w-3 h-3" />
                            Verify ID to view meetup point &amp; cost split
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleVote(item.id)}
                    className="px-3 py-2 rounded-xl bg-slate/5 hover:bg-slate hover:text-white text-slate text-xs font-bold inline-flex items-center gap-1.5 transition-colors tabular-nums"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>{item.votes}</span>
                  </button>
                  {canManage && (
                    <>
                      <button
                        type="button"
                        onClick={() => void handleToggleDone(item)}
                        aria-label="Toggle completed"
                        className="p-2 rounded-xl border border-slate/15 text-slate/65 hover:text-green-700 hover:bg-green-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(item.id)}
                        aria-label="Delete stop"
                        className="p-2 rounded-xl border border-slate/15 text-slate/50 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Stop Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-slate/45 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate/10 p-7 space-y-5 max-h-[88vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate">Add a Stop</h3>
                <button type="button" onClick={() => setIsAdding(false)} className="p-2 hover:bg-slate/5 rounded-full">
                  <X className="w-5 h-5 text-slate/70" />
                </button>
              </div>
              <form onSubmit={handleAdd} className="space-y-4">
                <input
                  required
                  placeholder="Stop name (e.g. Sunset Swim at Pacifico)"
                  value={newItem.title}
                  onChange={(e) => setNewItem({ ...newItem, title: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="Area or venue"
                    value={newItem.location}
                    onChange={(e) => setNewItem({ ...newItem, location: e.target.value })}
                    className="px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate"
                  />
                  <input
                    required
                    placeholder="Time (e.g. 05:30 PM)"
                    value={newItem.time}
                    onChange={(e) => setNewItem({ ...newItem, time: e.target.value })}
                    className="px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate"
                  />
                </div>
                {perms.canJoinTripSplits ? (
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="Meeting point (optional)"
                      value={newItem.meetingPoint}
                      onChange={(e) => setNewItem({ ...newItem, meetingPoint: e.target.value })}
                      className="px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate"
                    />
                    <input
                      placeholder="Est. cost (e.g. £10 / person)"
                      value={newItem.splitCost}
                      onChange={(e) => setNewItem({ ...newItem, splitCost: e.target.value })}
                      className="px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setVerifyPromptReason("shared_plan_details")}
                    className="w-full p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-left flex items-center justify-between gap-3 hover:bg-amber-100/70 transition-colors"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        Meeting point &amp; cost split require ID check
                      </p>
                      <p className="text-[11px] text-amber-800/85">
                        You can still save this as a personal stop idea, or verify your ID to add meetup/split details.
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-sunset-dark shrink-0 underline">Verify</span>
                  </button>
                )}
                <textarea
                  rows={3}
                  placeholder="Notes or what to bring..."
                  value={newItem.description}
                  onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                  className="w-full px-4 py-3 bg-[#F9F8F6] rounded-xl border border-slate/10 text-sm text-slate resize-none"
                />
                <div className="grid grid-cols-4 gap-2">
                  {(["activity", "food", "nature", "photos"] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setNewItem({ ...newItem, category: cat })}
                      className={cn(
                        "py-2 rounded-xl text-xs font-bold capitalize border",
                        newItem.category === cat ? "bg-slate text-white border-slate" : "bg-[#F9F8F6] text-slate/70 border-slate/10"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  {saving ? "Saving..." : "Add to Shared Plan"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <VerifyPromptModal
        isOpen={Boolean(verifyPromptReason)}
        reason={verifyPromptReason ?? "shared_plan_details"}
        isSignedIn={Boolean(currentUserId)}
        onClose={() => setVerifyPromptReason(null)}
      />
    </div>
  );
}
