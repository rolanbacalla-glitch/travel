"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { logFirebaseEvent, isBootstrappedAdminEmail } from "@/lib/firebase";

type AuthMode = "signin" | "signup" | "forgot" | "verify-email";

const MIN_PASSWORD_LENGTH = 8;
const RESEND_COOLDOWN_SECONDS = 60;
const FAILURE_COOLDOWN_THRESHOLD = 5;
const FAILURE_COOLDOWN_SECONDS = 15;
const SUPPORT_EMAIL = "support@travelkin.co.uk";
const SUPPORT_MAILTO = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Travel Kin Sign-In Help")}`;

interface FormattedAuthError {
  message: string;
  isNeutral?: boolean;
  triggerCooldownSeconds?: number;
  showSupportLink?: boolean;
}

function getSafeNextPath(rawNext: string | null): string {
  if (!rawNext) return "/dashboard";
  const trimmed = rawNext.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return "/dashboard";
  }
  return trimmed;
}

function isValidEmailFormat(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function getPasswordStrength(password: string): {
  score: number;
  label: string;
  barClass: string;
} {
  if (!password) {
    return { score: 0, label: "", barClass: "bg-slate/15" };
  }
  let score = 0;
  if (password.length >= MIN_PASSWORD_LENGTH) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;

  if (password.length < MIN_PASSWORD_LENGTH) {
    return { score: 1, label: "Too short (min 8 characters)", barClass: "bg-red-500" };
  }
  if (score <= 2) {
    return { score: 2, label: "Fair — add numbers or symbols to strengthen", barClass: "bg-amber-500" };
  }
  if (score === 3) {
    return { score: 3, label: "Good password", barClass: "bg-emerald-500" };
  }
  return { score: 4, label: "Strong password", barClass: "bg-sunset" };
}

function getErrorCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: unknown }).code;
    if (typeof code === "string" && code.length > 0) return code;
  }
  return "unknown";
}

function formatAuthError(err: unknown): FormattedAuthError {
  const code = getErrorCode(err);

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return {
        message:
          "Email or password didn't match an account. If you used Google, click Sign in with Google below — or switch to Create Account to sign up.",
      };
    case "auth/email-already-in-use":
      return {
        message:
          "An account with this email already exists. Try signing in instead, or reset your password.",
      };
    case "auth/weak-password":
      return {
        message: `Please choose a stronger password (at least ${MIN_PASSWORD_LENGTH} characters).`,
      };
    case "auth/invalid-email":
      return {
        message: "Please enter a valid email address.",
      };
    case "auth/missing-password":
      return {
        message: "Please enter your password to continue.",
      };
    case "auth/user-disabled":
      return {
        message:
          "This account has been disabled. Please contact Travel Kin support if you believe this is an error.",
        showSupportLink: true,
      };
    case "auth/too-many-requests":
      return {
        message:
          "Too many attempts in a short time. Please wait a moment before trying again, or reset your password.",
        triggerCooldownSeconds: 30,
        showSupportLink: true,
      };
    case "auth/network-request-failed":
      return {
        message:
          "Connection problem. Please check your internet connection and try again — your email is still filled in.",
      };
    case "auth/popup-closed-by-user":
      return {
        message: "Google sign-in was cancelled before finishing. Try again whenever you're ready.",
        isNeutral: true,
      };
    case "auth/cancelled-popup-request":
      return {
        message: "Only one sign-in window can be open at a time. Please finish the active sign-in.",
        isNeutral: true,
      };
    case "auth/popup-blocked":
      return {
        message:
          "Your browser blocked the sign-in popup. Allow popups for this site and try again, or use email sign-in below.",
      };
    case "auth/account-exists-with-different-credential":
      return {
        message:
          "An account already exists for this email using a different sign-in method. Sign in with your original method first.",
      };
    case "auth/unauthorized-domain":
      return {
        message:
          "Google sign-in is not enabled on this domain yet. Use email & password below, or add this domain in Firebase Auth Authorized Domains.",
        showSupportLink: true,
      };
    case "auth/operation-not-allowed":
      return {
        message: "This sign-in method is currently unavailable. Please try another option.",
        showSupportLink: true,
      };
    case "auth/requires-recent-login":
      return {
        message: "For your security, please sign in again to continue.",
      };
    case "auth/firebase-app-check-token-is-invalid":
      return {
        message:
          "Security verification could not be completed. Please refresh the page and try again.",
        showSupportLink: true,
      };
    default:
      return {
        message: "We couldn't complete your request right now. Please try again in a moment.",
        showSupportLink: true,
      };
  }
}

