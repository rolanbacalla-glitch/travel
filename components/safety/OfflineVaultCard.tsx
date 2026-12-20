"use client";

import React, { useState, useEffect } from "react";
import { FileText, Home, Maximize2, X, ShieldCheck, Save, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  COUNTRY_DIAL_CODES,
  formatInternationalPhone,
  parseInternationalPhone,
} from "@/lib/safety/phoneCodes";

const STORAGE_KEY = "travelkin-offline-vault-v1";

interface OfflineVaultData {
  stayName: string;
  stayAddressEnglish: string;
  stayAddressLocal: string;
  stayPhone: string;
  bookingRef: string;
  wifiNote: string;
  passportRef: string;
  insuranceProvider: string;
  insurancePolicy: string;
  insuranceHotline: string;
  visaNote: string;
  embassyPhone: string;
  medicalNote: string;
}

const EMPTY_VAULT: OfflineVaultData = {
  stayName: "",
  stayAddressEnglish: "",
  stayAddressLocal: "",
  stayPhone: "",
  bookingRef: "",
  wifiNote: "",
  passportRef: "",
  insuranceProvider: "",
  insurancePolicy: "",
  insuranceHotline: "",
  visaNote: "",
  embassyPhone: "",
  medicalNote: "",
};

export function OfflineVaultCard() {
  const [data, setData] = useState<OfflineVaultData>(EMPTY_VAULT);
  const [activeView, setActiveView] = useState<"stay" | "docs">("stay");
  const [showDriverCard, setShowDriverCard] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<OfflineVaultData>;
        setData({ ...EMPTY_VAULT, ...parsed });
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      // Ignore storage errors
    }
  };

  const updateField = (key: keyof OfflineVaultData, value: string) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <>
      <section className="bg-white border border-slate/10 rounded-2xl p-6 md:p-7 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate">Offline Stay Card &amp; Document Notes</h3>
            <p className="text-xs sm:text-sm text-slate/65 font-medium">
              Saved only on this device so you can read your address, insurance policy, and embassy number without mobile signal.
            </p>
          </div>
          <div className="inline-flex items-center p-1 bg-[#F8F9FA] border border-slate/10 rounded-lg self-start shrink-0">
            <button
              type="button"
              onClick={() => setActiveView("stay")}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap",
                activeView === "stay" ? "bg-white text-slate shadow-sm" : "text-slate/65 hover:text-slate"
              )}
            >
              <Home className="w-3.5 h-3.5" />
              Stay Address
            </button>
            <button
              type="button"
              onClick={() => setActiveView("docs")}
              className={cn(
                "px-3 py-1.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap",
                activeView === "docs" ? "bg-white text-slate shadow-sm" : "text-slate/65 hover:text-slate"
              )}
            >
              <FileText className="w-3.5 h-3.5" />
              Key Documents
            </button>
          </div>
        </div>

        {activeView === "stay" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="vault-stay-name" className="text-xs font-bold text-slate/70">
                  Hotel / Hostel Name
                </label>
                <input
                  id="vault-stay-name"
                  type="text"
                  value={data.stayName}
                  onChange={(e) => updateField("stayName", e.target.value)}
                  placeholder="e.g. Sunburst Hostel Siargao"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-stay-phone" className="text-xs font-bold text-slate/70">
                  Front Desk Phone
                </label>
                <InternationalPhoneInput
                  id="vault-stay-phone"
                  value={data.stayPhone}
                  defaultDialCode="+63"
                  placeholder="917 123 4567"
                  onChange={(val) => updateField("stayPhone", val)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-stay-en" className="text-xs font-bold text-slate/70">
                Address (English)
              </label>
              <input
                id="vault-stay-en"
                type="text"
                value={data.stayAddressEnglish}
                onChange={(e) => updateField("stayAddressEnglish", e.target.value)}
                placeholder="Street, town, and nearest landmark"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-stay-local" className="text-xs font-bold text-slate/70">
                Address in Local Script / Directions for Drivers
              </label>
              <textarea
                id="vault-stay-local"
                rows={2}
                value={data.stayAddressLocal}
                onChange={(e) => updateField("stayAddressLocal", e.target.value)}
                placeholder="Write local street name, landmark, or Thai/Vietnamese text to show taxi or tricycle drivers."
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="vault-booking-ref" className="text-xs font-bold text-slate/70">
                  Booking Reference
                </label>
                <input
                  id="vault-booking-ref"
                  type="text"
                  value={data.bookingRef}
                  onChange={(e) => updateField("bookingRef", e.target.value)}
                  placeholder="Optional reference number"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-wifi" className="text-xs font-bold text-slate/70">
                  Check-in / Wi-Fi Note
                </label>
                <input
                  id="vault-wifi"
                  type="text"
                  value={data.wifiNote}
                  onChange={(e) => updateField("wifiNote", e.target.value)}
                  placeholder="Gate code or check-out time"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate/5 text-xs text-slate/75 font-medium flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
              <span>
                These notes stay strictly inside your browser on this device and are never uploaded to our servers. For safety, store only reference numbers — keep full passport scans in your encrypted password manager.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="vault-insurance-provider" className="text-xs font-bold text-slate/70">
                  Travel Insurance Provider
                </label>
                <input
                  id="vault-insurance-provider"
                  type="text"
                  value={data.insuranceProvider}
                  onChange={(e) => updateField("insuranceProvider", e.target.value)}
                  placeholder="e.g. World Nomads / SafetyWing"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-insurance-policy" className="text-xs font-bold text-slate/70">
                  Policy Number
                </label>
                <input
                  id="vault-insurance-policy"
                  type="text"
                  value={data.insurancePolicy}
                  onChange={(e) => updateField("insurancePolicy", e.target.value)}
                  placeholder="Policy ID"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-insurance-hotline" className="text-xs font-bold text-slate/70">
                  24/7 Insurance Claim Hotline
                </label>
                <InternationalPhoneInput
                  id="vault-insurance-hotline"
                  value={data.insuranceHotline}
                  defaultDialCode="+44"
                  placeholder="20 7946 0000"
                  onChange={(val) => updateField("insuranceHotline", val)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-embassy" className="text-xs font-bold text-slate/70">
                  Home Embassy Emergency Line
                </label>
                <InternationalPhoneInput
                  id="vault-embassy"
                  value={data.embassyPhone}
                  defaultDialCode="+63"
                  placeholder="2 8858 2200"
                  onChange={(val) => updateField("embassyPhone", val)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-passport" className="text-xs font-bold text-slate/70">
                  Passport Expiry &amp; Issuing Country
                </label>
                <input
                  id="vault-passport"
                  type="text"
                  value={data.passportRef}
                  onChange={(e) => updateField("passportRef", e.target.value)}
                  placeholder="e.g. UK · expires Nov 2031"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="vault-visa" className="text-xs font-bold text-slate/70">
                  Visa / Onward Ticket Note
                </label>
                <input
                  id="vault-visa"
                  type="text"
                  value={data.visaNote}
                  onChange={(e) => updateField("visaNote", e.target.value)}
                  placeholder="e.g. 30-day visa-free · exit flight 14 Jan"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="vault-medical" className="text-xs font-bold text-slate/70">
                Allergies, Blood Type or Medication Note
              </label>
              <input
                id="vault-medical"
                type="text"
                value={data.medicalNote}
                onChange={(e) => updateField("medicalNote", e.target.value)}
                placeholder="Optional note for doctors or first responders"
                className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate/10">
          {activeView === "stay" ? (
            <button
              type="button"
              onClick={() => setShowDriverCard(true)}
              disabled={!data.stayName && !data.stayAddressEnglish && !data.stayAddressLocal}
              className="px-4 py-2.5 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>Show Driver Card</span>
            </button>
          ) : (
            <span className="text-xs font-medium text-slate/55">
              Device-only storage · Works offline
            </span>
          )}

          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-xs font-bold inline-flex items-center gap-2 transition-colors"
          >
            {savedNotice ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{savedNotice ? "Saved on Device" : "Save Offline"}</span>
          </button>
        </div>
      </section>

      {/* Fullscreen Driver Card Modal */}
      {showDriverCard && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Address card for driver"
          className="fixed inset-0 z-[130] bg-slate text-white p-6 md:p-12 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white/75">
              Show this screen to your driver
            </span>
            <button
              type="button"
              onClick={() => setShowDriverCard(false)}
              aria-label="Close driver card"
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="max-w-3xl mx-auto w-full space-y-6 text-center">
            {data.stayName && (
              <h2 className="text-3xl md:text-5xl font-extrabold leading-tight">
                {data.stayName}
              </h2>
            )}
            {data.stayAddressLocal && (
              <p className="text-2xl md:text-4xl font-bold text-lagoon-light leading-snug">
                {data.stayAddressLocal}
              </p>
            )}
            {data.stayAddressEnglish && (
              <p className="text-lg md:text-2xl text-white/85 font-medium leading-relaxed">
                {data.stayAddressEnglish}
              </p>
            )}
            {data.stayPhone && (
              <p className="text-base md:text-xl text-white/75 font-semibold tabular-nums pt-2">
                Front desk: {data.stayPhone}
              </p>
            )}
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowDriverCard(false)}
              className="px-6 py-3 rounded-xl bg-white text-slate font-bold text-sm hover:bg-white/90 transition-colors"
            >
              Close Card
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function InternationalPhoneInput({
  id,
  value,
  defaultDialCode,
  placeholder,
  onChange,
}: {
  id: string;
  value: string;
  defaultDialCode: string;
  placeholder: string;
  onChange: (formatted: string) => void;
}) {
  const [selectedCode, setSelectedCode] = useState(defaultDialCode);
  const parsed = parseInternationalPhone(value, selectedCode);
  const activeCode = value.trim().startsWith("+") ? parsed.dialCode : selectedCode;

  const handleCodeChange = (nextCode: string) => {
    setSelectedCode(nextCode);
    if (parsed.localNumber) {
      onChange(formatInternationalPhone(nextCode, parsed.localNumber));
    }
  };

  const handleLocalChange = (nextRaw: string) => {
    if (nextRaw.trim().startsWith("+") || nextRaw.trim().startsWith("00")) {
      const nextParsed = parseInternationalPhone(nextRaw, activeCode);
      setSelectedCode(nextParsed.dialCode);
      onChange(formatInternationalPhone(nextParsed.dialCode, nextParsed.localNumber));
      return;
    }
    onChange(formatInternationalPhone(activeCode, nextRaw));
  };

  return (
    <div className="flex gap-2">
      <select
        aria-label="Country dialing code"
        value={activeCode}
        onChange={(e) => handleCodeChange(e.target.value)}
        className="px-2.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-xs font-bold text-slate tabular-nums outline-none focus:bg-white focus:ring-2 focus:ring-sunset/25 shrink-0"
      >
        {COUNTRY_DIAL_CODES.map((entry) => (
          <option key={entry.iso} value={entry.code}>
            {entry.label} {entry.code}
          </option>
        ))}
      </select>
      <input
        id={id}
        type="tel"
        value={parsed.localNumber}
        onChange={(e) => handleLocalChange(e.target.value)}
        placeholder={placeholder}
        className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 tabular-nums"
      />
    </div>
  );
}

