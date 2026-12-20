"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Lock,
  ArrowLeft,
  Phone,
  FileText,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useProfileStore } from "@/lib/stores/useProfile";
import {
  submitVerificationRequest,
  subscribeOwnVerificationRequest,
  type VerificationDocType,
  type VerificationRequestRecord,
} from "@/lib/safety/verification";
import {
  COUNTRY_DIAL_CODES,
  formatInternationalPhone,
  parseInternationalPhone,
  isValidInternationalPhone,
} from "@/lib/safety/phoneCodes";
import { cn } from "@/lib/utils";

const DOC_TYPES: { id: VerificationDocType; label: string; desc: string }[] = [
  { id: "passport", label: "Passport", desc: "UK or international biometric passport" },
  { id: "uk_driving_licence", label: "UK Driving Licence", desc: "Full or provisional photocard" },
  { id: "national_id", label: "National ID Card", desc: "Government-issued photo ID" },
];

export default function VerificationPage() {
  const { user, isAdmin, loading: authLoading } = useAuthContext();
  const profile = useProfileStore();

  const [existing, setExisting] = useState<VerificationRequestRecord | null>(null);
  const [loadingReq, setLoadingReq] = useState(true);
  const [showResubmit, setShowResubmit] = useState(false);

  const [countryCode, setCountryCode] = useState("+44");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [docType, setDocType] = useState<VerificationDocType>("passport");
  const [issuingCountry, setIssuingCountry] = useState("United Kingdom");
  const [note, setNote] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setExisting(null);
      setLoadingReq(false);
      return;
    }
    setLoadingReq(true);
    const unsub = subscribeOwnVerificationRequest(
      user.uid,
      (req) => {
        setExisting(req);
        if (req?.phoneE164) {
          const parsed = parseInternationalPhone(req.phoneE164, "+44");
          setCountryCode(parsed.dialCode);
          setPhoneNumber(parsed.localNumber);
        }
        if (req?.docType) setDocType(req.docType);
        if (req?.issuingCountry) setIssuingCountry(req.issuingCountry);
        if (req?.note) setNote(req.note);
        setLoadingReq(false);
      },
      () => {
        setLoadingReq(false);
      }
    );
    return () => unsub();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const formattedPhone = formatInternationalPhone(countryCode, phoneNumber);
    if (!isValidInternationalPhone(formattedPhone)) {
      setErrorMsg("Enter a valid mobile number including country code (e.g. +44 7700 900123).");
      return;
    }
    if (!consentAccepted) {
      setErrorMsg("Please confirm consent before submitting your verification request.");
      return;
    }
    if (issuingCountry.trim().length < 2) {
      setErrorMsg("Please enter your ID issuing country.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await submitVerificationRequest({
        userId: user.uid,
        displayName:
          profile.name ||
          user.displayName ||
          user.email?.split("@")[0] ||
          "Traveller",
        phoneE164: formattedPhone,
        docType,
        issuingCountry: issuingCountry.trim(),
        note: note.trim(),
        consentAccepted: true,
      });
      setShowResubmit(false);
    } catch {
      setErrorMsg("Could not submit your verification request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loadingReq) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center p-6">
        <div className="w-8 h-8 rounded-full border-4 border-slate/15 border-t-sunset animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sand flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-xl space-y-4">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate/70 hover:text-slate"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>

        {isAdmin ? (
          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-xl border border-slate/10 text-center space-y-5">
            <div className="w-16 h-16 bg-slate text-white rounded-2xl flex items-center justify-center mx-auto">
              <ShieldCheck className="w-8 h-8" strokeWidth={1.75} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate">Creator · Admin Access Active</h1>
              <p className="text-sm text-slate/70 font-medium">
                Signed in as <strong>{user?.email}</strong>. Review pending member verification requests inside the Admin Portal.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/admin/verifications"
                className="flex-1 py-3.5 px-5 bg-slate text-white font-bold text-sm rounded-xl hover:bg-slate/90"
              >
                Review Queue
              </Link>
              <Link
                href="/dashboard"
                className="flex-1 py-3.5 px-5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        ) : !user ? (
          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-xl border border-slate/10 text-center space-y-5">
            <div className="w-14 h-14 bg-slate/5 rounded-2xl flex items-center justify-center text-slate mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate">Sign in to Verify Your Profile</h1>
              <p className="text-sm text-slate/65 font-medium">
                Identity verification requests are tied to your real Travel Kin account and reviewed manually by our team.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/login?next=%2Fverify"
                className="flex-1 py-3.5 px-5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark"
              >
                Sign In
              </Link>
              <Link
                href="/onboarding"
                className="flex-1 py-3.5 px-5 border border-slate/15 text-slate font-bold text-sm rounded-xl hover:bg-slate/5"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : existing && !showResubmit ? (
          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-xl border border-slate/10 space-y-6">
            <div className="text-center space-y-3">
              <div
                className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center mx-auto border",
                  existing.status === "approved"
                    ? "bg-green-50 border-green-200 text-green-600"
                    : existing.status === "rejected"
                    ? "bg-red-50 border-red-200 text-red-600"
                    : existing.status === "needs_changes"
                    ? "bg-amber-50 border-amber-200 text-amber-600"
                    : "bg-slate/5 border-slate/10 text-slate"
                )}
              >
                {existing.status === "approved" ? (
                  <CheckCircle2 className="w-8 h-8" />
                ) : existing.status === "rejected" ? (
                  <XCircle className="w-8 h-8" />
                ) : existing.status === "needs_changes" ? (
                  <AlertTriangle className="w-8 h-8" />
                ) : (
                  <Clock className="w-8 h-8" />
                )}
              </div>
              <h1 className="text-2xl font-bold text-slate">
                {existing.status === "approved"
                  ? "Identity Verified"
                  : existing.status === "rejected"
                  ? "Verification Declined"
                  : existing.status === "needs_changes"
                  ? "More Information Requested"
                  : "Verification Pending Review"}
              </h1>
              <p className="text-sm text-slate/65 font-medium max-w-md mx-auto">
                {existing.status === "approved"
                  ? "Your account has been approved by a Travel Kin admin. Verified member features are now unlocked."
                  : existing.status === "rejected"
                  ? "Our team could not approve this request. See reviewer notes below for details."
                  : existing.status === "needs_changes"
                  ? "Please update your contact details or note and resubmit for review."
                  : "Your request is saved in our review queue. An admin will confirm your identity directly—no raw ID images are stored here."}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-2 text-xs font-medium text-slate/75">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-slate/60" />
                <span className="tabular-nums">{existing.phoneE164}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate/60" />
                <span>
                  {DOC_TYPES.find((d) => d.id === existing.docType)?.label || existing.docType} ·{" "}
                  {existing.issuingCountry}
                </span>
              </div>
            </div>

            {existing.reviewerNotes && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-medium text-amber-950">
                <strong className="block mb-1">Reviewer note:</strong>
                {existing.reviewerNotes}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              {existing.status === "needs_changes" && (
                <button
                  type="button"
                  onClick={() => setShowResubmit(true)}
                  className="flex-1 py-3.5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark"
                >
                  Update &amp; Resubmit
                </button>
              )}
              <Link
                href="/dashboard"
                className="flex-1 py-3.5 bg-slate text-white font-bold text-sm rounded-xl hover:bg-slate/90 text-center"
              >
                Return to Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl p-7 sm:p-9 shadow-xl border border-slate/10 space-y-6"
          >
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-slate/5 rounded-2xl flex items-center justify-center text-slate mx-auto border border-slate/10">
                <ShieldCheck className="w-7 h-7" strokeWidth={1.75} />
              </div>
              <h1 className="text-2xl sm:text-3xl text-slate font-bold">
                Request ID Verification
              </h1>
              <p className="text-slate/65 text-sm font-medium max-w-md mx-auto">
                Verification is reviewed manually by a Travel Kin admin. To protect your privacy, we do not store raw ID photos or selfies in our database.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate/65">
                Mobile Number (with international code)
              </label>
              <div className="flex gap-2">
                <select
                  aria-label="Country dialing code"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="px-3 py-3 rounded-xl bg-[#F9F8F6] border border-slate/15 text-sm font-bold text-slate tabular-nums outline-none"
                >
                  {COUNTRY_DIAL_CODES.map((entry) => (
                    <option key={entry.iso} value={entry.code}>
                      {entry.label} {entry.code}
                    </option>
                  ))}
                </select>
                <input
                  type="tel"
                  required
                  placeholder={countryCode === "+44" ? "7700 900123" : "Mobile number"}
                  value={phoneNumber}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw.trim().startsWith("+") || raw.trim().startsWith("00")) {
                      const parsed = parseInternationalPhone(raw, countryCode);
                      setCountryCode(parsed.dialCode);
                      setPhoneNumber(parsed.localNumber);
                      return;
                    }
                    setPhoneNumber(raw);
                  }}
                  className="flex-1 min-w-0 px-4 py-3 rounded-xl bg-[#F9F8F6] border border-slate/15 text-sm font-medium text-slate tabular-nums focus:bg-white outline-none"
                />
              </div>
              {phoneNumber.trim() && (
                <p className="text-[11px] font-medium text-slate/55 tabular-nums">
                  Formatted: {formatInternationalPhone(countryCode, phoneNumber)}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate/65">
                Document You Will Show During Check
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {DOC_TYPES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDocType(d.id)}
                    className={cn(
                      "p-3 rounded-xl border text-left transition-all",
                      docType === d.id
                        ? "bg-slate text-white border-slate"
                        : "bg-[#F9F8F6] text-slate/75 border-slate/10 hover:border-slate/25"
                    )}
                  >
                    <p className="text-xs font-bold">{d.label}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="issuing-country" className="text-xs font-bold uppercase tracking-wider text-slate/65">
                Issuing Country
              </label>
              <input
                id="issuing-country"
                type="text"
                required
                value={issuingCountry}
                onChange={(e) => setIssuingCountry(e.target.value)}
                placeholder="e.g. United Kingdom"
                className="w-full px-4 py-3 rounded-xl bg-[#F9F8F6] border border-slate/15 text-sm font-medium text-slate focus:bg-white outline-none"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="verify-note" className="text-xs font-bold uppercase tracking-wider text-slate/65">
                Best Time / Note for Admin Check (Optional)
              </label>
              <textarea
                id="verify-note"
                rows={2}
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Available for a quick video check evenings GMT"
                className="w-full px-4 py-3 rounded-xl bg-[#F9F8F6] border border-slate/15 text-sm font-medium text-slate focus:bg-white outline-none resize-none"
              />
            </div>

            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded accent-[#0B6E75] shrink-0"
                />
                <span className="text-xs font-semibold text-slate leading-relaxed">
                  I consent to a Travel Kin admin reviewing this request to confirm my account identity. I understand no raw ID images are uploaded or stored in this form.{" "}
                  <Link href="/privacy-policy" className="text-sunset hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !consentAccepted}
              className="w-full py-4 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark transition-all disabled:opacity-45"
            >
              {submitting ? "Submitting Request..." : "Submit for Admin Verification"}
            </button>
          </form>
        )}

        <p className="text-center text-[11px] font-medium text-slate/55 px-4">
          Verified status can only be granted by an authorised administrator—never automatically in the browser.
        </p>
      </div>
    </div>
  );
}
