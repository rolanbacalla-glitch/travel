"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Edit, Trash2, Search, Map, Database, X } from "lucide-react";
import { collection, getDocs, deleteDoc, doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Image from "next/image";
import { destinations as fallbackDestinations } from "@/lib/data";

interface Destination {
  id: string;
  title: string;
  tagline: string;
  region?: string;
  image: string;
  price: string;
  rating: number;
}

export default function AdminDestinations() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const fetchDestinations = async () => {
    setLoading(true);
    try {
      if (!db) {
        setDestinations(fallbackDestinations as unknown as Destination[]);
        return;
      }
      const querySnapshot = await getDocs(collection(db, "destinations"));
      const data: Destination[] = [];
      querySnapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() } as Destination);
      });

      if (data.length === 0) {
        setDestinations(fallbackDestinations as unknown as Destination[]);
      } else {
        setDestinations(data);
      }
    } catch (error) {
      console.error("Error fetching destinations:", error);
      setDestinations(fallbackDestinations as unknown as Destination[]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, []);

  const handleDelete = async (id: string) => {
    setStatusBanner(null);
    try {
      await deleteDoc(doc(db, "destinations", id));
      setConfirmDeleteId(null);
      setStatusBanner({ tone: "ok", text: "Destination deleted." });
      fetchDestinations();
    } catch (error) {
      console.error("Error deleting destination:", error);
      setStatusBanner({ tone: "err", text: "Failed to delete destination. Check your admin permissions." });
    }
  };

  const handleSeed = async () => {
    setStatusBanner(null);
    setConfirmSeed(false);
    try {
      setLoading(true);
      let count = 0;
      for (const dest of fallbackDestinations) {
        const { id, icon: _icon, ...destData } = dest;
        void _icon;
        const payload = {
          id,
          ...destData,
          highlights: (dest as any).highlights || [],
          gallery: (dest as any).gallery || [],
          survivalGuide: (dest as any).survivalGuide || {
            bestTime: "",
            connectivity: "",
            transport: "",
            cash: "",
          },
        };
        await setDoc(doc(db, "destinations", id), payload);
        count++;
      }
      setStatusBanner({ tone: "ok", text: `Seeded ${count} default destinations into Firestore.` });
      fetchDestinations();
    } catch (err) {
      console.error(err);
      setStatusBanner({ tone: "err", text: "Error seeding destinations. Check Firestore permissions." });
      setLoading(false);
    }
  };

  const term = search.trim().toLowerCase();
  const filteredDestinations = destinations.filter((dest) => {
    if (!term) return true;
    return (
      dest.title?.toLowerCase().includes(term) ||
      dest.tagline?.toLowerCase().includes(term) ||
      dest.region?.toLowerCase().includes(term) ||
      dest.id?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="p-6 sm:p-8 lg:p-12 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate mb-1.5">Destinations</h1>
          <p className="text-sm text-slate-500 font-medium">Manage all available trips and destinations on the platform.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {confirmSeed ? (
            <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-full text-xs font-bold text-amber-900">
              <span>Overwrite defaults?</span>
              <button
                type="button"
                onClick={() => void handleSeed()}
                className="px-3 py-1 rounded-full bg-amber-700 text-white hover:bg-amber-800 transition-colors"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmSeed(false)}
                className="px-2 py-1 text-amber-800 hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSeed(true)}
              className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors shadow-sm"
            >
              <Database className="w-4 h-4" /> Seed Default Data
            </button>
          )}

          <Link
            href="/admin/destinations/create"
            className="inline-flex items-center gap-2 bg-sunset text-white px-5 py-3 rounded-full font-bold uppercase tracking-widest text-xs hover:bg-sunset-dark transition-colors shadow-lg shadow-sunset/20"
          >
            <Plus className="w-4 h-4" /> Add Destination
          </Link>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`mb-6 px-4 py-3 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-between gap-3 ${
            statusBanner.tone === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          <span>{statusBanner.text}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            aria-label="Dismiss message"
            className="p-1 rounded-full hover:bg-black/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search destinations..."
              className="w-full pl-12 pr-9 py-3 bg-slate-50 border-none rounded-xl text-sm font-medium focus:ring-2 focus:ring-sunset outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {filteredDestinations.length} of {destinations.length} shown
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">Destination</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">Price</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">Rating</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">Loading destinations...</td>
                </tr>
              ) : filteredDestinations.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">
                    {search ? `No destinations match "${search}".` : "No destinations found. Create one to get started!"}
                  </td>
                </tr>
              ) : (
                filteredDestinations.map((dest) => (
                  <tr key={dest.id} className="group border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden relative shrink-0">
                          {dest.image ? (
                            <Image src={dest.image} alt={dest.title} fill className="object-cover" />
                          ) : (
                            <Map className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-slate-300" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate truncate">{dest.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{dest.tagline}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className="font-medium text-slate-600">{dest.price}</span>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-yellow-100 text-yellow-800 text-xs font-bold tabular-nums">
                        ★ {dest.rating}
                      </div>
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      {confirmDeleteId === dest.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handleDelete(dest.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-lg text-slate-500 text-xs font-semibold hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                          <Link
                            href={`/admin/destinations/${dest.id}/edit`}
                            aria-label={`Edit ${dest.title}`}
                            className="p-2 text-slate-500 hover:text-ocean transition-colors hover:bg-ocean/10 rounded-lg"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(dest.id)}
                            aria-label={`Delete ${dest.title}`}
                            className="p-2 text-slate-500 hover:text-red-500 transition-colors hover:bg-red-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
