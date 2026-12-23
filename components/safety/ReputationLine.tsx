"use client";

import React from "react";
import { ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MemberReputation } from "@/lib/profiles/reputation";

interface ReputationLineProps {
  isVerified: boolean;
  reputation?: MemberReputation | null;
  context?: "host" | "member";
  className?: string;
}

/**
 * Clean, unboxed typographic trust & earned reputation line.
 * Separates identity proof ("ID Verified") from real behavioural proof
 * ("3 hosted", "2 vouches", or honestly "New host" when history is 0).
 */
export function ReputationLine({
  isVerified,
  reputation,
  context = "host",
  className,
}: ReputationLineProps) {
  const hosted = reputation?.hostedTotal ?? 0;
  const vouches = reputation?.vouchCount ?? 0;
  const showUps = reputation?.showUpCount ?? 0;

  if (!isVerified && hosted === 0 && vouches === 0) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium text-slate/60", className)}>
        <span>Standard Member</span>
      </span>
    );
  }

  const segments: string[] = [];
  if (hosted > 0) {
    segments.push(`${hosted} hosted`);
  }
  if (vouches > 0) {
    segments.push(`${vouches} ${vouches === 1 ? "vouch" : "vouches"}`);
  } else if (showUps > 0) {
    segments.push(`${showUps} checked in`);
  }

  if (segments.length === 0 && isVerified && context === "host") {
    segments.push("New verified host");
  }

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs font-semibold text-slate/70 tabular-nums",
        className
      )}
    >
      {isVerified && (
        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span>ID Verified</span>
        </span>
      )}
      {segments.map((seg) => (
        <React.Fragment key={seg}>
          <span className="text-slate/30" aria-hidden="true">
            ·
          </span>
          <span>{seg}</span>
        </React.Fragment>
      ))}
    </span>
  );
}
