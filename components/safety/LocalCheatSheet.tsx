"use client";

import React, { useState } from "react";
import { Phone, AlertTriangle, MessageSquare } from "lucide-react";
import { LOCAL_SAFETY_GUIDES } from "@/lib/data/localSafetyGuides";
import { cn } from "@/lib/utils";

export function LocalCheatSheet() {
  const [selectedId, setSelectedId] = useState<string>(LOCAL_SAFETY_GUIDES[0].id);
  const guide =
    LOCAL_SAFETY_GUIDES.find((g) => g.id === selectedId) || LOCAL_SAFETY_GUIDES[0];

  return (
    <section className="bg-white border border-slate/10 rounded-2xl p-6 md:p-7 shadow-sm space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate/10 pb-4">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-slate">Local Safety, Scams &amp; Etiquette</h3>
          <p className="text-xs sm:text-sm text-slate/65 font-medium">
            Quick emergency numbers, common pricing tricks, and local customs for {guide.country} ({guide.regionExample}).
          </p>
        </div>

        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F8F9FA] border border-slate/10 rounded-lg self-start"
          role="tablist"
          aria-label="Choose destination country"
        >
          {LOCAL_SAFETY_GUIDES.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === guide.id}
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap",
                item.id === guide.id
                  ? "bg-slate text-white shadow-sm"
                  : "text-slate/70 hover:text-slate"
              )}
            >
              {item.country}
            </button>
          ))}
        </div>
      </div>

      {/* Emergency Numbers Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {guide.emergencyNumbers.map((entry) => {
          const telHref = `tel:${entry.dialNumber || entry.number.replace(/[^0-9+]/g, "")}`;
          return (
            <div
              key={`${guide.id}-${entry.label}`}
              className="p-4 rounded-xl bg-[#F8F9FA] border border-slate/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate">{entry.label}</p>
                {entry.note && (
                  <p className="text-[11px] font-medium text-slate/60">{entry.note}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <a
                  href={telHref}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-red-50 border border-slate/10 hover:border-red-200 text-red-700 font-extrabold text-sm tabular-nums transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>{entry.number}</span>
                </a>
                {entry.smsNumber && (
                  <a
                    href={`sms:${entry.smsNumber}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white hover:bg-ocean/10 border border-slate/10 hover:border-ocean/30 text-slate font-bold text-xs transition-colors"
                    title={`Send SMS to ${entry.label}`}
                  >
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span>SMS</span>
                  </a>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Common Scams */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <h4>Watch Out For</h4>
          </div>
          <ul className="divide-y divide-slate/10">
            {guide.commonScams.map((scam) => (
              <li key={scam.title} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-bold text-slate">{scam.title}</p>
                <p className="text-xs text-slate/70 leading-relaxed font-medium">
                  {scam.tip}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* Etiquette & Everyday Phrases */}
        <div className="space-y-5">
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate/65">
              Local Customs ({guide.currency})
            </h4>
            <ul className="space-y-2 text-xs text-slate/75 font-medium leading-relaxed">
              {guide.etiquette.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="text-sunset font-bold mt-px">·</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-slate/10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate/65">
              <MessageSquare className="w-3.5 h-3.5" />
              <h4>Useful Phrases</h4>
            </div>
            <div className="divide-y divide-slate/10">
              {guide.phrases.map((phrase) => (
                <div
                  key={phrase.english}
                  className="py-2 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="text-slate/65 font-medium">{phrase.english}</span>
                  <div className="text-right">
                    <span className="font-bold text-slate">{phrase.local}</span>
                    <span className="text-slate/55 ml-2">({phrase.pronunciation})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate/60 font-medium pt-3 border-t border-slate/10">
        {guide.embassyNote}
      </p>
    </section>
  );
}
