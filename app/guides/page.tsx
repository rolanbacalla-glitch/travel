"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Shield,
  Heart,
  Star,
  ChevronRight,
  Search,
  Calendar,
  Backpack,
  Wifi,
  Phone,
  Droplets,
  Check,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { destinations } from "@/lib/data";
import {
  destinationHasWaterfallsSummary,
  getDestinationGuideSummary,
  getDestinationWaterfallNamesSummary,
} from "@/lib/data/destinationGuideSummaries";
import {
  FESTIVAL_CATEGORIES,
  FESTIVAL_MONTHS,
  PHILIPPINE_FESTIVALS,
  festivalMatchesMonth,
  getFestivalsForDestination,
  type FestivalCategory,
} from "@/lib/data/festivals";
import { matchesFieldsFuzzy } from "@/lib/destinations/fuzzyMatch";
import { cn } from "@/lib/utils";

const PACKING_ESSENTIALS = [
  {
    icon: Backpack,
    title: "Dry Bag",
    desc: "Bring a 20L dry bag to keep your phone and clothes dry on boats and waterfall treks.",
  },
  {
    icon: Wifi,
    title: "eSIM",
    desc: "Use Airalo or a local GOMO / Smart SIM for reliable mobile internet outside hotels.",
  },
  {
    icon: Phone,
    title: "Grab App",
    desc: "Download Grab for safe rides with upfront fares in Manila, Cebu, Davao, and Iloilo.",
  },
  {
    icon: Droplets,
    title: "Reef-Safe Sunscreen",
    desc: "Protect your skin and coral reefs when swimming in lagoons, springs, and beaches.",
  },
];

const GUIDE_TABS = [
  { id: "all", label: "All Destinations" },
  { id: "waterfalls", label: "Waterfalls" },
  { id: "festivals", label: "Festivals & Events" },
  { id: "surf-islands", label: "Surf & Islands" },
  { id: "mountains", label: "Mountains & Caves" },
] as const;

type GuideTabId = (typeof GUIDE_TABS)[number]["id"];

const INITIAL_VISIBLE_GUIDES = 8;

