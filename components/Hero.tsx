"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import { Search, ChevronRight, Pause, Play } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface HeroVideoChapter {
  id: string;
  number: string;
  label: string;
  src: string;
  poster: string;
  alt: string;
}

const HERO_VIDEO_PLAYLIST: HeroVideoChapter[] = [
  {
    id: "solo",
    number: "01",
    label: "Solo Travellers",
    src: "/videos/hero-solo.mp4",
    poster: "/videos/hero-solo-poster.jpg",
    alt: "Solo traveller overlooking coastal cliffs and walking along a golden sunset beach",
  },
  {
    id: "local-kin",
    number: "02",
    label: "Meet Local Hosts",
    src: "/videos/hero-local-kin.mp4",
    poster: "/videos/hero-local-kin-poster.jpg",
    alt: "Traveller meeting and connecting warmly with local hosts over coffee and a shared meal",
  },
  {
    id: "crew",
    number: "03",
    label: "Travelling with Crews",
    src: "/videos/hero-crew.mp4",
    poster: "/videos/hero-crew-poster.jpg",
    alt: "Group of travellers laughing on a boat, gathering by a campfire, and walking at sunset",
  },
  {
    id: "together",
    number: "04",
    label: "Sunset Together",
    src: "/videos/hero-loop.mp4",
    poster: "/videos/hero-poster.jpg",
    alt: "Solo travellers celebrating together on a sunset beach",
  },
];

