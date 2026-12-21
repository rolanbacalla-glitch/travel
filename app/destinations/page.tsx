"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  MapPin,
  ArrowRight,
  Filter,
  ChevronDown,
  Globe,
  Waves,
  Mountain,
  TreePine,
  Sparkles,
  Star,
  Droplets,
  Calendar,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { destinations as fallbackDestinations, DESTINATION_HERO_IMAGES } from "@/lib/data";
import {
  destinationHasWaterfallsSummary,
  getDestinationGuideSummary,
  getDestinationSpendTierSummary,
  getDestinationWaterfallNamesSummary,
  SPEND_TIER_OPTIONS,
  type SpendTier,
} from "@/lib/data/destinationGuideSummaries";
import {
  getCachedDestinationsList,
  setCachedDestinationsList,
} from "@/lib/destinations/cache";
import { getFestivalsForDestination } from "@/lib/data/festivals";
import { cn } from "@/lib/utils";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { trackEvent } from "@/lib/analytics";
import { DraftDestinationModal } from "@/components/destinations/DraftDestinationModal";
import { DestinationShelf } from "@/components/destinations/DestinationShelf";
import {
  findDestinationTypoSuggestions,
  matchesFieldsFuzzy,
} from "@/lib/destinations/fuzzyMatch";

const CATEGORIES = [
  { id: "all", label: "All Vibes", icon: Globe },
  { id: "islands", label: "Beaches & Islands", icon: Waves },
  { id: "waterfalls", label: "Waterfalls", icon: Droplets },
  { id: "festivals", label: "Festival Hubs", icon: Calendar },
  { id: "mountains", label: "Mountains", icon: Mountain },
  { id: "jungles", label: "Jungles & Rivers", icon: TreePine },
  { id: "cities", label: "Cities & Heritage", icon: MapPin },
];

const MACRO_REGIONS = ["all", "Luzon", "Palawan", "Visayas", "Mindanao"] as const;
type MacroRegion = (typeof MACRO_REGIONS)[number];

const INITIAL_GRID_COUNT = 12;
const GRID_LOAD_STEP = 12;

interface CuratedShelfConfig {
  id: string;
  title: string;
  subtitle: string;
  ids: string[];
  action?: {
    label: string;
    category?: string;
    region?: MacroRegion;
    vibe?: string;
  };
}

const CURATED_SHELVES: CuratedShelfConfig[] = [
  {
    id: "first-time-solo",
    title: "Best for First-Time Solo Travellers",
    subtitle: "Easy transport, welcoming local hosts, and naturally social towns.",
    ids: ["siargao", "el-nido", "boracay", "cebu", "dumaguete", "iloilo"],
    action: { label: "Browse all", region: "all", category: "all" },
  },
  {
    id: "waterfalls-and-cascades",
    title: "Waterfalls & Rainforest Cascades",
    subtitle: "Emerald canyons, tiered jungle pools, and refreshing overland swims.",
    ids: ["iligan", "biliran", "cebu", "siquijor", "samar", "hinatuan", "siargao", "camiguin"],
    action: { label: "All waterfalls", category: "waterfalls" },
  },
  {
    id: "surf-reefs-sandbars",
    title: "Surf, Reefs & Sandbars",
    subtitle: "Mellow breaks, clear turtle reefs, and quiet white-sand bays.",
    ids: ["la-union", "baler", "romblon", "caramoan", "malapascua", "bantayan", "port-barton", "balabac"],
    action: { label: "All islands", category: "islands" },
  },
  {
    id: "cool-highlands-volcanoes",
    title: "Cool Highlands, Cliffs & Volcanoes",
    subtitle: "Misty rice terraces, green Pacific headlands, and volcanic lookouts.",
    ids: ["banaue", "sagada", "baguio", "batanes", "catanduanes", "legazpi", "tagaytay", "bukidnon"],
    action: { label: "All mountains", category: "mountains" },
  },
  {
    id: "weekend-from-manila",
    title: "Easy Weekend Hops from Manila",
    subtitle: "Skip domestic flights — reach these by bus, ferry, or short road trip.",
    ids: ["tagaytay", "la-union", "puerto-galera", "baler", "hundred-islands", "pinatubo"],
    action: { label: "All Luzon", region: "Luzon" },
  },
];