export default function GuidesPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<GuideTabId>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_GUIDES);
  const [selectedMonth, setSelectedMonth] = useState<number>(0);
  const [selectedEventCategory, setSelectedEventCategory] = useState<
    "all" | FestivalCategory
  >("all");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "subscribed" | "error"
  >("idle");

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  const DOCUMENTS_CHECKLIST = [
    "Passport (valid for at least 6 months)",
    "Travel Insurance Policy",
    "Printed return flight tickets",
    "Visa documents (if applicable)",
  ];

  const HEALTH_CHECKLIST = [
    "Basic First Aid Kit",
    "Personal Prescriptions & Meds",
    "Emergency Contacts printed",
    "Reef-safe sunscreen & mosquito repellent",
  ];

  const PACKING_STORAGE_KEY = "travelkin_packing_checklist_v1";

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PACKING_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCheckedItems(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleChecklist = (item: string) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [item]: !prev[item] };
      try {
        window.localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const totalChecklistItems =
    DOCUMENTS_CHECKLIST.length + HEALTH_CHECKLIST.length;
  const completedChecklistCount =
    Object.values(checkedItems).filter(Boolean).length;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_GUIDES);
  }, [searchQuery, activeTab]);

  const enrichedDestinations = useMemo(() => {
    return destinations
      .filter((d) => d.id !== "philippines")
      .map((d) => {
        const fieldGuide = getDestinationGuideSummary(d.id);
        const waterfalls = getDestinationWaterfallNamesSummary(d.id);
        const hasWaterfalls = destinationHasWaterfallsSummary(d.id);
        const festivals = getFestivalsForDestination(d.id);
        const landmarkNames = fieldGuide?.landmarkNames ?? [];
        return {
          ...d,
          idealStay: fieldGuide?.idealStay ?? "3 – 5 days",
          bestMonths: fieldGuide?.bestMonths ?? "Dec – May",
          waterfalls,
          hasWaterfalls,
          festivals,
          landmarkNames,
        };
      });
  }, []);

  const waterfallCount = useMemo(
    () => enrichedDestinations.filter((d) => d.hasWaterfalls).length,
    [enrichedDestinations]
  );

  const festivalDestCount = useMemo(
    () => enrichedDestinations.filter((d) => d.festivals.length > 0).length,
    [enrichedDestinations]
  );

  const filteredDestinations = useMemo(() => {
    const q = searchQuery.trim();
    return enrichedDestinations.filter((d) => {
      const searchableFields = [
        d.title,
        d.subtitle,
        d.tagline,
        d.description,
        d.region,
        d.vibe,
        d.tag,
        ...d.waterfalls,
        ...d.landmarkNames,
        ...d.festivals.map((f) => `${f.name} ${f.monthLabel} ${f.category}`),
      ];
      const matchesQuery =
        !q || matchesFieldsFuzzy(q, searchableFields).matched;

      const matchesTab =
        activeTab === "all" ||
        (activeTab === "waterfalls" && d.hasWaterfalls) ||
        (activeTab === "festivals" && d.festivals.length > 0) ||
        (activeTab === "surf-islands" &&
          (d.tag === "islands" || /surf|beach|sandbar|lagoon/i.test(`${d.tagline} ${d.description}`))) ||
        (activeTab === "mountains" &&
          (d.tag === "mountains" || d.tag === "jungles" || /mountain|cave|terrace|volcano/i.test(`${d.tagline} ${d.description}`)));

      return matchesQuery && matchesTab;
    });
  }, [enrichedDestinations, searchQuery, activeTab]);

  const displayedDestinations = filteredDestinations.slice(0, visibleCount);
  const remainingGuides = Math.max(
    0,
    filteredDestinations.length - displayedDestinations.length
  );

  const filteredFestivals = useMemo(() => {
    return PHILIPPINE_FESTIVALS.filter((event) => {
      const matchesMonth = festivalMatchesMonth(event, selectedMonth);
      const matchesCategory =
        selectedEventCategory === "all" ||
        event.category === selectedEventCategory;
      return matchesMonth && matchesCategory;
    });
  }, [selectedMonth, selectedEventCategory]);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setNewsletterStatus("error");
      return;
    }
    setNewsletterStatus("subscribed");
    setNewsletterEmail("");
  };

  return (
    <main className="min-h-screen bg-sand overflow-x-hidden selection:bg-sunset selection:text-white">
      <Navbar
        isScrolled={isScrolled}
        navLinks={navLinks}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />

      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navLinks={navLinks}
      />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate pt-28 pb-16 sm:pt-32 sm:pb-20">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Siargao Coastline"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/55 to-slate/90 z-10" />
          <div className="absolute inset-0 bg-black/25 z-10" />
        </div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-lagoon-light text-xs sm:text-sm font-semibold tracking-widest uppercase mb-5 sm:mb-7"
          >
            Philippines Solo Field Notes · {enrichedDestinations.length} Destinations · {PHILIPPINE_FESTIVALS.length} Annual Events
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-[40px] sm:text-5xl lg:text-[64px] font-bold text-white mb-6 leading-[1.1] tracking-tight drop-shadow-sm [text-wrap:balance]"
          >
            Solo Travel
            <span className="block font-script font-normal tracking-normal text-lagoon-light text-[56px] sm:text-[76px] lg:text-[94px] leading-[1.08] mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
              Essentials.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
          >
            Practical advice for travelling the Philippines on your own — waterfalls, festival seasons, packing checklists, and honest local logistics.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#festivals"
              className="group w-full sm:w-auto px-8 py-4 bg-sunset hover:bg-sunset-dark text-white font-bold rounded-xl shadow-xl transition-all active:scale-95 inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Calendar className="w-5 h-5 shrink-0" />
              <span>Festival &amp; Surf Calendar</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
            </a>
            <a
              href="#directory"
              className="w-full sm:w-auto px-8 py-4 bg-white/10 backdrop-blur-md border border-white/25 text-white font-bold rounded-xl hover:bg-white/20 transition-all inline-flex items-center justify-center whitespace-nowrap"
            >
              Browse Waterfall &amp; Island Guides
            </a>
            <a
              href="#checklist"
              className="w-full sm:w-auto px-7 py-4 text-white/85 hover:text-white font-semibold transition-colors inline-flex items-center justify-center whitespace-nowrap"
            >
              Packing Checklist
            </a>
          </motion.div>
        </div>
      </section>

      {/* Month-by-Month Philippine Festival & Surf Calendar */}
      <section
        id="festivals"
        className="py-20 sm:py-24 px-6 bg-white border-b border-slate/10 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-sunset">
                Seasonal Planning
              </p>
              <h2 className="text-3xl sm:text-5xl font-bold text-slate tracking-tight leading-tight [text-wrap:balance]">
                Philippine Festival &amp; Surf Calendar
              </h2>
              <p className="text-slate-mid text-base sm:text-lg leading-relaxed">
                Time your solo trip around street parades, harvest fiestas, and WSL surf weeks—with advance booking windows and crowd-safety notes built in.
              </p>
            </div>
            <div className="text-sm text-slate/65 font-medium tabular-nums shrink-0">
              Showing{" "}
              <span className="font-bold text-slate">
                {filteredFestivals.length}
              </span>{" "}
              of {PHILIPPINE_FESTIVALS.length} annual events
            </div>
          </div>

          {/* Interactive Month Strip */}
          <div className="space-y-4 mb-10">
            <div
              role="tablist"
              aria-label="Filter festivals by month"
              className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-hide"
            >
              {FESTIVAL_MONTHS.map((m) => {
                const active = selectedMonth === m.number;
                return (
                  <button
                    key={m.number}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedMonth(m.number)}
                    className={cn(
                      "px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0",
                      active
                        ? "bg-slate text-white"
                        : "bg-sand text-slate/70 hover:text-slate hover:bg-slate/10"
                    )}
                  >
                    {m.short}
                  </button>
                );
              })}
            </div>

            {/* Event Category Filter */}
            <div className="flex flex-wrap items-center gap-2">
              {FESTIVAL_CATEGORIES.map((category) => {
                const active = selectedEventCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedEventCategory(category)}
                    className={cn(
                      "px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border",
                      active
                        ? "bg-ocean border-ocean text-white"
                        : "bg-white border-slate/15 text-slate/70 hover:border-ocean/40 hover:text-ocean"
                    )}
                  >
                    {category === "all" ? "All Event Types" : category}
                  </button>
                );
              })}

              {(selectedMonth !== 0 || selectedEventCategory !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth(0);
                    setSelectedEventCategory("all");
                  }}
                  className="px-2 py-2 text-xs font-semibold text-sunset hover:underline whitespace-nowrap"
                >
                  Reset calendar
                </button>
              )}
            </div>
          </div>

          {/* Festival Editorial List */}
          {filteredFestivals.length > 0 ? (
            <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
              {filteredFestivals.map((event) => (
                <article
                  key={event.id}
                  className="py-7 sm:py-8 grid lg:grid-cols-12 gap-5 lg:gap-8 items-start"
                >
                  <div className="lg:col-span-3 space-y-1">
                    <p className="text-sm font-bold text-sunset tabular-nums">
                      {event.monthLabel}
                    </p>
                    <p className="text-xs font-medium text-slate/65">
                      {event.typicalTiming}
                    </p>
                    <p className="text-xs text-slate/60 pt-1">
                      {event.location}
                    </p>
                  </div>

                  <div className="lg:col-span-6 space-y-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h3 className="text-xl font-bold text-slate">
                        {event.name}
                      </h3>
                      <span className="text-xs font-medium text-slate/60">
                        {event.category} ·{" "}
                        <span
                          className={
                            event.crowdLevel === "Mega Crowd"
                              ? "font-semibold text-sunset"
                              : "font-semibold text-ocean"
                          }
                        >
                          {event.crowdLevel}
                        </span>
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-slate/75 leading-relaxed">
                      {event.summary}
                    </p>
                    <div className="pt-1 space-y-1.5 text-xs sm:text-sm text-slate/70">
                      <p>
                        <span className="font-semibold text-slate">
                          Solo safety:
                        </span>{" "}
                        {event.soloSafetyTip}
                      </p>
                      <p>
                        <span className="font-semibold text-ocean">
                          Crew tip:
                        </span>{" "}
                        {event.crewTip}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-3">
                    <p className="text-xs font-semibold text-slate/80 lg:text-right">
                      {event.bookingLeadTime}
                    </p>
                    <Link
                      href={`/destinations/${event.destinationId}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-ocean hover:text-sunset transition-colors whitespace-nowrap"
                    >
                      <span>Open Destination Guide</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="py-14 text-center border-t border-b border-slate/10 space-y-3">
              <p className="text-base font-semibold text-slate">
                No major listed events match that month and category.
              </p>
              <p className="text-sm text-slate/65">
                Quieter months are often ideal for uncrowded beaches, lower room rates, and spontaneous ferry hops.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedMonth(0);
                  setSelectedEventCategory("all");
                }}
                className="text-sm font-semibold text-sunset hover:underline"
              >
                Show all 12 months
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Searchable Destination Field Guides (Waterfalls, Festivals, Surf & Mountains) */}
      <section id="directory" className="py-20 sm:py-24 px-6 max-w-7xl mx-auto scroll-mt-24">
        <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-sunset font-semibold tracking-widest uppercase text-xs">
              Destination Field Guides
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold text-slate leading-tight [text-wrap:balance]">
              Explore by Waterfalls, Festivals &amp; Islands
            </h2>
            <p className="text-slate-mid text-base sm:text-lg leading-relaxed">
              Filter all {enrichedDestinations.length} Philippine guides—including{" "}
              <span className="font-semibold text-slate tabular-nums">
                {waterfallCount} waterfall hubs
              </span>{" "}
              and{" "}
              <span className="font-semibold text-slate tabular-nums">
                {festivalDestCount} major festival stops
              </span>
              .
            </p>
          </div>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-sunset transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Full Interactive Directory</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate/10 shadow-sm mb-10 flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate/40 w-4 h-4" />
            <input
              type="text"
              placeholder="Search island, waterfall (e.g. Tinago, Kawasan, Taktak), or festival (e.g. Sinulog)..."
              className="w-full pl-11 pr-10 py-3 bg-sand rounded-xl border border-slate/10 focus:outline-none focus:ring-2 focus:ring-sunset text-sm text-slate font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate/45 hover:text-slate hover:bg-slate/10 transition-colors"
              >
                <span aria-hidden="true" className="text-base leading-none font-bold">×</span>
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {GUIDE_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-3.5 py-2.5 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 text-xs sm:text-sm",
                  activeTab === tab.id
                    ? "bg-slate text-white"
                    : "bg-sand text-slate/70 hover:bg-slate/10 hover:text-slate"
                )}
              >
                {tab.label}
                {tab.id === "waterfalls" && (
                  <span className="ml-1.5 opacity-75 tabular-nums">
                    ({waterfallCount})
                  </span>
                )}
                {tab.id === "festivals" && (
                  <span className="ml-1.5 opacity-75 tabular-nums">
                    ({festivalDestCount})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 lg:gap-10">
          {displayedDestinations.map((dest) => (
            <article
              key={dest.id}
              className="group bg-white rounded-2xl overflow-hidden border border-slate/10 shadow-sm flex flex-col"
            >
              <Link
                href={`/destinations/${dest.id}`}
                className="relative aspect-[16/10] w-full overflow-hidden bg-slate block"
              >
                <Image
                  src={dest.image}
                  alt={dest.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate/85 via-slate/25 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <p className="text-xs font-medium text-white/80 mb-1">
                    {dest.region} · {dest.idealStay} · Best: {dest.bestMonths}
                  </p>
                  <h3 className="text-2xl sm:text-3xl font-bold leading-tight">
                    {dest.title}
                  </h3>
                </div>
              </Link>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate/65">
                    <span className="inline-flex items-center gap-1 font-bold text-slate tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      {dest.rating.toFixed(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dest.vibe}</span>
                    {dest.hasWaterfalls && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-ocean">
                          Waterfalls
                        </span>
                      </>
                    )}
                    {dest.festivals.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-sunset">
                          {dest.festivals[0].name} ({dest.festivals[0].monthLabel})
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm sm:text-base text-slate/75 leading-relaxed line-clamp-3">
                    {dest.description || dest.tagline}
                  </p>

                  {dest.waterfalls.length > 0 && (
                    <p className="text-xs text-slate/70 leading-relaxed pt-1 border-t border-slate/10">
                      <span className="font-semibold text-ocean">
                        Waterfalls:
                      </span>{" "}
                      {dest.waterfalls.slice(0, 3).join(", ")}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate/10">
                  <Link
                    href={`/destinations/${dest.id}`}
                    className="inline-flex items-center gap-2 text-slate font-bold text-xs uppercase tracking-wider group/link hover:text-sunset transition-colors"
                  >
                    <span>Read Full Field Guide</span>
                    <ChevronRight className="w-4 h-4 group-hover/link:translate-x-0.5 transition-transform" />
                  </Link>
                  <Link
                    href={`/dashboard?tab=hub&hub=${dest.id}`}
                    className="text-xs font-semibold text-ocean hover:underline whitespace-nowrap"
                  >
                    Find Crew
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {remainingGuides > 0 && (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 8)}
              className="px-6 py-3 rounded-xl bg-white border border-slate/15 text-sm font-semibold text-slate hover:border-ocean hover:text-ocean transition-colors"
            >
              Show More Guides ({remainingGuides} remaining)
            </button>
          </div>
        )}

        {filteredDestinations.length === 0 && (
          <div className="py-16 text-center space-y-3">
            <p className="text-lg font-bold text-slate">
              No guides match that filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveTab("all");
              }}
              className="text-xs font-bold uppercase tracking-wider text-sunset hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* Solo Checklist Section */}
      <section
        id="checklist"
        className="py-20 sm:py-24 px-6 bg-white border-t border-slate/10 scroll-mt-24"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-sunset font-semibold tracking-widest uppercase text-xs mb-3">
              Preparation
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold text-slate mb-4">
              The <span className="text-sunset">Solo Checklist</span>.
            </h2>
            <p className="text-slate-mid text-base sm:text-lg font-medium max-w-2xl mx-auto tabular-nums">
              Tap items as you pack. {completedChecklistCount} of{" "}
              {totalChecklistItems} checked.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <div className="bg-sand p-5 sm:p-8 rounded-2xl border border-slate/10">
              <h3 className="text-xl font-bold text-slate mb-5 flex items-center gap-3">
                <Shield className="text-sunset w-5 h-5 shrink-0" /> Documents &amp; Admin
              </h3>
              <ul className="space-y-3">
                {DOCUMENTS_CHECKLIST.map((item) => {
                  const checked = !!checkedItems[item];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item)}
                        className="w-full flex items-start gap-3 text-left p-2 -mx-2 rounded-xl hover:bg-white/70 transition-colors"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                            checked
                              ? "bg-sunset border-sunset text-white"
                              : "border-slate/25 bg-white"
                          }`}
                        >
                          {checked && (
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          )}
                        </span>
                        <span
                          className={`font-medium text-sm sm:text-base transition-colors ${
                            checked
                              ? "text-slate/45 line-through"
                              : "text-slate/80"
                          }`}
                        >
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="bg-sand p-5 sm:p-8 rounded-2xl border border-slate/10">
              <h3 className="text-xl font-bold text-slate mb-5 flex items-center gap-3">
                <Heart className="text-sunset w-5 h-5 shrink-0" /> Health &amp; Safety
              </h3>
              <ul className="space-y-3">
                {HEALTH_CHECKLIST.map((item) => {
                  const checked = !!checkedItems[item];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item)}
                        className="w-full flex items-start gap-3 text-left p-2 -mx-2 rounded-xl hover:bg-white/70 transition-colors"
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                            checked
                              ? "bg-sunset border-sunset text-white"
                              : "border-slate/25 bg-white"
                          }`}
                        >
                          {checked && (
                            <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          )}
                        </span>
                        <span
                          className={`font-medium text-sm sm:text-base transition-colors ${
                            checked
                              ? "text-slate/45 line-through"
                              : "text-slate/80"
                          }`}
                        >
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
          <div className="mt-8 text-center">
            <a
              href="/solo-survival-kit.pdf"
              download
              className="inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:underline"
            >
              <span>Download Solo Packing Preview PDF</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <p className="mt-1 text-xs text-slate/55">
              Preview file — full printable guide coming soon.
            </p>
          </div>
        </div>
      </section>

      {/* Pack Light Section */}
      <section className="py-20 sm:py-28 px-6 bg-slate overflow-hidden relative">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12 sm:mb-16">
            <p className="text-lagoon-light font-semibold tracking-widest uppercase text-xs mb-3">
              The Essentials
            </p>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-4">
              Pack <span className="text-lagoon-light">Light.</span>
            </h2>
            <p className="text-white/75 text-base sm:text-lg max-w-lg mx-auto">
              Bring only what you really need. These four items help on almost every trip in the Philippines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {PACKING_ESSENTIALS.map((item) => (
              <div
                key={item.title}
                className="p-6 sm:p-8 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="w-12 h-12 rounded-xl bg-lagoon-light/15 border border-lagoon-light/25 flex items-center justify-center mb-5">
                  <item.icon className="w-6 h-6 text-lagoon-light" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-white/75 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Preview Section */}
      <section className="py-20 sm:py-28 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto rounded-2xl bg-white border border-slate/10 p-6 sm:p-12 md:p-16 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-slate mb-4 leading-tight">
            Weekly <span className="text-sunset">Travel Tips</span>.
          </h2>
          <p className="text-slate-mid text-base sm:text-lg mb-8 max-w-xl mx-auto">
            Get seasonal festival reminders, ferry updates, and honest solo travel advice.
          </p>
          <form
            onSubmit={handleNewsletterSubmit}
            className="max-w-md mx-auto flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterStatus !== "idle") setNewsletterStatus("idle");
              }}
              placeholder="you@example.com"
              aria-label="Email address for weekly travel tips"
              className="flex-1 px-5 py-3.5 rounded-xl bg-sand border border-slate/10 focus:outline-none focus:ring-2 focus:ring-sunset text-slate text-sm font-medium"
            />
            <button
              type="submit"
              className="px-7 py-3.5 bg-sunset hover:bg-sunset-dark text-white font-bold uppercase tracking-wider text-xs rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Subscribe
            </button>
          </form>
          {newsletterStatus === "subscribed" && (
            <p className="mt-4 text-sm font-semibold text-sunset">
              Preview saved locally — live email delivery is not connected yet.
            </p>
          )}
          {newsletterStatus === "error" && (
            <p className="mt-4 text-sm font-semibold text-red-600">
              Please enter a valid email address.
            </p>
          )}
          <p className="mt-5 text-xs text-slate/60 font-medium">
            Preview only — live email signup is not connected yet.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
