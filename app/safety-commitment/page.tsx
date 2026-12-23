"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  ShieldCheck,
  Heart,
  Clock,
  Phone,
  MapPin,
  CheckCircle,
  Users,
  Eye,
  Lock,
  Zap,
  Globe,
  Bell
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import Link from "next/link";

export default function SafetyCommitmentPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];

  const pillars = [
    {
      icon: ShieldCheck,
      title: "Verified Before Contact",
      desc: "Anyone can browse destinations, share tips, save personal stop ideas, and use SOS with a free account. To join Crew Trips, add meeting points or cost splits, host tours, or send 1:1 messages, members pass a government ID and live selfie check.",
      color: "bg-blue-500",
      image: "/images/safety/community.png"
    },
    {
      icon: Clock,
      title: "Local Help & Planned Support",
      desc: "Today you get verified local emergency numbers, pre-filled GPS SMS drafts for your contacts, and an offline stay card. Dedicated 24/7 human response support is planned for full launch.",
      color: "bg-sunset",
      image: "/images/safety/response.png"
    },
    {
      icon: MapPin,
      title: "Safe Places & ID-Verified Hosts",
      desc: "We highlight trusted public meeting spots and require every host organizing Crew Trips, Hangouts, tours, or Live Spots to pass our strict ID check first.",
      color: "bg-green-500",
      image: "/images/safety/guides.png"
    }
  ];

  const protocols = [
    {
      title: "ID & Live Selfie Check",
      status: "Stripe Ready",
      detail: "Our hosted ID verification flow checks your passport or driving licence and compares it with a live selfie to confirm you are a real person—no raw ID images stored by us.",
      icon: Lock
    },
    {
      title: "Safety Profile Before You Meet",
      status: "Live",
      detail: "See a member's verification status, shared trips, and profile details before meeting. You can also ask for a short video call first.",
      icon: ShieldCheck
    },
    {
      title: "Emergency SOS & Check-ins",
      status: "Gateway Ready",
      detail: "Direct verified emergency numbers, cloud-synced contacts, GPS SMS drafts, unlisted live status links, and a server-side SMS dispatch gateway ready for Twilio or Semaphore credentials.",
      icon: Bell
    },
    {
      title: "Block, Report & Fast Review",
      status: "Live",
      detail: "Only ID-verified members can message you. You can block or report anyone in one tap, and reports go straight into our moderation queue.",
      icon: Users
    }
  ];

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

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col overflow-hidden bg-slate">
        {/* Background Decorative Blobs */}
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-sunset/20 blur-[100px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-ocean/20 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]" />

        <div className="absolute inset-0 z-0">
          <Image
            src="/images/safety-hero.png"
            alt="Safety and Peace of Mind"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate/80 via-slate/40 to-slate/90 z-10" />
          <div className="absolute inset-0 bg-black/20 z-10" />
        </div>

        {/* Content Area - Centered with plenty of breathing room */}
        <div className="container mx-auto px-6 relative z-10 pt-32 pb-32 flex-grow flex flex-col justify-center items-center text-center">
          <div className="max-w-5xl mx-auto">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-lagoon-light/15 border border-lagoon-light/35 text-lagoon-light text-xs sm:text-sm font-bold tracking-widest uppercase mb-6 sm:mb-8 backdrop-blur-md"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lagoon-light opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-lagoon-light"></span>
              </span>
              Global Safety Network Active
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[36px] sm:text-5xl lg:text-[62px] font-bold text-white mb-6 leading-[1.12] tracking-tight drop-shadow-sm [text-wrap:balance]"
            >
              <span className="md:whitespace-nowrap">Your Safety is Our</span>
              <span className="block font-script font-normal tracking-normal text-lagoon-light text-[50px] sm:text-[68px] lg:text-[86px] leading-[1.1] mt-1.5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] md:whitespace-nowrap">
                Top Priority.
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-base sm:text-lg md:text-xl text-white/85 max-w-2xl mx-auto mb-10 leading-relaxed font-medium"
            >
              We designed clear, simple safety tools for solo travellers — so you can explore freely and always know who you are meeting.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link href="/destinations" className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 bg-sunset text-white font-bold rounded-2xl hover:scale-105 transition-transform shadow-xl text-center">
                Explore Destinations
              </Link>
              <Link href="/guides" className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 bg-white/10 backdrop-blur-md text-white font-bold rounded-2xl border border-white/20 hover:bg-white/20 transition-all text-center">
                Read Safety Guides
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Stats Strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="relative z-10 bg-white/5 backdrop-blur-xl border-t border-white/10"
        >
          <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-8 text-white">
              {[
                { label: "Required Before Chat", value: "ID Check", status: "Demo Flow" },
                { label: "Photo GPS Stripped", value: "Auto-Clean", status: "Live" },
                { label: "Public First Meets", value: "Safe Spots", status: "Starter Data" },
                { label: "SOS & Trusted Alerts", value: "One-Tap Help", status: "Preview Only" },
              ].map((stat, i) => (
                <div key={i} className="text-center md:text-left min-w-0">
                  <p className="text-lagoon-light text-lg sm:text-2xl font-bold mb-1 leading-tight">{stat.value}</p>
                  <p className="text-white/75 text-[11px] sm:text-xs font-bold uppercase tracking-wider sm:tracking-widest leading-snug">{stat.label}</p>
                  <p className={`text-[11px] font-semibold mt-1.5 tracking-wide ${stat.status === "Live" ? "text-emerald-300" : "text-amber-300/90"}`}>
                    Status: {stat.status}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </section>

      {/* The Pillars - Interactive Section */}
      <section className="py-24 bg-sand">
        <div className="container mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-bold text-slate mb-6">How We Keep You Safe</h2>
            <p className="text-slate-mid text-lg max-w-2xl mx-auto">
              Every part of Travel Kin is built around three simple safety promises.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="space-y-4">
              {pillars.map((pillar, idx) => (
                <motion.div
                  key={pillar.title}
                  onClick={() => setActiveTab(idx)}
                  className={`p-5 sm:p-8 rounded-3xl cursor-pointer transition-all duration-300 ${activeTab === idx
                    ? "bg-white shadow-2xl scale-[1.01] sm:scale-[1.02] border-l-8 border-sunset"
                    : "bg-transparent opacity-65 hover:opacity-100"
                    }`}
                >
                  <div className="flex items-start gap-4 sm:gap-6">
                    <div className={`p-3 sm:p-4 rounded-2xl ${pillar.color} text-white shrink-0`}>
                      <pillar.icon className="w-6 h-6 sm:w-8 sm:h-8" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-xl sm:text-2xl font-bold text-slate mb-1.5 sm:mb-2">{pillar.title}</h3>
                      <p className="text-sm sm:text-base text-slate-mid leading-relaxed">
                        {pillar.desc}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={pillars[activeTab].image}
                    alt={pillars[activeTab].title}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate/60 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-10 sm:right-10 text-white">
                    <p className="text-xs sm:text-sm font-bold uppercase tracking-widest text-lagoon-light mb-2">Our Standard</p>
                    <h4 className="text-2xl sm:text-4xl font-bold leading-tight">{pillars[activeTab].title}</h4>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Protocols Grid */}
      <section className="py-24 bg-slate text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-sunset/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="mb-14 text-center max-w-2xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold mb-5">Extra Layers of Protection</h2>
            <p className="text-white/75 text-lg">Simple backup tools help keep you safe, even on remote islands with weak phone signal.</p>
          </div>
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {protocols.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                viewport={{ once: true }}
                className="group flex flex-col h-full p-6 sm:p-8 rounded-2xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-lagoon-light/40 transition-colors duration-300"
              >
                <div className="flex items-start gap-4 sm:gap-5 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-lagoon-light/15 border border-lagoon-light/25 flex items-center justify-center shrink-0">
                    <p.icon className="w-6 h-6 text-lagoon-light" strokeWidth={1.75} />
                  </div>
                  <h4 className="text-xl sm:text-2xl font-bold leading-snug text-white pt-1 [text-wrap:balance]">
                    {p.title}
                  </h4>
                </div>
                <p className="text-white/80 leading-relaxed text-[15px] flex-1">
                  {p.detail}
                </p>
                <div className="mt-7 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white/60 group-hover:text-lagoon-light transition-colors tracking-wide">
                    Included for every member
                  </span>
                  <span className="text-[11px] font-semibold text-amber-300/90 tracking-wide whitespace-nowrap">
                    {p.status}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Infrastructure */}
      <section className="py-24 bg-sand overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            <div className="w-full lg:w-1/2">
              <span className="inline-block px-4 py-2 bg-ocean/10 text-ocean rounded-full text-xs font-bold uppercase tracking-widest mb-6">UK Privacy &amp; Law</span>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold text-slate mb-6 sm:mb-8 leading-tight">We Check Your ID. We Do Not Keep It.</h2>
              <p className="text-base sm:text-xl text-slate/70 leading-relaxed mb-8 sm:mb-10">
                Travel Kin Ltd is based in England &amp; Wales and follows UK data protection and online safety laws.
                We confirm who you are without storing copies of your passport or ID card.
              </p>
              <div className="space-y-6">
                {[
                  {
                    title: "No Stored ID Photos",
                    desc: "Your passport, driving licence, and selfie are checked by our trusted ID partner and deleted right after the check finishes. We only keep your verified status, issuing country, and a secure code so banned accounts cannot sign up again."
                  },
                  {
                    title: "Your Permission Comes First",
                    desc: "Face matching is protected under UK law. We ask for your clear permission before you take a selfie, and you can remove that permission anytime."
                  },
                  {
                    title: "Safer Messaging & Photos",
                    desc: "Only verified members can send direct messages. We also remove hidden GPS location data from uploaded trip photos and review reported accounts quickly."
                  }
                ].map((item, idx) => (
                  <div key={idx} className="flex gap-6 items-start">
                    <div className="mt-1 p-2 bg-white rounded-xl shadow-md">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <h5 className="font-bold text-slate text-lg mb-1">{item.title}</h5>
                      <p className="text-slate/60 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="w-full lg:w-1/2 relative">
              <div className="absolute inset-0 bg-sunset/10 blur-[80px] rounded-full" />
              <div className="relative p-3 sm:p-4 bg-white rounded-2xl shadow-2xl border border-slate/5 overflow-hidden">
                <div className="grid grid-cols-2 gap-2">
                  <div className="aspect-[4/5] relative rounded-2xl overflow-hidden">
                    <Image src="/images/bali.png" alt="Secure Bali" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover grayscale-[0.5] opacity-80" />
                    <div className="absolute inset-0 bg-slate/40 flex items-center justify-center">
                      <Shield className="w-8 h-8 text-white/75" />
                    </div>
                  </div>
                  <div className="aspect-[4/5] relative rounded-2xl overflow-hidden">
                    <Image src="/images/siargao.png" alt="Secure Siargao" fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover grayscale-[0.5] opacity-80" />
                    <div className="absolute inset-0 bg-slate/40 flex items-center justify-center">
                      <MapPin className="w-8 h-8 text-white/75" />
                    </div>
                  </div>
                </div>
                <div className="mt-4 sm:mt-6 p-4 sm:p-6 bg-slate text-white rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5 text-green-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] sm:text-xs font-bold text-white/75 uppercase tracking-wider sm:tracking-widest">UK Privacy Standard</p>
                      <p className="text-sm font-bold leading-snug">ID photos deleted after check</p>
                    </div>
                  </div>
                  <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-lagoon-light shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 bg-sunset">
        <div className="container mx-auto px-6 text-center text-white">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
          >
            <ShieldCheck className="w-20 h-20 mx-auto mb-8 text-white drop-shadow-xl" />
            <h2 className="text-4xl md:text-6xl font-bold mb-8">Ready to travel with confidence?</h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto mb-12">
              Verify once and explore knowing everyone you message is a real, checked traveller.
            </p>
            <Link
              href="/verify"
              className="inline-flex items-center px-10 py-5 bg-slate text-white text-lg font-bold rounded-2xl hover:bg-slate-mid transition-all shadow-2xl active:scale-95"
            >
              Get Verified Today
            </Link>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
