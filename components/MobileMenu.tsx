"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useProfileStore } from "@/lib/stores/useProfile";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  navLinks: string[];
}

export function MobileMenu({ isOpen, onClose, navLinks }: MobileMenuProps) {
  const { user, isAdmin } = useAuthContext();
  const profile = useProfileStore();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const hasMockUser = typeof window !== "undefined" && !!localStorage.getItem("travelkin-mock-user");
    if (user || hasMockUser) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, [user]);

  if (!isOpen) return null;

  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation menu"
      className="fixed inset-0 z-[100] bg-slate text-white flex flex-col overflow-y-auto overscroll-contain"
    >
      <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
        <span className="text-2xl font-bold tracking-tight whitespace-nowrap inline-flex items-baseline leading-none">
          <span>Travel</span>
          <span className="font-kin font-medium tracking-normal text-lagoon-light text-[1.35em] leading-[0.85] pr-0.5">
            Kin
          </span>
        </span>
        <button
          aria-label="Close navigation menu"
          className="p-2 focus-ring-white rounded-lg"
          onClick={onClose}
        >
          <X className="w-7 h-7" aria-hidden="true" />
        </button>
      </div>

      <nav className="flex flex-col items-start px-6 sm:px-8 py-8 sm:py-12 space-y-5 sm:space-y-8 flex-1">
        {navLinks.map((item) => {
          let href = "/";
          if (item === "Guides") href = "/guides";
          else if (item === "Safety") href = "/safety-commitment";
          else if (item === "Destinations") href = "/destinations";
          else if (item === "Crew") href = "/crew";
          else href = `/#${item.toLowerCase()}`;

          return (
            <Link
              key={item}
              href={href}
              className="text-3xl sm:text-4xl font-bold tracking-tight text-white/85 hover:text-white transition-colors duration-200 focus-ring-white rounded-sm"
              onClick={onClose}
            >
              {item}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 sm:px-8 pb-8 sm:pb-12 pt-4 space-y-3 flex flex-col">
        {isLoggedIn ? (
          <>
            <Link
              href="/dashboard?tab=profile"
              onClick={onClose}
              className="w-full py-4 border border-white/20 rounded-xl text-white font-semibold hover:bg-white/10 transition-colors duration-200 focus-ring-white text-center flex items-center justify-center gap-2"
            >
              {profile.avatar && (
                <div className="relative w-6 h-6 rounded-full overflow-hidden border border-white/20">
                  <Image
                    src={profile.avatar}
                    alt="Avatar"
                    fill
                    sizes="24px"
                    referrerPolicy="no-referrer"
                    unoptimized
                    className="object-cover"
                  />
                </div>
              )}
              <span>My Profile</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={onClose}
                className="w-full py-4 border border-lagoon-light/40 bg-white/10 rounded-xl text-white font-semibold hover:bg-white/15 transition-colors duration-200 focus-ring-white text-center"
              >
                Admin Portal
              </Link>
            )}
            <Link
              href="/dashboard"
              onClick={onClose}
              className="w-full py-4 bg-sunset rounded-xl text-white font-semibold hover:bg-sunset-dark transition-colors duration-200 focus-ring-white text-center"
            >
              Go to Dashboard
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/onboarding"
              onClick={onClose}
              className="w-full py-4 bg-sunset rounded-xl text-white font-semibold hover:bg-sunset-dark transition-colors duration-200 focus-ring-white text-center"
            >
              Join Free
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/dashboard"
                onClick={onClose}
                className="py-3.5 border border-white/20 rounded-xl text-white/90 text-sm font-semibold hover:bg-white/10 transition-colors duration-200 focus-ring-white text-center"
              >
                Explore App
              </Link>
              <Link
                href="/login"
                onClick={onClose}
                className="py-3.5 border border-white/20 rounded-xl text-white/90 text-sm font-semibold hover:bg-white/10 transition-colors duration-200 focus-ring-white text-center"
              >
                Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