export function Hero() {
  const slotRefs = useRef<[HTMLVideoElement | null, HTMLVideoElement | null]>([
    null,
    null,
  ]);

  // Always start at index 0 (Solo Travellers) whenever the Hero mounts
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [slotPlaylistIdx, setSlotPlaylistIdx] = useState<[number, number]>([
    0, 1,
  ]);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  const isPausedRef = useRef(false);
  const activeSlotRef = useRef<0 | 1>(0);
  const activeIndexRef = useRef(0);
  const slotPlaylistIdxRef = useRef<[number, number]>([0, 1]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    activeSlotRef.current = activeSlot;
  }, [activeSlot]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    slotPlaylistIdxRef.current = slotPlaylistIdx;
  }, [slotPlaylistIdx]);

  // Respect prefers-reduced-motion and kick off Video 01 on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setUseStaticFallback(true);
      return;
    }

    const firstVideo = slotRefs.current[0];
    if (firstVideo) {
      firstVideo.currentTime = 0;
      firstVideo.play().catch(() => {
        setIsPaused(true);
      });
    }
  }, []);

  // Preload the next sequential video into the standby slot after the 700ms crossfade completes
  useEffect(() => {
    if (useStaticFallback) return;
    const standbySlot: 0 | 1 = activeSlot === 0 ? 1 : 0;
    const nextIndex = (activeIndex + 1) % HERO_VIDEO_PLAYLIST.length;

    const timer = window.setTimeout(() => {
      setSlotPlaylistIdx((prev) => {
        if (prev[standbySlot] === nextIndex) return prev;
        const updated: [number, number] = [prev[0], prev[1]];
        updated[standbySlot] = nextIndex;
        return updated;
      });
    }, 750);

    return () => window.clearTimeout(timer);
  }, [activeIndex, activeSlot, useStaticFallback]);

  const switchToIndex = useCallback((targetIndex: number) => {
    const currentSlot = activeSlotRef.current;
    const nextSlot: 0 | 1 = currentSlot === 0 ? 1 : 0;
    const outgoingVideo = slotRefs.current[currentSlot];
    const incomingVideo = slotRefs.current[nextSlot];

    // Update standby slot source if it doesn't already hold targetIndex
    const alreadyLoaded = slotPlaylistIdxRef.current[nextSlot] === targetIndex;
    if (!alreadyLoaded) {
      setSlotPlaylistIdx((prev) => {
        const updated: [number, number] = [prev[0], prev[1]];
        updated[nextSlot] = targetIndex;
        return updated;
      });
    }

    setActiveIndex(targetIndex);
    setActiveSlot(nextSlot);
    setProgress(0);

    const startIncoming = () => {
      const vid = slotRefs.current[nextSlot];
      if (!vid) return;
      try {
        vid.currentTime = 0;
      } catch {
        // Ignore seek error before metadata loads
      }
      if (!isPausedRef.current) {
        vid.play().catch(() => {
          setIsPaused(true);
        });
      }
    };

    if (incomingVideo && alreadyLoaded && incomingVideo.readyState >= 2) {
      startIncoming();
    } else {
      requestAnimationFrame(() => {
        const vid = slotRefs.current[nextSlot];
        if (!vid) return;
        vid.load();
        const onReady = () => {
          vid.removeEventListener("canplay", onReady);
          startIncoming();
        };
        vid.addEventListener("canplay", onReady);
      });
    }

    // Pause outgoing video after crossfade finishes
    if (outgoingVideo) {
      window.setTimeout(() => {
        if (activeSlotRef.current !== currentSlot) {
          outgoingVideo.pause();
        }
      }, 750);
    }
  }, []);

  const handleVideoEnded = useCallback(
    (slot: 0 | 1) => {
      if (slot !== activeSlotRef.current) return;
      const nextIndex = (activeIndexRef.current + 1) % HERO_VIDEO_PLAYLIST.length;
      switchToIndex(nextIndex);
    },
    [switchToIndex]
  );

  const handleTimeUpdate = useCallback((slot: 0 | 1) => {
    if (slot !== activeSlotRef.current) return;
    const vid = slotRefs.current[slot];
    if (!vid || !vid.duration || Number.isNaN(vid.duration)) return;
    setProgress(Math.min(100, (vid.currentTime / vid.duration) * 100));
  }, []);

  const togglePlayback = () => {
    const videoEl = slotRefs.current[activeSlot];
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl
        .play()
        .then(() => setIsPaused(false))
        .catch(() => {});
    } else {
      videoEl.pause();
      setIsPaused(true);
    }
  };

  const currentChapter = HERO_VIDEO_PLAYLIST[activeIndex];

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-slate"
    >
      {/* 1. Instant Poster Image (First paint, zero flash, reduced-motion fallback) */}
      <div className="absolute inset-0 z-0">
        <Image
          src={currentChapter.poster}
          alt={currentChapter.alt}
          fill
          priority
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover"
        />
      </div>

      {/* 2. Dual-Buffered Sequential Narrative Video Layers */}
      {!useStaticFallback && (
        <div
          className="absolute inset-0 z-0 overflow-hidden"
          aria-hidden="true"
        >
          {([0, 1] as const).map((slot) => {
            const chapter = HERO_VIDEO_PLAYLIST[slotPlaylistIdx[slot]];
            const isActive = activeSlot === slot;
            return (
              <video
                key={slot}
                ref={(el) => {
                  slotRefs.current[slot] = el;
                }}
                src={chapter.src}
                poster={chapter.poster}
                muted
                playsInline
                preload="auto"
                onCanPlay={(e) => {
                  if (isActive && !isPausedRef.current && e.currentTarget.paused) {
                    e.currentTarget.play().catch(() => {});
                  }
                }}
                onEnded={() => handleVideoEnded(slot)}
                onTimeUpdate={() => handleTimeUpdate(slot)}
                onError={() => {
                  if (isActive) setUseStaticFallback(true);
                }}
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-out ${
                  isActive ? "opacity-100 z-[2]" : "opacity-0 z-[1]"
                }`}
              />
            );
          })}
        </div>
      )}

      {/* 3. Contrast Scrim Overlays */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate/80 via-slate/45 to-slate/90 z-10" />
      <div className="absolute inset-0 bg-black/25 z-10" />

      {/* 4. Hero Content */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 pt-28 pb-32">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
          >
            <p className="text-white/90 text-xs sm:text-sm font-semibold tracking-wide mb-5">
              ID-Checked Before Chat · Built for Solo Travellers
            </p>

            <h1 className="text-[34px] sm:text-5xl lg:text-[60px] font-bold text-white mb-6 leading-[1.12] tracking-tight drop-shadow-sm [text-wrap:balance]">
              Explore solo with confidence,
              <span className="block font-script font-normal tracking-normal text-lagoon-light text-[46px] sm:text-[64px] lg:text-[82px] leading-[1.12] mt-1.5 sm:mt-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                travel with your crew.
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
              Travel on your own schedule, and join a small group when you want company.
              Meet verified travellers on the same dates, connect with trusted local hosts,
              and get 24/7 safety support.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
              <Link
                href="/onboarding"
                onClick={() => trackEvent("hero_cta_click", { cta: "find_your_crew", chapter: currentChapter.id })}
                className="group w-full sm:w-auto px-8 py-4 bg-sunset hover:bg-sunset-dark text-white font-bold rounded-xl shadow-xl transition-all duration-200 active:scale-[0.98] inline-flex items-center justify-center gap-2 text-base whitespace-nowrap shrink-0"
              >
                <span>Find Your Crew</span>
                <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/destinations"
                onClick={() => trackEvent("hero_cta_click", { cta: "explore_destinations", chapter: currentChapter.id })}
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl backdrop-blur-md border border-white/20 transition-all duration-200 text-base whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4 text-white/85" strokeWidth={2} />
                <span>Explore Destinations</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 5. Sequential Narrative Chapter Bar & Accessible Playback Control */}
      {!useStaticFallback && (
        <div className="absolute bottom-5 sm:bottom-6 inset-x-0 z-20 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto flex items-end justify-between gap-3 sm:gap-4">
            {/* Sequential Story Progress Selector */}
            <div className="min-w-0 flex-1">
              <p className="md:hidden text-xs font-semibold text-white/90 mb-2 truncate">
                {currentChapter.number} · {currentChapter.label}
              </p>
              <div
                className="flex items-center gap-2.5 sm:gap-5 overflow-x-auto scrollbar-hide"
                role="tablist"
                aria-label="Hero story chapters"
              >
                {HERO_VIDEO_PLAYLIST.map((chapter, idx) => {
                  const isActive = idx === activeIndex;
                  const isCompleted = idx < activeIndex;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        if (idx !== activeIndex) {
                          trackEvent("hero_chapter_view", { chapter_id: chapter.id, chapter_number: chapter.number });
                          switchToIndex(idx);
                        }
                      }}
                      className="group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset rounded-sm py-1 shrink-0"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors">
                        <span
                          className={`font-mono tabular-nums ${
                            isActive
                              ? "text-lagoon-light"
                              : "text-white/55 group-hover:text-white/85"
                          }`}
                        >
                          {chapter.number}
                        </span>
                        <span
                          className={`hidden md:inline ${
                            isActive
                              ? "text-white"
                              : "text-white/60 group-hover:text-white/90"
                          }`}
                        >
                          {chapter.label}
                        </span>
                      </div>
                      <div className="mt-1.5 h-0.5 w-11 sm:w-20 md:w-28 bg-white/20 overflow-hidden rounded-full">
                        <div
                          className={`h-full transition-[width] duration-150 ${
                            isActive ? "bg-lagoon-light" : "bg-white/75"
                          }`}
                          style={{
                            width: isCompleted
                              ? "100%"
                              : isActive
                                ? `${progress}%`
                                : "0%",
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Pause / Play Control */}
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={
                isPaused ? "Play background video" : "Pause background video"
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/45 hover:bg-black/65 text-white/90 hover:text-white border border-white/15 backdrop-blur-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sunset"
            >
              {isPaused ? (
                <Play className="w-3.5 h-3.5" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {isPaused ? "Play" : "Pause"}
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
