"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, Check, Trash2, Lock } from "lucide-react";
import {
  submitPeerVouch,
  removePeerVouch,
  VOUCH_CONTEXT_LABELS,
  type PeerVouchRecord,
  type VouchContextType,
} from "@/lib/profiles/reputation";
import { cn } from "@/lib/utils";

interface PeerVouchFormProps {
  currentUserId: string | null;
  currentUserName: string;
  canVouchVerified: boolean;
  targetUserId: string;
  targetName: string;
  defaultContext?: VouchContextType;
  existingVouch?: PeerVouchRecord | null;
  onSaved?: () => void;
}

export function PeerVouchForm({
  currentUserId,
  currentUserName,
  canVouchVerified,
  targetUserId,
  targetName,
  defaultContext = "crew_trip",
  existingVouch = null,
  onSaved,
}: PeerVouchFormProps) {
  const [open, setOpen] = useState(false);
  const [contextType, setContextType] = useState<VouchContextType>(
    existingVouch?.contextType ?? defaultContext
  );
  const [showedUp, setShowedUp] = useState<boolean>(existingVouch?.showedUp ?? true);
  const [note, setNote] = useState<string>(existingVouch?.note ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  useEffect(() => {
    setContextType(existingVouch?.contextType ?? defaultContext);
    setShowedUp(existingVouch?.showedUp ?? true);
    setNote(existingVouch?.note ?? "");
  }, [existingVouch, defaultContext]);

  if (!currentUserId || currentUserId === targetUserId) return null;

  if (!canVouchVerified) {
    return (
      <div className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate/70">
          <Lock className="w-3.5 h-3.5 text-ocean shrink-0" />
          ID-verified travellers can vouch for {targetName} after meeting up.
        </span>
        <Link
          href="/verify?reason=general"
          className="font-bold text-ocean hover:underline whitespace-nowrap shrink-0"
        >
          Verify ID
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setSavedBanner(null);
    try {
      await submitPeerVouch({
        fromUserId: currentUserId,
        fromName: currentUserName,
        toUserId: targetUserId,
        contextType,
        note,
        showedUp,
      });
      setOpen(false);
      setSavedBanner(`Vouch saved for ${targetName}.`);
      setTimeout(() => setSavedBanner(null), 3000);
      onSaved?.();
    } catch (err) {
      setError(
        err instanceof Error && !err.message.startsWith("{")
          ? err.message
          : "Could not save vouch right now. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    setError(null);
    try {
      await removePeerVouch(currentUserId, targetUserId);
      setOpen(false);
      setSavedBanner("Your vouch was removed.");
      setTimeout(() => setSavedBanner(null), 3000);
      onSaved?.();
    } catch {
      setError("Could not remove your vouch right now.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2.5">
      {savedBanner && (
        <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 shrink-0" />
          <span>{savedBanner}</span>
        </p>
      )}

      {!open ? (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10">
          <div className="text-xs font-medium text-slate/75">
            {existingVouch ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                You vouched for {targetName} ({VOUCH_CONTEXT_LABELS[existingVouch.contextType]})
              </span>
            ) : (
              <span>Met {targetName} on a trip or spot? Leave a verified vouch.</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="px-3 py-1.5 rounded-lg bg-white border border-slate/15 text-xs font-bold text-slate hover:bg-slate/5 transition-colors whitespace-nowrap shrink-0"
          >
            {existingVouch ? "Edit Vouch" : "Vouch for Traveller"}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="p-4 rounded-xl bg-[#F9F8F6] border border-slate/15 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-slate">
              Vouch for {targetName}
            </p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-slate/60 hover:text-slate"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(["live_spot", "crew_trip", "hangout"] as VouchContextType[]).map((ctx) => (
              <button
                key={ctx}
                type="button"
                onClick={() => setContextType(ctx)}
                className={cn(
                  "py-2 px-2 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap",
                  contextType === ctx
                    ? "bg-slate text-white border-slate"
                    : "bg-white text-slate/70 border-slate/10 hover:border-slate/25"
                )}
              >
                {VOUCH_CONTEXT_LABELS[ctx]}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate cursor-pointer">
            <input
              type="checkbox"
              checked={showedUp}
              onChange={(e) => setShowedUp(e.target.checked)}
              className="w-4 h-4 accent-[#0B6E75] rounded"
            />
            <span>Confirmed they showed up &amp; were safe to travel with</span>
          </label>

          <input
            type="text"
            maxLength={180}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Optional short note (e.g. Great boat split organiser, on time)"
            className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate/15 text-xs font-medium text-slate outline-none focus:border-ocean"
          />

          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

          <div className="flex items-center justify-between gap-2">
            {existingVouch ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleRemove()}
                className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:underline disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-lg bg-ocean hover:bg-ocean/90 text-white text-xs font-bold transition-colors disabled:opacity-50"
            >
              {busy ? "Saving..." : existingVouch ? "Update Vouch" : "Save Vouch"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
