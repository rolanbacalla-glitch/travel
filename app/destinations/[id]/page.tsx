"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, notFound } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  ShieldCheck,
  Users,
  Clock,
  Calendar,
  Waves,
  Mountain,
  TreePine,
  ArrowRight,
  Share2,
  Heart,
  Sparkles,
  Wifi,
  PhoneCall,
  AlertCircle,
  Compass
} from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { destinations as fallbackDestinations } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { trackEvent } from "@/lib/analytics";

export default function DestinationDetail() {
  const { id } = useParams();
  
  const [destination, setDestination] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"vibe" | "logistics">("vibe");

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  useEffect(() => {
    const fetchDestination = async () => {
      try {
        if (!id) return;
        if (!db || !db.doc) throw new Error("DB not ready");
        
        const docRef = doc(db, "destinations", id as string);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setDestination({ id: docSnap.id, ...docSnap.data() });
        } else {
          // Fallback
          const fallback = fallbackDestinations.find((d) => d.id === id);
          if (fallback) setDestination(fallback);
          else notFound();
        }
      } catch (error) {
        // Fallback on error
        const fallback = fallbackDestinations.find((d) => d.id === id);
        if (fallback) setDestination(fallback);
        else notFound();
      } finally {
        setLoading(false);
      }
    };
    fetchDestination();
  }, [id]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!destination?.id) return;
    trackEvent("destination_view", {
      destination_id: String(destination.id),
      region: String(destination.region || ""),
      tag: String(destination.tag || ""),
    });
  }, [destination?.id, destination?.region, destination?.tag]);

  if (loading) {
    return <div className="min-h-screen bg-background flex items-center justify-center">Loading...</div>;
  }

  if (!destination) {
    notFound();
  }

  const titleParts = destination.title.split(" ");
  const firstPart = titleParts.slice(0, -1).join(" ").replace(/,\s*$/, "");
  const lastPart = titleParts[titleParts.length - 1];

  const sections = [
    { icon: ShieldCheck, title: "Solo-Safe", desc: "ID-verified community and 24/7 emergency support on the island." },
    { icon: Users, title: "Kin Matching", desc: "Find 3–5 verified companions sharing this exact route." },
    { icon: Clock, title: "Flexible Pace", desc: "Curated itineraries that prioritise freedom over strict schedules." },
  ];

  const soloStats = destination.soloStats || {
    soloRatio: "Solo-First Vibe",
    avgAge: "25 – 38 yrs",
    crewChemistry: "Balanced · Golden-Hour Social & Daytime Autonomy",
    activeKinsCount: 0,
  };

  const localGuide = destination.localGuide || {
    name: "Kuya Marco Santos",
    role: "Lead Archipelago Navigator",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400&auto=format&fit=crop",
    specialty: "Secret Lagoon Routes & Reef Conservation",
    tripsLed: 142,
    rating: 4.98,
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
        {/* Full Screen Hero */}
        <section className="relative min-h-screen w-full overflow-hidden bg-slate flex flex-col justify-between pt-28 pb-16 sm:pt-32 sm:pb-20">
          <Image
            src={destination.image}
            alt={destination.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/45 to-slate/90 z-10" />
          <div className="absolute inset-0 bg-black/20 z-10" />

          <div className="relative z-20 w-full max-w-7xl mx-auto px-6 flex justify-between items-center gap-4">
            <Link
              href="/destinations"
              className="group flex items-center gap-3 px-5 py-2.5 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 hover:bg-white hover:text-slate transition-all"
            >
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-xs font-bold uppercase tracking-widest">Back to Explore</span>
            </Link>

            <div className="flex gap-3">
              <button aria-label="Share destination" className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 hover:bg-white hover:text-slate transition-all group">
                <Share2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
              <button aria-label="Save destination" className="p-3 bg-white/10 backdrop-blur-md rounded-full text-white border border-white/20 hover:bg-white hover:text-sunset transition-all group">
                <Heart className="w-4 h-4 group-hover:fill-sunset transition-all" />
              </button>
            </div>
          </div>

          <div className="relative z-20 w-full max-w-5xl mx-auto px-6 flex-1 flex flex-col justify-center items-center text-center pt-12 pb-8">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lagoon-light/15 border border-lagoon-light/35 text-lagoon-light text-xs sm:text-sm font-bold tracking-widest uppercase mb-6 sm:mb-8 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lagoon-light opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lagoon-light"></span>
              </span>
              {destination.tag} · {destination.subtitle}
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[40px] sm:text-5xl lg:text-[64px] font-bold text-white mb-6 leading-[1.1] tracking-tight drop-shadow-sm [text-wrap:balance]"
            >
              {firstPart ? (
                <>
                  {firstPart}
                  <span className="block font-script font-normal tracking-normal text-lagoon-light text-[58px] sm:text-[78px] lg:text-[98px] leading-[1.08] mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                    {lastPart}
                  </span>
                </>
              ) : (
                <span className="block font-script font-normal tracking-normal text-lagoon-light text-[64px] sm:text-[86px] lg:text-[108px] leading-[1.08] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  {destination.title}
                </span>
              )}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto leading-relaxed font-medium"
            >
              {destination.tagline}
            </motion.p>
          </div>
        </section>

        {/* Content Section */}
        <section className="max-w-7xl mx-auto px-6 py-24 md:py-32">
          {/* Dual-Mode Switcher: Editorial / Vibe vs Logistics & Safety */}
          <div className="mb-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-slate/10">
            <div className="inline-flex items-center p-1.5 bg-white border border-slate/10 rounded-2xl shadow-sm w-fit">
              <button
                type="button"
                onClick={() => setViewMode("vibe")}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all",
                  viewMode === "vibe"
                    ? "bg-slate text-white shadow-md"
                    : "text-slate/60 hover:text-slate"
                )}
              >
                <Sparkles className="w-4 h-4 text-sunset" />
                Editorial &amp; Vibe
              </button>
              <button
                type="button"
                onClick={() => setViewMode("logistics")}
                className={cn(
                  "px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all",
                  viewMode === "logistics"
                    ? "bg-slate text-white shadow-md"
                    : "text-slate/60 hover:text-slate"
                )}
              >
                <ShieldCheck className="w-4 h-4 text-green-500" />
                Logistics &amp; Safety
              </button>
            </div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate/60">
              {viewMode === "vibe"
                ? "Editorial story, crew chemistry & curated highlights"
                : "Offline-ready emergency contacts, connectivity & local safety"}
            </p>
          </div>

          {viewMode === "logistics" ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
              <div className="p-8 bg-white border border-slate/10 rounded-3xl shadow-sm space-y-4">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-red-700">
                  <PhoneCall className="w-4 h-4" />
                  Emergency &amp; Medical
                </div>
                <h3 className="text-xl font-extrabold text-slate tracking-tight">Local Rapid Response</h3>
                <ul className="space-y-2.5 text-sm text-slate/80 font-medium">
                  <li className="flex justify-between"><span>National Emergency</span><span className="font-bold text-slate">911 / 112</span></li>
                  <li className="flex justify-between"><span>Tourist Police Desk</span><span className="font-bold text-slate">24/7 English Line</span></li>
                  <li className="flex justify-between"><span>Nearest 24h Clinic</span><span className="font-bold text-slate">Within 15 mins</span></li>
                </ul>
                <Link
                  href="/dashboard?tab=safety"
                  className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-700 hover:text-red-800 pt-2"
                >
                  Open Safety Centre &rarr;
                </Link>
              </div>

              <div className="p-8 bg-white border border-slate/10 rounded-3xl shadow-sm space-y-4">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-ocean">
                  <Wifi className="w-4 h-4" />
                  Connectivity &amp; Money
                </div>
                <h3 className="text-xl font-extrabold text-slate tracking-tight">Practical Essentials</h3>
                <ul className="space-y-2.5 text-sm text-slate/80 font-medium">
                  <li><strong>eSIM / 4G:</strong> Strong coverage in town centres; download offline maps before island-hopping.</li>
                  <li><strong>Cash &amp; ATMs:</strong> Keep small local notes for ferries, tricycles, and street stalls.</li>
                  <li><strong>Meet Before You Book:</strong> Say hello to ID-verified travellers in group chat before splitting a boat.</li>
                </ul>
              </div>

              <div className="p-8 bg-white border border-slate/10 rounded-3xl shadow-sm space-y-4">
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <AlertCircle className="w-4 h-4" />
                  Transport &amp; Scam Awareness
                </div>
                <h3 className="text-xl font-extrabold text-slate tracking-tight">Smart Local Transit</h3>
                <ul className="space-y-2.5 text-sm text-slate/80 font-medium">
                  <li>Agree on boat/scooter fares upfront or book through verified Kin guides.</li>
                  <li>Use official port counters for island transfers and check weather advisories each morning.</li>
                  <li>Share your live Safety Pulse check-in before late-evening transit.</li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-24">
          <div className="lg:col-span-2 space-y-24">
            {/* Overview */}
            <div className="space-y-12">
              <div className="space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-ocean">Overview</h2>
                <h3 className="text-4xl md:text-5xl font-bold tracking-tight text-slate leading-tight">
                  Explore on your own terms, with a <span className="text-terra">verified crew</span> when you want company.
                </h3>
              </div>
              <p className="text-lg md:text-xl text-slate/70 leading-relaxed font-medium">
                {destination.description || `Experience ${destination.title} like a local, not a tourist. Travel Kin matches you with ID-verified solo travellers on the same dates so you can split vetted local skippers, boats, and stays while keeping complete freedom over your pace.`}
              </p>

              <div className="grid md:grid-cols-3 gap-8 pt-12">
                {sections.map((s, i) => (
                  <div key={i} className="p-8 rounded-2xl bg-slate/5 border border-slate/5 hover:bg-white hover:shadow-2xl hover:shadow-slate/5 transition-all group">
                    <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-ocean shadow-sm mb-6 group-hover:scale-110 transition-transform">
                      <s.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-slate mb-2">{s.title}</h4>
                    <p className="text-sm text-slate/70 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>

              {/* Flash Pack Style: Solo Crew Chemistry & Vetted Local Guide */}
              <div className="grid md:grid-cols-2 gap-8 pt-6">
                <div className="p-8 rounded-2xl bg-slate text-white space-y-6 relative overflow-hidden">
                  <div className="absolute -top-16 -right-16 w-40 h-40 bg-sunset/20 blur-3xl rounded-full" />
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-lagoon-light">Crew Chemistry</span>
                    <span className="px-3 py-1 rounded-full bg-white/10 text-xs font-bold uppercase tracking-widest text-white/80">
                      Solo-First Vibe
                    </span>
                  </div>
                  <div>
                    <h4 className="text-2xl font-bold mb-2">{destination.vibe || "Electric & Communal"}</h4>
                    <p className="text-sm text-white/60 leading-relaxed">{soloStats.crewChemistry}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-white/75 font-bold">Typical Age Range</p>
                      <p className="text-lg font-bold text-white">{soloStats.avgAge}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-widest text-white/75 font-bold">Crew Style</p>
                      <p className="text-lg font-bold text-lagoon-light">Flexible &amp; Small</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 rounded-2xl bg-white border border-slate/10 shadow-xl shadow-slate/5 flex flex-col justify-between space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ocean">Vetted Local Skipper</span>
                    <span className="text-xs font-bold text-slate/65">Local Resident</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="relative w-16 h-16 rounded-2xl overflow-hidden border-2 border-ocean/20 shrink-0">
                      <Image src={localGuide.avatar} alt={localGuide.name} fill className="object-cover" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-lg font-bold text-slate">{localGuide.name}</h4>
                        <ShieldCheck className="w-4 h-4 text-ocean" />
                      </div>
                      <p className="text-xs font-bold text-slate/70">{localGuide.role}</p>
                    </div>
                  </div>
                  <p className="text-xs text-slate/60 font-medium leading-relaxed">
                    Specialty: <span className="text-slate font-bold">{localGuide.specialty}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Gallery Preview */}
            {(destination.gallery && destination.gallery.length > 0) && (
              <div className="space-y-12">
                <div className="flex justify-between items-end">
                  <div className="space-y-4">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-sunset">The Vibe</h2>
                    <h3 className="text-4xl font-bold text-slate">Visual Narrative</h3>
                  </div>
                  <button className="text-xs font-bold uppercase tracking-widest text-slate hover:text-ocean transition-colors">
                    View All Photos
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden">
                    <Image src={destination.gallery[0] || "https://images.pexels.com/photos/16141092/pexels-photo-16141092.jpeg?auto=compress&cs=tinysrgb&w=800"} fill className="object-cover hover:scale-105 transition-transform duration-700" alt="Vibe 1" />
                  </div>
                  <div className="space-y-6 flex flex-col">
                    <div className="relative flex-grow rounded-2xl overflow-hidden">
                      <Image src={destination.gallery[1] || "https://images.pexels.com/photos/573850/pexels-photo-573850.jpeg?auto=compress&cs=tinysrgb&w=800"} fill className="object-cover hover:scale-105 transition-transform duration-700" alt="Vibe 2" />
                    </div>
                    <div className="relative aspect-[3/2] rounded-2xl overflow-hidden">
                      <Image src={destination.gallery[2] || "https://images.pexels.com/photos/4982560/pexels-photo-4982560.jpeg?auto=compress&cs=tinysrgb&w=800"} fill className="object-cover hover:scale-105 transition-transform duration-700" alt="Vibe 3" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Survival Guide */}
            {destination.survivalGuide && (
              <div className="space-y-12 pt-12 border-t border-slate-100">
                <div className="space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-ocean">Local Knowledge</h2>
                  <h3 className="text-4xl font-bold text-slate">Survival Guide</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-8">
                  {destination.survivalGuide.bestTime && (
                    <div className="p-6 bg-slate-50 rounded-3xl">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Best Time</h4>
                      <p className="font-medium text-slate-700">{destination.survivalGuide.bestTime}</p>
                    </div>
                  )}
                  {destination.survivalGuide.connectivity && (
                    <div className="p-6 bg-slate-50 rounded-3xl">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Connectivity</h4>
                      <p className="font-medium text-slate-700">{destination.survivalGuide.connectivity}</p>
                    </div>
                  )}
                  {destination.survivalGuide.transport && (
                    <div className="p-6 bg-slate-50 rounded-3xl">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Transport</h4>
                      <p className="font-medium text-slate-700">{destination.survivalGuide.transport}</p>
                    </div>
                  )}
                  {destination.survivalGuide.cash && (
                    <div className="p-6 bg-slate-50 rounded-3xl">
                      <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">Cash & ATMs</h4>
                      <p className="font-medium text-slate-700">{destination.survivalGuide.cash}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar / Booking Card */}
          <div className="lg:col-span-1">
            <div className="sticky top-32 space-y-8">
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate/10 shadow-xl shadow-slate/10 overflow-hidden relative">
                <div className="flex justify-between items-start gap-3 mb-8">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate/65 block mb-2">Estimated Solo Budget</span>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <h4 className="text-4xl xl:text-5xl font-extrabold tracking-tight tabular-nums text-slate">{destination.price}</h4>
                      <span className="text-slate/65 font-bold uppercase text-xs tracking-wider">/ Est. 7 Days</span>
                    </div>
                  </div>
                  <div className="px-3.5 py-1 bg-ocean/10 text-ocean rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap">
                    Shared Splits
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  <div className="flex items-center gap-3.5 text-slate/75">
                    <Calendar className="w-5 h-5 text-sunset shrink-0" />
                    <span className="text-sm font-medium">Flexible 5–8 day island loops</span>
                  </div>
                  <div className="flex items-center gap-3.5 text-slate/75">
                    <MapPin className="w-5 h-5 text-ocean shrink-0" />
                    <span className="text-sm font-medium">Split vetted boats, skippers &amp; stays directly</span>
                  </div>
                  <div className="flex items-center gap-3.5 text-slate/75">
                    <Users className="w-5 h-5 text-terra shrink-0" />
                    <span className="text-sm font-medium">Small crews of 4–8 verified solo travellers</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Link
                    href={`/dashboard?tab=hub&hub=${destination.id}`}
                    className="w-full px-6 py-4 bg-slate text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-slate/20 hover:bg-slate-mid active:scale-[0.98] transition-all flex items-center justify-center gap-2.5 text-center"
                  >
                    <span className="leading-snug">Apply to Join Crew</span>
                    <ArrowRight className="w-4 h-4 text-lagoon-light shrink-0" />
                  </Link>
                  <Link
                    href={`/dashboard?tab=itinerary`}
                    className="w-full px-6 py-3.5 bg-sunset/10 border border-sunset/20 text-sunset rounded-xl font-bold uppercase tracking-wider text-xs hover:bg-sunset hover:text-white transition-all flex items-center justify-center gap-2 text-center"
                  >
                    <Calendar className="w-4 h-4 shrink-0" />
                    <span className="leading-snug">Save to My Wander List</span>
                  </Link>
                  <p className="text-xs text-center text-slate/65 font-medium leading-relaxed pt-1">
                    Book your own flights · 100% ID-verified crew before chat.
                  </p>
                </div>
              </div>

              <div className="p-8 rounded-2xl bg-ocean/5 border border-ocean/10 flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate/10 overflow-hidden">
                      <Image src={`https://i.pravatar.cc/100?u=${i + 10}`} width={40} height={40} alt="Explorer" />
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-ocean mb-1">Crew Status</p>
                  <p className="text-xs font-bold text-slate">4 Explorers already confirmed</p>
                </div>
              </div>
            </div>
          </div>
            </div>
          )}
        </section>

        {/* Similar Destinations */}
        <section className="bg-slate py-32 px-6">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-xs font-bold uppercase tracking-widest text-lagoon-light mb-20">Similar Paradises</h2>
            <div className="grid md:grid-cols-3 gap-12">
              {fallbackDestinations.filter(d => d.id !== destination.id).slice(0, 3).map((dest) => (
                <Link key={dest.id} href={`/destinations/${dest.id}`} className="group">
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden mb-6">
                    <Image src={dest.image} fill className="object-cover group-hover:scale-110 transition-transform duration-700" alt={dest.title} />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate to-transparent opacity-60" />
                    <div className="absolute bottom-8 left-8">
                      <h4 className="text-2xl font-bold text-white mb-2">{dest.title}</h4>
                      <p className="text-white/60 text-xs font-bold uppercase tracking-widest">{dest.tagline}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
