"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Laptop,
  MapPin,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type CrewFormatFilter = "all" | "solo-loop" | "local-kin" | "remote-pod";

interface CrewLoopPreview {
  id: string;
  title: string;
  location: string;
  dates: string;
  format: Exclude<CrewFormatFilter, "all">;
  formatLabel: string;
  summary: string;
  costSplit: string;
  spotsFilled: number;
  spotsTotal: number;
  verifiedOnly: boolean;
  image: string;
  imageAlt: string;
  hostLabel: string;
  memberAvatars: string[];
}

const CREW_LOOPS: CrewLoopPreview[] = [
  {
    id: "siargao-dawn-surf",
    title: "Siargao Dawn Surf & Lagoon Loop",
    location: "General Luna, Siargao",
    dates: "1–8 Nov",
    format: "solo-loop",
    formatLabel: "Solo-to-Solo Loop",
    summary:
      "Sunrise surf sessions at Cloud 9, shared tricycle trips north, and a three-island boat day splitting fuel evenly.",
    costSplit: "~£18 boat split per person",
    spotsFilled: 3,
    spotsTotal: 5,
    verifiedOnly: true,
    image: "/images/siargao.png",
    imageAlt: "Coastal palm trees and clear water in Siargao, Philippines",
    hostLabel: "Hosted by verified traveller S.R.",
    memberAvatars: [
      "/images/community/mia.png",
      "/images/community/elena.png",
      "/images/community/leo.png",
    ],
  },
  {
    id: "el-nido-kayak-crew",
    title: "Bacuit Bay Kayak & Sunset Crew",
    location: "Corong-Corong, El Nido",
    dates: "5–11 Nov",
    format: "solo-loop",
    formatLabel: "Solo-to-Solo Loop",
    summary:
      "Morning boat trip to skip busy tour hours, shared kayak rental, and relaxed dinners by the beach.",
    costSplit: "~£24 private boat share",
    spotsFilled: 4,
    spotsTotal: 6,
    verifiedOnly: true,
    image: "/images/guides/siargao.png",
    imageAlt: "Turquoise lagoon and boat trip setting in the Philippines",
    hostLabel: "Hosted by verified traveller L.M.",
    memberAvatars: [
      "/images/community/marco.png",
      "/images/community/mia.png",
    ],
  },
  {
    id: "manila-local-kin-walk",
    title: "Poblacion & Binondo Food Walk",
    location: "Metro Manila",
    dates: "Weekly · Sat 5pm",
    format: "local-kin",
    formatLabel: "Local Kin Meetup",
    summary:
      "ID-verified host walk covering heritage street snacks, transport tips for newcomers, and safe evening hangouts.",
    costSplit: "Pay as you order · free host intro",
    spotsFilled: 3,
    spotsTotal: 6,
    verifiedOnly: true,
    image: "/images/safety/guides.png",
    imageAlt: "Local guide leading travellers through a lively city route",
    hostLabel: "Hosted by local kin A.D.",
    memberAvatars: [
      "/images/community/elena.png",
      "/images/community/marco.png",
      "/images/community/mia.png",
    ],
  },
  {
    id: "siargao-remote-pod",
    title: "Starlink Mornings & Reef Afternoons",
    location: "Siargao & Bali rotation",
    dates: "10–24 Nov",
    format: "remote-pod",
    formatLabel: "Remote Work Pod",
    summary:
      "Quiet work mornings at cafés with reliable Wi-Fi, followed by optional coastal rides and shared dinners.",
    costSplit: "Shared day-pass rates",
    spotsFilled: 2,
    spotsTotal: 5,
    verifiedOnly: true,
    image: "/images/bali.png",
    imageAlt: "Tropical work-and-travel retreat landscape",
    hostLabel: "Hosted by verified traveller N.T.",
    memberAvatars: [
      "/images/community/leo.png",
      "/images/community/elena.png",
    ],
  },
  {
    id: "moalboal-freedive-crew",
    title: "Moalboal Reef & Canyoneering Trio",
    location: "Moalboal, Cebu",
    dates: "14–19 Nov",
    format: "solo-loop",
    formatLabel: "Solo-to-Solo Loop",
    summary:
      "Shared local canyoneering guide, swimming with sardines off Panagsama, and shared van back to Cebu City.",
    costSplit: "~£22 guide & transfer split",
    spotsFilled: 2,
    spotsTotal: 4,
    verifiedOnly: true,
    image: "/images/safety/community.png",
    imageAlt: "Small group of solo travellers exploring together outdoors",
    hostLabel: "Hosted by verified traveller K.V.",
    memberAvatars: [
      "/images/community/mia.png",
      "/images/community/leo.png",
    ],
  },
  {
    id: "cebu-local-orientation",
    title: "First-Week Ferry & Arrival Brief",
    location: "Cebu City & Mactan",
    dates: "Every Sun 10am",
    format: "local-kin",
    formatLabel: "Local Kin Meetup",
    summary:
      "Practical coffee meetup with ID-verified hosts covering SIM cards, ferry terminals, ATM tips, and honest route advice.",
    costSplit: "Free community session",
    spotsFilled: 3,
    spotsTotal: 5,
    verifiedOnly: true,
    image: "/images/safety/response.png",
    imageAlt: "Supportive travel host welcoming solo explorers",
    hostLabel: "Hosted by local kin R.P.",
    memberAvatars: [
      "/images/community/marco.png",
      "/images/community/elena.png",
    ],
  },
];

