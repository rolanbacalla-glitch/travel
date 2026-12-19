"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ShieldCheck,
  MapPin,
  Users,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Clock,
  Loader2,
  FileCheck,
} from "lucide-react";
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { Navbar } from "@/components/Navbar";
import { MobileMenu } from "@/components/MobileMenu";
import { Footer } from "@/components/Footer";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { useProfileStore } from "@/lib/stores/useProfile";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import {
  GuideApplicationRecord,
  GuideExperienceType,
} from "@/lib/types/guideApplication";
import { cn } from "@/lib/utils";

const LANGUAGE_OPTIONS = [
  "English",
  "Tagalog / Filipino",
  "Cebuano / Bisaya",
  "Thai",
  "Vietnamese",
  "Indonesian",
  "Spanish",
  "French",
  "German",
  "Japanese",
  "Korean",
  "Mandarin",
];

const STEPS = [
  { id: 1, title: "Your Experience" },
  { id: 2, title: "Safety & Checks" },
  { id: 3, title: "First Meetup" },
  { id: 4, title: "Review & Send" },
];

export default function BecomeAGuidePage() {
  const { user, loading: authLoading, isAdmin } = useAuthContext();
  const profile = useProfileStore();

  const [loadingExisting, setLoadingExisting] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [adminPreviewForm, setAdminPreviewForm] = useState(false);
  const navLinks = ["Destinations", "Crew", "Guides", "Safety"];
  const [existingApp, setExistingApp] = useState<GuideApplicationRecord | null>(null);
  const [isEditingResubmit, setIsEditingResubmit] = useState(false);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Form fields
  const [applicantName, setApplicantName] = useState("");
  const [destination, setDestination] = useState("");
  const [timeInDestination, setTimeInDestination] = useState("");
  const [bio, setBio] = useState("");
  const [languages, setLanguages] = useState<string[]>(["English"]);
  const [experienceType, setExperienceType] = useState<GuideExperienceType>("free_meetup");
  const [hasPermitsOrInsurance, setHasPermitsOrInsurance] = useState(false);
  const [licenseNote, setLicenseNote] = useState("");
  const [introVideoUrl, setIntroVideoUrl] = useState("");
  const [codeOfConductAccepted, setCodeOfConductAccepted] = useState(false);
  const [sampleMeetupTitle, setSampleMeetupTitle] = useState("");
  const [sampleMeetingPoint, setSampleMeetingPoint] = useState("");
  const [sampleGroupCap, setSampleGroupCap] = useState(5);
  const [sampleDuration, setSampleDuration] = useState("2 hrs");
  const [sampleCostLabel, setSampleCostLabel] = useState("Free (pay your own food/drinks)");
  const [sampleSafetyNote, setSampleSafetyNote] = useState("");

  useEffect(() => {
    if (!user) return;
    setApplicantName((prev) => prev || user.displayName || profile.name || "");

    const fetchExisting = async () => {
      if (!db) return;
      setLoadingExisting(true);
      try {
        const ref = doc(db, "guide_applications", user.uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = { id: snap.id, ...snap.data() } as GuideApplicationRecord;
          setExistingApp(data);
          setApplicantName(data.applicantName || "");
          setDestination(data.destination || "");
          setTimeInDestination(data.timeInDestination || "");
          setBio(data.bio || "");
          setLanguages(Array.isArray(data.languages) && data.languages.length > 0 ? data.languages : ["English"]);
          setExperienceType(data.experienceType || "free_meetup");
          setHasPermitsOrInsurance(Boolean(data.hasPermitsOrInsurance));
          setLicenseNote(data.licenseNote || "");
          setIntroVideoUrl(data.introVideoUrl || "");
          setCodeOfConductAccepted(Boolean(data.codeOfConductAccepted));
          setSampleMeetupTitle(data.sampleMeetupTitle || "");
          setSampleMeetingPoint(data.sampleMeetingPoint || "");
          setSampleGroupCap(Number(data.sampleGroupCap) || 5);
          setSampleDuration(data.sampleDuration || "2 hrs");
          setSampleCostLabel(data.sampleCostLabel || "");
          setSampleSafetyNote(data.sampleSafetyNote || "");
        }
      } catch (err) {
        console.error("Failed to load guide application:", err);
      } finally {
        setLoadingExisting(false);
      }
    };

    fetchExisting();
  }, [user, profile.name]);

  const toggleLanguage = (lang: string) => {
    setLanguages((prev) => {
      if (prev.includes(lang)) {
        return prev.length === 1 ? prev : prev.filter((l) => l !== lang);
      }
      if (prev.length >= 8) return prev;
      return [...prev, lang];
    });
  };

  const validateStep = (targetStep: number): string | null => {
    if (targetStep === 1) {
      if (applicantName.trim().length < 2) return "Please enter your full name (at least 2 characters).";
      if (destination.trim().length < 2) return "Please enter the main town or area you know well.";
      if (timeInDestination.trim().length < 2) return "Please tell us how long you have lived in or visited this area.";
      if (bio.trim().length < 20) return "Please write a short intro (at least 20 characters) about your local experience.";
      if (languages.length < 1) return "Please choose at least one language you speak.";
    }
    if (targetStep === 2) {
      if (introVideoUrl.trim()) {
        try {
          const parsed = new URL(introVideoUrl.trim());
          if (parsed.protocol !== "https:") {
            return "Your intro video link must start with https://";
          }
        } catch {
          return "Please enter a valid intro video link (starting with https://), or leave it blank to book a live call.";
        }
      }
      if (experienceType === "paid_tour" && !hasPermitsOrInsurance) {
        return "For paid local tours, please confirm you hold (or are obtaining) the required local permits and liability cover.";
      }
      if (!codeOfConductAccepted) {
        return "Please accept the Host Code of Conduct to continue.";
      }
    }
    if (targetStep === 3) {
      if (sampleMeetupTitle.trim().length < 4) return "Please give your first meetup a short, clear title.";
      if (sampleMeetingPoint.trim().length < 4) return "Please add a public meeting point (for example, a café or pier desk).";
      if (sampleDuration.trim().length < 2) return "Please add how long the meetup lasts.";
      if (sampleCostLabel.trim().length < 2) return "Please explain the cost clearly (for example, Free or £12 per person).";
      if (sampleSafetyNote.trim().length < 10) return "Please add a short safety note (at least 10 characters).";
    }
    return null;
  };

  const handleNext = () => {
    const err = validateStep(step);
    if (err) {
      setErrorMsg(err);
      return;
    }
    setErrorMsg(null);
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleSubmit = async () => {
    if (!user || !db) {
      setErrorMsg("Please sign in before sending your application.");
      return;
    }
    for (const s of [1, 2, 3]) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setErrorMsg(err);
        return;
      }
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload: Record<string, any> = {
      applicantName: applicantName.trim().slice(0, 100),
      destination: destination.trim().slice(0, 100),
      timeInDestination: timeInDestination.trim().slice(0, 80),
      bio: bio.trim().slice(0, 800),
      languages: languages.slice(0, 8),
      experienceType,
      hasPermitsOrInsurance,
      codeOfConductAccepted: true,
      sampleMeetupTitle: sampleMeetupTitle.trim().slice(0, 120),
      sampleMeetingPoint: sampleMeetingPoint.trim().slice(0, 200),
      sampleGroupCap: Math.min(6, Math.max(2, Number(sampleGroupCap) || 5)),
      sampleDuration: sampleDuration.trim().slice(0, 40),
      sampleCostLabel: sampleCostLabel.trim().slice(0, 80),
      sampleSafetyNote: sampleSafetyNote.trim().slice(0, 400),
      status: "pending",
      updatedAt: serverTimestamp(),
    };

    const trimmedLicense = licenseNote.trim().slice(0, 300);
    if (trimmedLicense) payload.licenseNote = trimmedLicense;

    const trimmedVideo = introVideoUrl.trim().slice(0, 300);
    if (trimmedVideo) payload.introVideoUrl = trimmedVideo;

    const path = `guide_applications/${user.uid}`;

    try {
      if (existingApp && existingApp.status === "needs_changes") {
        await updateDoc(doc(db, "guide_applications", user.uid), payload);
      } else {
        await setDoc(doc(db, "guide_applications", user.uid), {
          ...payload,
          userId: user.uid,
          applicantEmail: (user.email || "").trim().slice(0, 200),
          createdAt: serverTimestamp(),
        });
      }

      setExistingApp({
        id: user.uid,
        userId: user.uid,
        applicantEmail: user.email || "",
        ...(payload as any),
        status: "pending",
      });
      setIsEditingResubmit(false);
      setSuccessMsg("Your application has been sent. Our team will review it within 3 working days.");
    } catch (err) {
      setErrorMsg("We could not save your application right now. Please try again in a moment.");
      handleFirestoreError(
        err,
        existingApp ? OperationType.UPDATE : OperationType.CREATE,
        path
      );
    } finally {
      setSubmitting(false);
    }
  };

  const showForm =
    Boolean(user) &&
    !loadingExisting &&
    (isAdmin
      ? adminPreviewForm
      : !existingApp || (existingApp.status === "needs_changes" && isEditingResubmit));

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col">
      <Navbar
        isScrolled={true}
        navLinks={navLinks}
        onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
      />
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        navLinks={navLinks}
      />

      <main className="flex-1 pt-28 pb-24 px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero / Overview */}
          <header className="space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-sunset-dark">
              Local Guide Programme
            </p>
            <h1 className="text-4xl md:text-5xl font-bold text-slate leading-tight max-w-3xl">
              Turn local knowledge into safe small-group trips.
            </h1>
            <p className="text-base md:text-lg text-slate/70 max-w-2xl leading-relaxed">
              Experienced solo travellers and local residents can apply to host coffee walks, surf sessions, food tours, or boat trips for groups of 2 to 6 verified members.
            </p>
          </header>

          {/* How It Works + Legal Distinction */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate/10 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-slate">
                <Users className="w-5 h-5 text-sunset" strokeWidth={1.75} />
                <h2 className="text-lg font-bold">Free Community Meetups</h2>
              </div>
              <p className="text-sm text-slate/70 leading-relaxed">
                Hosted for connection — for example, sunset beach walks, coworking afternoons, or shared dinners. Everyone pays their own food, ticket, or transport costs.
              </p>
              <p className="text-xs font-semibold text-slate/60">
                Requires: ID check · short intro check · Host Code of Conduct
              </p>
            </div>

            <div className="bg-white border border-slate/10 rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2.5 text-slate">
                <FileCheck className="w-5 h-5 text-sunset" strokeWidth={1.75} />
                <h2 className="text-lg font-bold">Paid Local Tours</h2>
              </div>
              <p className="text-sm text-slate/70 leading-relaxed">
                Guided activities where you charge a fee — such as island boat days, diving, or day trips. You must follow local tourism permits and carry appropriate safety cover.
              </p>
              <p className="text-xs font-semibold text-slate/60">
                Requires: ID check · intro check · permits/insurance confirmation
              </p>
            </div>
          </section>

          {/* 5-Step Trust Overview */}
          <section className="border-t border-b border-slate/10 py-8">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate/60 mb-5">
              How Approval Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-5 text-sm">
              {[
                { num: "01", title: "Apply", desc: "Share your local area and languages." },
                { num: "02", title: "Verify ID", desc: "Complete your ID + live selfie check." },
                { num: "03", title: "Quick Intro", desc: "1–2 min video or short review call." },
                { num: "04", title: "Draft Meetup", desc: "Public meeting point and clear safety note." },
                { num: "05", title: "Go Live", desc: "Approved badge unlocked after admin review." },
              ].map((item) => (
                <div key={item.num} className="space-y-1">
                  <p className="text-xs font-bold text-sunset-dark tabular-nums">{item.num}</p>
                  <p className="font-bold text-slate">{item.title}</p>
                  <p className="text-xs text-slate/65 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Auth / Status / Application Area */}
          <section className="bg-white border border-slate/10 rounded-2xl p-6 md:p-9 shadow-sm space-y-6">
            {authLoading || loadingExisting ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate/65">
                <Loader2 className="w-6 h-6 animate-spin text-sunset" />
                <p className="text-sm font-medium">Checking your account...</p>
              </div>
            ) : !user ? (
              <div className="py-6 space-y-5 text-center max-w-lg mx-auto">
                <div className="mx-auto w-12 h-12 rounded-2xl bg-slate/5 flex items-center justify-center text-slate">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-slate">Ready to apply?</h2>
                  <p className="text-sm text-slate/70 leading-relaxed">
                    Sign in or create a free account to start your Local Guide application. You can save your progress once signed in.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <Link
                    href="/login?next=/become-a-guide"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors"
                  >
                    Sign In to Apply
                  </Link>
                  <Link
                    href="/login?mode=signup&next=/become-a-guide"
                    className="w-full sm:w-auto px-6 py-3 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate text-sm font-bold transition-colors"
                  >
                    Create Free Account
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {successMsg && (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-900 text-sm font-medium flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-green-700 shrink-0 mt-0.5" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-900 text-sm font-medium flex items-start gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                {/* Creator / Admin Unrestricted Bypass */}
                {isAdmin && !adminPreviewForm && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate/10 pb-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-sunset-dark">
                          Creator · Admin Access
                        </p>
                        <h2 className="text-2xl font-bold text-slate mt-0.5">
                          Full Local Guide &amp; Admin Rights Active
                        </h2>
                      </div>
                      <span className="px-3 py-1 rounded-full text-xs font-bold border bg-slate text-white border-slate self-start">
                        No Approval Needed
                      </span>
                    </div>
                    <p className="text-sm text-slate/70 leading-relaxed">
                      Signed in as <strong>{user.email}</strong>. You have unrestricted Local Guide hosting rights and full access to review or approve member applications.
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <Link
                        href="/admin/guides"
                        className="px-5 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors"
                      >
                        Open Guide Review Queue
                      </Link>
                      <Link
                        href="/admin"
                        className="px-5 py-2.5 rounded-xl bg-slate hover:bg-slate/90 text-white text-sm font-bold transition-colors"
                      >
                        Open Admin Portal
                      </Link>
                      <button
                        type="button"
                        onClick={() => setAdminPreviewForm(true)}
                        className="px-4 py-2.5 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate text-sm font-semibold transition-colors"
                      >
                        Preview Applicant Form
                      </button>
                    </div>
                  </div>
                )}

                {/* ID Verification Reminder */}
                {!isAdmin && !profile.isVerified && !existingApp && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm font-medium space-y-0.5">
                      <p className="font-bold">ID verification required before approval</p>
                      <p className="text-amber-900/80">
                        You can submit this application now, then complete your ID + live selfie check before going live.
                      </p>
                    </div>
                    <Link
                      href="/verify"
                      className="px-4 py-2 rounded-lg bg-slate text-white text-xs font-bold shrink-0 text-center"
                    >
                      Verify ID
                    </Link>
                  </div>
                )}

                {/* Existing Application Status Card */}
                {!isAdmin && existingApp && !showForm && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate/10 pb-4">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate/60">
                          Application Status
                        </p>
                        <h2 className="text-2xl font-bold text-slate mt-0.5">
                          {existingApp.status === "pending" && "Under Review"}
                          {existingApp.status === "approved" && "Approved — Welcome, Local Guide"}
                          {existingApp.status === "needs_changes" && "Updates Requested"}
                          {existingApp.status === "rejected" && "Not Approved at This Time"}
                        </h2>
                      </div>
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-bold border self-start",
                          existingApp.status === "approved" && "bg-green-50 text-green-800 border-green-200",
                          existingApp.status === "pending" && "bg-amber-50 text-amber-800 border-amber-200",
                          existingApp.status === "needs_changes" && "bg-sky-50 text-sky-900 border-sky-200",
                          existingApp.status === "rejected" && "bg-red-50 text-red-800 border-red-200"
                        )}
                      >
                        {existingApp.status === "pending" && "Pending Review"}
                        {existingApp.status === "approved" && "Approved"}
                        {existingApp.status === "needs_changes" && "Needs Changes"}
                        {existingApp.status === "rejected" && "Declined"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-xs text-slate/60 font-semibold">Destination</p>
                        <p className="font-bold text-slate">{existingApp.destination}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate/60 font-semibold">Format</p>
                        <p className="font-bold text-slate">
                          {existingApp.experienceType === "paid_tour"
                            ? "Paid Local Tour"
                            : "Free Community Meetup"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate/60 font-semibold">First Meetup Draft</p>
                        <p className="font-bold text-slate">{existingApp.sampleMeetupTitle}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate/60 font-semibold">Meeting Point</p>
                        <p className="font-bold text-slate">{existingApp.sampleMeetingPoint}</p>
                      </div>
                    </div>

                    {existingApp.reviewerNotes && (
                      <div className="p-4 rounded-xl bg-[#F8F9FA] border border-slate/10 space-y-1">
                        <p className="text-xs font-bold text-slate/70">Note from review team</p>
                        <p className="text-sm text-slate leading-relaxed">{existingApp.reviewerNotes}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      {existingApp.status === "needs_changes" && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsEditingResubmit(true);
                            setStep(1);
                          }}
                          className="px-5 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold transition-colors"
                        >
                          Edit &amp; Resubmit
                        </button>
                      )}
                      {existingApp.status === "pending" && (
                        <div className="inline-flex items-center gap-2 text-xs font-medium text-slate/65">
                          <Clock className="w-4 h-4" />
                          <span>We typically respond within 3 working days.</span>
                        </div>
                      )}
                      <Link
                        href="/dashboard"
                        className="px-5 py-2.5 rounded-xl border border-slate/15 hover:bg-slate/5 text-slate text-sm font-bold transition-colors"
                      >
                        Back to Dashboard
                      </Link>
                    </div>
                  </div>
                )}

                {/* Multi-Step Form */}
                {showForm && (
                  <div className="space-y-8">
                    {/* Step indicator */}
                    <div className="flex flex-wrap items-center gap-2 border-b border-slate/10 pb-5">
                      {STEPS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            if (s.id < step) {
                              setErrorMsg(null);
                              setStep(s.id);
                            }
                          }}
                          className={cn(
                            "px-3.5 py-2 rounded-lg text-xs font-bold transition-colors whitespace-nowrap tabular-nums",
                            step === s.id
                              ? "bg-slate text-white"
                              : s.id < step
                              ? "bg-slate/10 text-slate hover:bg-slate/15"
                              : "text-slate/50 cursor-default"
                          )}
                        >
                          {s.id}. {s.title}
                        </button>
                      ))}
                    </div>

                    {step === 1 && (
                      <div className="space-y-5">
                        <h2 className="text-xl font-bold text-slate">Tell us about your local experience</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label htmlFor="guide-name" className="text-xs font-bold text-slate/70">
                              Full Name
                            </label>
                            <input
                              id="guide-name"
                              type="text"
                              maxLength={100}
                              value={applicantName}
                              onChange={(e) => setApplicantName(e.target.value)}
                              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label htmlFor="guide-destination" className="text-xs font-bold text-slate/70">
                              Main Town or Destination
                            </label>
                            <div className="relative">
                              <MapPin className="w-4 h-4 text-slate/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
                              <input
                                id="guide-destination"
                                type="text"
                                maxLength={100}
                                value={destination}
                                onChange={(e) => setDestination(e.target.value)}
                                placeholder="e.g. General Luna, Siargao"
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="guide-time" className="text-xs font-bold text-slate/70">
                            How long have you lived in or spent time here?
                          </label>
                          <input
                            id="guide-time"
                            type="text"
                            maxLength={80}
                            value={timeInDestination}
                            onChange={(e) => setTimeInDestination(e.target.value)}
                            placeholder="e.g. 2 years living locally / 5 extended trips"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="guide-bio" className="text-xs font-bold text-slate/70">
                            Why would solo travellers enjoy exploring with you?
                          </label>
                          <textarea
                            id="guide-bio"
                            rows={4}
                            maxLength={800}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            placeholder="Share your favourite local spots, your travel pace, and what makes your meetups welcoming."
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 resize-none"
                          />
                          <p className="text-xs text-slate/55 text-right tabular-nums">{bio.length} / 800</p>
                        </div>

                        <div className="space-y-2">
                          <span className="text-xs font-bold text-slate/70 block">
                            Languages you speak (pick up to 8)
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {LANGUAGE_OPTIONS.map((lang) => {
                              const selected = languages.includes(lang);
                              return (
                                <button
                                  key={lang}
                                  type="button"
                                  onClick={() => toggleLanguage(lang)}
                                  className={cn(
                                    "px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors",
                                    selected
                                      ? "bg-slate text-white border-slate"
                                      : "bg-[#F8F9FA] text-slate/70 border-slate/10 hover:text-slate"
                                  )}
                                >
                                  {lang}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-5">
                        <h2 className="text-xl font-bold text-slate">Safety, licensing &amp; intro check</h2>

                        <div className="space-y-2">
                          <span className="text-xs font-bold text-slate/70 block">
                            What kind of experiences do you want to host?
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <button
                              type="button"
                              onClick={() => setExperienceType("free_meetup")}
                              className={cn(
                                "p-4 rounded-xl border text-left space-y-1 transition-colors",
                                experienceType === "free_meetup"
                                  ? "border-sunset bg-sunset/5"
                                  : "border-slate/10 bg-[#F8F9FA] hover:border-slate/25"
                              )}
                            >
                              <p className="text-sm font-bold text-slate">Free Community Meetup</p>
                              <p className="text-xs text-slate/65">No hosting fee. Everyone pays their own costs.</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => setExperienceType("paid_tour")}
                              className={cn(
                                "p-4 rounded-xl border text-left space-y-1 transition-colors",
                                experienceType === "paid_tour"
                                  ? "border-sunset bg-sunset/5"
                                  : "border-slate/10 bg-[#F8F9FA] hover:border-slate/25"
                              )}
                            >
                              <p className="text-sm font-bold text-slate">Paid Local Tour</p>
                              <p className="text-xs text-slate/65">Paid guided trip. Permits and safety cover required.</p>
                            </button>
                          </div>
                        </div>

                        {experienceType === "paid_tour" && (
                          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                            <label className="flex items-start gap-2.5 text-xs text-amber-950 font-medium cursor-pointer">
                              <input
                                type="checkbox"
                                checked={hasPermitsOrInsurance}
                                onChange={(e) => setHasPermitsOrInsurance(e.target.checked)}
                                className="mt-0.5 rounded border-amber-400"
                              />
                              <span>
                                I confirm I hold (or will provide before going live) any required local tourism guide license, boat/activity permit, and public liability insurance for paid tours.
                              </span>
                            </label>
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <label htmlFor="guide-license" className="text-xs font-bold text-slate/70">
                            Relevant certificates or local licenses (optional)
                          </label>
                          <input
                            id="guide-license"
                            type="text"
                            maxLength={300}
                            value={licenseNote}
                            onChange={(e) => setLicenseNote(e.target.value)}
                            placeholder="e.g. First Aid, PADI Divemaster, DOT-accredited guide"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="guide-video" className="text-xs font-bold text-slate/70">
                            Short intro video link (optional — https://)
                          </label>
                          <input
                            id="guide-video"
                            type="url"
                            maxLength={300}
                            value={introVideoUrl}
                            onChange={(e) => setIntroVideoUrl(e.target.value)}
                            placeholder="https://loom.com/... or leave blank to schedule a 2-minute live call"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                          />
                        </div>

                        <label className="flex items-start gap-2.5 p-4 rounded-xl bg-[#F8F9FA] border border-slate/10 text-xs text-slate/80 font-medium cursor-pointer leading-relaxed">
                          <input
                            type="checkbox"
                            checked={codeOfConductAccepted}
                            onChange={(e) => setCodeOfConductAccepted(e.target.checked)}
                            className="mt-0.5 rounded border-slate/30"
                          />
                          <span>
                            I agree to the Travel Kin Host Code of Conduct: always meet in public Safe Zones first, keep groups to 2–6 people, list all costs upfront, never pressure travellers, and put safety first if weather or sea conditions change.
                          </span>
                        </label>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-5">
                        <h2 className="text-xl font-bold text-slate">Draft your first meetup</h2>
                        <div className="space-y-1.5">
                          <label htmlFor="meetup-title" className="text-xs font-bold text-slate/70">
                            Meetup Title
                          </label>
                          <input
                            id="meetup-title"
                            type="text"
                            maxLength={120}
                            value={sampleMeetupTitle}
                            onChange={(e) => setSampleMeetupTitle(e.target.value)}
                            placeholder="e.g. Morning Coffee Walk & Local Market Tasting"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="meetup-point" className="text-xs font-bold text-slate/70">
                            Public Meeting Point
                          </label>
                          <input
                            id="meetup-point"
                            type="text"
                            maxLength={200}
                            value={sampleMeetingPoint}
                            onChange={(e) => setSampleMeetingPoint(e.target.value)}
                            placeholder="e.g. Front entrance of Tourism Pier Desk, General Luna"
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label htmlFor="meetup-cap" className="text-xs font-bold text-slate/70">
                              Max Group Size (2–6)
                            </label>
                            <select
                              id="meetup-cap"
                              value={sampleGroupCap}
                              onChange={(e) => setSampleGroupCap(Number(e.target.value))}
                              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm font-semibold text-slate"
                            >
                              {[2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n} travellers max
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-1.5">
                            <label htmlFor="meetup-duration" className="text-xs font-bold text-slate/70">
                              Duration
                            </label>
                            <input
                              id="meetup-duration"
                              type="text"
                              maxLength={40}
                              value={sampleDuration}
                              onChange={(e) => setSampleDuration(e.target.value)}
                              placeholder="e.g. 2 hrs"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label htmlFor="meetup-cost" className="text-xs font-bold text-slate/70">
                              Cost &amp; What&apos;s Included
                            </label>
                            <input
                              id="meetup-cost"
                              type="text"
                              maxLength={80}
                              value={sampleCostLabel}
                              onChange={(e) => setSampleCostLabel(e.target.value)}
                              placeholder="Free or £12 / person"
                              className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor="meetup-safety" className="text-xs font-bold text-slate/70">
                            Plain-English Safety Note
                          </label>
                          <textarea
                            id="meetup-safety"
                            rows={3}
                            maxLength={400}
                            value={sampleSafetyNote}
                            onChange={(e) => setSampleSafetyNote(e.target.value)}
                            placeholder="Explain walking difficulty, water/weather precautions, and what travellers should bring."
                            className="w-full px-4 py-2.5 rounded-xl bg-[#F8F9FA] border border-slate/10 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 resize-none"
                          />
                        </div>
                      </div>
                    )}

                    {step === 4 && (
                      <div className="space-y-5">
                        <h2 className="text-xl font-bold text-slate">Review before sending</h2>
                        <dl className="divide-y divide-slate/10 text-sm">
                          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                            <dt className="text-slate/60 font-semibold">Applicant</dt>
                            <dd className="sm:col-span-2 font-bold text-slate">{applicantName} ({user.email})</dd>
                          </div>
                          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                            <dt className="text-slate/60 font-semibold">Destination</dt>
                            <dd className="sm:col-span-2 font-bold text-slate">{destination} · {timeInDestination}</dd>
                          </div>
                          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                            <dt className="text-slate/60 font-semibold">Languages</dt>
                            <dd className="sm:col-span-2 text-slate font-medium">{languages.join(", ")}</dd>
                          </div>
                          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                            <dt className="text-slate/60 font-semibold">Format</dt>
                            <dd className="sm:col-span-2 font-bold text-slate">
                              {experienceType === "paid_tour"
                                ? "Paid Local Tour (permits/cover confirmed)"
                                : "Free Community Meetup"}
                            </dd>
                          </div>
                          <div className="py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
                            <dt className="text-slate/60 font-semibold">First Meetup</dt>
                            <dd className="sm:col-span-2 text-slate font-medium space-y-1">
                              <p className="font-bold">{sampleMeetupTitle}</p>
                              <p className="text-xs text-slate/70">
                                Meet at {sampleMeetingPoint} · {sampleGroupCap} max · {sampleDuration} · {sampleCostLabel}
                              </p>
                              <p className="text-xs text-slate/70">{sampleSafetyNote}</p>
                            </dd>
                          </div>
                        </dl>
                      </div>
                    )}

                    {/* Form Footer Controls */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate/10">
                      <button
                        type="button"
                        onClick={() => {
                          setErrorMsg(null);
                          setStep((prev) => Math.max(1, prev - 1));
                        }}
                        disabled={step === 1 || submitting}
                        className="px-4 py-2.5 rounded-xl border border-slate/15 text-sm font-bold text-slate hover:bg-slate/5 disabled:opacity-40 inline-flex items-center gap-2 transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>Back</span>
                      </button>

                      {step < 4 ? (
                        <button
                          type="button"
                          onClick={handleNext}
                          className="px-6 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold inline-flex items-center gap-2 transition-colors"
                        >
                          <span>Continue</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={submitting}
                          className="px-6 py-2.5 rounded-xl bg-sunset hover:bg-sunset-dark text-white text-sm font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                        >
                          {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                          <span>{submitting ? "Sending..." : "Submit Application"}</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
