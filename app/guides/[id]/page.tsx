"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star, Shield, Calendar, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { GUIDE_DESTINATIONS, destinations } from "@/lib/data";
import {
  getDestinationGuideSummary,
  getDestinationWaterfallNamesSummary,
} from "@/lib/data/destinationGuideSummaries";
import { getFestivalsForDestination } from "@/lib/data/festivals";

export default function GuideDetailPage() {
  const params = useParams();
  const id = typeof params.id === "string" ? params.id : Array.isArray(params.id) ? params.id[0] : "";

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const curatedGuide = GUIDE_DESTINATIONS.find((g) => g.id === id);
  const destMatch = destinations.find((d) => d.id === id);
  const fieldGuide = getDestinationGuideSummary(id);
  const waterfalls = getDestinationWaterfallNamesSummary(id);
  const festivals = getFestivalsForDestination(id);

  const guide = curatedGuide
    ? curatedGuide
    : destMatch
      ? {
          id: destMatch.id,
          title: destMatch.title,
          tagline: destMatch.tagline,
          desc: destMatch.description || fieldGuide?.overviewLead || destMatch.tagline,
          image: destMatch.image,
          safetyScore: `${destMatch.rating.toFixed(1)}/5`,
          rating: destMatch.rating,
          tags: [destMatch.region, destMatch.vibe, ...(waterfalls.length > 0 ? ["Waterfalls"] : [])],
        }
      : null;

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  if (!guide) {
    return (
      <main className="min-h-screen bg-sand flex flex-col">
        <Navbar
          isScrolled={true}
          navLinks={navLinks}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <MobileMenu
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          navLinks={navLinks}
        />
        <div className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate">Guide not found</h1>
          <p className="text-sm text-slate/65 max-w-md">
            We couldn&apos;t find a travel guide matching that link. Browse all curated Philippine field guides below.
          </p>
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Guides
          </Link>
        </div>
        <Footer />
      </main>
    );
  }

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

      <section className="relative min-h-[540px] flex items-center justify-center overflow-hidden bg-slate pt-28 pb-36">
        <div className="absolute inset-0 z-0">
          <Image
            src={guide.image}
            alt={guide.title}
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/50 to-slate/90 z-10" />
        </div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 text-center">
          <Link
            href="/guides"
            className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors font-semibold text-xs uppercase tracking-widest mb-6"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Guides
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold text-white mb-5 leading-tight [text-wrap:balance]"
          >
            {guide.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg sm:text-xl md:text-2xl text-lagoon-light font-semibold"
          >
            {guide.tagline}
          </motion.p>
        </div>
      </section>

      <section className="py-12 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 md:p-12 -mt-20 sm:-mt-32 relative z-30 border border-slate/10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-6 border-b border-slate/10">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate/75 font-medium">
              <span className="inline-flex items-center gap-1.5 font-bold text-slate tabular-nums">
                <Star className="w-4 h-4 text-sunset fill-sunset" />
                {guide.rating}
              </span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate">
                <Shield className="w-4 h-4 text-emerald-600" />
                Solo Rating {guide.safetyScore}
              </span>
              {fieldGuide && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{fieldGuide.idealStay}</span>
                  <span aria-hidden="true">·</span>
                  <span>Best: {fieldGuide.bestMonths}</span>
                </>
              )}
            </div>

            {destMatch && (
              <Link
                href={`/destinations/${destMatch.id}`}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-ocean hover:underline whitespace-nowrap shrink-0"
              >
                <span>Open Full Field Guide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>

          <div className="space-y-10">
            <p className="text-slate/80 leading-relaxed text-lg sm:text-xl">
              {guide.desc}
            </p>

            {waterfalls.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-slate/10">
                <h2 className="text-xl font-bold text-slate">Waterfalls to Visit</h2>
                <p className="text-sm sm:text-base text-slate/75 leading-relaxed">
                  {waterfalls.join(" · ")}
                </p>
              </div>
            )}

            {festivals.length > 0 && (
              <div className="space-y-4 pt-6 border-t border-slate/10">
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="text-xl font-bold text-slate">Seasonal Festivals &amp; Events</h2>
                  <Link
                    href="/guides#festivals"
                    className="text-xs font-semibold text-sunset hover:underline whitespace-nowrap"
                  >
                    Full calendar →
                  </Link>
                </div>
                <div className="divide-y divide-slate/10 border-t border-b border-slate/10">
                  {festivals.map((event) => (
                    <div key={event.id} className="py-4 space-y-1.5">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base font-bold text-slate">{event.name}</h3>
                        <span className="text-xs font-semibold text-slate/60">
                          {event.monthLabel} · {event.crowdLevel}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-sunset">
                        {event.bookingLeadTime}
                      </p>
                      <p className="text-sm text-slate/75 leading-relaxed">
                        {event.soloSafetyTip}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4 pt-6 border-t border-slate/10">
              <h2 className="text-xl sm:text-2xl font-bold text-slate">Solo Survival Tips</h2>
              <ul className="space-y-3 text-slate/75 text-sm sm:text-base">
                <li className="flex items-start gap-3">
                  <span className="text-sunset font-bold tabular-nums">01.</span>
                  <span>
                    Connect with verified solo travellers in your destination hub to split private boats, vans, and accredited local guides.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-sunset font-bold tabular-nums">02.</span>
                  <span>
                    Save your emergency contacts inside your offline Safety Vault and download offline maps before heading into islands, canyons, or mountain passes.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-sunset font-bold tabular-nums">03.</span>
                  <span>
                    {fieldGuide?.medicalAndSafety ||
                      "Respect local customs, confirm fares upfront, and check PAGASA weather advisories before sea crossings."}
                  </span>
                </li>
              </ul>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate/10">
              <h2 className="text-xl sm:text-2xl font-bold text-slate">Getting Around</h2>
              <p className="text-slate/75 leading-relaxed text-sm sm:text-base">
                {fieldGuide?.gettingAround ||
                  "Tricycles, vans, and motorbikes are the main modes of local transport. Always agree on fares before boarding, and wear a helmet with a valid licence if renting a scooter."}
              </p>
            </div>

            {/* Cross-Link Actions to Dashboard */}
            <div className="p-5 sm:p-7 rounded-2xl bg-slate/[0.03] border border-slate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <h3 className="text-lg font-bold text-slate mb-1">
                  Travelling to {guide.title}?
                </h3>
                <p className="text-sm text-slate/65">
                  Explore the full destination hub or coordinate shared day plans in your dashboard.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <Link
                  href="/dashboard?tab=itinerary"
                  className="w-full sm:w-auto justify-center px-5 py-3 bg-sunset text-white font-semibold rounded-xl text-xs uppercase tracking-wider hover:bg-sunset-dark transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Open Day Plan</span>
                </Link>
                <Link
                  href={`/dashboard?tab=hub&hub=${guide.id}`}
                  className="w-full sm:w-auto justify-center px-5 py-3 bg-slate text-white font-semibold rounded-xl text-xs uppercase tracking-wider hover:bg-slate/90 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Open Crew Hub</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
