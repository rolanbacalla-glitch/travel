"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { collection, getDocs, limit, query } from "firebase/firestore";
import {
  FileText,
  Search,
  Loader2,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Paperclip,
  X,
  FilePlus2,
  Save,
  Copy,
  Check,
} from "lucide-react";
import { db } from "@/lib/firebase";
import {
  buildPrdHtml,
  buildPrdMarkdown,
  RECOMMENDED_GAP_AUDIT_ITEMS,
} from "@/lib/drive/prdTemplate";
import {
  DriveAuthError,
  clearCachedDriveToken,
  connectGoogleDrive,
  createPrdGoogleDoc,
  getCachedDriveToken,
  readDriveFileText,
  searchDriveRoadmapsAndPrds,
  updatePrdGoogleDoc,
  type DriveFileSummary,
} from "@/lib/drive/prdDrive";
import { cn } from "@/lib/utils";

interface AttachedFile {
  file: DriveFileSummary;
  excerpt: string;
}

export default function AdminPrdDrivePage() {
  const [driveToken, setDriveToken] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [files, setFiles] = useState<DriveFileSummary[]>([]);
  const [searching, setSearching] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);

  const [attached, setAttached] = useState<AttachedFile[]>([]);
  const [attachingId, setAttachingId] = useState<string | null>(null);

  const [liveRoadmap, setLiveRoadmap] = useState<
    Record<string, { status: string; notes?: string }>
  >({});

  const [prdTitle, setPrdTitle] = useState("Travel Kin — Living PRD & Roadmap");
  const [createdDoc, setCreatedDoc] = useState<DriveFileSummary | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [copiedMd, setCopiedMd] = useState(false);
  const [confirmOverwriteDoc, setConfirmOverwriteDoc] =
    useState<DriveFileSummary | null>(null);

  // Pull live progress from Firestore launch_roadmap collection
  useEffect(() => {
    if (!db) return;
    let cancelled = false;
    const loadProgress = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, "launch_roadmap"), limit(50))
        );
        if (cancelled) return;
        const map: Record<string, { status: string; notes?: string }> = {};
        snap.forEach((docSnap) => {
          const data = docSnap.data() as { status?: string; notes?: string };
          map[docSnap.id] = {
            status: data.status || "todo",
            notes: data.notes || "",
          };
        });
        setLiveRoadmap(map);
      } catch {
        // Non-blocking: template still renders cleanly from repo checklist
      }
    };
    void loadProgress();
    return () => {
      cancelled = true;
    };
  }, []);

  const runSearch = useCallback(async (token: string, term?: string) => {
    setSearching(true);
    setDriveError(null);
    try {
      const results = await searchDriveRoadmapsAndPrds(token, term);
      setFiles(results);
      // Detect an existing app-created Travel Kin PRD doc for convenient updates
      const existingPrd = results.find(
        (f) =>
          f.mimeType === "application/vnd.google-apps.document" &&
          /travel kin.*prd/i.test(f.name)
      );
      if (existingPrd) {
        setCreatedDoc((prev) => prev ?? existingPrd);
      }
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearCachedDriveToken();
        setDriveToken(null);
        setAuthNotice(err.message);
      } else {
        setDriveError(
          err instanceof Error ? err.message : "Could not load Google Drive files."
        );
      }
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const existing = getCachedDriveToken();
    if (existing) {
      setDriveToken(existing);
      void runSearch(existing);
    }
  }, [runSearch]);

  const handleConnect = async () => {
    setConnecting(true);
    setAuthNotice(null);
    setDriveError(null);
    try {
      const token = await connectGoogleDrive();
      setDriveToken(token);
      await runSearch(token);
    } catch {
      setAuthNotice(
        "Google Drive sign-in was cancelled or blocked. Please allow pop-ups and try again."
      );
    } finally {
      setConnecting(false);
    }
  };

  const handleToggleAttach = async (file: DriveFileSummary) => {
    const already = attached.find((a) => a.file.id === file.id);
    if (already) {
      setAttached((prev) => prev.filter((a) => a.file.id !== file.id));
      return;
    }
    if (!driveToken) return;
    setAttachingId(file.id);
    setDriveError(null);
    try {
      const excerpt = await readDriveFileText(driveToken, file);
      setAttached((prev) => [...prev, { file, excerpt }]);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearCachedDriveToken();
        setDriveToken(null);
        setAuthNotice(err.message);
      } else {
        setDriveError(`Could not read "${file.name}".`);
      }
    } finally {
      setAttachingId(null);
    }
  };

  const prdMarkdown = useMemo(
    () =>
      buildPrdMarkdown({
        attachedRoadmaps: attached.map((a) => ({
          name: a.file.name,
          modifiedTime: a.file.modifiedTime,
          webViewLink: a.file.webViewLink,
          excerpt: a.excerpt,
        })),
        liveFirestoreRoadmap: liveRoadmap,
      }),
    [attached, liveRoadmap]
  );

  const handleCreateNewDoc = async () => {
    if (!driveToken) return;
    setSaving(true);
    setDriveError(null);
    setSaveMessage(null);
    try {
      const html = buildPrdHtml(prdMarkdown);
      const docFile = await createPrdGoogleDoc(
        driveToken,
        prdTitle.trim() || "Travel Kin — Living PRD & Roadmap",
        html
      );
      setCreatedDoc(docFile);
      setSaveMessage(`Created "${docFile.name}" in Google Drive.`);
      void runSearch(driveToken, searchTerm);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearCachedDriveToken();
        setDriveToken(null);
        setAuthNotice(err.message);
      } else {
        setDriveError(
          err instanceof Error ? err.message : "Could not save PRD to Google Drive."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmUpdateDoc = async () => {
    if (!driveToken || !confirmOverwriteDoc) return;
    const target = confirmOverwriteDoc;
    setConfirmOverwriteDoc(null);
    setSaving(true);
    setDriveError(null);
    setSaveMessage(null);
    try {
      const html = buildPrdHtml(prdMarkdown);
      const updated = await updatePrdGoogleDoc(driveToken, target.id, html);
      setCreatedDoc(updated);
      setSaveMessage(`Updated "${updated.name}" in Google Drive.`);
    } catch (err) {
      if (err instanceof DriveAuthError) {
        clearCachedDriveToken();
        setDriveToken(null);
        setAuthNotice(err.message);
      } else {
        setDriveError(
          err instanceof Error ? err.message : "Could not update existing PRD doc."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(prdMarkdown);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  const openCount = RECOMMENDED_GAP_AUDIT_ITEMS.filter((i) => i.status === "Open").length;
  const builtCount = RECOMMENDED_GAP_AUDIT_ITEMS.filter((i) => i.status === "Built").length;

  return (
    <div className="p-6 sm:p-10 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-slate tracking-tight">
            PRD &amp; Roadmap (Google Drive)
          </h1>
          <p className="text-sm text-slate/65">
            Find existing roadmap documents in Google Drive, attach them, and keep a single living Travel Kin PRD as your source of truth.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleCopyMarkdown()}
          className="px-4 py-2.5 rounded-xl bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 inline-flex items-center gap-1.5 self-start"
        >
          {copiedMd ? (
            <Check className="w-4 h-4 text-emerald-600" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
          {copiedMd ? "Copied PRD Markdown" : "Copy PRD Markdown"}
        </button>
      </div>

      {/* Audit Snapshot Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate/10 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
            Audit Items Built
          </p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1 tabular-nums">
            {builtCount}
          </p>
        </div>
        <div className="bg-white border border-slate/10 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
            Open Recommendations
          </p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1 tabular-nums">
            {openCount}
          </p>
        </div>
        <div className="bg-white border border-slate/10 rounded-2xl p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-slate/55">
            Drive Roadmaps Attached
          </p>
          <p className="text-2xl font-extrabold text-ocean mt-1 tabular-nums">
            {attached.length}
          </p>
        </div>
      </div>

      {/* Google Drive Connect Card */}
      {!driveToken ? (
        <div className="bg-white border border-slate/10 rounded-2xl p-8 text-center shadow-sm space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-ocean/10 text-ocean flex items-center justify-center mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-slate">
              Connect Google Drive
            </h2>
            <p className="text-sm text-slate/70 leading-relaxed">
              Connecting Google Drive lets you search for any existing roadmap files you already have and create or update the living <strong>Travel Kin PRD</strong> directly as a Google Doc. Your access stays in memory only and clears when you sign out.
            </p>
          </div>
          {authNotice && (
            <div className="max-w-md mx-auto p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              {authNotice}
            </div>
          )}
          <div className="flex justify-center">
            <button
              type="button"
              disabled={connecting}
              onClick={() => void handleConnect()}
              className="inline-flex items-center gap-3 px-5 py-3 rounded-lg bg-white border border-[#747775] hover:bg-[#f8f9fa] text-[#1f1f1f] text-sm font-medium shadow-sm transition-colors disabled:opacity-60"
            >
              {connecting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="w-4 h-4 shrink-0"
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
                </svg>
              )}
              <span>Sign in with Google</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {saveMessage && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-emerald-900">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                {saveMessage}
              </span>
              {createdDoc?.webViewLink && (
                <a
                  href={createdDoc.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-800 underline hover:text-emerald-950"
                >
                  Open in Google Docs
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          )}

          {driveError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs sm:text-sm text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{driveError}</span>
            </div>
          )}

          {/* Save / Create PRD Actions */}
          <div className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate">
              Publish Living PRD to Google Drive
            </h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                value={prdTitle}
                onChange={(e) => setPrdTitle(e.target.value)}
                maxLength={120}
                placeholder="Travel Kin — Living PRD & Roadmap"
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate/15 text-sm font-medium text-slate outline-none focus:border-ocean"
              />
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleCreateNewDoc()}
                className="px-5 py-2.5 rounded-xl bg-ocean hover:bg-ocean/90 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <FilePlus2 className="w-4 h-4" />
                )}
                Create New Google Doc
              </button>
              {createdDoc && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setConfirmOverwriteDoc(createdDoc)}
                  className="px-5 py-2.5 rounded-xl bg-slate hover:bg-slate/90 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  Update Existing PRD
                </button>
              )}
            </div>
            {createdDoc?.webViewLink && (
              <p className="text-xs text-slate/65">
                Active PRD doc:{" "}
                <a
                  href={createdDoc.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-ocean hover:underline inline-flex items-center gap-1"
                >
                  {createdDoc.name}
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
            )}
          </div>

          {/* Search Existing Drive Roadmaps */}
          <div className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate">
                  Find Existing Roadmaps in Google Drive
                </h2>
                <p className="text-xs text-slate/60">
                  Attach any matching Drive doc below to include its roadmap notes inside your PRD.
                </p>
              </div>
              <button
                type="button"
                disabled={searching}
                onClick={() => void runSearch(driveToken, searchTerm)}
                className="px-3.5 py-2 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 inline-flex items-center gap-1.5 self-start"
              >
                <RefreshCw className={cn("w-3.5 h-3.5", searching && "animate-spin")} />
                Refresh
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runSearch(driveToken, searchTerm);
              }}
              className="flex gap-2.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search Drive by file name (leave blank to auto-find roadmap / PRD / Travel Kin)"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate/15 text-sm outline-none focus:border-ocean"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="px-4 py-2.5 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate/90 disabled:opacity-50"
              >
                Search
              </button>
            </form>

            {searching ? (
              <div className="py-8 text-center text-sm text-slate/60 inline-flex w-full items-center justify-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Scanning Google Drive…
              </div>
            ) : files.length === 0 ? (
              <div className="py-8 text-center text-xs sm:text-sm text-slate/60 bg-slate-50 rounded-xl border border-slate/5">
                No matching roadmap or PRD files found in Google Drive. You can still publish the complete PRD built from your project&apos;s in-repo roadmap and audit right above.
              </div>
            ) : (
              <div className="divide-y divide-slate/5 border border-slate/10 rounded-xl overflow-hidden">
                {files.map((file) => {
                  const isAttached = attached.some((a) => a.file.id === file.id);
                  const isBusy = attachingId === file.id;
                  return (
                    <div
                      key={file.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-sm font-bold text-slate truncate">
                          {file.name}
                        </p>
                        <p className="text-[11px] text-slate/55">
                          {file.modifiedTime
                            ? `Updated ${new Date(file.modifiedTime).toLocaleDateString("en-GB")}`
                            : "Google Drive file"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg text-slate/55 hover:text-ocean hover:bg-ocean/5"
                            aria-label={`Open ${file.name} in Google Drive`}
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleAttach(file)}
                          className={cn(
                            "px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors",
                            isAttached
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-white border-slate/15 text-slate hover:bg-slate/5"
                          )}
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : isAttached ? (
                            <X className="w-3.5 h-3.5" />
                          ) : (
                            <Paperclip className="w-3.5 h-3.5" />
                          )}
                          {isAttached ? "Attached" : "Attach to PRD"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Live PRD Draft Preview */}
      <div className="bg-white border border-slate/10 rounded-2xl p-6 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate">PRD Draft Preview</h2>
          <span className="text-xs font-semibold text-slate/55">
            Synced with Launch Roadmap &amp; Gap Audit
          </span>
        </div>
        <pre className="p-4 rounded-xl bg-slate-50 border border-slate/10 text-xs text-slate/80 whitespace-pre-wrap font-mono max-h-[420px] overflow-y-auto leading-relaxed">
          {prdMarkdown}
        </pre>
      </div>

      {/* Explicit Confirmation Modal before updating existing Drive file */}
      {confirmOverwriteDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate/10 shadow-2xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate">
              Update existing PRD document?
            </h3>
            <p className="text-sm text-slate/70 leading-relaxed">
              This will replace the contents of{" "}
              <strong>{confirmOverwriteDoc.name}</strong> in your Google Drive with the latest generated Travel Kin PRD and attached roadmap notes.
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOverwriteDoc(null)}
                className="px-4 py-2 rounded-xl border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmUpdateDoc()}
                className="px-4 py-2 rounded-xl bg-ocean hover:bg-ocean/90 text-white text-xs font-bold"
              >
                Confirm Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
