"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import DestinationForm from "@/components/admin/DestinationForm";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { destinations as fallbackDestinations } from "@/lib/data";
import { Loader2, ArrowLeft } from "lucide-react";

export default function EditDestinationPage() {
  const params = useParams();
  const destId = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const [initialData, setInitialData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDestination = async () => {
      if (!destId) {
        setLoading(false);
        return;
      }
      const fallback = fallbackDestinations.find((d) => d.id === destId);
      try {
        if (db) {
          const docRef = doc(db, "destinations", destId);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setInitialData({ ...(fallback || {}), id: docSnap.id, ...docSnap.data() });
            return;
          }
        }
        if (fallback) {
          setInitialData(fallback);
        }
      } catch (error) {
        console.error("Error fetching destination:", error);
        if (fallback) {
          setInitialData(fallback);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDestination();
  }, [destId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-sunset" />
      </div>
    );
  }

  if (!initialData) {
    return (
      <div className="p-8 lg:p-12 text-center space-y-4">
        <p className="text-slate-500 font-medium">Destination not found.</p>
        <Link
          href="/admin/destinations"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate text-white text-xs font-bold hover:bg-slate/90 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Destinations
        </Link>
      </div>
    );
  }

  return (
    <div className="p-6 sm:p-8 lg:p-12 max-w-7xl mx-auto">
      <DestinationForm isEdit={true} initialData={initialData} />
    </div>
  );
}
