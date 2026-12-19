"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Map, Settings, Users, Loader2, LogOut, ArrowLeft, ExternalLink } from "lucide-react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { cn } from "@/lib/utils";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.push("/");
        return;
      }

      try {
        if (!db || !db.doc) {
          console.error("Firestore not initialized");
          if (user.email === "rolan.bacalla@gmail.com") {
            setIsAuthorized(true);
            setLoading(false);
          } else {
            router.push("/");
          }
          return;
        }

        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (user.email === "rolan.bacalla@gmail.com" || (userDoc.exists() && userDoc.data()?.role === "admin")) {
          setIsAuthorized(true);
        } else {
          console.warn("User is not an admin.");
          router.push("/");
        }
      } catch (error) {
        console.error("Error checking user role:", error);
        // Fallback for the super admin in case Firestore rules block the read
        if (user.email === "rolan.bacalla@gmail.com") {
          setIsAuthorized(true);
        } else {
          router.push("/");
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-sunset" />
      </div>
    );
  }

  if (!isAuthorized) {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate text-white flex flex-col">
        <div className="p-6 border-b border-white/10">
          <Link href="/" className="text-2xl font-extrabold tracking-tight text-white hover:text-lagoon-light transition-colors">
            TRAVEL KIN <span className="text-lagoon-light text-xs uppercase block mt-1 tracking-widest font-sans">Admin Portal</span>
          </Link>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6">
          <ul className="space-y-2 px-4">
            <li>
              <Link href="/admin" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <LayoutDashboard className={cn("w-5 h-5", pathname === "/admin" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Dashboard</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/analytics" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/analytics" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <BarChart3 className={cn("w-5 h-5", pathname === "/admin/analytics" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Analytics</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/destinations" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/destinations" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Map className={cn("w-5 h-5", pathname === "/admin/destinations" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Destinations</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/users" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/users" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Users className={cn("w-5 h-5", pathname === "/admin/users" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Users</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/settings" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/settings" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Settings className={cn("w-5 h-5", pathname === "/admin/settings" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Settings</span>
              </Link>
            </li>
          </ul>
        </nav>

        <div className="p-4 border-t border-white/10 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl bg-white/10 text-white hover:bg-sunset hover:text-white transition-colors font-bold text-sm tracking-wide"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-colors font-bold text-sm tracking-wide"
          >
            <ExternalLink className="w-4 h-4" />
            <span>View Live Site</span>
          </Link>
          <button 
            onClick={() => auth.signOut()}
            className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-bold text-sm tracking-wide">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
