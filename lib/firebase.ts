import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, OAuthProvider } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { initializeAppCheck, ReCaptchaV3Provider, type AppCheck } from "firebase/app-check";
import { getAnalytics, isSupported, logEvent } from "firebase/analytics";
import firebaseConfig from "../firebase-applet-config.json";

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Connect to the provisioned Firebase Auth & Firestore instance with client-side IndexedDB caching
const configuredDatabaseId = (
  firebaseConfig as { firestoreDatabaseId?: string }
).firestoreDatabaseId;

function createFirestoreClient() {
  if (typeof window !== "undefined") {
    try {
      return configuredDatabaseId
        ? initializeFirestore(
            app,
            { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) },
            configuredDatabaseId
          )
        : initializeFirestore(app, {
            localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
          });
    } catch {
      // Already initialized or browser blocks IndexedDB (e.g. strict private browsing)
    }
  }
  return configuredDatabaseId ? getFirestore(app, configuredDatabaseId) : getFirestore(app);
}

export const auth = getAuth(app);
export const db: any = createFirestoreClient();
export const storage = getStorage(app);

let appCheck: AppCheck | null = null;

if (typeof window !== "undefined") {
  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (recaptchaSiteKey) {
    try {
      if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN) {
        (window as unknown as { FIREBASE_APPCHECK_DEBUG_TOKEN?: string | boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN =
          process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN === "true"
            ? true
            : process.env.NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG_TOKEN;
      }
      appCheck = initializeAppCheck(app, {
        provider: new ReCaptchaV3Provider(recaptchaSiteKey),
        isTokenAutoRefreshEnabled: true,
      });
    } catch (err) {
      console.warn("Firebase App Check initialization skipped:", err);
    }
  }
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope("email");
googleProvider.addScope("profile");
googleProvider.setCustomParameters({ prompt: "select_account" });

export const appleProvider = new OAuthProvider("apple.com");
appleProvider.addScope("email");
appleProvider.addScope("name");

export const ADMIN_EMAIL = "rolan.bacalla@gmail.com";

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL;
}

let analytics: any = null;
let legacySink: ((eventName: string, params?: Record<string, any>) => void) | null = null;

export function registerLegacyAnalyticsSink(
  sink: (eventName: string, params?: Record<string, any>) => void
) {
  legacySink = sink;
}

export async function enableFirebaseAnalytics(): Promise<void> {
  if (typeof window === "undefined" || analytics || !firebaseConfig.measurementId) {
    return;
  }
  try {
    const supported = await isSupported();
    if (supported) {
      analytics = getAnalytics(app);
    }
  } catch (err) {
    console.warn("Firebase Analytics is not supported in this environment:", err);
  }
}

export function logGaEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window !== "undefined" && analytics) {
    try {
      logEvent(analytics, eventName, params);
    } catch (error) {
      console.warn(`Firebase Analytics failed to log event "${eventName}":`, error);
    }
  }
}

export const logFirebaseEvent = (eventName: string, params?: Record<string, any>) => {
  if (legacySink) {
    legacySink(eventName, params);
    return;
  }
  logGaEvent(eventName, params);
};

export { app, analytics, appCheck };