const FILTER_OPTIONS: { id: CrewFormatFilter; label: string }[] = [
  { id: "all", label: "All loops" },
  { id: "solo-loop", label: "Solo-to-Solo" },
  { id: "local-kin", label: "Local Kin" },
  { id: "remote-pod", label: "Remote Work" },
];

const HOW_IT_WORKS_STEPS = [
  {
    number: "01.",
    title: "Match by route, dates, and pace",
    description:
      "Browse crews built around actual plans — island hops, shared ferries, coworking weeks, or neighbourhood walks — instead of guessing from anonymous profiles.",
  },
  {
    number: "02.",
    title: "Inspect trust checks before messaging",
    description:
      "Before anyone can send a direct message or reserve a spot, they complete email, mobile, government ID, and live selfie verification aligned with UK safety standards.",
  },
  {
    number: "03.",
    title: "Split real costs and check in together",
    description:
      "Share private boats, guides, and transfers cleanly while keeping live check-ins and one-tap SOS access close at hand inside the Travel Kin hub.",
  },
];

const SAFETY_PRINCIPLES = [
  {
    title: "Small-group caps (4–6)",
    detail:
      "Every loop stays intentionally small so everyone knows who is coming before meeting up.",
  },
  {
    title: "Verified-only messaging",
    detail:
      "Unverified accounts can preview destinations and crew structure, never message travellers directly.",
  },
  {
    title: "Public first meetings",
    detail:
      "Meetups default to vetted cafés, surf spots, and daytime ferry terminals inside Travel Kin Safe Zones.",
  },
  {
    title: "Private post-trip feedback",
    detail:
      "Members leave confidential safety notes after each trip to keep community standards high.",
  },
];

