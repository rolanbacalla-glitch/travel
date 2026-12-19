"use client";

import React from "react";
import Link from "next/link";
import { Camera, AtSign, Globe, Play } from "lucide-react";
import { useCookieConsent } from "@/components/providers/CookieConsentProvider";

export function Footer() {
  const { openSettings } = useCookieConsent();
  const socialLinks = [
    { icon: Camera, label: "Instagram" },
    { icon: AtSign, label: "Threads & Social" },
    { icon: Globe, label: "Community" },
    { icon: Play, label: "YouTube" },
  ];

  return (
    <footer className="bg-slate text-white pt-20 md:pt-32 pb-10 md:pb-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-12 md:gap-16 mb-16 md:mb-24">
          <div className="col-span-1 md:col-span-2">
            <Link
              href="/"
              className="text-4xl font-bold tracking-tight text-white mb-8 inline-flex items-baseline leading-none whitespace-nowrap"
            >
              <span>Travel</span>
              <span className="font-kin font-medium tracking-normal text-lagoon-light text-[1.35em] leading-[0.85] pr-1">
                Kin
              </span>
            </Link>
            <p className="text-white/75 text-base max-w-sm mb-8 leading-relaxed">
              A safety-first community for solo travellers across the Philippines and Southeast Asia — built around real ID checks and small, friendly crews.
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social, i) => (
                <Link
                  key={i}
                  href="/dashboard"
                  aria-label={`${social.label} — Preview Travel Kin`}
                  className="w-11 h-11 rounded-full border border-white/15 flex items-center justify-center hover:bg-white hover:text-slate transition-all duration-300"
                >
                  <social.icon className="w-4 h-4" strokeWidth={1.75} />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-lagoon-light mb-6">
              Explore
            </h4>
            <ul className="space-y-3.5">
              {[
                { label: "Destinations", href: "/destinations" },
                { label: "Travel Crews", href: "/crew" },
                { label: "Travel Guides", href: "/guides" },
                { label: "Safety Commitment", href: "/safety-commitment" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/75 hover:text-white transition-colors font-medium text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-lagoon-light mb-6">
              Get Started
            </h4>
            <ul className="space-y-3.5">
              {[
                { label: "Build Your Crew Profile", href: "/onboarding" },
                { label: "ID Verification", href: "/verify" },
                { label: "Become a Local Guide", href: "/become-a-guide" },
                { label: "Member Dashboard", href: "/dashboard" },
                { label: "Sign In", href: "/login" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-white/75 hover:text-white transition-colors font-medium text-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
          <div className="text-white/70 text-xs font-semibold tracking-wide">
            © {new Date().getFullYear()} Travel Kin Ltd. All rights reserved.
          </div>
          <div className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-3 text-xs font-semibold text-white/70">
            <Link href="/privacy-policy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms-of-service" className="hover:text-white">
              Terms of Service
            </Link>
            <Link href="/cookie-policy" className="hover:text-white">
              Cookie Policy
            </Link>
            <button
              type="button"
              onClick={openSettings}
              className="hover:text-white transition-colors"
            >
              Cookie Settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
