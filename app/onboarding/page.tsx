"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ShieldCheck,
  User,
  MapPin,
  Heart,
  ChevronRight,
  ChevronLeft,
  Check,
  AlertTriangle,
  AlertCircle,
  Coffee,
  Zap,
  Backpack,
  Sparkles,
  Leaf,
  Laptop,
  ArrowRight,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  UserPlus,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { TH, VN, ID, PH } from "country-flag-icons/react/3x2";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useProfileStore } from "@/lib/stores/useProfile";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { isBootstrappedAdminEmail } from "@/lib/firebase";
import { trackEvent } from "@/lib/analytics";

/* ─────────────────────────────────────────────────────────── */
/* Steps Definitions                                           */
/* ─────────────────────────────────────────────────────────── */

const MIN_PASSWORD_LENGTH = 8;

const allSteps = [
  {
    id: "account",
    title: "Create Your Account",
    icon: UserPlus,
    desc: "Save your profile and choose how you'll sign in later",
  },
  {
    id: "identity",
    title: "About You",
    icon: User,
    desc: "Add your name and a short intro (optional)",
  },
  {
    id: "style",
    title: "Travel Style",
    icon: MapPin,
    desc: "How you like to travel",
  },
  {
    id: "vibes",
    title: "Your Interests",
    icon: Heart,
    desc: "What you enjoy most on a trip",
  },
  {
    id: "safety",
    title: "ID Check",
    icon: ShieldCheck,
    desc: "Verify your ID to unlock all features",
  },
] as const;

function getErrorCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string") return code;
  }
  return "unknown";
}

function formatOnboardingAuthError(err: unknown): string {
  const code = getErrorCode(err);
  switch (code) {
    case "auth/email-already-in-use":
      return "An account with this email already exists. Click Sign In below to log in with your password or reset it.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return `Please choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`;
    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled before finishing. Try again whenever you're ready.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup. Allow popups or create an account with email & password below.";
    case "auth/unauthorized-domain":
      return "Google sign-in isn't enabled on this domain yet. Use email & password below to create your account.";
    case "auth/network-request-failed":
      return "Connection problem. Please check your internet connection and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method isn't enabled yet. Try the other option below.";
    default:
      return "We couldn't create your account right now. Please try again in a moment.";
  }
}