function GoogleLogoSvg() {
  return (
    <svg
      version="1.1"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 48 48"
      xmlnsXlink="http://www.w3.org/1999/xlink"
      style={{ display: "block" }}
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

function LoginLoadingState() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md glass p-10 rounded-2xl border border-white/40 shadow-2xl text-center space-y-4">
        <div className="inline-flex p-4 rounded-3xl bg-sunset/10">
          <Loader2 className="w-8 h-8 text-sunset animate-spin" />
        </div>
        <p className="text-sm font-semibold text-slate/70">Checking your Travel Kin session…</p>
      </div>
    </div>
  );
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = useMemo(() => getSafeNextPath(searchParams.get("next")), [searchParams]);
  const initialMode: AuthMode = searchParams.get("mode") === "signup" ? "signup" : "signin";

  const {
    user,
    loading,
    emailVerified,
    signInWithEmail,
    registerWithEmail,
    signInWithGoogle,
    sendResetPassword,
    resendVerificationEmail,
    refreshUser,
    signOutUser,
  } = useAuthContext();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [showSupportInError, setShowSupportInError] = useState(false);
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [retryCooldown, setRetryCooldown] = useState(0);
  const [redirecting, setRedirecting] = useState(false);
  const [pendingOnboarding, setPendingOnboarding] = useState(false);

  const failedAttemptsRef = useRef(0);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const errorRef = useRef<HTMLDivElement | null>(null);

  const isBusy = isSubmitting || isGoogleLoading || isResending || isCheckingVerification;
  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  const switchMode = useCallback((nextMode: AuthMode) => {
    setMode(nextMode);
    setError("");
    setShowSupportInError(false);
    setNotice("");
    if (nextMode !== "signup") {
      setConfirmPassword("");
    }
    if (nextMode === "forgot" || nextMode === "signin" || nextMode === "signup") {
      setTimeout(() => {
        emailInputRef.current?.focus();
      }, 0);
    }
  }, []);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (retryCooldown <= 0) return;
    const timer = setTimeout(() => setRetryCooldown((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(timer);
  }, [retryCooldown]);

  useEffect(() => {
    if (error) {
      errorRef.current?.focus();
    }
  }, [error]);

  useEffect(() => {
    if (loading || !user || isSubmitting || isGoogleLoading) return;

    const usesPassword = user.providerData?.some((p) => p?.providerId === "password");
    if (usesPassword && !emailVerified && !isBootstrappedAdminEmail(user.email)) {
      setMode("verify-email");
      return;
    }

    setRedirecting(true);
    const target = pendingOnboarding ? "/onboarding" : safeNext;
    router.replace(target);
  }, [user, loading, emailVerified, safeNext, pendingOnboarding, router, isSubmitting, isGoogleLoading]);

  const handleFailure = (err: unknown, eventName: string, method: string) => {
    const code = getErrorCode(err);
    const formatted = formatAuthError(err);

    if (formatted.isNeutral) {
      setNotice(formatted.message);
      setError("");
      setShowSupportInError(false);
    } else {
      setError(formatted.message);
      setShowSupportInError(Boolean(formatted.showSupportLink));
      setNotice("");
      failedAttemptsRef.current += 1;

      if (formatted.triggerCooldownSeconds) {
        setRetryCooldown(formatted.triggerCooldownSeconds);
      } else if (failedAttemptsRef.current >= FAILURE_COOLDOWN_THRESHOLD) {
        failedAttemptsRef.current = 0;
        setRetryCooldown(FAILURE_COOLDOWN_SECONDS);
      }
    }

    logFirebaseEvent(eventName, { method, code });
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy || retryCooldown > 0) return;

    setError("");
    setShowSupportInError(false);
    setNotice("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !isValidEmailFormat(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (mode === "signup") {
      if (password.length < MIN_PASSWORD_LENGTH) {
        setError(`Your password must be at least ${MIN_PASSWORD_LENGTH} characters long.`);
        return;
      }
      if (password !== confirmPassword) {
        setError("Your passwords do not match. Please re-enter them carefully.");
        return;
      }
      if (!acceptedTerms) {
        setError("Please accept the Terms of Service and Privacy Policy to create your account.");
        return;
      }
    }

    setIsSubmitting(true);
    logFirebaseEvent(mode === "signup" ? "sign_up_start" : "login_start", { method: "email" });

    try {
      if (mode === "signup") {
        setPendingOnboarding(true);
        await registerWithEmail(trimmedEmail, password);
        failedAttemptsRef.current = 0;
        setEmail(trimmedEmail);
        setPassword("");
        setConfirmPassword("");
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setMode("verify-email");
        setNotice("Account created! We sent a verification link to your inbox.");
        logFirebaseEvent("sign_up_success", { method: "email" });
      } else {
        const signedInUser = await signInWithEmail(trimmedEmail, password);
        failedAttemptsRef.current = 0;
        logFirebaseEvent("login_success", { method: "email" });

        const usesPassword = signedInUser.providerData?.some((p) => p?.providerId === "password");
        if (usesPassword && !signedInUser.emailVerified && !isBootstrappedAdminEmail(signedInUser.email)) {
          setEmail(signedInUser.email || trimmedEmail);
          setMode("verify-email");
          setNotice("Please verify your email address before continuing into Travel Kin.");
        } else {
          setRedirecting(true);
          router.replace(safeNext);
        }
      }
    } catch (err) {
      if (mode === "signup") {
        setPendingOnboarding(false);
      }
      handleFailure(err, mode === "signup" ? "sign_up_failure" : "login_failure", "email");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isBusy || retryCooldown > 0) return;

    setError("");
    setShowSupportInError(false);
    setNotice("");
    setIsGoogleLoading(true);
    logFirebaseEvent("google_login_click", { method: "google" });

    try {
      const signedInUser = await signInWithGoogle();
      failedAttemptsRef.current = 0;
      logFirebaseEvent("google_login_success", { method: "google" });

      const isNewGoogleUser =
        signedInUser.metadata?.creationTime &&
        signedInUser.metadata?.creationTime === signedInUser.metadata?.lastSignInTime;

      setRedirecting(true);
      router.replace(isNewGoogleUser && safeNext === "/dashboard" ? "/onboarding" : safeNext);
    } catch (err) {
      handleFailure(err, "google_login_failure", "google");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy || resendCooldown > 0) return;

    setError("");
    setShowSupportInError(false);
    setNotice("");

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !isValidEmailFormat(trimmedEmail)) {
      setError("Please enter a valid email address so we can send reset instructions.");
      return;
    }

    setIsSubmitting(true);
    try {
      await sendResetPassword(trimmedEmail);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setNotice(
        "If an account exists for that email address, we've sent password reset instructions. Please check your inbox and spam folder."
      );
      logFirebaseEvent("password_reset_requested", { method: "email" });
    } catch (err) {
      const code = getErrorCode(err);
      if (code === "auth/user-not-found") {
        // Enumeration protection: return identical confirmation copy
        setResendCooldown(RESEND_COOLDOWN_SECONDS);
        setNotice(
          "If an account exists for that email address, we've sent password reset instructions. Please check your inbox and spam folder."
        );
      } else {
        handleFailure(err, "password_reset_failure", "email");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (isBusy || resendCooldown > 0) return;

    setError("");
    setShowSupportInError(false);
    setNotice("");
    setIsResending(true);
    try {
      await resendVerificationEmail(user ?? undefined);
      setResendCooldown(RESEND_COOLDOWN_SECONDS);
      setNotice("A fresh verification email has been sent. Check your inbox and spam folder.");
      logFirebaseEvent("email_verification_resent", { method: "email" });
    } catch (err) {
      handleFailure(err, "email_verification_resend_failure", "email");
    } finally {
      setIsResending(false);
    }
  };

  const handleCheckVerification = async () => {
    if (isBusy) return;

    setError("");
    setShowSupportInError(false);
    setNotice("");
    setIsCheckingVerification(true);
    try {
      const updatedUser = await refreshUser();
      if (updatedUser?.emailVerified) {
        logFirebaseEvent("email_verification_confirmed", { method: "email" });
        setRedirecting(true);
        router.replace(pendingOnboarding ? "/onboarding" : safeNext);
      } else {
        setError(
          "We haven't detected your verification yet. Click the link in your email, then try again."
        );
      }
    } catch (err) {
      handleFailure(err, "email_verification_check_failure", "email");
    } finally {
      setIsCheckingVerification(false);
    }
  };

  const handleUseDifferentEmail = async () => {
    if (isBusy) return;
    setError("");
    setShowSupportInError(false);
    setNotice("");
    try {
      await signOutUser();
      setPendingOnboarding(false);
      setResendCooldown(0);
      setMode("signin");
    } catch (err) {
      handleFailure(err, "sign_out_failure", "email");
    }
  };

  if (loading || redirecting) {
    return <LoginLoadingState />;
  }

  const displayEmail = user?.email || email.trim();

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 py-12 relative overflow-hidden">
      {/* Subtle brand ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 -left-1/4 w-1/2 h-1/2 bg-sunset/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 -right-1/4 w-1/2 h-1/2 bg-ocean/10 blur-[120px] rounded-full" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass p-8 md:p-10 rounded-2xl relative z-10 shadow-2xl border border-white/40"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex p-4 rounded-2xl bg-sunset shadow-lg shadow-sunset/20 mb-5">
            {mode === "verify-email" ? (
              <MailCheck className="w-8 h-8 text-white" />
            ) : (
              <ShieldCheck className="w-8 h-8 text-white" />
            )}
          </div>
          <h1 className="text-3xl font-bold text-slate mb-2">
            {mode === "signup"
              ? "Join Travel Kin"
              : mode === "forgot"
              ? "Reset Password"
              : mode === "verify-email"
              ? "Check Your Inbox"
              : "Welcome Back"}
          </h1>
          <p className="text-slate/70 text-sm font-medium">
            {mode === "signup"
              ? "Create your free account with email & password or Google."
              : mode === "forgot"
              ? "Enter your email and we'll send instructions to reset your password."
              : mode === "verify-email"
              ? "For everyone's safety, please confirm your email address before continuing."
              : "Sign in with the email & password you created, or continue with Google."}
          </p>
        </div>

        {/* Mode Switcher Tabs (Sign In / Create Account) */}
        {(mode === "signin" || mode === "signup") && (
          <div
            role="tablist"
            aria-label="Choose sign in or create account"
            className="grid grid-cols-2 gap-1 p-1 mb-6 rounded-xl bg-slate/5 border border-slate/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signin"}
              onClick={() => switchMode("signin")}
              disabled={isBusy}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-60 ${
                mode === "signin"
                  ? "bg-white text-slate shadow-sm border border-slate/10"
                  : "text-slate/65 hover:text-slate"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "signup"}
              onClick={() => switchMode("signup")}
              disabled={isBusy}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all disabled:opacity-60 ${
                mode === "signup"
                  ? "bg-white text-slate shadow-sm border border-slate/10"
                  : "text-slate/65 hover:text-slate"
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Accessible Error & Notice Banners */}
        {error && (
          <div
            ref={errorRef}
            tabIndex={-1}
            role="alert"
            className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800 outline-none"
          >
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
            <div className="space-y-1.5">
              <p>{error}</p>
              {showSupportInError && (
                <a
                  href={SUPPORT_MAILTO}
                  className="inline-block text-xs font-bold text-red-900 underline underline-offset-2 hover:text-red-700"
                >
                  Contact Travel Kin support ({SUPPORT_EMAIL})
                </a>
              )}
            </div>
          </div>
        )}

        {notice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 flex items-start gap-3 rounded-xl border border-sunset/25 bg-sunset/10 px-4 py-3 text-sm font-medium text-slate"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 text-sunset mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* VERIFY EMAIL VIEW */}
        {mode === "verify-email" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate/10 bg-white/70 px-4 py-4 text-center space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate/65">
                Verification link sent to
              </p>
              <p className="text-sm font-bold text-slate break-all">{displayEmail}</p>
              <p className="text-xs text-slate/65 font-medium">
                To sign in later, use this email and the password you just chose.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCheckVerification}
              disabled={isBusy}
              className="w-full py-4 bg-sunset text-white font-bold rounded-xl shadow-lg shadow-sunset/20 hover:bg-sunset-dark transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isCheckingVerification ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Checking…
                </>
              ) : (
                <>
                  I&apos;ve Verified — Continue
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResendVerification}
              disabled={isBusy || resendCooldown > 0}
              className="w-full py-3.5 rounded-xl border border-slate/15 bg-white/80 hover:bg-white text-slate font-semibold text-sm transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isResending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending…
                </>
              ) : resendCooldown > 0 ? (
                <>Resend email in {resendCooldown}s</>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  Resend verification email
                </>
              )}
            </button>

            <p className="text-xs text-center text-slate/65 leading-relaxed">
              Can&apos;t see it? Check your spam or promotions folder. Links expire after 24 hours.
            </p>

            <div className="pt-4 border-t border-slate/10 text-center">
              <button
                type="button"
                onClick={handleUseDifferentEmail}
                disabled={isBusy}
                className="text-sm font-bold text-sunset hover:underline disabled:opacity-60"
              >
                Use a different email address
              </button>
            </div>
          </div>
        )}

        {/* FORGOT PASSWORD VIEW */}
        {mode === "forgot" && (
          <form onSubmit={handleResetPassword} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label
                htmlFor="auth-email"
                className="block text-xs uppercase font-bold tracking-widest text-slate/75 ml-1"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate/60" />
                <input
                  ref={emailInputRef}
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={isBusy}
                  className="w-full p-4 pl-12 bg-white/80 border border-slate/15 rounded-xl focus:bg-white focus:border-sunset focus:ring-2 focus:ring-sunset/20 transition-all outline-none text-slate disabled:opacity-60"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isBusy || resendCooldown > 0}
              className="w-full py-4 bg-sunset text-white font-bold rounded-xl shadow-lg shadow-sunset/20 hover:bg-sunset-dark transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending link…
                </>
              ) : resendCooldown > 0 ? (
                <>Resend available in {resendCooldown}s</>
              ) : (
                <>
                  Send Reset Instructions
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => switchMode("signin")}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-slate/75 hover:text-sunset transition-colors disabled:opacity-60"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to sign in
              </button>
            </div>
          </form>
        )}

        {/* SIGN IN & SIGN UP VIEWS */}
        {(mode === "signin" || mode === "signup") && (
          <>
            <form onSubmit={handleAuth} className="space-y-5" noValidate>
              <div className="space-y-2">
                <label
                  htmlFor="auth-email"
                  className="block text-xs uppercase font-bold tracking-widest text-slate/75 ml-1"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate/60" />
                  <input
                    ref={emailInputRef}
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    disabled={isBusy}
                    className="w-full p-4 pl-12 bg-white/80 border border-slate/15 rounded-xl focus:bg-white focus:border-sunset focus:ring-2 focus:ring-sunset/20 transition-all outline-none text-slate disabled:opacity-60"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs uppercase font-bold tracking-widest text-slate/75"
                  >
                    Password
                  </label>
                  {mode === "signin" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      disabled={isBusy}
                      className="text-xs font-bold text-sunset hover:underline disabled:opacity-60"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate/60" />
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 8 characters" : "••••••••"}
                    disabled={isBusy}
                    className="w-full p-4 pl-12 pr-12 bg-white/80 border border-slate/15 rounded-xl focus:bg-white focus:border-sunset focus:ring-2 focus:ring-sunset/20 transition-all outline-none text-slate disabled:opacity-60"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate/60 hover:text-slate hover:bg-slate/5 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {mode === "signup" && password.length > 0 && (
                  <div className="px-1 pt-1 space-y-1.5">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((segment) => (
                        <div
                          key={segment}
                          className={`h-1.5 rounded-full transition-colors ${
                            segment <= passwordStrength.score
                              ? passwordStrength.barClass
                              : "bg-slate/15"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs font-medium text-slate/70">{passwordStrength.label}</p>
                  </div>
                )}
              </div>

              {mode === "signup" && (
                <>
                  <div className="space-y-2">
                    <label
                      htmlFor="auth-confirm-password"
                      className="block text-xs uppercase font-bold tracking-widest text-slate/75 ml-1"
                    >
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate/60" />
                      <input
                        id="auth-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        disabled={isBusy}
                        className="w-full p-4 pl-12 pr-12 bg-white/80 border border-slate/15 rounded-xl focus:bg-white focus:border-sunset focus:ring-2 focus:ring-sunset/20 transition-all outline-none text-slate disabled:opacity-60"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                        aria-pressed={showConfirmPassword}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate/60 hover:text-slate hover:bg-slate/5 transition-colors"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-5 h-5" />
                        ) : (
                          <Eye className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                    {confirmPassword.length > 0 && confirmPassword !== password && (
                      <p className="text-xs font-medium text-red-700 ml-1">Passwords do not match yet.</p>
                    )}
                  </div>

                  <label
                    htmlFor="auth-terms"
                    className="flex items-start gap-3 text-xs leading-relaxed text-slate/75 px-1 cursor-pointer select-none"
                  >
                    <input
                      id="auth-terms"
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
                      and acknowledge the{" "}
                      <Link href="/privacy-policy" className="text-sunset font-bold hover:underline">
                        Privacy Policy
                      </Link>{" "}
                      (UK GDPR).
                    </span>
                  </label>
                </>
              )}

              <button
                type="submit"
                disabled={isBusy || retryCooldown > 0}
                className="w-full py-4 bg-sunset text-white font-bold rounded-xl shadow-lg shadow-sunset/20 hover:bg-sunset-dark transition-all active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {mode === "signup" ? "Creating account…" : "Signing in…"}
                  </>
                ) : retryCooldown > 0 ? (
                  <>Please wait {retryCooldown}s…</>
                ) : (
                  <>
                    {mode === "signup" ? "Create Account" : "Sign In"}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="relative my-7">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate/10" />
              </div>
              <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest text-slate/65">
                <span className="bg-transparent px-4">Or continue with</span>
              </div>
            </div>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isBusy || retryCooldown > 0}
                className="gsi-material-button disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    {isGoogleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-slate" />
                    ) : (
                      <GoogleLogoSvg />
                    )}
                  </div>
                  <span className="gsi-material-button-contents">
                    {isGoogleLoading
                      ? "Connecting to Google…"
                      : mode === "signup"
                      ? "Sign up with Google"
                      : "Sign in with Google"}
                  </span>
                  <span style={{ display: "none" }}>
                    {mode === "signup" ? "Sign up with Google" : "Sign in with Google"}
                  </span>
                </div>
              </button>
            </div>

            {mode === "signin" && (
              <p className="mt-3 text-center text-xs font-medium text-slate/65">
                Signed up with Google? Just click <span className="font-bold text-slate">Sign in with Google</span> — no password needed.
              </p>
            )}

            <p className="mt-7 text-center text-sm font-medium text-slate/70">
              {mode === "signup" ? "Already have an account?" : "New to Travel Kin?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(mode === "signup" ? "signin" : "signup")}
                disabled={isBusy}
                className="text-sunset font-bold hover:underline ml-1 disabled:opacity-60"
              >
                {mode === "signup" ? "Sign In" : "Create Account"}
              </button>
            </p>

            <div className="mt-6 pt-5 border-t border-slate/10 text-center">
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-slate/5 hover:bg-slate/10 text-slate text-sm font-semibold transition-colors"
              >
                Skip &amp; Explore as Guest
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </>
        )}
      </motion.div>

      <div className="mt-8 relative z-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm">
        <Link href="/" className="font-bold text-slate/65 hover:text-slate transition-colors">
          ← Back to home
        </Link>
        <span className="text-slate/25" aria-hidden="true">
          |
        </span>
        <a
          href={SUPPORT_MAILTO}
          className="font-semibold text-sunset hover:underline transition-colors"
        >
          Need help? Contact support
        </a>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginLoadingState />}>
      <LoginFormContent />
    </Suspense>
  );
}
