"use client";

import React, { useState } from "react";
import {
  X,
  MapPin,
  Clock,
  Users,
  ShieldCheck,
  Navigation,
  Utensils,
  Coffee,
  Wine,
  Music,
  Laptop,
  Compass,
  Loader2,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { destinations } from "@/lib/data";
import { SPEND_TIER_OPTIONS, type SpendTier } from "@/lib/data/destinationGuides";
import {
  SPOT_CATEGORIES,
  BILL_STYLE_LABELS,
  DURATION_OPTIONS,
  createLiveSpot,
  type LiveSpotCategory,
  type LiveSpotBillStyle,
  type LiveSpotTiming,
} from "@/lib/live/liveSpots";
import { captureDeviceLocation } from "@/lib/safety/deviceSafety";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<LiveSpotCategory, React.ElementType> = {
  eat: Utensils,
  cafe: Coffee,
  bar: Wine,
  club: Music,
  cowork: Laptop,
  activity: Compass,
};

interface CreateLiveSpotModalProps {
  isOpen: boolean;
  onClose: () => void;
  hostId: string;
  hostName: string;
  hostIsLocalGuide: boolean;
  defaultDestinationId?: string;
  onCreated: (spotId: string) => void;
}

export function CreateLiveSpotModal({
  isOpen,
  onClose,
  hostId,
  hostName,
  hostIsLocalGuide,
  defaultDestinationId = "siargao",
  onCreated,
}: CreateLiveSpotModalProps) {
  const hubOptions = destinations.filter((d) => d.id !== "philippines");

  const [category, setCategory] = useState<LiveSpotCategory>("eat");
  const [title, setTitle] = useState("");
  const [venue, setVenue] = useState("");
  const [destinationId, setDestinationId] = useState(
    hubOptions.some((h) => h.id === defaultDestinationId)
      ? defaultDestinationId
      : "siargao"
  );
  const [area, setArea] = useState("");
  const [timing, setTiming] = useState<LiveSpotTiming>("now");
  const [durationHours, setDurationHours] = useState<1 | 2 | 4>(2);
  const [maxSeats, setMaxSeats] = useState(4);
  const [billStyle, setBillStyle] = useState<LiveSpotBillStyle>("order_your_own");
  const [spendTier, setSpendTier] = useState<SpendTier | "">("");
  const [note, setNote] = useState("");
  const [mapUrl, setMapUrl] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isNightlife = category === "bar" || category === "club";

  const handleUseGps = async () => {
    setError(null);
    setLocating(true);
    try {
      const fix = await captureDeviceLocation(10000);
      setCoords({ lat: fix.lat, lng: fix.lng });
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} You can paste a Google Maps link instead.`
          : "Could not read your GPS pin. You can paste a Google Maps link instead."
      );
    } finally {
      setLocating(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setVenue("");
    setArea("");
    setNote("");
    setMapUrl("");
    setCoords(null);
    setSpendTier("");
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedMap = mapUrl.trim();
    if (trimmedMap && !/^https:\/\/\S+$/i.test(trimmedMap)) {
      setError("Map link must start with https:// (for example a Google Maps share link).");
      return;
    }

    const selectedDest =
      hubOptions.find((d) => d.id === destinationId) ?? hubOptions[0];

    setSubmitting(true);
    try {
      const spotId = await createLiveSpot({
        hostId,
        hostName,
        hostIsLocalGuide,
        title: title.trim() || `${SPOT_CATEGORIES.find((c) => c.id === category)?.label} at ${venue.trim()}`,
        venue: venue.trim(),
        destinationId: selectedDest.id,
        destinationName: selectedDest.title,
        area: area.trim(),
        category,
        spendTier,
        billStyle,
        note: note.trim(),
        mapUrl: trimmedMap || undefined,
        lat: coords?.lat,
        lng: coords?.lng,
        maxSeats,
        timing,
        durationHours,
      });
      resetForm();
      onCreated(spotId);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message.startsWith("{")
            ? "Could not publish your spot right now. Please check your connection and try again."
            : err.message
          : "Could not publish your spot."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            className="relative w-full max-w-xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate/10 max-h-[92vh] overflow-y-auto"
          >
            <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-slate">Share a Live Spot</h3>
                  <p className="text-xs text-slate/65 mt-0.5">
                    Invite verified travellers to join you at a public venue. Auto-closes when time runs out.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-2 rounded-full hover:bg-slate/5 text-slate/70 transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate/70 uppercase tracking-wider">
                  What kind of spot?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {SPOT_CATEGORIES.map((cat) => {
                    const Icon = CATEGORY_ICONS[cat.id];
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={cn(
                          "px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all",
                          active
                            ? "bg-slate border-slate text-white shadow-sm"
                            : "bg-[#F9F8F6] border-slate/10 text-slate/75 hover:border-slate/25"
                        )}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{cat.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Venue & Hub */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="spot-venue" className="text-xs font-bold text-slate/70">
                    Venue / Place Name *
                  </label>
                  <input
                    id="spot-venue"
                    required
                    maxLength={100}
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. Shaka Café"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="spot-hub" className="text-xs font-bold text-slate/70">
                    Destination Hub *
                  </label>
                  <select
                    id="spot-hub"
                    value={destinationId}
                    onChange={(e) => setDestinationId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                  >
                    {hubOptions.map((hub) => (
                      <option key={hub.id} value={hub.id}>
                        {hub.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Headline & Area */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="spot-title" className="text-xs font-bold text-slate/70">
                    Short Headline
                  </label>
                  <input
                    id="spot-title"
                    maxLength={90}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sunset dinner & stories"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="spot-area" className="text-xs font-bold text-slate/70">
                    Area / Street (optional)
                  </label>
                  <input
                    id="spot-area"
                    maxLength={100}
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Tourism Road, General Luna"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                  />
                </div>
              </div>

              {/* Timing, Expiry, Group Size */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate/70 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-ocean" />
                    Status
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#F9F8F6] rounded-xl border border-slate/10">
                    {(
                      [
                        { id: "now", label: "Here Now" },
                        { id: "soon", label: "Soon" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTiming(opt.id)}
                        className={cn(
                          "py-1.5 rounded-lg text-xs font-bold transition-colors",
                          timing === opt.id
                            ? "bg-white text-slate shadow-sm"
                            : "text-slate/60 hover:text-slate"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="spot-duration" className="text-xs font-bold text-slate/70">
                    Auto-close after
                  </label>
                  <select
                    id="spot-duration"
                    value={durationHours}
                    onChange={(e) =>
                      setDurationHours(Number(e.target.value) as 1 | 2 | 4)
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none focus:bg-white focus:border-ocean"
                  >
                    {DURATION_OPTIONS.map((d) => (
                      <option key={d.hours} value={d.hours}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="spot-seats" className="text-xs font-bold text-slate/70 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-ocean" />
                    Max People
                  </label>
                  <input
                    id="spot-seats"
                    type="number"
                    min={2}
                    max={12}
                    value={maxSeats}
                    onChange={(e) =>
                      setMaxSeats(Math.min(12, Math.max(2, Number(e.target.value) || 4)))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none focus:bg-white focus:border-ocean tabular-nums"
                  />
                </div>
              </div>

              {/* Optional Spend Tier & Bill Style (Zero currency figures) */}
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div className="space-y-1.5">
                  <label htmlFor="spot-bill" className="text-xs font-bold text-slate/70">
                    Bill Style
                  </label>
                  <select
                    id="spot-bill"
                    value={billStyle}
                    onChange={(e) => setBillStyle(e.target.value as LiveSpotBillStyle)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none focus:bg-white focus:border-ocean"
                  >
                    {(Object.keys(BILL_STYLE_LABELS) as LiveSpotBillStyle[]).map((style) => (
                      <option key={style} value={style}>
                        {BILL_STYLE_LABELS[style]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="spot-tier" className="text-xs font-bold text-slate/70">
                    Spend Tier (optional)
                  </label>
                  <select
                    id="spot-tier"
                    value={spendTier}
                    onChange={(e) => setSpendTier(e.target.value as SpendTier | "")}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-bold text-slate outline-none focus:bg-white focus:border-ocean"
                  >
                    <option value="">Not specified</option>
                    {SPEND_TIER_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="sm:col-span-2 text-[11px] font-medium text-slate/55">
                  Peer-hosted public meetup only—pay your own tab or split at cost, never commercial ticketed tours.
                </p>
              </div>

              {/* Optional Map Link / GPS pin */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="spot-map" className="text-xs font-bold text-slate/70 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-ocean" />
                    Exact Map Link or Pin (optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleUseGps}
                    disabled={locating}
                    className="text-xs font-bold text-ocean hover:underline inline-flex items-center gap-1 disabled:opacity-50"
                  >
                    {locating ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Navigation className="w-3 h-3" />
                    )}
                    {coords ? "Pin saved" : "Use my current pin"}
                  </button>
                </div>
                <input
                  id="spot-map"
                  maxLength={300}
                  value={mapUrl}
                  onChange={(e) => setMapUrl(e.target.value)}
                  placeholder="https://maps.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-xs font-medium text-slate outline-none focus:bg-white focus:border-ocean"
                />
                {coords && (
                  <p className="text-[11px] font-medium text-emerald-700">
                    Current GPS venue pin attached (visible only to verified members).
                  </p>
                )}
              </div>

              {/* Note */}
              <div className="space-y-1.5">
                <label htmlFor="spot-note" className="text-xs font-bold text-slate/70">
                  Table hint or vibe note (optional)
                </label>
                <textarea
                  id="spot-note"
                  rows={2}
                  maxLength={280}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Sitting near the back garden terrace, good music and plenty of shade."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F9F8F6] border border-slate/10 text-sm font-medium text-slate outline-none focus:bg-white focus:border-ocean resize-none"
                />
              </div>

              {/* Nightlife Safety Reminder */}
              {isNightlife && (
                <div className="p-3.5 rounded-xl bg-ocean/5 border border-ocean/15 flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-ocean shrink-0 mt-0.5" />
                  <p className="text-xs text-slate/80 leading-relaxed">
                    <strong>Evening safety tip:</strong> Keep meetups in public bar/club areas and set an Arrival Timer in your Safety tab before heading home.
                  </p>
                </div>
              )}

              {error && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !venue.trim()}
                className="w-full py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Go Live Now
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
