"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Star } from "lucide-react";
import {
  getDestinationFieldGuide,
  getDestinationSpendTier,
} from "@/lib/data/destinationGuides";

export interface ShelfDestination {
  id: string;
  title: string;
  region: string;
  vibe: string;
  tagline: string;
  image: string;
  tag: string;
  rating?: number;
}

interface DestinationShelfProps {
  title: string;
  subtitle: string;
  items: ShelfDestination[];
  onSeeAll?: () => void;
  seeAllLabel?: string;
}

export function DestinationShelf({
  title,
  subtitle,
  items,
  onSeeAll,
  seeAllLabel = "See all",
}: DestinationShelfProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateArrows();
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [updateArrows, items.length]);

  const scrollByCard = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  if (items.length === 0) return null;

  return (
    <section className="relative">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate leading-tight">
            {title}
          </h2>
          <p className="text-sm sm:text-base text-slate/65 font-medium mt-1">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onSeeAll && (
            <button
              type="button"
              onClick={onSeeAll}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-ocean hover:text-slate transition-colors mr-2"
            >
              {seeAllLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <div className="hidden md:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByCard("left")}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="w-9 h-9 rounded-full border border-slate/15 bg-white flex items-center justify-center text-slate transition-all hover:border-slate/35 disabled:opacity-30 disabled:cursor-default focus-ring"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("right")}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="w-9 h-9 rounded-full border border-slate/15 bg-white flex items-center justify-center text-slate transition-all hover:border-slate/35 disabled:opacity-30 disabled:cursor-default focus-ring"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="w-full overflow-x-auto scrollbar-hide snap-x snap-mandatory -mx-2 px-2 pb-2"
      >
        <div className="flex gap-5 w-max">
          {items.map((dest) => {
            const idealStay = getDestinationFieldGuide(dest.id)?.idealStay;
            const spendTier = getDestinationSpendTier(dest.id);
            return (
              <Link
                key={dest.id}
                href={`/destinations/${dest.id}`}
                className="group relative w-[min(78vw,300px)] sm:w-[320px] shrink-0 snap-start rounded-2xl overflow-hidden bg-slate shadow-lg hover:shadow-xl transition-shadow focus-ring"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={dest.image}
                    alt={dest.title}
                    fill
                    sizes="(max-width: 640px) 78vw, 320px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate/90 via-slate/20 to-transparent opacity-75 group-hover:opacity-90 transition-opacity duration-300" />

                  <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-full text-[11px] font-bold text-white uppercase tracking-wider border border-white/25">
                      {dest.region}
                    </span>
                    <span className="px-2.5 py-1 bg-slate/45 backdrop-blur-md rounded-full text-[11px] font-semibold text-white/95 border border-white/15">
                      {spendTier}
                    </span>
                  </div>

                  <div className="absolute bottom-4 left-4 right-4 text-left">
                    <h3 className="text-lg font-bold tracking-tight text-white leading-snug">
                      {dest.title}
                    </h3>
                    <p className="text-white/80 text-xs font-medium line-clamp-1 mt-0.5 mb-2.5">
                      {dest.tagline}
                    </p>
                    <div className="flex items-center justify-between pt-2.5 border-t border-white/15">
                      <span className="text-xs font-semibold text-white/95 inline-flex items-center gap-1.5 tabular-nums">
                        {typeof dest.rating === "number" && (
                          <>
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                            <span>{dest.rating.toFixed(1)}</span>
                          </>
                        )}
                        {idealStay && (
                          <>
                            {typeof dest.rating === "number" && (
                              <span className="text-white/40" aria-hidden="true">·</span>
                            )}
                            <span className="text-white/85 font-medium">{idealStay}</span>
                          </>
                        )}
                      </span>
                      <span className="text-[11px] font-bold text-lagoon-light uppercase tracking-wider inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