function getMacroRegion(region?: string): Exclude<MacroRegion, "all"> {
  const r = (region || "").toLowerCase();
  if (r.includes("palawan")) return "Palawan";
  if (r.includes("visayas")) return "Visayas";
  if (r.includes("mindanao")) return "Mindanao";
  return "Luzon";
}

export default function DestinationsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [sortBy, setSortBy] = useState("popularity");
  const [sortOpen, setSortOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const [dbDestinations, setDbDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [draftModalOpen, setDraftModalOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState("");

  const openDraftModal = (query: string) => {
    setDraftQuery(query.trim());
    setSearchFocused(false);
    setDraftModalOpen(true);
  };

  useEffect(() => {
    const cached = getCachedDestinationsList();
    if (cached && cached.length > 0) {
      setDbDestinations(cached);
      setLoading(false);
    }

    const fetchDestinations = async () => {
      try {
        if (!db) throw new Error("DB not ready");
        const querySnapshot = await getDocs(collection(db, "destinations"));
        const data: any[] = [];
        const staleImageSignatures = [
          "1540979388789-6cee28a1cdc9",
          "pexels-photo-20788066",
          "1516690561799-46d8f74f9abf",
        ];
        querySnapshot.forEach((doc) => {
          const remote = doc.data();
          const fallback = fallbackDestinations.find((d) => d.id === doc.id);
          const hasStaleImg =
            typeof remote.image === "string" &&
            staleImageSignatures.some((sig) => remote.image.includes(sig));
          data.push({
            id: doc.id,
            ...remote,
            image: hasStaleImg && fallback ? fallback.image : remote.image,
          });
        });
        setDbDestinations(data);
        setCachedDestinationsList(data);
      } catch (error) {
        if (!cached) {
          console.warn("Failed to fetch destinations from Firebase. Falling back to static data.");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDestinations();
  }, []);

  const activeDestinations = React.useMemo(() => {
    if (dbDestinations.length === 0) return fallbackDestinations;
    const merged = new Map<string, any>();
    for (const curated of fallbackDestinations) {
      merged.set(curated.id, curated);
    }
    for (const remote of dbDestinations) {
      const base = merged.get(remote.id);
      merged.set(remote.id, base ? { ...base, ...remote } : remote);
    }
    return Array.from(merged.values());
  }, [dbDestinations]);

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  const SORT_OPTIONS = [
    { id: "popularity", label: "Popularity" },
    { id: "top-rated", label: "Top Rated" },
    { id: "name-az", label: "A – Z" },
  ];

  const VIBES = ["Social", "Tranquil", "Adventurous", "Urban", "Mystic", "Historic"];

  const [activeRegion, setActiveRegion] = useState<MacroRegion>("all");
  const [activeVibe, setActiveVibe] = useState("all");
  const [activeSpendTier, setActiveSpendTier] = useState<SpendTier | "all">("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_GRID_COUNT);
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const activeSortLabel = SORT_OPTIONS.find(o => o.id === sortBy)?.label ?? "Popularity";

  useEffect(() => {
    setVisibleCount(INITIAL_GRID_COUNT);
  }, [searchQuery, activeCategory, activeRegion, activeVibe, activeSpendTier, sortBy]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % DESTINATION_HERO_IMAGES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) {
        setSortOpen(false);
      }
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const getDestinationSearchableFields = (dest: any): (string | undefined)[] => {
    const categoryLabel =
      CATEGORIES.find((c) => c.id === (dest.tag || "").toLowerCase())?.label ?? "";
    const guide = getDestinationGuideSummary(dest.id);
    const waterfallNames = getDestinationWaterfallNamesSummary(dest.id);
    const festivalNames = getFestivalsForDestination(dest.id).flatMap((f) => [
      f.name,
      f.monthLabel,
      f.category,
    ]);
    const landmarkNames = guide?.landmarkNames ?? [];
    return [
      dest.title,
      dest.id?.replace(/-/g, " "),
      dest.subtitle,
      dest.tagline,
      dest.description,
      dest.tag,
      categoryLabel,
      dest.region,
      dest.vibe,
      destinationHasWaterfallsSummary(dest.id) ? "waterfall waterfalls falls" : "",
      ...waterfallNames,
      ...festivalNames,
      ...landmarkNames,
    ];
  };

  const countryOverview = activeDestinations.find((d) => d.id === "philippines");
  const phDestinations = activeDestinations.filter((d) => d.id !== "philippines");

  const exactQueryMatches = normalizedQuery
    ? activeDestinations.filter((dest) =>
        matchesFieldsFuzzy(normalizedQuery, getDestinationSearchableFields(dest)).exact
      )
    : phDestinations;

  const typoSuggestions =
    normalizedQuery && exactQueryMatches.length === 0
      ? findDestinationTypoSuggestions(searchQuery, activeDestinations, 3)
      : [];

  const isUsingTypoFallback = normalizedQuery.length > 0 && exactQueryMatches.length === 0 && typoSuggestions.length > 0;
  const allQueryMatches = isUsingTypoFallback
    ? typoSuggestions.map((s) => s.destination)
    : exactQueryMatches;

  const filteredDestinations = allQueryMatches
    .filter((dest) => {
      const matchesCategory =
        activeCategory === "all" ||
        (activeCategory === "waterfalls" && destinationHasWaterfallsSummary(dest.id)) ||
        (activeCategory === "festivals" && getFestivalsForDestination(dest.id).length > 0) ||
        (dest.tag && dest.tag.toLowerCase() === activeCategory.toLowerCase());
      const matchesRegion = activeRegion === "all" || getMacroRegion(dest.region) === activeRegion;
      const matchesVibe = activeVibe === "all" || (dest.vibe && dest.vibe.toLowerCase().includes(activeVibe.toLowerCase()));
      const matchesTier = activeSpendTier === "all" || getDestinationSpendTierSummary(dest.id) === activeSpendTier;
      return matchesCategory && matchesRegion && matchesVibe && matchesTier;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "top-rated": return b.rating - a.rating;
        case "name-az": return a.title.localeCompare(b.title);
        default: return b.reviews - a.reviews; // popularity
      }
    });

  const isDefaultBrowse =
    !normalizedQuery &&
    activeCategory === "all" &&
    activeRegion === "all" &&
    activeVibe === "all" &&
    activeSpendTier === "all";

  const displayedDestinations = isDefaultBrowse
    ? filteredDestinations.slice(0, visibleCount)
    : filteredDestinations.slice(0, Math.max(visibleCount, 24));
  const remainingCount = Math.max(0, filteredDestinations.length - displayedDestinations.length);

  const liveSearchMatches = normalizedQuery ? allQueryMatches.slice(0, 5) : [];

  const applyShelfShortcut = (action: NonNullable<CuratedShelfConfig["action"]>) => {
    setActiveCategory(action.category ?? "all");
    setActiveRegion(action.region ?? "all");
    setActiveVibe(action.vibe ?? "all");
    setActiveSpendTier("all");
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToResults = () => {
    if (normalizedQuery && filteredDestinations.length === 0 && allQueryMatches.length > 0) {
      setActiveCategory("all");
      setActiveRegion("all");
      setActiveVibe("all");
      setActiveSpendTier("all");
    }
    setSearchFocused(false);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (normalizedQuery) {
      trackEvent("destination_search", {
        query: normalizedQuery.slice(0, 80),
        results_count: allQueryMatches.length,
        source: "submit",
      });
    }
    scrollToResults();
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        isScrolled={isScrolled}
        navLinks={navLinks}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />

      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />

      <main>
        {/* Hero Section */}
        <section className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-slate">
          {/* Background image slider */}
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <div className="relative w-full h-full overflow-hidden">
              <AnimatePresence initial={false}>
                <motion.div
                  key={DESTINATION_HERO_IMAGES[currentImageIndex]}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  className="absolute inset-0"
                >
                  <Image
                    src={DESTINATION_HERO_IMAGES[currentImageIndex]}
                    alt="Destination"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-b from-slate/80 via-slate/40 to-slate/90 z-10" />
              <div className="absolute inset-0 bg-black/20 z-10" />
            </div>
            {/* Bottom wave fade */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-20" />
          </div>

          <div className="relative z-30 max-w-5xl mx-auto px-6 text-center pt-28 sm:pt-32 pb-20">
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-lagoon-light text-xs sm:text-sm font-semibold tracking-widest uppercase mb-5 sm:mb-7"
            >
              Philippines Solo Explorer · Waterfalls, Islands &amp; Festivals
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[42px] sm:text-5xl lg:text-[64px] font-bold text-white mb-6 leading-[1.1] tracking-tight drop-shadow-sm [text-wrap:balance]"
            >
              Find your
              <span className="block font-script font-normal tracking-normal text-lagoon-light text-[60px] sm:text-[78px] lg:text-[96px] leading-[1.08] mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                paradise.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
            >
              Explore curated destinations across the Philippines — selected for solo safety, easy transport, and friendly local hosts.
            </motion.p>

            <motion.div
              ref={searchContainerRef}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="relative max-w-2xl mx-auto z-30"
            >
              <form onSubmit={handleSearchSubmit} className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 sm:pl-6 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 sm:w-5 sm:h-5 text-white/75 group-focus-within:text-lagoon-light transition-colors" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onFocus={() => setSearchFocused(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setSearchFocused(false);
                  }}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search island, waterfall, festival, or region..."
                  aria-label="Search destinations by island, waterfall, festival, region, or vibe"
                  className="w-full bg-white/10 backdrop-blur-md border border-white/25 rounded-full py-4 sm:py-5 pl-11 sm:pl-14 pr-28 sm:pr-44 text-white placeholder:text-white/70 focus:outline-none focus:ring-4 focus:ring-sunset/25 focus:border-sunset/50 transition-all text-sm sm:text-lg font-medium"
                />
                <div className="absolute inset-y-1.5 sm:inset-y-2 right-1.5 sm:right-2 flex items-center gap-1 sm:gap-1.5">
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="p-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="h-full px-4 sm:px-6 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-lg"
                  >
                    <span>Search</span>
                    <ArrowRight className="w-4 h-4 hidden sm:block" />
                  </button>
                </div>
              </form>

              {/* Live Instant Search Suggestions */}
              <AnimatePresence>
                {searchFocused && normalizedQuery.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 right-0 mt-3 bg-white rounded-2xl shadow-2xl border border-slate/10 overflow-hidden text-left z-40"
                  >
                    {liveSearchMatches.length > 0 ? (
                      <>
                        {isUsingTypoFallback && (
                          <div className="px-5 py-2.5 bg-ocean/5 border-b border-ocean/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-slate/75">
                              Showing closest match for &ldquo;{searchQuery.trim()}&rdquo; — did you mean{" "}
                              <button
                                type="button"
                                onClick={() => setSearchQuery(typoSuggestions[0].label)}
                                className="font-bold text-ocean hover:underline"
                              >
                                {typoSuggestions[0].label}
                              </button>
                              ?
                            </span>
                            {searchQuery.trim().length >= 2 && (
                              <button
                                type="button"
                                onClick={() => openDraftModal(searchQuery)}
                                className="font-bold text-sunset hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                              >
                                <Sparkles className="w-3 h-3" />
                                Draft instead
                              </button>
                            )}
                          </div>
                        )}
                        <div className="divide-y divide-slate/5">
                          {liveSearchMatches.map((dest) => (
                            <Link
                              key={dest.id}
                              href={`/destinations/${dest.id}`}
                              onClick={() => {
                                trackEvent("destination_search", {
                                  query: normalizedQuery.slice(0, 80),
                                  results_count: allQueryMatches.length,
                                  selected_id: String(dest.id),
                                  source: isUsingTypoFallback ? "typo_suggestion" : "suggestion",
                                });
                                setSearchFocused(false);
                              }}
                              className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate/[0.03] transition-colors group"
                            >
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-slate/10">
                                <Image
                                  src={dest.image}
                                  alt={dest.title}
                                  fill
                                  sizes="48px"
                                  referrerPolicy="no-referrer"
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="font-bold text-slate text-sm truncate group-hover:text-sunset transition-colors">
                                  {dest.title}
                                </p>
                                <p className="text-xs text-slate/60 truncate">
                                  {dest.region} · {dest.vibe}
                                </p>
                              </div>
                              {typeof dest.rating === "number" && (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate/75 tabular-nums shrink-0">
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />
                                  {dest.rating.toFixed(1)}
                                </span>
                              )}
                            </Link>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={scrollToResults}
                          className="w-full px-5 py-3 bg-slate/[0.03] hover:bg-slate/[0.06] text-xs font-bold text-sunset flex items-center justify-between transition-colors border-t border-slate/10"
                        >
                          <span>
                            View all matches for &ldquo;
                            {isUsingTypoFallback ? typoSuggestions[0].label : searchQuery.trim()}&rdquo;
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    ) : (
                      <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <p className="text-sm text-slate/70">
                          No destinations matching <span className="font-semibold text-slate">&ldquo;{searchQuery.trim()}&rdquo;</span>
                        </p>
                        <div className="flex items-center gap-3 shrink-0">
                          {searchQuery.trim().length >= 2 && (
                            <button
                              type="button"
                              onClick={() => openDraftModal(searchQuery)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sunset hover:bg-sunset-dark text-white text-xs font-bold transition-colors whitespace-nowrap"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              Draft &amp; request
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setSearchQuery("")}
                            className="text-xs font-bold text-slate/60 hover:text-slate hover:underline shrink-0"
                          >
                            Clear
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          {/* Bottom wave fade */}
          <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-background to-transparent z-20 pointer-events-none" />
        </section>

        {/* Filters & Grid */}
        <div ref={resultsRef} className="max-w-7xl mx-auto px-6 pt-8 pb-32 scroll-mt-24">
          {normalizedQuery && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate/10">
              <p className="text-sm font-medium text-slate/75">
                {isUsingTypoFallback ? (
                  <>
                    Showing closest match for{" "}
                    <span className="font-bold text-slate">&ldquo;{searchQuery.trim()}&rdquo;</span>
                    {" — did you mean "}
                    <button
                      type="button"
                      onClick={() => setSearchQuery(typoSuggestions[0].label)}
                      className="font-bold text-ocean hover:underline"
                    >
                      {typoSuggestions[0].label}
                    </button>
                    ?
                  </>
                ) : (
                  <>
                    Matches for{" "}
                    <span className="font-bold text-slate">&ldquo;{searchQuery.trim()}&rdquo;</span>
                  </>
                )}
              </p>
              <div className="flex items-center gap-4">
                {isUsingTypoFallback && searchQuery.trim().length >= 2 && (
                  <button
                    type="button"
                    onClick={() => openDraftModal(searchQuery)}
                    className="text-xs font-bold text-ocean hover:underline inline-flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Draft &ldquo;{searchQuery.trim()}&rdquo; instead
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="text-xs font-bold text-sunset hover:underline"
                >
                  Clear search
                </button>
              </div>
            </div>
          )}
          {/* Start-here country overview strip + curated shelves (default discovery mode only) */}
          {isDefaultBrowse && countryOverview && (
            <Link
              href={`/destinations/${countryOverview.id}`}
              className="group mb-14 flex flex-col sm:flex-row sm:items-center gap-5 p-4 sm:p-5 rounded-2xl bg-white border border-slate/10 shadow-sm hover:shadow-lg hover:border-ocean/25 transition-all"
            >
              <div className="relative w-full sm:w-44 aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden shrink-0 bg-slate">
                <Image
                  src={countryOverview.image}
                  alt={countryOverview.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 176px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-widest text-ocean">
                  New to the Philippines?
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-slate tracking-tight mt-1">
                  Start with the full archipelago route guide
                </h2>
                <p className="text-sm text-slate/65 font-medium mt-1 leading-relaxed max-w-2xl">
                  Compare Luzon, Palawan, Visayas, and Mindanao loops, dry seasons, ferry hubs, and solo pacing before picking your stops.
                </p>
              </div>
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ocean shrink-0 sm:pr-2 group-hover:translate-x-1 transition-transform">
                Read Guide <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          )}

          {isDefaultBrowse && (
            <div className="space-y-14 mb-20">
              {CURATED_SHELVES.map((shelf) => {
                const shelfItems = shelf.ids
                  .map((id) => phDestinations.find((d) => d.id === id))
                  .filter((d): d is NonNullable<typeof d> => Boolean(d));
                return (
                  <DestinationShelf
                    key={shelf.id}
                    title={shelf.title}
                    subtitle={shelf.subtitle}
                    items={shelfItems}
                    onSeeAll={
                      shelf.action
                        ? () => applyShelfShortcut(shelf.action!)
                        : undefined
                    }
                    seeAllLabel={shelf.action?.label}
                  />
                );
              })}
            </div>
          )}

          {/* Full Directory Header + Controls */}
          <div ref={gridRef} className="scroll-mt-28">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 pb-4 border-b border-slate/10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-ocean">
                  Full Directory
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate mt-1">
                  {activeRegion !== "all"
                    ? `${activeRegion} Destinations`
                    : activeCategory !== "all"
                      ? CATEGORIES.find((c) => c.id === activeCategory)?.label ?? "Destinations"
                      : "Browse All Destinations"}
                </h2>
              </div>
            </div>

            {/* Region Quick-Tabs */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {MACRO_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    setActiveRegion(region);
                    trackEvent("destination_filter", { filter_type: "region", value: region });
                  }}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all border whitespace-nowrap tabular-nums",
                    activeRegion === region
                      ? "bg-ocean border-ocean text-white shadow-md shadow-ocean/20"
                      : "bg-white border-slate/10 text-slate/70 hover:border-ocean/30 hover:text-ocean"
                  )}
                >
                  {region === "all" ? "All Regions" : region}
                </button>
              ))}
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat.id);
                      trackEvent("destination_filter", { filter_type: "category", value: cat.id });
                    }}
                    className={cn(
                      "flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap border",
                      activeCategory === cat.id
                        ? "bg-slate border-slate text-white shadow-lg shadow-slate/15"
                        : "bg-white border-slate/10 text-slate/65 hover:border-slate/25 hover:text-slate"
                    )}
                  >
                    <cat.icon className={cn("w-3.5 h-3.5", activeCategory === cat.id ? "text-lagoon-light" : "")} />
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Filter Dropdown (Vibe & Spend Tier) */}
                <div className="relative" ref={filterRef}>
                  <button
                    type="button"
                    onClick={() => setFilterOpen((v) => !v)}
                    className={cn(
                      "flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-white border text-xs font-bold transition-all",
                      activeVibe !== "all" || activeSpendTier !== "all"
                        ? "border-ocean text-ocean ring-4 ring-ocean/5"
                        : "border-slate/10 text-slate/65 hover:border-slate/25"
                    )}
                  >
                    <Filter className="w-3.5 h-3.5" />
                    <span>More Filters</span>
                    {(activeVibe !== "all" || activeSpendTier !== "all") && (
                      <span className="text-[11px] font-bold text-sunset tabular-nums">
                        ({[activeVibe !== "all", activeSpendTier !== "all"].filter(Boolean).length})
                      </span>
                    )}
                  </button>

                  <AnimatePresence>
                    {filterOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 md:left-auto md:right-0 mt-2 w-[min(18rem,calc(100vw-3rem))] bg-white rounded-2xl shadow-2xl border border-slate/10 p-5 sm:p-6 z-50"
                      >
                        <div className="space-y-6">
                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-bold uppercase tracking-widest text-slate/65">Vibe</span>
                              {activeVibe !== "all" && (
                                <button type="button" onClick={() => setActiveVibe("all")} className="text-xs text-sunset font-bold uppercase hover:underline">Clear</button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {VIBES.map(vibe => (
                                <button
                                  key={vibe}
                                  type="button"
                                  onClick={() => {
                                    const nextVibe = activeVibe === vibe ? "all" : vibe;
                                    setActiveVibe(nextVibe);
                                    trackEvent("destination_filter", { filter_type: "vibe", value: nextVibe });
                                  }}
                                  className={cn(
                                    "px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all",
                                    activeVibe === vibe
                                      ? "bg-ocean text-white"
                                      : "bg-ocean/5 text-ocean/70 hover:bg-ocean/10"
                                  )}
                                >
                                  {vibe}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div>
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-bold uppercase tracking-widest text-slate/65">Spend Tier</span>
                              {activeSpendTier !== "all" && (
                                <button type="button" onClick={() => setActiveSpendTier("all")} className="text-xs text-sunset font-bold uppercase hover:underline">Clear</button>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {SPEND_TIER_OPTIONS.map((tier) => (
                                <button
                                  key={tier}
                                  type="button"
                                  onClick={() => {
                                    const nextTier = activeSpendTier === tier ? "all" : tier;
                                    setActiveSpendTier(nextTier);
                                    trackEvent("destination_filter", { filter_type: "spend_tier", value: nextTier });
                                  }}
                                  className={cn(
                                    "px-3 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all",
                                    activeSpendTier === tier
                                      ? "bg-slate text-white"
                                      : "bg-slate/5 text-slate/65 hover:bg-slate/10"
                                  )}
                                >
                                  {tier}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sort Dropdown */}
                <div className="relative" ref={sortRef}>
                  <button
                    type="button"
                    onClick={() => setSortOpen((v) => !v)}
                    className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-full bg-white border border-slate/10 text-xs font-bold text-slate shadow-sm hover:border-slate/25 transition-all"
                  >
                    <span className="text-xs font-bold uppercase tracking-widest text-slate/65 mr-1">Sort:</span>
                    {activeSortLabel}
                    <ChevronDown className={`w-4 h-4 text-ocean transition-transform duration-200 ${sortOpen ? "rotate-180" : ""}`} />
                  </button>

                  <AnimatePresence>
                    {sortOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 md:left-auto md:right-0 mt-2 w-52 max-w-[calc(100vw-3rem)] bg-white rounded-2xl shadow-2xl border border-slate/10 overflow-hidden z-50"
                      >
                        {SORT_OPTIONS.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => { setSortBy(opt.id); setSortOpen(false); }}
                            className={`w-full text-left px-5 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${sortBy === opt.id
                                ? "bg-slate text-white"
                                : "text-slate/60 hover:bg-slate/5 hover:text-slate"
                              }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Active Filter Chips Clear Bar */}
            {!isDefaultBrowse && !normalizedQuery && (
              <div className="flex flex-wrap items-center gap-2 mb-8">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("all");
                    setActiveRegion("all");
                    setActiveVibe("all");
                    setActiveSpendTier("all");
                  }}
                  className="text-xs font-bold text-sunset hover:underline inline-flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset all filters
                </button>
              </div>
            )}
          </div>

          {/* Grid */}
          <motion.div
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
          >
            <AnimatePresence mode="popLayout">
              {displayedDestinations.map((dest) => {
                const idealStay = getDestinationGuideSummary(dest.id)?.idealStay;
                const spendTier = getDestinationSpendTierSummary(dest.id);
                return (
                <motion.div
                  key={dest.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{
                    duration: 0.4,
                    ease: [0.23, 1, 0.32, 1],
                    opacity: { duration: 0.2 }
                  }}
                  className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden shadow-2xl"
                >
                  <Link
                    href={`/destinations/${dest.id}`}
                    className="group block w-full h-full focus-ring"
                  >
                    <Image
                      src={dest.image}
                      alt={dest.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-1000 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate/90 via-slate/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

                    <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                      <span className="px-3.5 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold text-white uppercase tracking-wider border border-white/25">
                        {dest.tag}
                      </span>
                      <span className="px-3 py-1.5 bg-slate/45 backdrop-blur-md rounded-full text-xs font-semibold text-white/95 border border-white/15">
                        {spendTier}
                      </span>
                    </div>

                    <div className="absolute bottom-6 left-6 right-6 text-left">
                      <div className="flex items-center gap-2 mb-2.5 text-xs font-semibold text-white/85">
                        <span>{dest.region}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-lagoon-light">{dest.vibe}</span>
                      </div>

                      <h3 className="text-2xl font-bold tracking-tight text-white mb-1.5 leading-tight">
                        {dest.title}
                      </h3>
                      <p className="text-white/80 text-sm font-medium line-clamp-1 mb-4">
                        {dest.tagline}
                      </p>

                      <div className="flex items-center justify-between pt-3.5 border-t border-white/15">
                        <span className="text-sm font-semibold text-white/95 inline-flex items-center gap-1.5 tabular-nums">
                          {typeof dest.rating === "number" && (
                            <>
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                              <span>{dest.rating.toFixed(1)}</span>
                            </>
                          )}
                          {idealStay && (
                            <>
                              {typeof dest.rating === "number" && (
                                <span className="text-white/40" aria-hidden="true">·</span>
                              )}
                              <span className="text-white/85 font-medium">{idealStay}</span>
                            </>
                          )}
                        </span>
                        <span className="text-xs font-bold text-lagoon-light uppercase tracking-wider flex items-center gap-1.5 group-hover:translate-x-1 transition-transform">
                          View Hub <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>

          {/* Progressive Load More / Collapse */}
          {filteredDestinations.length > INITIAL_GRID_COUNT && (
            <div className="mt-14 flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-3">
                {remainingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + GRID_LOAD_STEP)}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-slate hover:bg-ocean text-white font-bold text-xs uppercase tracking-widest transition-colors shadow-lg focus-ring"
                  >
                    Show more destinations
                    <ChevronDown className="w-4 h-4" />
                  </button>
                )}
                {visibleCount > INITIAL_GRID_COUNT && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleCount(INITIAL_GRID_COUNT);
                      gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-slate/15 text-slate/70 hover:text-slate hover:border-slate/30 font-bold text-xs uppercase tracking-widest transition-colors focus-ring"
                  >
                    Show fewer
                  </button>
                )}
              </div>
            </div>
          )}

          {filteredDestinations.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-24 text-center"
            >
              <div className="w-20 h-20 bg-slate/5 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-slate/40" />
              </div>
              <h2 className="text-2xl font-bold text-slate mb-3">No matching hubs found.</h2>
              <p className="text-slate/70 font-medium text-base max-w-md mx-auto">
                {searchQuery.trim().length >= 2
                  ? "This place is not in our curated directory yet. Generate a draft preview or send it to our team."
                  : "Try adjusting your filters or search query."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                {searchQuery.trim().length >= 2 && (
                  <button
                    type="button"
                    onClick={() => openDraftModal(searchQuery)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sunset hover:bg-sunset-dark text-white font-bold text-xs uppercase tracking-wider transition-colors shadow-lg"
                  >
                    <Sparkles className="w-4 h-4" />
                    Draft guide for &ldquo;{searchQuery.trim()}&rdquo;
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => { setSearchQuery(""); setActiveCategory("all"); setActiveRegion("all"); setActiveVibe("all"); setActiveSpendTier("all"); }}
                  className="text-sunset font-bold uppercase tracking-wider text-xs hover:underline px-3 py-2"
                >
                  Clear all filters
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      <DraftDestinationModal
        isOpen={draftModalOpen}
        initialQuery={draftQuery}
        onClose={() => setDraftModalOpen(false)}
      />

      <Footer />
    </div>
  );
}