export default function CrewPage() {
  const { user } = useAuthContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<CrewFormatFilter>("all");

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];
  const joinHref = user ? "/dashboard?tab=hub" : "/login?mode=signup&next=%2Fdashboard%3Ftab%3Dhub";
  const joinLabel = user ? "Open Crew Hub" : "Find Your Crew";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const filteredLoops = useMemo(() => {
    if (activeFilter === "all") return CREW_LOOPS;
    return CREW_LOOPS.filter((loop) => loop.format === activeFilter);
  }, [activeFilter]);

  const handleFilterChange = (nextFilter: CrewFormatFilter) => {
    setActiveFilter(nextFilter);
    trackEvent("crew_filter_change", { filter: nextFilter });
  };

  const handleLoopCtaClick = (loop: CrewLoopPreview) => {
    trackEvent("crew_loop_cta_click", { loop_id: loop.id, format: loop.format });
  };

  return (
    <main className="relative min-h-screen bg-sand font-sans selection:bg-sunset selection:text-white overflow-x-hidden">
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

      {/* ── Hero Section ── */}
      <section className="relative min-h-screen flex flex-col justify-between overflow-hidden bg-slate">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/safety/community.png"
            alt="Small group of solo travellers sharing a coastal journey"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/80 via-slate/45 to-slate/90 z-10" />
          <div className="absolute inset-0 bg-black/20 z-10" />
        </div>

        <div className="relative z-20 max-w-5xl w-full mx-auto px-6 pt-32 pb-20 sm:pt-36 sm:pb-24 flex-1 flex flex-col justify-center items-center text-center">
          <div className="w-full">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lagoon-light/15 border border-lagoon-light/35 text-lagoon-light text-xs sm:text-sm font-bold tracking-widest uppercase mb-6 sm:mb-8 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lagoon-light opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lagoon-light"></span>
              </span>
              Travel Kin Crews · Philippines &amp; Southeast Asia
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[36px] sm:text-5xl lg:text-[60px] font-bold text-white leading-[1.12] tracking-tight mb-6 drop-shadow-sm [text-wrap:balance]"
            >
              <span className="block">Travel solo, with a</span>
              <span className="block font-script font-normal tracking-normal text-lagoon-light text-[54px] sm:text-[74px] lg:text-[90px] leading-[1.05] mt-1 mb-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                verified crew
              </span>
              <span className="block">when it counts.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto leading-relaxed font-medium mb-10"
            >
              Skip crowded tour buses and unverified messages. Meet other solo travellers and
              ID-verified hosts in small groups that travel the same route, share real costs,
              and verify their ID before meeting.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link
                href={joinHref}
                onClick={() => trackEvent("crew_hero_cta_click", { target: "join" })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-xl bg-sunset hover:bg-sunset-dark text-white font-bold text-sm sm:text-base transition-colors shadow-xl shadow-slate/30 whitespace-nowrap"
              >
                {joinLabel}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard?tab=hub"
                onClick={() => trackEvent("crew_hero_cta_click", { target: "preview" })}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-9 py-4 rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 text-white font-bold text-sm sm:text-base backdrop-blur-md transition-colors whitespace-nowrap"
              >
                Preview in App
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative z-20 border-t border-white/10 bg-white/5 backdrop-blur-xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 text-white text-center">
            {[
              { value: "Small Groups", label: "Never a crowded tour bus" },
              { value: "ID First", label: "Verify before you message" },
              { value: "Fair Splits", label: "Share boats & rides equally" },
              { value: "Your Pace", label: "Join a day or a whole leg" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-lg sm:text-2xl font-bold text-lagoon-light leading-tight">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm text-white/75 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ── How Crew Matching Works ── */}
      <section className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sunset mb-3">
              How It Works
            </p>
            <h2
              className="text-3xl sm:text-4xl font-extrabold text-slate tracking-tight leading-tight mb-10"
              style={{ textWrap: "balance" }}
            >
              Built around shared plans, never blind swiping.
            </h2>

            <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div key={step.number} className="py-7 flex gap-5">
                  <span className="text-sm font-bold text-sunset tabular-nums shrink-0 pt-1">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-slate mb-2">{step.title}</h3>
                    <p className="text-sm sm:text-base text-slate/75 leading-relaxed max-w-prose">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full rounded-2xl overflow-hidden bg-slate">
            <Image
              src="/images/safety/guides.png"
              alt="Travellers meeting an ID-verified host on a shared route"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate/80 via-slate/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-8 text-white">
              <p className="text-xs font-semibold text-lagoon-light mb-2">
                Trusted Local Hosts · Meet Before You Go
              </p>
              <p className="text-lg sm:text-xl font-bold leading-snug max-w-md">
                See each member&apos;s safety checks, travel dates, and mutual connections
                before you ever send a message.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Upcoming Crew Loops Preview ── */}
      <section className="bg-white border-y border-slate/10 py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sunset mb-3">
                Preview Inside the Hub
              </p>
              <h2
                className="text-3xl sm:text-4xl font-extrabold text-slate tracking-tight leading-tight mb-3"
                style={{ textWrap: "balance" }}
              >
                Sample crew loops you can join
              </h2>
              <p className="text-sm sm:text-base text-slate/70 leading-relaxed">
                Names are hidden here for privacy. Full trip plans, exact meeting spots, and
                verified member profiles unlock after you sign up and verify your ID.
              </p>
            </div>

            {/* Interactive Segmented Filter Control */}
            <div
              role="group"
              aria-label="Filter crew loop formats"
              className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-slate/5 border border-slate/10 self-start max-w-full"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => handleFilterChange(option.id)}
                    aria-pressed={isActive}
                    className={cn(
                      "px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0",
                      isActive
                        ? "bg-white text-slate shadow-sm"
                        : "text-slate/65 hover:text-slate"
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredLoops.length === 0 ? (
            <div className="rounded-2xl border border-slate/10 bg-sand/50 p-12 text-center space-y-4">
              <p className="text-slate font-semibold">No loops match this format right now.</p>
              <button
                type="button"
                onClick={() => handleFilterChange("all")}
                className="text-sm font-bold text-sunset hover:underline"
              >
                Show all crew loops
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredLoops.map((loop) => {
                const spotsOpen = Math.max(0, loop.spotsTotal - loop.spotsFilled);
                return (
                  <article
                    key={loop.id}
                    className="group flex flex-col rounded-2xl border border-slate/10 bg-white overflow-hidden transition-shadow hover:shadow-lg"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br from-slate to-sunset">
                      <Image
                        src={loop.image}
                        alt={loop.imageAlt}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 text-xs text-white/95 font-medium">
                        <span className="truncate">{loop.formatLabel}</span>
                        <span className="tabular-nums shrink-0">
                          {spotsOpen} of {loop.spotsTotal} open
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate/65 mb-2">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-sunset" aria-hidden="true" />
                          {loop.location}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{loop.dates}</span>
                      </div>

                      <h3 className="text-lg font-bold text-slate mb-2 leading-snug">
                        {loop.title}
                      </h3>
                      <p className="text-sm text-slate/75 leading-relaxed mb-5 flex-1">
                        {loop.summary}
                      </p>

                      <div className="pt-4 border-t border-slate/10 space-y-4">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="flex -space-x-2 shrink-0">
                              {loop.memberAvatars.map((avatar, idx) => (
                                <div
                                  key={`${loop.id}-avatar-${idx}`}
                                  className="relative w-7 h-7 rounded-full overflow-hidden ring-2 ring-white bg-slate/20"
                                >
                                  <Image
                                    src={avatar}
                                    alt="Verified crew member preview"
                                    fill
                                    sizes="28px"
                                    className="object-cover"
                                  />
                                </div>
                              ))}
                            </div>
                            <span className="text-xs text-slate/70 truncate">
                              {loop.hostLabel}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 text-xs text-slate/70">
                          <span className="font-medium">{loop.costSplit}</span>
                          {loop.verifiedOnly && (
                            <span className="inline-flex items-center gap-1 text-sunset font-semibold shrink-0">
                              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                              ID verified
                            </span>
                          )}
                        </div>

                        <Link
                          href={joinHref}
                          onClick={() => handleLoopCtaClick(loop)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sunset/10 hover:bg-sunset text-sunset hover:text-white text-sm font-bold transition-colors"
                        >
                          {user ? "View in Crew Hub" : "Join Free to Request Spot"}
                          <ArrowRight className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ── Three Crew Formats (Asymmetric Bento) ── */}
      <section className="max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sunset mb-3">
            Choose Your Pace
          </p>
          <h2
            className="text-3xl sm:text-4xl font-extrabold text-slate tracking-tight leading-tight"
            style={{ textWrap: "balance" }}
          >
            Three ways to travel with Travel Kin
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-2 rounded-2xl border border-slate/10 bg-white p-8 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-sunset/10 text-sunset flex items-center justify-center mb-6">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl font-bold text-slate mb-3">Solo-to-Solo Loops</h3>
              <p className="text-sm sm:text-base text-slate/75 leading-relaxed max-w-prose">
                Small groups of 4 to 6 solo travellers visiting the same islands on the same
                dates. Great for sharing small local boats, airport rides, and surf trips while
                keeping your own schedule.
              </p>
            </div>
            <p className="text-xs font-semibold text-slate/60 mt-8 pt-4 border-t border-slate/10">
              Typical duration: 2 to 10 days · Max 6 members
            </p>
          </div>

          <div className="rounded-2xl border border-slate/10 bg-white p-8 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-sunset/10 text-sunset flex items-center justify-center mb-6">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-slate mb-3">Local Kin Meetups</h3>
              <p className="text-sm text-slate/75 leading-relaxed">
                Hosted by vetted residents for honest arrival advice, street-food walks,
                language swaps, and trusted local transport tips.
              </p>
            </div>
            <p className="text-xs font-semibold text-slate/60 mt-8 pt-4 border-t border-slate/10">
              Drop-in sessions · Verified hosts
            </p>
          </div>

          <div className="rounded-2xl border border-slate/10 bg-white p-8 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-xl bg-sunset/10 text-sunset flex items-center justify-center mb-6">
                <Laptop className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-slate mb-3">Remote Work Pods</h3>
              <p className="text-sm text-slate/75 leading-relaxed">
                Quiet morning focus sessions at tested Starlink and fibre cafés, balanced with
                shared afternoon swims and dinners.
              </p>
            </div>
            <p className="text-xs font-semibold text-slate/60 mt-8 pt-4 border-t border-slate/10">
              Weekly rotations · Reliable Wi-Fi
            </p>
          </div>
        </div>
      </section>

      {/* ── Safety & Etiquette Strip ── */}
      <section className="bg-slate text-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-lagoon-light mb-3">
                Safety &amp; Group Etiquette
              </p>
              <h2
                className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight"
                style={{ textWrap: "balance" }}
              >
                Every crew follows the same ground rules.
              </h2>
            </div>
            <Link
              href="/safety-commitment"
              className="inline-flex items-center gap-2 text-sm font-bold text-lagoon-light hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Read our safety commitment
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-white/10 pt-10">
            {SAFETY_PRINCIPLES.map((item) => (
              <div key={item.title} className="space-y-2.5">
                <h3 className="text-lg font-bold text-white">{item.title}</h3>
                <p className="text-sm text-white/75 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final Conversion Block ── */}
      <section className="max-w-4xl mx-auto px-6 py-20 sm:py-28 text-center">
        <h2
          className="text-3xl sm:text-4xl font-extrabold text-slate tracking-tight mb-4"
          style={{ textWrap: "balance" }}
        >
          Ready to meet your next travel crew?
        </h2>
        <p className="text-base sm:text-lg text-slate/75 max-w-xl mx-auto mb-9 leading-relaxed">
          Create your free account, verify your identity in minutes, and request to join an
          upcoming loop — or explore the hub first.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href={joinHref}
            onClick={() => trackEvent("crew_footer_cta_click", { target: "join" })}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-sunset hover:bg-sunset-dark text-white font-bold text-sm sm:text-base transition-colors shadow-lg shadow-sunset/20 whitespace-nowrap"
          >
            {user ? "Open Crew Hub" : "Create Free Account"}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard?tab=hub"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl border border-slate/15 bg-white hover:bg-slate/5 text-slate font-semibold text-sm sm:text-base transition-colors whitespace-nowrap"
          >
            Explore the Live Hub
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
