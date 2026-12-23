"use client";

import React, { Suspense, useState, useEffect, useCallback } from "react";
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
  ExternalLink,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useProfileStore } from "@/lib/stores/useProfile";
import { VERIFY_REASON_COPY, type VerifyReason } from "@/lib/access";
import {
  submitVerificationRequest,
  recordStripeVerificationSession,
  subscribeOwnVerificationRequest,
  type VerificationDocType,
  type VerificationRequestRecord,
  type ProviderSessionStatus,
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

const VALID_REASONS = new Set<VerifyReason>([
  "create_crew_trip",
  "join_crew_trip",
  "shared_plan_details",
  "host_hangout",
  "live_spot",
  "direct_message",
  "local_guide",
  "general",
]);

interface StripeStatusResult {
  sessionId: string;
  status: ProviderSessionStatus;
  verified: boolean;
  lastErrorReason: string | null;
  documentType: string | null;
  issuingCountry: string | null;
}

function VerificationPageContent() {
  const searchParams = useSearchParams();
  const { user, isAdmin, loading: authLoading } = useAuthContext();
  const profile = useProfileStore();

  const rawReason = searchParams.get("reason") as VerifyReason | null;
  const reason: VerifyReason =
    rawReason && VALID_REASONS.has(rawReason) ? rawReason : "general";
  const reasonCopy = VERIFY_REASON_COPY[reason];
  const isStripeReturn = searchParams.get("stripe_return") === "1";

  const [existing, setExisting] = useState<VerificationRequestRecord | null>(null);
  const [loadingReq, setLoadingReq] = useState(true);
  const [showManualForm, setShowManualForm] = useState(false);

  const [stripeEnabled, setStripeEnabled] = useState<boolean | null>(null);
  const [webhookConfigured, setWebhookConfigured] = useState<boolean>(false);
  const [startingStripe, setStartingStripe] = useState(false);
  const [checkingStripe, setCheckingStripe] = useState(false);
  const [stripeStatus, setStripeStatus] = useState<StripeStatusResult | null>(null);
  const [stripeError, setStripeError] = useState<string | null>(null);

  const [countryCode, setCountryCode] = useState("+44");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [docType, setDocType] = useState<VerificationDocType>("passport");
  const [issuingCountry, setIssuingCountry] = useState("United Kingdom");
  const [note, setNote] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Check whether server-side Stripe Identity keys are configured
  useEffect(() => {
    let cancelled = false;
    fetch("/api/verify/config", { cache: "no-store" })
      .then((res) => res.json())
      .then((data: { stripeIdentityEnabled?: boolean; webhookConfigured?: boolean }) => {
        if (!cancelled) {
          setStripeEnabled(Boolean(data.stripeIdentityEnabled));
          setWebhookConfigured(Boolean(data.webhookConfigured));
        }
      })
      .catch(() => {
        if (!cancelled) setStripeEnabled(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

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
        if (req?.phoneE164 && req.phoneE164 !== "+4400000000") {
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

  const checkLiveStripeSession = useCallback(
    async (sessionId: string) => {
      if (!user || !sessionId) return;
      setCheckingStripe(true);
      setStripeError(null);
      try {
        const idToken = await user.getIdToken();
        const res = await fetch(
          `/api/verify/status?session_id=${encodeURIComponent(sessionId)}`,
          {
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
            cache: "no-store",
          }
        );
        const data = (await res.json()) as StripeStatusResult & { error?: string };
        if (!res.ok) {
          throw new Error(data.error || "Could not check Stripe verification status.");
        }
        setStripeStatus(data);

        await recordStripeVerificationSession({
          userId: user.uid,
          displayName:
            profile.name ||
            user.displayName ||
            user.email?.split("@")[0] ||
            "Traveller",
          sessionId,
          providerStatus: data.status,
          issuingCountry: data.issuingCountry || undefined,
        });
      } catch (err) {
        setStripeError(
          err instanceof Error
            ? err.message
            : "Could not refresh Stripe Identity status right now."
        );
      } finally {
        setCheckingStripe(false);
      }
    },
    [user, profile.name]
  );

  // Auto-refresh Stripe session status when returning from Stripe's hosted flow
  useEffect(() => {
    if (
      isStripeReturn &&
      user &&
      stripeEnabled &&
      existing?.providerSessionId &&
      !stripeStatus &&
      !checkingStripe
    ) {
      void checkLiveStripeSession(existing.providerSessionId);
    }
  }, [
    isStripeReturn,
    user,
    stripeEnabled,
    existing?.providerSessionId,
    stripeStatus,
    checkingStripe,
    checkLiveStripeSession,
  ]);

  const handleStartStripeIdentity = async () => {
    if (!user) return;
    setStartingStripe(true);
    setStripeError(null);
    try {
      const idToken = await user.getIdToken();
      const res = await fetch("/api/verify/session", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      });
      const data = (await res.json()) as {
        sessionId?: string;
        url?: string;
        status?: ProviderSessionStatus;
        error?: string;
      };
      if (!res.ok || !data.sessionId || !data.url) {
        throw new Error(data.error || "Could not launch Stripe Identity.");
      }

      await recordStripeVerificationSession({
        userId: user.uid,
        displayName:
          profile.name ||
          user.displayName ||
          user.email?.split("@")[0] ||
          "Traveller",
        sessionId: data.sessionId,
        providerStatus: data.status || "created",
      });

      window.location.assign(data.url);
    } catch (err) {
      setStripeError(
        err instanceof Error
          ? err.message
          : "Could not start automated ID verification right now."
      );
      setStartingStripe(false);
    }
  };

  const handleSubmitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const formattedPhone = formatInternationalPhone(countryCode, phoneNumber);
    if (!isValidInternationalPhone(formattedPhone)) {
      setErrorMsg(
        "Enter a valid mobile number including country code (e.g. +44 7700 900123)."
      );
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
      setShowManualForm(false);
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
    <div className="min-h-screen bg-sand flex flex-col items-center justify-center p-4 sm:p-6 py-10">
      <div className="w-full max-w-2xl space-y-5">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate/70 hover:text-slate"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>

        {isAdmin ? (
          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-xl border border-slate/10 space-y-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-slate text-white rounded-2xl flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" strokeWidth={1.75} />
              </div>
              <div className="space-y-2">
                <h1 className="text-2xl font-bold text-slate">
                  Creator · Admin Access Active
                </h1>
                <p className="text-sm text-slate/70 font-medium max-w-md mx-auto">
                  Signed in as <strong>{user?.email}</strong>. Your creator account is
                  unrestricted across every feature, rule, and admin portal.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-2 text-xs">
              <p className="font-bold text-slate uppercase tracking-wider text-[11px]">
                Stripe Identity Provider Status
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate/70">
                  Hosted Gov ID + Liveness API (STRIPE_SECRET_KEY)
                </span>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full font-bold text-[11px]",
                    stripeEnabled
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-amber-100 text-amber-800"
                  )}
                >
                  {stripeEnabled ? "Connected" : "Awaiting Secret Key"}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate/70">
                  Signed Webhook Verification (STRIPE_WEBHOOK_SECRET)
                </span>
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full font-bold text-[11px]",
                    webhookConfigured
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate/10 text-slate/70"
                  )}
                >
                  {webhookConfigured ? "Active" : "Optional / Not Set"}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/admin/verifications"
                className="flex-1 py-3.5 px-5 bg-slate text-white font-bold text-sm rounded-xl hover:bg-slate/90 text-center"
              >
                Open Verification Queue
              </Link>
              <Link
                href="/dashboard"
                className="flex-1 py-3.5 px-5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark text-center"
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
              <h1 className="text-2xl font-bold text-slate">
                Sign in to Verify Your Profile
              </h1>
              <p className="text-sm text-slate/65 font-medium max-w-md mx-auto">
                Sharing local tips, personal stop ideas, and photos is free once you sign
                in. One strict ID check immediately unlocks crew trips, meeting points,
                cost splits, hosting tours &amp; hangouts, Live Spots, and 1:1 messages.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href={`/login?next=${encodeURIComponent(`/verify?reason=${reason}`)}`}
                className="flex-1 py-3.5 px-5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark"
              >
                Sign In
              </Link>
              <Link
                href="/onboarding"
                className="flex-1 py-3.5 px-5 border border-slate/15 text-slate font-bold text-sm rounded-xl hover:bg-slate/5"
              >
                Create Free Account
              </Link>
            </div>
          </div>
        ) : existing && !showManualForm ? (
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
                  : existing.provider === "stripe_identity"
                  ? "Stripe Identity Session Recorded"
                  : "Verification Pending Review"}
              </h1>
              <p className="text-sm text-slate/65 font-medium max-w-md mx-auto">
                {existing.status === "approved"
                  ? "Your account is verified. Creating crew trips, hosting hangouts, Live Spots, and 1:1 messaging are now unlocked."
                  : existing.status === "rejected"
                  ? "Our team could not approve this request. See reviewer notes below for details."
                  : existing.status === "needs_changes"
                  ? "Please update your details or restart verification below."
                  : existing.provider === "stripe_identity"
                  ? "Your hosted Stripe Identity check is linked to your account. Refresh live status below—our admin will finalize your verified badge once confirmed."
                  : "Your request is saved in our review queue. An admin will confirm your identity directly—no raw ID images are stored here."}
              </p>
            </div>

            {stripeError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {stripeError}
              </div>
            )}

            <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-2 text-xs font-medium text-slate/75">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate">Method</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate/10 font-bold text-slate">
                  {existing.provider === "stripe_identity"
                    ? "Stripe Identity (Gov ID + Liveness)"
                    : "Manual Admin Review"}
                </span>
              </div>
              {existing.providerSessionId && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate">Stripe Status</span>
                  <span
                    className={cn(
                      "px-2.5 py-0.5 rounded-full font-bold capitalize",
                      (stripeStatus?.status || existing.providerStatus) === "verified"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    )}
                  >
                    {(stripeStatus?.status || existing.providerStatus || "processing").replace(
                      "_",
                      " "
                    )}
                  </span>
                </div>
              )}
              {existing.phoneE164 && existing.phoneE164 !== "+4400000000" && (
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate/60" />
                  <span className="tabular-nums">{existing.phoneE164}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-slate/60" />
                <span>
                  {DOC_TYPES.find((d) => d.id === existing.docType)?.label ||
                    existing.docType}{" "}
                  · {existing.issuingCountry}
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
              {existing.providerSessionId && stripeEnabled && existing.status !== "approved" && (
                <button
                  type="button"
                  disabled={checkingStripe}
                  onClick={() =>
                    void checkLiveStripeSession(existing.providerSessionId!)
                  }
                  className="flex-1 py-3.5 px-4 bg-ocean text-white font-bold text-sm rounded-xl hover:bg-ocean/90 inline-flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw
                    className={cn("w-4 h-4", checkingStripe && "animate-spin")}
                  />
                  <span>{checkingStripe ? "Checking Stripe..." : "Refresh Stripe Status"}</span>
                </button>
              )}
              {existing.status === "needs_changes" && (
                <button
                  type="button"
                  onClick={() => setShowManualForm(true)}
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
          <div className="space-y-5">
            {/* Contextual Reason + Fair Tier Transparency Card */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-slate/10 space-y-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ocean/10 text-ocean text-[11px] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{reasonCopy.badge}</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate">
                  {reasonCopy.title}
                </h1>
                <p className="text-sm text-slate/70 font-medium leading-relaxed">
                  {reasonCopy.summary}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/70 space-y-1.5">
                  <p className="font-bold text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Always open (no ID needed)
                  </p>
                  <p className="text-emerald-950/75 font-medium leading-relaxed">
                    Share Local Tips, save personal stop ideas (without meetup pins or
                    splits), upload trip photos, vote, bookmark hubs, and use Emergency
                    SOS tools.
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-1.5">
                  <p className="font-bold text-slate flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-ocean" />
                    Unlocked immediately after ID check
                  </p>
                  <p className="text-slate/70 font-medium leading-relaxed">
                    Create or join Crew Trips, add meeting points &amp; cost splits on
                    shared plans, host tours &amp; Hangouts, unlock Live Spots, and send
                    1:1 Direct Messages.
                  </p>
                </div>
              </div>
            </div>

            {/* Option 1: Hosted Automated ID + Liveness (Stripe Identity) */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-ocean/25 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-ocean text-white text-[10px] font-bold uppercase tracking-wider">
                      Recommended · ~2 mins
                    </span>
                    {stripeEnabled === false && (
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold uppercase tracking-wider">
                        Awaiting Stripe Key
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate">
                    Automated ID + Live Selfie via Stripe Identity
                  </h2>
                  <p className="text-xs text-slate/65 font-medium leading-relaxed max-w-lg">
                    Scan your UK or international passport, driving licence, or national
                    ID with a quick live selfie inside Stripe&apos;s encrypted vault.
                    Travel Kin never touches or stores your raw ID photo.
                  </p>
                </div>
              </div>

              {stripeError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {stripeError}
                </div>
              )}

              <button
                type="button"
                disabled={startingStripe || !stripeEnabled}
                onClick={() => void handleStartStripeIdentity()}
                className="w-full py-3.5 px-5 bg-ocean hover:bg-ocean/90 text-white font-bold text-sm rounded-xl transition-all inline-flex items-center justify-center gap-2 disabled:opacity-45"
              >
                <span>
                  {startingStripe
                    ? "Starting Stripe Identity..."
                    : stripeEnabled
                    ? "Start Instant ID Verification"
                    : "Stripe Identity Ready (Configure STRIPE_SECRET_KEY)"}
                </span>
                {stripeEnabled && <ExternalLink className="w-4 h-4" />}
              </button>
            </div>

            {/* Option 2: Manual Admin Verification Fallback */}
            <form
              onSubmit={handleSubmitManual}
              className="bg-white rounded-2xl p-6 sm:p-7 shadow-lg border border-slate/10 space-y-5"
            >
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate">
                  Or Request Manual Admin Verification
                </h2>
                <p className="text-slate/65 text-xs font-medium">
                  Prefer a direct check with our team? Submit your contact number and
                  document type below—zero raw ID images are uploaded or stored in this
                  form.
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
                <label
                  htmlFor="issuing-country"
                  className="text-xs font-bold uppercase tracking-wider text-slate/65"
                >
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
                <label
                  htmlFor="verify-note"
                  className="text-xs font-bold uppercase tracking-wider text-slate/65"
                >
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
                    I consent to a Travel Kin admin reviewing this request while automated ID
                    checks are being configured. No raw ID images are uploaded or stored in
                    this form.{" "}
                    <Link href="/privacy-policy" className="text-sunset hover:underline">
                      Privacy Policy
                    </Link>
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || !consentAccepted}
                className="w-full py-3.5 bg-sunset text-white font-bold text-sm rounded-xl hover:bg-sunset-dark transition-all disabled:opacity-45"
              >
                {submitting ? "Submitting Request..." : "Submit for Manual Review"}
              </button>
            </form>
          </div>
        )}

        <p className="text-center text-[11px] font-medium text-slate/55 px-4">
          Verified status can never be self-assigned in the browser—only granted after
          Stripe Identity confirmation or authorised administrator review.
        </p>
      </div>
    </div>
  );
}

export default function VerificationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-sand flex items-center justify-center p-6">
          <div className="w-8 h-8 rounded-full border-4 border-slate/15 border-t-sunset animate-spin" />
        </div>
      }
    >
      <VerificationPageContent />
    </Suspense>
  );
}