function isValidEmailFormat(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function GoogleLogoSvg() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      className="w-4 h-4 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
      <path fill="none" d="M0 0h48v48H0z" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────── */
/* Component                                                   */
/* ─────────────────────────────────────────────────────────── */

export default function OnboardingPage() {
  const router = useRouter();
  const {
    user,
    loading,
    emailVerified,
    signInWithGoogle,
    registerWithEmail,
    resendVerificationEmail,
  } = useAuthContext();

  const [currentStep, setCurrentStep] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [accountNotice, setAccountNotice] = useState("");
  const [signedInMethod, setSignedInMethod] = useState<"google" | "email" | null>(null);
  const initializedStepRef = useRef(false);

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    bio: "",
    styles: [] as string[],
    vibes: [] as string[],
    destinations: [] as string[],
  });

  // Skip the account-creation step automatically when arriving already signed in
  useEffect(() => {
    if (loading || initializedStepRef.current) return;
    initializedStepRef.current = true;
    if (user) {
      setCurrentStep(1);
    }
  }, [loading, user]);

  useEffect(() => {
    const current = useProfileStore.getState();
    setFormData((prev) => ({
      name: current.name || prev.name || "",
      username: current.username || prev.username || "",
      bio: current.bio || prev.bio || "",
      styles: current.styles?.length ? current.styles : prev.styles,
      vibes: current.vibes?.length ? current.vibes : prev.vibes,
      destinations:
        current.destinations?.length ? current.destinations : prev.destinations.length ? prev.destinations : ["Philippines"],
    }));
  }, [user]);

  useEffect(() => {
    const step = allSteps[currentStep];
    if (!step) return;
    trackEvent("onboarding_step_view", { step_id: step.id, step_number: currentStep + 1 });
  }, [currentStep]);

  const persistOnboardingData = () => {
    const current = useProfileStore.getState();
    useProfileStore.getState().updateProfile({
      name: formData.name.trim() || current.name,
      username: formData.username.trim() || current.username,
      bio: formData.bio.trim() || current.bio,
      styles: formData.styles.length > 0 ? formData.styles : current.styles,
      vibes: formData.vibes.length > 0 ? formData.vibes : current.vibes,
      destinations: formData.destinations.length > 0 ? formData.destinations : current.destinations,
    });
  };

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleItem = (field: "styles" | "vibes" | "destinations", item: string) => {
    setFormData((prev) => {
      const current = prev[field];
      const next = current.includes(item)
        ? current.filter((i) => i !== item)
        : [...current, item];
      return { ...prev, [field]: next };
    });
  };

  const handleAccountCreated = (createdUserEmail: string | null, method: "google" | "email", displayName?: string | null) => {
    setSignedInMethod(method);
    setAccountNotice(
      method === "google"
        ? `Signed in with Google as ${createdUserEmail || "your account"}. No password needed next time!`
        : `Account created for ${createdUserEmail || "your email"}. Remember this email and the password you just chose when signing in later.`
    );
    if (displayName) {
      setFormData((prev) => ({
        ...prev,
        name: prev.name || displayName,
        username: prev.username || (createdUserEmail ? createdUserEmail.split("@")[0] : ""),
      }));
    } else if (createdUserEmail) {
      setFormData((prev) => ({
        ...prev,
        username: prev.username || createdUserEmail.split("@")[0],
      }));
    }
    setCurrentStep(1);
  };

  const nextStep = () => {
    persistOnboardingData();
    if (currentStep < allSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      trackEvent("onboarding_complete", {
        styles_count: formData.styles.length,
        vibes_count: formData.vibes.length,
        destinations_count: formData.destinations.length,
      });
      setIsDone(true);
    }
  };

  const skipStep = () => {
    const step = allSteps[currentStep];
    trackEvent("onboarding_step_skip", { step_id: step?.id || "unknown", step_number: currentStep + 1 });
    if (currentStep < allSteps.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      router.push("/dashboard");
    }
  };

  const prevStep = () => {
    const minStep = user ? 1 : 0;
    if (currentStep > minStep) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const showAccountStepInCount = !user || currentStep === 0;
  const totalVisibleSteps = showAccountStepInCount ? allSteps.length : allSteps.length - 1;
  const visibleStepNumber = showAccountStepInCount ? currentStep + 1 : currentStep;
  const progressPercentage = (visibleStepNumber / totalVisibleSteps) * 100;
  const minStep = user ? 1 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-white/90 border border-slate/10 rounded-2xl p-8 shadow-lg flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-sunset animate-spin" />
          <span className="text-sm font-semibold text-slate/75">Loading setup…</span>
        </div>
      </div>
    );
  }

  if (isDone) {
    const isPasswordUser = user?.providerData?.some((p) => p?.providerId === "password");
    const needsEmailVerify = Boolean(
      user && isPasswordUser && !emailVerified && !isBootstrappedAdminEmail(user.email)
    );
    return (
      <OnboardingSuccess
        userEmail={user?.email ?? null}
        isGoogleUser={Boolean(
          signedInMethod === "google" || user?.providerData?.some((p) => p?.providerId === "google.com")
        )}
        needsEmailVerify={needsEmailVerify}
        onResendVerification={() => resendVerificationEmail(user ?? undefined)}
      />
    );
  }

  const activeStep = allSteps[currentStep];

  return (
    <div className="min-h-screen bg-background text-slate flex flex-col relative overflow-hidden">
      {/* ── Background Decoration ── */}
      <div className="absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
        <Image
          src="https://images.unsplash.com/photo-1544526226-d4568090ffb8?auto=format&fit=crop&q=80&w=1920"
          alt="Southeast Asia Background"
          fill
          priority
          className="object-cover opacity-[0.12] scale-110 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/85 via-background/60 to-background" />
      </div>

      {/* ── Navigation ── */}
      <nav className="relative z-10 p-6 md:p-8 flex items-center justify-between gap-4">
        <Link href="/" className="text-2xl font-bold tracking-tight text-slate whitespace-nowrap inline-flex items-baseline leading-none">
          <span>Travel</span>
          <span className="font-kin font-medium tracking-normal text-sunset text-[1.35em] leading-[0.85] pr-0.5">
            Kin
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <span className="px-3.5 py-1.5 bg-white/80 backdrop-blur-md rounded-full border border-slate/10 text-xs font-bold tracking-wider text-slate/75 uppercase">
            Step {visibleStepNumber} of {totalVisibleSteps}
          </span>
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 bg-white hover:bg-slate/5 rounded-full border border-slate/15 text-xs font-bold text-slate transition-colors"
          >
            <span>Explore as Guest</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </nav>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 pb-20 mt-2">
        <div className="bg-white/90 backdrop-blur-xl border border-slate/10 w-full max-w-2xl rounded-2xl p-6 sm:p-8 md:p-12 shadow-xl">
          {/* ── Progress Bar ── */}
          <div className="h-1.5 w-full bg-slate/10 rounded-full mb-8 overflow-hidden">
            <motion.div
              className="h-full bg-sunset rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercentage}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>

          {accountNotice && currentStep > 0 && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-900">
              <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" strokeWidth={2.5} />
              <p>{accountNotice}</p>
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.25 }}
              className="space-y-8"
            >
              {/* Header */}
              <div className="text-center md:text-left">
                <div className="inline-flex p-3 rounded-xl bg-slate/5 border border-slate/10 text-slate mb-5">
                  {React.createElement(activeStep.icon, { className: "w-5 h-5", strokeWidth: 1.75 })}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-slate mb-2 tracking-tight">
                  {activeStep.title}
                </h1>
                <p className="text-slate/65 text-base font-medium">{activeStep.desc}</p>
              </div>

              {/* Form Content */}
              <div className="space-y-6">
                {currentStep === 0 && (
                  <AccountStepForm
                    signInWithGoogle={signInWithGoogle}
                    registerWithEmail={registerWithEmail}
                    onSuccess={handleAccountCreated}
                    onSkipAsGuest={() => {
                      trackEvent("onboarding_step_skip", { step_id: "account", step_number: 1 });
                      setCurrentStep(1);
                    }}
                  />
                )}
                {currentStep === 1 && <IdentityForm data={formData} update={updateField} />}
                {currentStep === 2 && (
                  <StyleForm selected={formData.styles} toggle={(v) => toggleItem("styles", v)} />
                )}
                {currentStep === 3 && (
                  <VibeForm
                    selectedVibes={formData.vibes}
                    toggleVibe={(v) => toggleItem("vibes", v)}
                    selectedDest={formData.destinations}
                    toggleDest={(v) => toggleItem("destinations", v)}
                  />
                )}
                {currentStep === 4 && <SafetyForm onPersist={persistOnboardingData} />}
              </div>

              {/* Navigation Actions (Account step handles its own actions) */}
              {currentStep > 0 && (
                <div className="pt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate/10 mt-8">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep <= minStep}
                    className={cn(
                      "flex items-center gap-1.5 text-slate/70 font-bold tracking-wider uppercase text-xs hover:text-slate transition-colors duration-200",
                      currentStep <= minStep && "opacity-0 pointer-events-none"
                    )}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                  </button>
                  <div className="flex items-center gap-3 ml-auto">
                    <button
                      type="button"
                      onClick={skipStep}
                      className="px-5 py-3.5 text-slate/70 hover:text-slate hover:bg-slate/5 rounded-full font-semibold text-sm transition-colors"
                    >
                      {currentStep === allSteps.length - 1 ? "Skip to Dashboard" : "Skip Step"}
                    </button>
                    <button
                      type="button"
                      onClick={nextStep}
                      className="px-8 py-3.5 bg-sunset text-white font-bold rounded-full shadow-md shadow-sunset/20 hover:bg-sunset-dark transition-all duration-200 flex items-center gap-2 active:scale-95 group text-sm"
                    >
                      {currentStep === allSteps.length - 1 ? "Finish Setup" : "Next Step"}
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="mt-6 text-xs text-slate/65 font-medium text-center">
          Already have an account?{" "}
          <Link href="/login" className="text-sunset font-bold underline hover:text-sunset-dark transition-colors">
            Sign In here
          </Link>
        </p>
      </div>
    </div>
  );
}

