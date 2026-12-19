"use client";

import React from "react";
import Link from "next/link";
import { stats } from "@/lib/data";

export function StatCards() {
  return (
    <section className="relative py-10 sm:py-12 z-30 px-4 sm:px-6 overflow-visible bg-background">
      <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat, i) => (
          <Link
            key={i}
            href={stat.href}
            className="bg-white/95 backdrop-blur-md p-4 sm:p-6 md:p-8 rounded-2xl text-center border border-slate/10 shadow-sm hover:shadow-md hover:bg-white transition-all duration-300 flex flex-col justify-start items-center group focus-ring min-w-0"
          >
            <div className="text-lg sm:text-2xl md:text-3xl font-extrabold tracking-tight text-slate mb-1.5 sm:mb-2 leading-tight transition-colors duration-300">
              {stat.value}
            </div>
            <div className="text-[11px] sm:text-xs uppercase tracking-wider font-bold text-slate/75 mb-1.5 sm:mb-2 leading-snug">
              {stat.label}
            </div>
            {stat.description && (
              <p className="text-xs text-slate/65 leading-relaxed font-medium max-w-[220px] mx-auto">
                {stat.description}
              </p>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
