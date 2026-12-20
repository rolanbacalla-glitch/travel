"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  browserPopupRedirectResolver,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider, appleProvider, isBootstrappedAdminEmail } from "@/lib/firebase";
import { useProfileStore } from "@/lib/stores/useProfile";
import { useMessagesStore } from "@/lib/stores/useMessages";
import { upsertOwnPublicProfile } from "@/lib/profiles/publicProfiles";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  emailVerified: boolean;
  signInWithGoogle: () => Promise<User>;
  signInWithApple: () => Promise<User>;
  signInWithEmail: (email: string, password: string) => Promise<User>;
  registerWithEmail: (email: string, password: string) => Promise<User>;
  resendVerificationEmail: (targetUser?: User) => Promise<void>;
  refreshUser: () => Promise<User | null>;
  sendResetPassword: (email: string) => Promise<void>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  emailVerified: false,
  signInWithGoogle: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signInWithApple: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signInWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  registerWithEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  resendVerificationEmail: async () => {
    throw new Error("AuthProvider not mounted");
  },
  refreshUser: async () => {
    throw new Error("AuthProvider not mounted");
  },
  sendResetPassword: async () => {
    throw new Error("AuthProvider not mounted");
  },
  signOutUser: async () => {
    throw new Error("AuthProvider not mounted");
  },
});

function clearLocalAuthArtifacts() {
  useProfileStore.getState().resetProfile();
}

function syncProfileStore(firebaseUser: User) {
  const providerPhoto = firebaseUser.providerData?.find((p) => p?.photoURL)?.photoURL;
  const providerName = firebaseUser.providerData?.find((p) => p?.displayName)?.displayName;
  const bootstrappedAdmin = isBootstrappedAdminEmail(firebaseUser.email);

  useProfileStore.getState().updateProfile({
    name: firebaseUser.displayName || providerName || firebaseUser.email?.split("@")[0] || "Traveller",
    avatar: firebaseUser.photoURL || providerPhoto || "",
    username: firebaseUser.email?.split("@")[0] || "",
    ...(bootstrappedAdmin ? { isVerified: true, isLocalGuide: true } : {}),
  });

  const displayName =
    firebaseUser.displayName || providerName || firebaseUser.email?.split("@")[0] || "Traveller";
  const avatarUrl = firebaseUser.photoURL || providerPhoto || "";

  if (db) {
    upsertOwnPublicProfile({
      userId: firebaseUser.uid,
      displayName,
      avatarUrl,
      isAdmin: bootstrappedAdmin,
    }).catch(() => {
      // Non-fatal if rules aren't deployed yet
    });
  }

  if (bootstrappedAdmin) {
    useMessagesStore.getState().setVerified(true);

    if (db) {
      setDoc(
        doc(db, "users", firebaseUser.uid),
        {
          displayName: firebaseUser.displayName || providerName || "Rolan Bacalla",
          email: firebaseUser.email || "",
          photoURL: avatarUrl,
          role: "admin",
          status: "active",
          isVerified: true,
          isLocalGuide: true,
        },
        { merge: true }
      ).catch((err) => {
        console.warn("Admin Firestore profile sync skipped:", err);
      });
    }
  }
}

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [emailVerified, setEmailVerified] = useState(false);
  const wasSignedInRef = useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setEmailVerified(Boolean(nextUser?.emailVerified));
      if (nextUser) {
        wasSignedInRef.current = true;
        syncProfileStore(nextUser);
      } else if (wasSignedInRef.current) {
        wasSignedInRef.current = false;
        clearLocalAuthArtifacts();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return isBootstrappedAdminEmail(user.email);
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
    if (cred.user) {
      syncProfileStore(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
    }
    return cred.user;
  }, []);

  const signInWithApple = useCallback(async () => {
    const cred = await signInWithPopup(auth, appleProvider, browserPopupRedirectResolver);
    if (cred.user) {
      syncProfileStore(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
    }
    return cred.user;
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    if (cred.user) {
      syncProfileStore(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
    }
    return cred.user;
  }, []);

  const registerWithEmail = useCallback(async (email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    if (cred.user) {
      syncProfileStore(cred.user);
      setEmailVerified(Boolean(cred.user.emailVerified));
      try {
        await sendEmailVerification(cred.user);
      } catch (err) {
        console.warn("Initial verification email failed; user can resend from verification view:", err);
      }
    }
    return cred.user;
  }, []);

  const resendVerificationEmail = useCallback(async (targetUser?: User) => {
    const activeUser = targetUser || auth.currentUser;
    if (!activeUser) {
      throw Object.assign(new Error("No signed-in user"), { code: "auth/requires-recent-login" });
    }
    await sendEmailVerification(activeUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeUser = auth.currentUser;
    if (!activeUser) {
      setUser(null);
      setEmailVerified(false);
      return null;
    }
    await activeUser.reload();
    const updatedUser = auth.currentUser;
    setUser(updatedUser);
    setEmailVerified(Boolean(updatedUser?.emailVerified));
    if (updatedUser) {
      syncProfileStore(updatedUser);
    }
    return updatedUser;
  }, []);

  const sendResetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    wasSignedInRef.current = false;
    setEmailVerified(false);
    clearLocalAuthArtifacts();
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      loading,
      isAdmin,
      emailVerified,
      signInWithGoogle,
      signInWithApple,
      signInWithEmail,
      registerWithEmail,
      resendVerificationEmail,
      refreshUser,
      sendResetPassword,
      signOutUser,
    }),
    [
      user,
      loading,
      isAdmin,
      emailVerified,
      signInWithGoogle,
      signInWithApple,
      signInWithEmail,
      registerWithEmail,
      resendVerificationEmail,
      refreshUser,
      sendResetPassword,
      signOutUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => useContext(AuthContext);
