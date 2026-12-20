"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Map, Settings, Users, Loader2, LogOut, ArrowLeft, ExternalLink, ShieldAlert, BadgeCheck, ListChecks, Sparkles, FileText, Flag } from "lucide-react";
import { db, isBootstrappedAdminEmail } from "@/lib/firebase";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { doc, getDoc } from "firebase/firestore";
import { cn } from "@/lib/utils";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading: authLoading, signOutUser } = useAuthContext();
  const [roleLoading, setRoleLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setIsAuthorized(false);
      setRoleLoading(false);
      const nextTarget = encodeURIComponent(pathname || "/admin");
      router.replace(`/login?next=${nextTarget}`);
      return;
    }

    let cancelled = false;
    setRoleLoading(true);
    setIsAuthorized(false);

    const checkRole = async () => {
      try {
        if (isBootstrappedAdminEmail(user.email)) {
          if (!cancelled) setIsAuthorized(true);
          return;
        }

        if (!db) {
          if (!cancelled) setIsAuthorized(false);
          return;
        }

        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (!cancelled) {
          setIsAuthorized(userDoc.exists() && userDoc.data()?.role === "admin");
        }
      } catch (error) {
        console.error("Error checking user role:", error);
        if (!cancelled) {
          setIsAuthorized(isBootstrappedAdminEmail(user.email));
        }
      } finally {
        if (!cancelled) setRoleLoading(false);
      }
    };

    checkRole();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user, pathname, router]);

  const handleSignOut = async () => {
    await signOutUser();
    router.replace("/login");
  };

  if (authLoading || (user && roleLoading)) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50">
        <Loader2 className="w-8 h-8 animate-spin text-sunset" />
      </div>
    );
  }

  if (!user) {
    return null; // Redirecting to /login?next=...
  }

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate/10 bg-white p-8 text-center shadow-xl space-y-5">
          <div className="mx-auto inline-flex rounded-2xl bg-red-50 p-4 text-red-600">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate">Access Restricted</h1>
            <p className="text-sm text-slate/70">
              Your current account does not have administrator permissions for this portal.
            </p>
          </div>
          <div className="flex flex-col gap-3 pt-2">
            <Link
              href="/dashboard"
              className="w-full rounded-xl bg-sunset px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-sunset-dark"
            >
              Back to Dashboard
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full rounded-xl border border-slate/15 px-4 py-3 text-sm font-semibold text-slate transition-colors hover:bg-slate/5"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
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
              <Link href="/admin/requests" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/requests" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Sparkles className={cn("w-5 h-5", pathname === "/admin/requests" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Destination Queue</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/users" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/users" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Users className={cn("w-5 h-5", pathname === "/admin/users" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Users</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/guides" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/guides" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <BadgeCheck className={cn("w-5 h-5", pathname === "/admin/guides" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Guide Reviews</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/verifications" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/verifications" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <ShieldAlert className={cn("w-5 h-5", pathname === "/admin/verifications" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">ID Verifications</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/roadmap" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/roadmap" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <ListChecks className={cn("w-5 h-5", pathname === "/admin/roadmap" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Launch Roadmap</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/prd" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/prd" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <FileText className={cn("w-5 h-5", pathname === "/admin/prd" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">PRD &amp; Drive</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/safety" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/safety" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <ShieldAlert className={cn("w-5 h-5", pathname === "/admin/safety" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Safety Beacons</span>
              </Link>
            </li>
            <li>
              <Link href="/admin/reports" className={cn("flex items-center gap-3 px-4 py-3 rounded-xl transition-colors", pathname === "/admin/reports" ? "bg-white/10 text-white font-bold" : "text-white/70 hover:bg-white/10 hover:text-white font-bold")}>
                <Flag className={cn("w-5 h-5", pathname === "/admin/reports" && "text-lagoon-light")} />
                <span className="text-sm tracking-wide">Safety Reports</span>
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
            type="button"
            onClick={handleSignOut}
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
