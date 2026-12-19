"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star, Shield, MapPin, Calendar, Users, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { GUIDE_DESTINATIONS } from "@/lib/data";

export default function GuideDetailPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const guide = GUIDE_DESTINATIONS.find((g) => g.id === id);

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  if (!guide) {
    return (
      <div className="min-h-screen bg-sand flex flex-col items-center justify-center">
        <h1 className="text-4xl font-bold text-slate mb-4">Guide not found</h1>
        <Link href="/guides" className="text-sunset font-bold hover:underline">
          Return to Guides
        </Link>
      </div>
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
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/85 via-slate/50 to-slate/90 z-10" />
        </div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 text-center">
          <Link href="/guides" className="inline-flex items-center gap-2 text-white/85 hover:text-white transition-colors font-bold text-xs uppercase tracking-widest mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Guides
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold text-white mb-5 leading-tight"
          >
            {guide.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl md:text-2xl text-lagoon-light font-semibold"
          >
            {guide.tagline}
          </motion.p>
        </div>
      </section>

      <section className="py-12 sm:py-20 px-4 sm:px-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 md:p-12 -mt-20 sm:-mt-32 relative z-30 border border-slate-100">
          <div className="flex flex-wrap items-center gap-3 sm:gap-6 mb-8 sm:mb-10 pb-8 sm:pb-10 border-b border-slate-100">
            <div className="flex items-center gap-2 text-slate font-bold text-sm sm:text-base">
              <Star className="w-5 h-5 text-sunset fill-sunset" />
              {guide.rating} Rating
            </div>
            <div className="hidden sm:block w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex items-center gap-2 text-slate font-bold text-sm sm:text-base">
              <Shield className="w-5 h-5 text-emerald-500" />
              Safety Score: {guide.safetyScore}
            </div>
            <div className="hidden sm:block w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex flex-wrap gap-2">
              {guide.tags.map(tag => (
                <span key={tag} className="px-3 py-1 rounded-full bg-slate-50 text-slate-500 text-xs font-bold uppercase tracking-widest border border-slate-200">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="prose prose-lg prose-slate max-w-none">
            <p className="text-slate-600 leading-relaxed text-xl mb-8">
              {guide.desc}
            </p>
            
            <h3 className="text-2xl font-bold text-slate mb-4 mt-12">Solo Survival Tips</h3>
            <ul className="space-y-4 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="text-sunset font-bold mt-1">1.</span>
                <span>Connect with local communities and verified solo travellers through our app to plan your days.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-sunset font-bold mt-1">2.</span>
                <span>Keep your emergency contacts updated in your Kin profile. Our 24/7 team monitors local alerts.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-sunset font-bold mt-1">3.</span>
                <span>Respect local customs and environments. Leave no trace, and support local businesses wherever possible.</span>
              </li>
            </ul>

            <h3 className="text-2xl font-bold text-slate mb-4 mt-12">Getting Around</h3>
            <p className="text-slate-600 leading-relaxed mb-12">
              Tricycles and motorbikes are the main mode of transport. Always negotiate fares before hopping in, or use trusted local apps if available. If renting a scooter, ensure you have an international licence and always wear a helmet—safety first.
            </p>

            {/* Cross-Link Actions to Dashboard */}
            <div className="p-5 sm:p-8 rounded-3xl bg-slate/5 border border-slate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5 sm:gap-6 not-prose">
              <div>
                <h4 className="text-xl font-bold text-slate mb-1">Travelling to {guide.title}?</h4>
                <p className="text-sm text-slate-500">Connect with active solo travellers or add this island loop to your itinerary.</p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full sm:w-auto">
                <Link
                  href={`/dashboard?tab=itinerary`}
                  className="w-full sm:w-auto justify-center px-6 py-3.5 bg-sunset text-white font-bold rounded-2xl text-xs uppercase tracking-widest hover:bg-sunset/90 transition-all flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4 shrink-0" />
                  <span>Add to Wander List</span>
                </Link>
                <Link
                  href={`/dashboard?tab=hub&hub=${guide.id}`}
                  className="w-full sm:w-auto justify-center px-6 py-3.5 bg-slate text-white font-bold rounded-2xl text-xs uppercase tracking-widest hover:bg-slate/90 transition-all flex items-center gap-2"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>Discover Kin in {guide.title}</span>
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
