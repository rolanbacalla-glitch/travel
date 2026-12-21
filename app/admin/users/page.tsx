"use client";

import React, { useEffect, useState } from "react";
import { Users, ShieldAlert, CheckCircle, Search, Ban, ShieldCheck, Trash2, X, Lock } from "lucide-react";
import { collection, getDocs, doc, updateDoc, setDoc, deleteDoc } from "firebase/firestore";
import { db, isBootstrappedAdminEmail } from "@/lib/firebase";
import Image from "next/image";

interface AppUser {
  id: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  role?: "admin" | "user";
  status?: "active" | "banned";
  isVerified?: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusBanner, setStatusBanner] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, "users"));
      const usersData: AppUser[] = [];
      querySnapshot.forEach((docSnap) => {
        usersData.push({ id: docSnap.id, ...docSnap.data() } as AppUser);
      });
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching users:", error);
      setStatusBanner({ tone: "err", text: "Unable to load users right now." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const updateUserField = async (target: AppUser, field: string, value: any) => {
    setStatusBanner(null);
    if (isBootstrappedAdminEmail(target.email) && (field === "role" || field === "status" || field === "isVerified")) {
      setStatusBanner({
        tone: "err",
        text: "The protected Creator & Admin account cannot be demoted, unverified, or suspended.",
      });
      return;
    }

    try {
      await updateDoc(doc(db, "users", target.id), {
        [field]: value,
      });
      setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, [field]: value } : u)));
      setStatusBanner({ tone: "ok", text: `Updated ${target.displayName || target.email || "user"}.` });
    } catch (error) {
      console.error(`Error updating user ${field}:`, error);
      setStatusBanner({ tone: "err", text: "Failed to update user. Check admin permissions." });
    }
  };

  const handleInjectDummy = async () => {
    setStatusBanner(null);
    try {
      const dummyId = `dummy-${Math.floor(Math.random() * 10000)}`;
      await setDoc(doc(db, "users", dummyId), {
        displayName: "Test User",
        email: `test.${dummyId}@example.com`,
        role: "user",
        status: "active",
        isVerified: false,
      });
      setStatusBanner({ tone: "ok", text: "Added a test user record." });
      fetchUsers();
    } catch (err) {
      console.error(err);
      setStatusBanner({ tone: "err", text: "Could not add test user." });
    }
  };

  const handleDeleteUser = async (target: AppUser) => {
    setStatusBanner(null);
    if (isBootstrappedAdminEmail(target.email)) {
      setConfirmDeleteId(null);
      setStatusBanner({ tone: "err", text: "The protected Creator & Admin account cannot be deleted." });
      return;
    }

    try {
      await deleteDoc(doc(db, "users", target.id));
      setUsers((prev) => prev.filter((u) => u.id !== target.id));
      setConfirmDeleteId(null);
      setStatusBanner({ tone: "ok", text: "User record deleted." });
    } catch (err) {
      console.error("Error deleting user:", err);
      setStatusBanner({ tone: "err", text: "Failed to delete user." });
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.email?.toLowerCase().includes(search.toLowerCase()) ||
      user.displayName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 sm:p-8 lg:p-12 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate tracking-tight">Users</h1>
          <p className="text-sm text-slate/60 font-medium mt-1">Manage traveller accounts and permissions.</p>
        </div>
        <button
          type="button"
          onClick={handleInjectDummy}
          className="bg-slate-100 text-slate-700 px-4 py-2.5 rounded-full font-bold text-xs uppercase hover:bg-slate-200 transition-colors"
        >
          + Add Test User
        </button>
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
        <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">User</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">Role</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100">Status</th>
                <th className="py-4 px-6 text-xs font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">Loading users...</td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500 font-medium">No users found.</td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isProtectedCreator = isBootstrappedAdminEmail(user.email);
                  return (
                    <tr key={user.id} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-4">
                          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-100 shrink-0">
                            {user.photoURL ? (
                              <Image src={user.photoURL} alt={user.displayName || "User"} fill sizes="40px" referrerPolicy="no-referrer" unoptimized className="object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-slate-200 text-slate-400 font-bold">
                                {(user.displayName || user.email || "?")[0].toUpperCase()}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-slate text-sm flex items-center gap-2">
                              {user.displayName || "Anonymous User"}
                              {(user.isVerified || isProtectedCreator) && <CheckCircle className="w-3.5 h-3.5 text-blue-500" />}
                            </p>
                            <p className="text-xs font-medium text-slate-400">{user.email || user.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-widest ${
                          isProtectedCreator || user.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {isProtectedCreator || user.role === "admin" ? <ShieldCheck className="w-3 h-3" /> : <Users className="w-3 h-3" />}
                          {isProtectedCreator ? "creator" : user.role || "user"}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-widest ${
                          !isProtectedCreator && user.status === "banned"
                            ? "bg-red-100 text-red-600"
                            : "bg-green-100 text-green-700"
                        }`}>
                          {!isProtectedCreator && user.status === "banned" ? "Banned" : "Active"}
                        </span>
                      </td>
                      <td className="py-4 px-6 whitespace-nowrap text-right">
                        {isProtectedCreator ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">
                            <Lock className="w-3 h-3" />
                            Protected Creator
                          </span>
                        ) : confirmDeleteId === user.id ? (
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDeleteUser(user)}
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
                            <button
                              type="button"
                              onClick={() => void updateUserField(user, "isVerified", !user.isVerified)}
                              title={user.isVerified ? "Revoke Verification" : "Verify ID"}
                              aria-label={user.isVerified ? "Revoke Verification" : "Verify ID"}
                              className={`p-2 rounded-lg transition-colors ${user.isVerified ? "text-blue-500 bg-blue-50 hover:bg-blue-100" : "text-slate-500 hover:text-blue-500 hover:bg-blue-50"}`}
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void updateUserField(user, "role", user.role === "admin" ? "user" : "admin")}
                              title={user.role === "admin" ? "Remove Admin" : "Make Admin"}
                              aria-label={user.role === "admin" ? "Remove Admin" : "Make Admin"}
                              className={`p-2 rounded-lg transition-colors ${user.role === "admin" ? "text-purple-600 bg-purple-50 hover:bg-purple-100" : "text-slate-500 hover:text-purple-600 hover:bg-purple-50"}`}
                            >
                              <ShieldAlert className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void updateUserField(user, "status", user.status === "banned" ? "active" : "banned")}
                              title={user.status === "banned" ? "Unban User" : "Ban User"}
                              aria-label={user.status === "banned" ? "Unban User" : "Ban User"}
                              className={`p-2 rounded-lg transition-colors ${user.status === "banned" ? "text-red-600 bg-red-50 hover:bg-red-100" : "text-slate-500 hover:text-red-600 hover:bg-red-50"}`}
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(user.id)}
                              title="Delete User"
                              aria-label="Delete User"
                              className="p-2 rounded-lg transition-colors text-slate-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
