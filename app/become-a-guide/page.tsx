"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Users,
  MapPin,
  Radio,
  MessageSquare,
  Calendar,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { db, isBootstrappedAdminEmail } from "@/lib/firebase";

const NAV_LINKS = ["Destinations", "Crew", "Guides", "Safety"];

export default function HostWithVerificationPage() {
  const { user, loading: authLoading } = useAuthContext();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user) {
      setIsVerified(false);
      return;
    }
    if (isBootstrappedAdminEmail(user.email)) {
      setIsVerified(true);
      return;
    }
    let cancelled = false;
    setCheckingStatus(true);
    const load = async () => {
      try {
        if (!db) return;
        const snap = await getDoc(doc(db, "users", user.uid));
        if (!cancelled && snap.exists()) {
          const data = snap.data();
          setIsVerified(Boolean(data?.isVerified || data?.isLocalGuide || data?.role === "admin"));
        }
      } catch {
        // Non-fatal fallback
      } finally {
        if (!cancelled) setCheckingStatus(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <main className="min-h-screen bg-sand flex flex-col">
      <Navbar
        isScrolled={isScrolled}
        navLinks={NAV_LINKS}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
      />
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        navLinks={NAV_LINKS}
      />

      {/* Header */}
      <section className="bg-slate text-white pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-5">
          <p className="text-xs font-bold uppercase tracking-widest text-lagoon-light">
            Hosting on Travel Kin
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight [text-wrap:balance]">
            One strict ID check unlocks hosting—no separate approval queue.
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
            Anyone can join free to browse, share tips, save personal stop ideas, and use SOS.
            When you&apos;re ready to organize Crew Trips, host Hangouts, share Live Spots, or
            lead local tours, completing one ID check unlocks everything immediately.
          </p>
        </div>
      </section>

      {/* Tier Comparison */}
      <section className="flex-1 py-16 px-6">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate/10 rounded-2xl p-7 space-y-4 shadow-sm">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Standard Member · Free Account
                </p>
                <h2 className="text-xl font-bold text-slate">Always open without ID</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate/75">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Browse all Philippine destinations, guides &amp; festivals</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Share Local Tips, trip photos, bookmarks &amp; votes</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Save personal stop ideas in your Trip Plan</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Emergency SOS tools, numbers &amp; offline Safety Vault</span>
                </li>
              </ul>
            </div>

            <div className="bg-white border-2 border-sunset/40 rounded-2xl p-7 space-y-4 shadow-md">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-sunset">
                  ID Verified · Gov ID + Live Selfie
                </p>
                <h2 className="text-xl font-bold text-slate">Full crew &amp; hosting access</h2>
              </div>
              <ul className="space-y-2.5 text-sm text-slate/80">
                <li className="flex items-start gap-2.5">
                  <Users className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                  <span>Create or join Crew Trips &amp; shared boat/van splits</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                  <span>Add meeting points &amp; cost splits in Trip Plans</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Radio className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                  <span>Host tours, experiences, Hangouts &amp; Live Spots</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageSquare className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                  <span>Send direct 1:1 messages to verified travellers</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Action Card */}
          <div className="bg-white border border-slate/10 rounded-2xl p-8 md:p-10 shadow-sm text-center space-y-5">
            {authLoading || checkingStatus ? (
              <div className="py-6 flex items-center justify-center gap-3 text-slate/65">
                <Loader2 className="w-5 h-5 animate-spin text-sunset" />
                <span className="text-sm font-medium">Checking your account status…</span>
              </div>
            ) : !user ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-slate/5 text-slate flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate">Ready to host or join a crew?</h3>
                  <p className="text-sm text-slate/70 max-w-lg mx-auto leading-relaxed">
                    Create a free account first with Google or email &amp; password, then complete
                    your one-time ID check whenever you want to start hosting.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <Link
                    href="/onboarding"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Create Free Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href="/login?next=/verify%3Freason%3Dlocal_guide"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate text-sm font-bold transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              </>
            ) : isVerified ? (
              <>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate">You&apos;re already unlocked to host</h3>
                  <p className="text-sm text-slate/70 max-w-lg mx-auto leading-relaxed">
                    Your account is ID verified—start a Live Spot right now or post a Crew Trip,
                    tour, or Hangout on the Group Board.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <Link
                    href="/dashboard?tab=live"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Radio className="w-4 h-4" />
                    <span>Start a Live Spot</span>
                  </Link>
                  <Link
                    href="/dashboard?tab=pulse"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    <span>Post on Group Board</span>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-2xl bg-sunset/10 text-sunset flex items-center justify-center mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-2xl font-bold text-slate">Verify your ID to start hosting</h3>
                  <p className="text-sm text-slate/70 max-w-lg mx-auto leading-relaxed">
                    One government ID + live selfie check unlocks creating Crew Trips, adding
                    meeting points &amp; cost splits, hosting tours or Hangouts, Live Spots, and
                    1:1 messaging.
                  </p>
                </div>
                <Link
                  href="/verify?reason=local_guide"
                  className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors"
                >
                  <span>Start ID Verification</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
