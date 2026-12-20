"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  MapPin,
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
  Check
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { GUIDE_DESTINATIONS } from "@/lib/data";
import { matchesFieldsFuzzy } from "@/lib/destinations/fuzzyMatch";

const PACKING_ESSENTIALS = [
  { icon: Backpack, title: "Dry Bag", desc: "Bring a 20L dry bag to keep your phone and clothes dry on boats." },
  { icon: Wifi, title: "eSIM", desc: "Use Airalo or a local GOMO SIM for reliable mobile internet." },
  { icon: Phone, title: "Grab App", desc: "Download Grab for safe rides with clear prices in cities." },
  { icon: Droplets, title: "Reef-Safe Sunscreen", desc: "Protect your skin and the sea when you swim." }
];

export default function GuidesPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "subscribed" | "error">("idle");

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

  const toggleChecklist = (item: string) => {
    setCheckedItems((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const totalChecklistItems = DOCUMENTS_CHECKLIST.length + HEALTH_CHECKLIST.length;
  const completedChecklistCount = Object.values(checkedItems).filter(Boolean).length;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const filteredDestinations = GUIDE_DESTINATIONS.filter((d) => {
    const q = searchQuery.trim();
    const matchesQuery =
      !q || matchesFieldsFuzzy(q, [d.title, d.tagline, d.desc, ...d.tags]).matched;
    const matchesTab =
      activeTab === "all" ||
      d.tags.some((t) => t.toLowerCase().includes(activeTab)) ||
      (activeTab === "beach" && d.tags.some((t) => /surf|island|lagoon|beach/i.test(t))) ||
      (activeTab === "adventure" && d.tags.some((t) => /adventure|dive|nature|waterfall|reef/i.test(t))) ||
      (activeTab === "social" && d.tags.some((t) => /social|night|vibe|community/i.test(t)));
    return matchesQuery && matchesTab;
  });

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

      {/* ══════════════════════════════════════════════════════════
          HERO SECTION - CINEMATIC & BOLD
          ══════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-slate pt-28 pb-16 sm:pt-32 sm:pb-20">
        {/* Background image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/1450360/pexels-photo-1450360.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Siargao Coastline"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/55 to-slate/90 z-10" />
          <div className="absolute inset-0 bg-black/25 z-10" />
        </div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lagoon-light/15 border border-lagoon-light/35 text-lagoon-light text-xs sm:text-sm font-bold tracking-widest uppercase mb-6 sm:mb-8 backdrop-blur-md"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lagoon-light opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-lagoon-light"></span>
            </span>
            Solo Expedition 2026
          </motion.span>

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
            Simple, practical advice for travelling the Philippines on your own — what to pack, where to go, and how to stay safe.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="/solo-survival-kit.pdf"
              download
              className="group relative w-full sm:w-auto px-9 py-4 bg-sunset hover:bg-sunset-dark text-white font-bold rounded-xl shadow-xl transition-all active:scale-95 inline-flex items-center justify-center gap-2"
            >
              <span>Download PDF (Preview)</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#checklist"
              className="w-full sm:w-auto px-9 py-4 bg-white/10 backdrop-blur-md border border-white/25 text-white font-bold rounded-xl hover:bg-white/20 transition-all inline-flex items-center justify-center"
            >
              View Checklist
            </a>
          </motion.div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-xs font-semibold text-amber-300/90 tracking-wide"
          >
            PDF Status: Placeholder file — full guide coming soon
          </motion.p>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          CHECKLIST SECTION
          ══════════════════════════════════════════════════════════ */}
      <section id="checklist" className="py-24 px-6 bg-sand relative z-20 scroll-mt-24">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-sunset font-bold tracking-widest uppercase text-xs mb-4 block">Preparation</span>
            <h2 className="text-4xl md:text-6xl font-bold text-slate mb-5">The <span className="text-sunset">Solo Checklist</span>.</h2>
            <p className="text-slate-mid text-lg font-medium max-w-2xl mx-auto">
              Tap items as you pack. {completedChecklistCount} of {totalChecklistItems} checked.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
            <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-slate/10">
              <h3 className="text-xl sm:text-2xl font-bold text-slate mb-5 sm:mb-6 flex items-center gap-3"><Shield className="text-sunset w-5 h-5 sm:w-6 sm:h-6 shrink-0" /> Documents &amp; Admin</h3>
              <ul className="space-y-3">
                {DOCUMENTS_CHECKLIST.map((item) => {
                  const checked = !!checkedItems[item];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item)}
                        className="w-full flex items-start gap-3 text-left p-2 -mx-2 rounded-xl hover:bg-slate/[0.03] transition-colors"
                      >
                        <span className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? "bg-sunset border-sunset text-white" : "border-slate/25 bg-white"}`}>
                          {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                        <span className={`font-medium text-sm sm:text-base transition-colors ${checked ? "text-slate/45 line-through" : "text-slate/80"}`}>
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="bg-white p-5 sm:p-8 rounded-2xl shadow-sm border border-slate/10">
              <h3 className="text-xl sm:text-2xl font-bold text-slate mb-5 sm:mb-6 flex items-center gap-3"><Heart className="text-sunset w-5 h-5 sm:w-6 sm:h-6 shrink-0" /> Health &amp; Safety</h3>
              <ul className="space-y-3">
                {HEALTH_CHECKLIST.map((item) => {
                  const checked = !!checkedItems[item];
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => toggleChecklist(item)}
                        className="w-full flex items-start gap-3 text-left p-2 -mx-2 rounded-xl hover:bg-slate/[0.03] transition-colors"
                      >
                        <span className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? "bg-sunset border-sunset text-white" : "border-slate/25 bg-white"}`}>
                          {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
                        </span>
                        <span className={`font-medium text-sm sm:text-base transition-colors ${checked ? "text-slate/45 line-through" : "text-slate/80"}`}>
                          {item}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          SEARCH & FILTER - INTERACTIVE
          ══════════════════════════════════════════════════════════ */}
      <section className="py-20 px-6 relative z-30">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-4 md:p-6 flex flex-col md:flex-row gap-4 items-center border border-slate-100">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-slate-300 w-4 h-4 sm:w-5 sm:h-5" />
              <input
                type="text"
                placeholder="Search islands, activities, or vibes..."
                className="w-full pl-11 sm:pl-16 pr-4 sm:pr-6 py-3.5 sm:py-5 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-sunset transition-all text-sm sm:text-base text-slate-700 font-medium"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {["all", "beach", "adventure", "social"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 sm:px-6 py-2.5 sm:py-4 rounded-xl font-bold capitalize transition-all whitespace-nowrap text-xs sm:text-sm ${activeTab === tab
                    ? "bg-slate text-white shadow-md"
                    : "bg-slate/5 text-slate/70 hover:bg-slate/10 hover:text-slate"
                    }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section >

      {/* ══════════════════════════════════════════════════════════
          DESTINATION CARDS - BENTO GRID STYLE
          ══════════════════════════════════════════════════════════ */}
      < section className="py-20 px-6 max-w-7xl mx-auto" >
        <div className="mb-12 sm:mb-20 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="text-sunset font-bold tracking-widest uppercase text-xs mb-4 block">Destination Guides</span>
            <h2 className="text-4xl sm:text-5xl md:text-7xl font-bold text-slate mb-4 sm:mb-6 leading-tight">Explore Our <span className="text-sunset">Top Islands</span>.</h2>
            <p className="text-slate-mid text-base sm:text-lg md:text-xl font-medium">
              We picked these places for solo safety, easy transport, and how friendly it is to meet other travellers.
            </p>
          </div>
          <div className="flex gap-6 shrink-0">
            <div className="text-right">
              <p className="text-xl font-bold text-slate">ID-Checked</p>
              <p className="text-xs text-slate/60 uppercase font-bold tracking-widest">Before Chat</p>
            </div>
            <div className="w-[1px] h-11 bg-slate/15" />
            <div className="text-right">
              <p className="text-xl font-bold text-slate">Plain Advice</p>
              <p className="text-xs text-slate/60 uppercase font-bold tracking-widest">Zero Fluff</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {filteredDestinations.map((dest, i) => (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden mb-6 sm:mb-8 shadow-2xl">
                <Image
                  src={dest.image}
                  alt={dest.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate/90 via-slate/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                {/* Floating Tags */}
                <div className="absolute top-4 left-4 sm:top-8 sm:left-8 flex flex-wrap gap-2 max-w-[calc(100%-5.5rem)]">
                  {dest.tags.map(tag => (
                    <span key={tag} className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest border border-white/30">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="absolute top-4 right-4 sm:top-8 sm:right-8 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center text-white">
                  <span className="text-xs font-bold leading-none">{dest.safetyScore.split('/')[0]}</span>
                  <span className="text-[10px] sm:text-xs uppercase font-bold opacity-75 tracking-tighter">Safe</span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 sm:bottom-10 sm:left-10 sm:right-10">
                  <p className="text-lagoon-light font-bold uppercase tracking-wider text-xs mb-1.5 sm:mb-2">{dest.tagline}</p>
                  <h3 className="text-2xl sm:text-4xl md:text-5xl font-bold text-white mb-3 sm:mb-4 leading-tight">{dest.title}</h3>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-white/85">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 fill-lagoon-light text-lagoon-light" />
                      <span className="text-sm font-bold tabular-nums">{dest.rating}</span>
                    </div>
                    <div className="w-1 h-1 rounded-full bg-white/40" />
                    <span className="text-xs sm:text-sm font-medium">Recommended by 2,000+ travellers</span>
                  </div>
                </div>
              </div>

              <div className="px-4">
                <p className="text-slate-mid text-lg leading-relaxed mb-6">
                  {dest.desc}
                </p>
                <Link
                  href={`/guides/${dest.id}`}
                  className="inline-flex items-center gap-3 text-slate font-bold uppercase tracking-widest text-xs group/link"
                >
                  Read Full Guide
                  <span className="w-10 h-10 rounded-full bg-white flex items-center justify-center group-hover/link:bg-sunset group-hover/link:text-white transition-all shadow-sm">
                    <ChevronRight className="w-5 h-5" />
                  </span>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
        {filteredDestinations.length === 0 && (
          <div className="py-16 text-center space-y-3">
            <p className="text-lg font-bold text-slate">No guides match that filter.</p>
            <button
              type="button"
              onClick={() => { setSearchQuery(""); setActiveTab("all"); }}
              className="text-xs font-bold uppercase tracking-wider text-sunset hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </section >

      {/* ══════════════════════════════════════════════════════════
          QUICK TIPS SECTION - GLASSY TILES
          ══════════════════════════════════════════════════════════ */}
      < section className="py-20 sm:py-32 px-6 bg-slate overflow-hidden relative" >
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-lagoon-light/10 blur-[150px] rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-ocean/15 blur-[150px] rounded-full translate-y-1/2 -translate-x-1/4" />

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-12 sm:mb-20">
            <span className="text-lagoon-light font-bold tracking-widest uppercase text-xs mb-4 sm:mb-6 block">The Essentials</span>
            <h2 className="text-4xl sm:text-5xl md:text-8xl font-bold text-white leading-tight mb-4">
              Pack <span className="text-lagoon-light">Light.</span>
            </h2>
            <p className="text-white/75 text-base sm:text-lg mb-8 sm:mb-10 max-w-lg mx-auto">
              Bring only what you really need. These four items help on almost every trip in the Philippines.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {PACKING_ESSENTIALS.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 sm:p-10 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all group"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-lagoon-light/15 border border-lagoon-light/25 flex items-center justify-center mb-6 sm:mb-8 group-hover:scale-110 transition-transform">
                  <item.icon className="w-7 h-7 sm:w-8 sm:h-8 text-lagoon-light" />
                </div>
                <h4 className="text-xl sm:text-2xl font-bold text-white mb-3 sm:mb-4">{item.title}</h4>
                <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section >

      {/* ══════════════════════════════════════════════════════════
          NEWSLETTER / CTA
          ══════════════════════════════════════════════════════════ */}
      < section className="py-20 sm:py-40 px-4 sm:px-6" >
        <div className="max-w-5xl mx-auto relative rounded-3xl overflow-hidden bg-white shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-sunset/5 to-transparent" />
          <div className="relative z-10 p-6 sm:p-12 md:p-24 text-center">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold text-slate mb-5 sm:mb-8 leading-tight">
              Weekly <span className="text-sunset">Travel Tips</span>.
            </h2>
            <p className="text-slate-mid text-base sm:text-xl mb-8 sm:mb-12 max-w-xl mx-auto font-medium">
              Get weekly local tips, ferry updates, and honest solo travel advice delivered every Sunday.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus !== "idle") setNewsletterStatus("idle");
                }}
                placeholder="you@example.com"
                aria-label="Email address for weekly travel tips"
                className="flex-1 px-6 py-4 rounded-xl bg-slate/5 border border-slate/10 focus:outline-none focus:ring-2 focus:ring-sunset transition-all text-slate font-semibold"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-sunset hover:bg-sunset-dark text-white font-bold uppercase tracking-wider text-xs rounded-xl transition-all active:scale-95 shadow-md"
              >
                Subscribe
              </button>
            </form>
            {newsletterStatus === "subscribed" && (
              <p className="mt-4 text-sm font-bold text-sunset">
                Preview saved locally — live email delivery is not connected yet.
              </p>
            )}
            {newsletterStatus === "error" && (
              <p className="mt-4 text-sm font-bold text-red-600">
                Please enter a valid email address.
              </p>
            )}
            <p className="mt-6 text-xs text-slate/65 font-semibold tracking-wide">
              No spam · <span className="text-amber-700 font-bold">Status: Preview Only (email signup not connected yet)</span>
            </p>
          </div>
        </div>
      </section >

      <Footer />
    </main >
  );
}
