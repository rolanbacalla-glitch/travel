"use client";

import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  doc,
  writeBatch,
  updateDoc,
  serverTimestamp,
  limit,
  query,
} from "firebase/firestore";
import {
  Search,
  CheckCircle2,
  XCircle,
  MessageSquare,
  ExternalLink,
  Loader2,
  MapPin,
} from "lucide-react";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import {
  GuideApplicationRecord,
  GuideApplicationStatus,
} from "@/lib/types/guideApplication";
import { cn } from "@/lib/utils";

type FilterStatus = "all" | GuideApplicationStatus;

export default function AdminGuidesPage() {
  const [apps, setApps] = useState<GuideApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("all");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reviewerNotes, setReviewerNotes] = useState("");
  const [acting, setActing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, "guide_applications"), limit(100));
      const snap = await getDocs(q);
      const list: GuideApplicationRecord[] = [];
      snap.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as GuideApplicationRecord);
      });
      setApps(list);
      if (list.length > 0 && !selectedId) {
        setSelectedId(list[0].id);
        setReviewerNotes(list[0].reviewerNotes || "");
      }
    } catch (err) {
      console.error("Failed to fetch guide applications:", err);
      setFeedback("Unable to load guide applications right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedApp = apps.find((a) => a.id === selectedId) || null;

  const filteredApps = apps.filter((app) => {
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      app.applicantName.toLowerCase().includes(term) ||
      app.applicantEmail.toLowerCase().includes(term) ||
      app.destination.toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  const handleSelect = (app: GuideApplicationRecord) => {
    setSelectedId(app.id);
    setReviewerNotes(app.reviewerNotes || "");
    setFeedback(null);
  };

  const applyDecision = async (nextStatus: GuideApplicationStatus) => {
    if (!selectedApp) return;
    if (
      (nextStatus === "needs_changes" || nextStatus === "rejected") &&
      reviewerNotes.trim().length < 5
    ) {
      setFeedback("Please write a short note explaining what needs changing or why it was declined.");
      return;
    }

    setActing(true);
    setFeedback(null);
    const trimmedNotes = reviewerNotes.trim().slice(0, 600);

    try {
      if (nextStatus === "approved") {
        const batch = writeBatch(db);
        const appRef = doc(db, "guide_applications", selectedApp.id);
        const userRef = doc(db, "users", selectedApp.userId);
        batch.update(appRef, {
          status: "approved",
          ...(trimmedNotes ? { reviewerNotes: trimmedNotes } : {}),
          updatedAt: serverTimestamp(),
        });
        batch.set(
          userRef,
          { isLocalGuide: true },
          { merge: true }
        );
        await batch.commit();
      } else {
        await updateDoc(doc(db, "guide_applications", selectedApp.id), {
          status: nextStatus,
          ...(trimmedNotes ? { reviewerNotes: trimmedNotes } : {}),
          updatedAt: serverTimestamp(),
        });
      }

      setApps((prev) =>
        prev.map((a) =>
          a.id === selectedApp.id
            ? { ...a, status: nextStatus, reviewerNotes: trimmedNotes }
            : a
        )
      );
      setFeedback(
        nextStatus === "approved"
          ? `${selectedApp.applicantName} is now approved as a Local Guide.`
          : nextStatus === "needs_changes"
          ? `Requested updates from ${selectedApp.applicantName}.`
          : `Application from ${selectedApp.applicantName} marked as declined.`
      );
    } catch (err) {
      setFeedback("Failed to save decision. Please verify your admin permissions and try again.");
      handleFirestoreError(err, OperationType.UPDATE, `guide_applications/${selectedApp.id}`);
    } finally {
      setActing(false);
    }
  };

  const getSafeHref = (url?: string) => {
    if (!url) return null;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:" ? parsed.toString() : null;
    } catch {
      return null;
    }
  };

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate tracking-tight">Legacy Guide Archive</h1>
          <p className="text-slate/60 font-medium mt-1">
            Historical Local Guide applications. Hosting is now unlocked directly through ID Verification—no separate approval queue is required.
          </p>
        </div>
        <button
          type="button"
          onClick={loadApplications}
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate hover:bg-slate-50 transition-colors self-start"
        >
          Refresh Archive
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "needs_changes", label: "Needs Changes" },
              { id: "approved", label: "Approved" },
              { id: "rejected", label: "Declined" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap",
                statusFilter === tab.id
                  ? "bg-slate text-white"
                  : "text-slate/65 hover:text-slate"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, destination..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate focus:outline-none focus:ring-2 focus:ring-sunset/25"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Queue List */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl overflow-hidden">
          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-slate/60 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading applications...</span>
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate/60 font-medium">
              No guide applications match this filter yet.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filteredApps.map((app) => (
                <li key={app.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(app)}
                    className={cn(
                      "w-full text-left p-4 transition-colors space-y-1",
                      selectedId === app.id ? "bg-slate-50" : "hover:bg-slate-50/70"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate truncate">
                        {app.applicantName}
                      </span>
                      <span
                        className={cn(
                          "text-[11px] font-bold shrink-0",
                          app.status === "approved" && "text-green-700",
                          app.status === "pending" && "text-amber-700",
                          app.status === "needs_changes" && "text-sky-700",
                          app.status === "rejected" && "text-red-700"
                        )}
                      >
                        {app.status === "needs_changes" ? "Updates" : app.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate/65 flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3 shrink-0" />
                      {app.destination}
                    </p>
                    <p className="text-[11px] text-slate/50 font-medium">
                      {app.experienceType === "paid_tour" ? "Paid Tour" : "Free Meetup"}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Review Detail Panel */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6">
          {!selectedApp ? (
            <div className="py-16 text-center text-sm text-slate/60 font-medium">
              Select an application from the list to inspect safety checks and approve or request updates.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate">{selectedApp.applicantName}</h2>
                  <p className="text-xs font-medium text-slate/60 mt-0.5">
                    {selectedApp.applicantEmail} · {selectedApp.destination} · {selectedApp.timeInDestination}
                  </p>
                </div>
                <span className="text-xs font-bold text-slate/70">
                  {selectedApp.experienceType === "paid_tour"
                    ? "Paid Local Tour"
                    : "Free Community Meetup"}
                </span>
              </div>

              {feedback && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate font-medium">
                  {feedback}
                </div>
              )}

              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55 mb-1">
                    Host Bio
                  </h3>
                  <p className="text-slate/85 leading-relaxed">{selectedApp.bio}</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55 mb-1">
                      Languages
                    </h3>
                    <p className="font-medium text-slate">{selectedApp.languages.join(", ")}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55 mb-1">
                      Permits &amp; Code of Conduct
                    </h3>
                    <p className="font-medium text-slate">
                      Conduct: {selectedApp.codeOfConductAccepted ? "Accepted" : "Missing"} ·{" "}
                      {selectedApp.experienceType === "paid_tour"
                        ? selectedApp.hasPermitsOrInsurance
                          ? "Permits/cover confirmed"
                          : "Permits NOT confirmed"
                        : "Free meetup"}
                    </p>
                  </div>
                </div>

                {selectedApp.licenseNote && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55 mb-1">
                      Certificates / Licenses
                    </h3>
                    <p className="text-slate">{selectedApp.licenseNote}</p>
                  </div>
                )}

                {getSafeHref(selectedApp.introVideoUrl) && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55 mb-1">
                      Intro Video
                    </h3>
                    <a
                      href={getSafeHref(selectedApp.introVideoUrl)!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sunset-dark font-bold hover:underline"
                    >
                      <span>Open intro video</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate/55">
                    Drafted First Meetup
                  </h3>
                  <p className="font-bold text-slate">{selectedApp.sampleMeetupTitle}</p>
                  <p className="text-xs text-slate/70">
                    Meeting point: <strong>{selectedApp.sampleMeetingPoint}</strong> · Max{" "}
                    {selectedApp.sampleGroupCap} · {selectedApp.sampleDuration} ·{" "}
                    {selectedApp.sampleCostLabel}
                  </p>
                  <p className="text-xs text-slate/75 leading-relaxed">
                    Safety note: {selectedApp.sampleSafetyNote}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-slate-100">
                <label htmlFor="reviewer-notes" className="text-xs font-bold text-slate/70 block">
                  Reviewer Note (shown to applicant)
                </label>
                <textarea
                  id="reviewer-notes"
                  rows={3}
                  maxLength={600}
                  value={reviewerNotes}
                  onChange={(e) => setReviewerNotes(e.target.value)}
                  placeholder="Optional on approval; required when asking for updates or declining."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate focus:bg-white focus:outline-none focus:ring-2 focus:ring-sunset/25 resize-none"
                />

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => applyDecision("approved")}
                    className="px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Approve as Local Guide</span>
                  </button>
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => applyDecision("needs_changes")}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Request Changes</span>
                  </button>
                  <button
                    type="button"
                    disabled={acting}
                    onClick={() => applyDecision("rejected")}
                    className="px-4 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
