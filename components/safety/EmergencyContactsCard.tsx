"use client";

import React, { useState } from "react";
import { Users, Plus, Phone, MessageSquare, Trash2, Check, X, Pencil } from "lucide-react";
import {
  EmergencyContact,
  buildSmsHref,
  buildEmergencySmsBody,
  sanitizePhone,
} from "@/lib/safety/deviceSafety";
import {
  COUNTRY_DIAL_CODES,
  formatInternationalPhone,
  hasInternationalCode,
  isValidInternationalPhone,
  parseInternationalPhone,
} from "@/lib/safety/phoneCodes";
import type { SOSLocationFix } from "@/lib/stores/useMessages";

interface EmergencyContactsCardProps {
  contacts: EmergencyContact[];
  onChange: (next: EmergencyContact[]) => void;
  lastLocation: SOSLocationFix | null;
  syncLabel?: "cloud" | "local" | "syncing";
}

export function EmergencyContactsCard({
  contacts,
  onChange,
  lastLocation,
  syncLabel = "local",
}: EmergencyContactsCardProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [countryCode, setCountryCode] = useState("+44");
  const [localPhone, setLocalPhone] = useState("");
  const [relationship, setRelationship] = useState("Family");
  const [error, setError] = useState<string | null>(null);

  const formattedPreview = formatInternationalPhone(countryCode, localPhone);

  const resetForm = () => {
    setName("");
    setCountryCode("+44");
    setLocalPhone("");
    setRelationship("Family");
    setEditingId(null);
    setError(null);
    setIsFormOpen(false);
  };

  const openAddForm = () => {
    if (isFormOpen && !editingId) {
      resetForm();
      return;
    }
    setEditingId(null);
    setName("");
    setCountryCode("+44");
    setLocalPhone("");
    setRelationship("Family");
    setError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (contact: EmergencyContact) => {
    const parsed = parseInternationalPhone(contact.phone, "+44");
    setEditingId(contact.id);
    setName(contact.name);
    setCountryCode(parsed.dialCode);
    setLocalPhone(parsed.localNumber);
    setRelationship(contact.relationship);
    setError(null);
    setIsFormOpen(true);
  };

  const handlePhoneInputChange = (value: string) => {
    // If user pastes a full international number (+44... or 0044...), auto-sync the country code selector
    if (value.trim().startsWith("+") || value.trim().startsWith("00")) {
      const parsed = parseInternationalPhone(value, countryCode);
      setCountryCode(parsed.dialCode);
      setLocalPhone(parsed.localNumber);
      return;
    }
    setLocalPhone(value);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const fullPhone = formatInternationalPhone(countryCode, localPhone);

    if (!cleanName) {
      setError("Enter a contact name.");
      return;
    }
    if (!isValidInternationalPhone(fullPhone)) {
      setError("Enter a valid phone number (e.g. 7700 900123 with UK +44).");
      return;
    }

    if (editingId) {
      const next = contacts.map((c) =>
        c.id === editingId
          ? {
              ...c,
              name: cleanName,
              phone: fullPhone,
              relationship: relationship.trim() || "Contact",
            }
          : c
      );
      onChange(next);
    } else {
      const next: EmergencyContact[] = [
        ...contacts,
        {
          id: `ec-${Date.now()}`,
          name: cleanName,
          phone: fullPhone,
          relationship: relationship.trim() || "Contact",
          isPrimary: contacts.length === 0,
        },
      ];
      onChange(next);
    }
    resetForm();
  };

  const handleRemove = (id: string) => {
    if (editingId === id) {
      resetForm();
    }
    onChange(contacts.filter((c) => c.id !== id));
  };

  return (
    <div className="p-5 bg-white border border-slate/10 rounded-2xl shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate/70 shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate/65 truncate">
              Emergency Contacts ({contacts.length})
            </h3>
          </div>
          <p className="text-[11px] font-medium text-slate/50 mt-0.5 pl-6">
            {syncLabel === "syncing"
              ? "Syncing with account..."
              : syncLabel === "cloud"
              ? "Synced to your account & device"
              : "Saved on this device"}
          </p>
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="inline-flex items-center gap-1 text-xs font-bold text-sunset hover:text-sunset-dark transition-colors shrink-0"
        >
          {isFormOpen && !editingId ? (
            <X className="w-3.5 h-3.5" />
          ) : (
            <Plus className="w-3.5 h-3.5" />
          )}
          <span>{isFormOpen && !editingId ? "Cancel" : "Add"}</span>
        </button>
      </div>

      {isFormOpen && (
        <form
          onSubmit={handleSave}
          className="p-3.5 rounded-xl bg-[#F9F8F6] border border-slate/10 space-y-2.5"
        >
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name (e.g. Mum, Best Friend)"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate/10 text-xs font-medium text-slate focus:outline-none focus:ring-2 focus:ring-sunset/25"
          />
          <div className="space-y-1">
            <div className="flex gap-2">
              <select
                aria-label="Country dialing code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="px-2.5 py-2 rounded-lg bg-white border border-slate/10 text-xs font-bold text-slate tabular-nums outline-none focus:ring-2 focus:ring-sunset/25 shrink-0"
              >
                {COUNTRY_DIAL_CODES.map((entry) => (
                  <option key={entry.iso} value={entry.code}>
                    {entry.label} {entry.code}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                value={localPhone}
                onChange={(e) => handlePhoneInputChange(e.target.value)}
                placeholder={countryCode === "+44" ? "7700 900123" : "Phone number"}
                aria-label="Phone number"
                className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white border border-slate/10 text-xs font-medium text-slate tabular-nums focus:outline-none focus:ring-2 focus:ring-sunset/25"
              />
            </div>
            {formattedPreview ? (
              <p className="text-[11px] font-medium text-slate/55 pl-0.5 tabular-nums">
                Saves as <span className="font-bold text-slate/80">{formattedPreview}</span>
              </p>
            ) : (
              <p className="text-[11px] font-medium text-slate/50 pl-0.5">
                International code included automatically (leading 0 removed).
              </p>
            )}
          </div>
          <input
            type="text"
            value={relationship}
            onChange={(e) => setRelationship(e.target.value)}
            placeholder="Relationship (Family, Friend, Hostel)"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate/10 text-xs font-medium text-slate focus:outline-none focus:ring-2 focus:ring-sunset/25"
          />
          {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-2 rounded-lg bg-slate hover:bg-slate-mid text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              {editingId ? "Update Contact" : "Save Contact"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 rounded-lg bg-white border border-slate/15 text-xs font-bold text-slate/70 hover:text-slate transition-colors"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {contacts.length === 0 ? (
        <p className="text-xs text-slate/60 leading-relaxed">
          No contacts saved yet. Add someone you trust with their country code (such as UK +44) to enable one-tap calling and pre-filled SMS alerts with your GPS pin.
        </p>
      ) : (
        <ul className="space-y-3">
          {contacts.map((contact) => {
            const missingCode = !hasInternationalCode(contact.phone);
            const smsHref = buildSmsHref(
              [contact.phone],
              buildEmergencySmsBody({ mode: "test", location: lastLocation })
            );
            return (
              <li
                key={contact.id}
                className="flex items-start justify-between gap-2.5 pb-3 border-b border-slate/10 last:pb-0 last:border-b-0"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate truncate">{contact.name}</p>
                  <p className="text-[11px] font-medium text-slate/60">
                    {contact.relationship} · <span className="tabular-nums">{contact.phone}</span>
                  </p>
                  {missingCode && (
                    <button
                      type="button"
                      onClick={() => openEditForm(contact)}
                      className="text-[11px] font-bold text-amber-700 hover:underline mt-0.5"
                    >
                      Add country code (e.g. +44)
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <a
                    href={`tel:${sanitizePhone(contact.phone)}`}
                    aria-label={`Call ${contact.name}`}
                    className="p-1.5 rounded-lg bg-slate/5 hover:bg-green-50 text-slate/70 hover:text-green-700 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={smsHref}
                    aria-label={`Send test SMS to ${contact.name}`}
                    title="Test SMS draft"
                    className="p-1.5 rounded-lg bg-slate/5 hover:bg-ocean/10 text-slate/70 hover:text-ocean transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => openEditForm(contact)}
                    aria-label={`Edit ${contact.name}`}
                    className="p-1.5 rounded-lg bg-slate/5 hover:bg-slate/10 text-slate/55 hover:text-slate transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(contact.id)}
                    aria-label={`Remove ${contact.name}`}
                    className="p-1.5 rounded-lg bg-slate/5 hover:bg-red-50 text-slate/50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