/* ── Sub-forms ── */

function AccountStepForm({
  signInWithGoogle,
  registerWithEmail,
  onSuccess,
  onSkipAsGuest,
}: {
  signInWithGoogle: () => Promise<{ email: string | null; displayName: string | null }>;
  registerWithEmail: (email: string, password: string) => Promise<{ email: string | null; displayName: string | null }>;
  onSuccess: (email: string | null, method: "google" | "email", displayName?: string | null) => void;
  onSkipAsGuest: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isBusy = isGoogleLoading || isSubmitting;

  const handleGoogle = async () => {
    if (isBusy) return;
    setError("");
    setIsGoogleLoading(true);
    try {
      const signedIn = await signInWithGoogle();
      trackEvent("google_login_success", { method: "google", source: "onboarding" });
      onSuccess(signedIn.email, "google", signedIn.displayName);
    } catch (err) {
      setError(formatOnboardingAuthError(err));
      trackEvent("google_login_failure", { code: getErrorCode(err), source: "onboarding" });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setError("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!isValidEmailFormat(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Your password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
      return;
    }
    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the Terms of Service and Privacy Policy to create your account.");
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await registerWithEmail(trimmedEmail, password);
      trackEvent("sign_up_success", { method: "email", source: "onboarding" });
      onSuccess(created.email || trimmedEmail, "email", created.displayName);
    } catch (err) {
      setError(formatOnboardingAuthError(err));
      trackEvent("sign_up_failure", { code: getErrorCode(err), source: "onboarding" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs sm:text-sm font-medium text-red-800"
        >
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
          <div className="space-y-1">
            <p>{error}</p>
            {error.includes("already exists") && (
              <Link href="/login" className="inline-block font-bold text-red-900 underline">
                Go to Sign In →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Fastest option: Google */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={handleGoogle}
          disabled={isBusy}
          className="w-full py-3.5 px-4 rounded-xl bg-white border border-slate/20 hover:bg-[#F9F8F6] hover:border-slate/30 text-slate font-bold text-sm flex items-center justify-center gap-3 shadow-sm transition-all disabled:opacity-60"
        >
          {isGoogleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-slate" />
          ) : (
            <GoogleLogoSvg />
          )}
          <span>{isGoogleLoading ? "Connecting to Google…" : "Continue with Google (recommended)"}</span>
        </button>
        <p className="text-[11px] text-center text-slate/60 font-medium">
          One click — no separate Travel Kin password to remember.
        </p>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate/10" />
        </div>
        <div className="relative flex justify-center text-[11px] uppercase font-bold tracking-widest text-slate/55">
          <span className="bg-white/95 px-3">Or create with email &amp; password</span>
        </div>
      </div>

      <form onSubmit={handleEmailSignup} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <label htmlFor="onb-email" className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate/55" />
            <input
              id="onb-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              disabled={isBusy}
              className="w-full p-3.5 pl-10 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white text-sm font-medium text-slate"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="onb-password" className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">
              Choose Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate/55" />
              <input
                id="onb-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 8 characters"
                disabled={isBusy}
                className="w-full p-3.5 pl-10 pr-10 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white text-sm font-medium text-slate"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate/55 hover:text-slate"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="onb-confirm-password" className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate/55" />
              <input
                id="onb-confirm-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                disabled={isBusy}
                className="w-full p-3.5 pl-10 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white text-sm font-medium text-slate"
                required
              />
            </div>
          </div>
        </div>

        <label
          htmlFor="onb-terms"
          className="flex items-start gap-2.5 text-xs leading-relaxed text-slate/70 px-1 cursor-pointer select-none"
        >
          <input
            id="onb-terms"
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            disabled={isBusy}
            className="mt-0.5 h-4 w-4 rounded border-slate/30 text-sunset focus:ring-sunset"
          />
          <span>
            I agree to Travel Kin&apos;s{" "}
            <Link href="/terms-of-service" className="text-sunset font-bold hover:underline">
              Terms of Service
            </Link>{" "}
            and{" "}
            <Link href="/privacy-policy" className="text-sunset font-bold hover:underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          disabled={isBusy}
          className="w-full py-3.5 bg-sunset text-white font-bold rounded-full shadow-md shadow-sunset/20 hover:bg-sunset-dark transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create Account &amp; Continue
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-slate/10 flex flex-wrap items-center justify-between gap-3 text-xs">
        <Link href="/login" className="font-bold text-slate/75 hover:text-sunset transition-colors">
          I already have an account →
        </Link>
        <button
          type="button"
          onClick={onSkipAsGuest}
          disabled={isBusy}
          className="font-semibold text-slate/60 hover:text-slate underline underline-offset-2 transition-colors"
        >
          Skip &amp; preview as guest
        </button>
      </div>
    </div>
  );
}

function IdentityForm({
  data,
  update,
}: {
  data: { name: string; username: string; bio: string };
  update: (field: string, val: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div className="space-y-2 font-sans">
        <label className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">Full Name</label>
        <input
          value={data.name || ""}
          onChange={(e) => update("name", e.target.value)}
          placeholder="Ex: Mia Reyes"
          className="w-full p-4 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white transition-all font-medium text-slate placeholder:text-slate/50"
        />
      </div>
      <div className="space-y-2">
        <label className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">Username</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate/60 font-bold">@</span>
          <input
            value={data.username || ""}
            onChange={(e) => update("username", e.target.value)}
            placeholder="wanderer_mia"
            className="w-full p-4 pl-9 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white transition-all font-medium text-slate placeholder:text-slate/50"
          />
        </div>
      </div>
      <div className="md:col-span-2 space-y-2">
        <label className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">Short Bio</label>
        <textarea
          value={data.bio || ""}
          onChange={(e) => update("bio", e.target.value)}
          placeholder="Say hello and share what kind of trips you enjoy"
          rows={3}
          className="w-full p-4 bg-[#F9F8F6] border border-slate/10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sunset/25 focus:bg-white transition-all font-medium text-slate placeholder:text-slate/50 resize-none"
        />
      </div>
    </div>
  );
}

function StyleForm({
  selected,
  toggle,
}: {
  selected: string[];
  toggle: (val: string) => void;
}) {
  const styles = [
    { id: "slow", label: "Slow Traveller", icon: Coffee },
    { id: "fast", label: "Active Explorer", icon: Zap },
    { id: "budget", label: "Budget Friendly", icon: Backpack },
    { id: "luxury", label: "Comfort & Stays", icon: Sparkles },
    { id: "eco", label: "Nature Lover", icon: Leaf },
    { id: "remote", label: "Remote Worker", icon: Laptop },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {styles.map((s) => {
        const Icon = s.icon;
        const isSelected = selected.includes(s.id);
        return (
          <button
            type="button"
            key={s.id}
            onClick={() => toggle(s.id)}
            className={cn(
              "relative p-6 bg-white border rounded-2xl transition-all text-center group active:scale-[0.98] flex flex-col items-center justify-center",
              isSelected
                ? "border-sunset bg-sunset/[0.04] ring-1 ring-sunset/25 shadow-sm"
                : "border-slate/10 hover:border-slate/25 hover:bg-[#F9F8F6]"
            )}
          >
            {isSelected && (
              <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-sunset text-white flex items-center justify-center">
                <Check className="w-3 h-3" strokeWidth={2.5} />
              </span>
            )}
            <div
              className={cn(
                "w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-colors",
                isSelected
                  ? "bg-sunset text-white"
                  : "bg-slate/5 text-slate/75 group-hover:bg-slate/10 group-hover:text-slate"
              )}
            >
              <Icon className="w-5 h-5" strokeWidth={1.75} />
            </div>
            <span
              className={cn(
                "text-xs font-bold tracking-wide uppercase transition-colors",
                isSelected ? "text-slate" : "text-slate/75 group-hover:text-slate"
              )}
            >
              {s.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function VibeForm({
  selectedVibes,
  toggleVibe,
  selectedDest,
  toggleDest,
}: {
  selectedVibes: string[];
  toggleVibe: (val: string) => void;
  selectedDest: string[];
  toggleDest: (val: string) => void;
}) {
  const vibes = [
    "Quiet & Relaxed",
    "Social & Outgoing",
    "Night Owl",
    "Early Riser",
    "Food Lover",
    "History & Culture",
    "Adventure Sports",
    "Wellness & Yoga",
    "Photography",
    "Local Markets",
  ];

  const countries = [
    { name: "Thailand", Flag: TH },
    { name: "Vietnam", Flag: VN },
    { name: "Indonesia", Flag: ID },
    { name: "Philippines", Flag: PH },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2.5">
        {vibes.map((v) => (
          <button
            type="button"
            key={v}
            onClick={() => toggleVibe(v)}
            className={cn(
              "px-4 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all border",
              selectedVibes.includes(v)
                ? "bg-slate text-white border-slate shadow-sm"
                : "bg-white text-slate/70 border-slate/10 hover:border-slate/25 hover:text-slate"
            )}
          >
            {v}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        <label className="text-xs uppercase font-bold tracking-wider text-slate/70 ml-1">
          Countries You Want to Visit
        </label>
        <div className="grid grid-cols-2 gap-3.5">
          {countries.map(({ name, Flag }) => {
            const isSelected = selectedDest.includes(name);
            return (
              <button
                type="button"
                key={name}
                onClick={() => toggleDest(name)}
                className={cn(
                  "p-4 bg-white border rounded-2xl flex items-center gap-3.5 transition-all font-bold group relative",
                  isSelected
                    ? "bg-sunset/[0.04] border-sunset text-slate shadow-sm ring-1 ring-sunset/20"
                    : "border-slate/10 text-slate/75 hover:bg-[#F9F8F6] hover:border-slate/25"
                )}
              >
                <div className="w-10 h-7 rounded-md overflow-hidden border border-slate/10 shadow-sm shrink-0 bg-white">
                  <Flag title={name} className="w-full h-full object-cover" />
                </div>
                <span className="text-sm font-bold text-slate">{name}</span>
                {isSelected && (
                  <span className="absolute right-3.5 w-5 h-5 rounded-full bg-sunset text-white flex items-center justify-center">
                    <Check className="w-3 h-3" strokeWidth={2.5} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SafetyForm({ onPersist }: { onPersist: () => void }) {
  return (
    <div className="space-y-6">
      <div className="p-8 bg-[#F9F8F6] border border-slate/10 rounded-2xl flex flex-col md:flex-row gap-6 relative overflow-hidden">
        <div className="p-3.5 h-fit w-fit bg-slate text-white rounded-xl shrink-0">
          <ShieldCheck className="w-6 h-6" strokeWidth={1.75} />
        </div>

        <div className="flex-1">
          <h4 className="text-xl text-slate font-bold mb-2 tracking-tight">Verify Your ID to Unlock Full Access</h4>
          <p className="text-slate/65 text-sm font-medium leading-relaxed max-w-md mb-6">
            You can share local tips, personal stop ideas, photos, and use SOS right away. One strict ID check unlocks creating/joining crew trips, adding meeting points &amp; cost splits, hosting tours &amp; hangouts, Live Spots, and 1:1 messages — no extra admin approval needed.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/verify"
              onClick={onPersist}
              className="px-7 py-3.5 bg-sunset text-white font-bold rounded-full shadow-md shadow-sunset/20 hover:bg-sunset-dark transition-all flex items-center justify-center gap-2 text-sm"
            >
              Verify with ID
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              href="/dashboard"
              onClick={onPersist}
              className="px-7 py-3.5 bg-white text-slate font-semibold rounded-full border border-slate/15 hover:bg-slate/5 transition-all text-center flex items-center justify-center text-sm"
            >
              Skip for Now
            </Link>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3.5 p-5 bg-white border border-slate/10 rounded-xl text-slate/75 text-xs font-medium leading-relaxed">
        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" strokeWidth={1.75} />
        <p>Your ID details are checked securely and are never shown to other travellers.</p>
      </div>
    </div>
  );
}

function OnboardingSuccess({
  userEmail,
  isGoogleUser,
  needsEmailVerify,
  onResendVerification,
}: {
  userEmail: string | null;
  isGoogleUser: boolean;
  needsEmailVerify: boolean;
  onResendVerification: () => Promise<void>;
}) {
  const [resent, setResent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleResend = async () => {
    setSending(true);
    try {
      await onResendVerification();
      setResent(true);
    } catch {
      setResent(false);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-slate flex flex-col items-center justify-center relative overflow-hidden px-6 py-12">
      <div className="relative z-10 text-center max-w-lg w-full">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 14, stiffness: 120 }}
          className={cn(
            "w-20 h-20 rounded-full flex items-center justify-center shadow-lg mx-auto mb-8",
            userEmail ? "bg-sunset shadow-sunset/30" : "bg-slate shadow-slate/20"
          )}
        >
          {userEmail ? (
            <Check className="w-10 h-10 text-white" strokeWidth={2.5} />
          ) : (
            <UserPlus className="w-9 h-9 text-white" strokeWidth={2} />
          )}
        </motion.div>

        {userEmail ? (
          <>
            <h2 className="text-4xl md:text-5xl font-bold text-slate mb-4 leading-tight tracking-tight">
              You&apos;re All <span className="text-sunset">Set!</span>
            </h2>
            <p className="text-slate/70 text-base mb-5 font-medium">
              Your account is signed in as{" "}
              <span className="font-bold text-slate break-all">{userEmail}</span>
              {isGoogleUser ? " via Google (no password needed next time)." : "."}
            </p>

            {needsEmailVerify && (
              <div className="mb-7 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left space-y-2.5">
                <div className="flex items-start gap-2.5">
                  <MailCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm font-medium text-amber-900">
                    Please click the verification link we sent to <strong>{userEmail}</strong> so you can sign in cleanly next time.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={sending}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 underline hover:text-amber-700 disabled:opacity-60"
                >
                  <RefreshCw className={cn("w-3.5 h-3.5", sending && "animate-spin")} />
                  {resent ? "Verification email sent again!" : sending ? "Sending…" : "Resend verification email"}
                </button>
              </div>
            )}

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 px-10 py-4 bg-sunset text-white font-bold rounded-full shadow-lg shadow-sunset/20 hover:bg-sunset-dark transition-all text-base"
            >
              Open Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </>
        ) : (
          <>
            <h2 className="text-3xl md:text-5xl font-bold text-slate mb-4 leading-tight tracking-tight">
              Preview Profile <span className="text-sunset">Ready</span>
            </h2>
            <p className="text-slate/70 text-base mb-8 font-medium leading-relaxed">
              You skipped creating a sign-in, so you&apos;re browsing as a <strong>Guest</strong>. Create a free account with Google or email &amp; password to save your profile and unlock features.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                href="/login?mode=signup&next=/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-sunset text-white font-bold rounded-full shadow-lg shadow-sunset/20 hover:bg-sunset-dark transition-all text-sm"
              >
                Create Free Account
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/dashboard"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate border border-slate/15 font-semibold rounded-full hover:bg-slate/5 transition-all text-sm"
              >
                Continue as Guest
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
