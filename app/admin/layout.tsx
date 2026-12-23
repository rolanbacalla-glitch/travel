"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, BarChart3, Map, Settings, Users, Loader2, LogOut, ArrowLeft, ExternalLink, ShieldAlert, BadgeCheck, ListChecks, Sparkles, FileText, Flag, Menu, X } from "lucide-react";
import { db, isBootstrappedAdminEmail } from "@/lib/firebase";
import { useAuthContext } from "@/components/providers/AuthProvider";
import { doc, getDoc } from "firebase/firestore";
import { cn } from "@/lib/utils";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/destinations", label: "Destinations", icon: Map },
  { href: "/admin/requests", label: "Destination Queue", icon: Sparkles },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/verifications", label: "ID Verifications", icon: ShieldAlert },
  { href: "/admin/roadmap", label: "Launch Roadmap", icon: ListChecks },
  { href: "/admin/prd", label: "PRD & Drive", icon: FileText },
  { href: "/admin/safety", label: "Safety Beacons", icon: ShieldAlert },
  { href: "/admin/reports", label: "Safety Reports", icon: Flag },
  { href: "/admin/guides", label: "Legacy Guide Archive", icon: BadgeCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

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

  const sidebarContent = (
    <>
      <div className="p-6 border-b border-white/10 flex items-center justify-between gap-3">
        <Link href="/" className="text-2xl font-extrabold tracking-tight text-white hover:text-lagoon-light transition-colors">
          TRAVEL KIN <span className="text-lagoon-light text-xs uppercase block mt-1 tracking-widest font-sans">Admin Portal</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close admin menu"
          className="lg:hidden p-2 rounded-lg text-white/75 hover:bg-white/10 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-6">
        <ul className="space-y-1.5 px-4">
          {ADMIN_NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/admin"
                ? pathname === "/admin"
                : pathname === href || pathname?.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-bold",
                    active
                      ? "bg-white/10 text-white"
                      : "text-white/70 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <Icon className={cn("w-5 h-5 shrink-0", active && "text-lagoon-light")} />
                  <span className="text-sm tracking-wide">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl bg-white/10 text-white hover:bg-sunset hover:text-white transition-colors font-bold text-sm tracking-wide"
        >
          <ArrowLeft className="w-5 h-5 shrink-0" />
          <span>Back to Dashboard</span>
        </Link>
        <Link
          href="/"
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-white/70 hover:bg-white/10 hover:text-white transition-colors font-bold text-sm tracking-wide"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          <span>View Live Site</span>
        </Link>
        <button
          type="button"
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-2.5 w-full rounded-xl text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors text-left"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="font-bold text-sm tracking-wide">Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen bg-slate-50 font-sans">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-slate text-white px-4 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open admin navigation"
          className="p-2 rounded-xl bg-white/10 hover:bg-white/15 text-white transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link href="/admin" className="text-base font-extrabold tracking-tight text-white">
          TRAVEL KIN <span className="text-lagoon-light text-[11px] uppercase ml-1 tracking-widest">Admin</span>
        </Link>
        <Link
          href="/dashboard"
          className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold text-white hover:bg-white/20 transition-colors whitespace-nowrap"
        >
          App
        </Link>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate/60 backdrop-blur-sm"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-slate text-white flex flex-col h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-slate text-white flex-col">
        {sidebarContent}
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 lg:overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
