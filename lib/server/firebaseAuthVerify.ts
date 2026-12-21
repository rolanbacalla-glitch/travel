import crypto from "crypto";
import firebaseConfig from "@/firebase-applet-config.json";

const ADMIN_EMAIL = "rolan.bacalla@gmail.com";
const GOOGLE_JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

interface JwkKey {
  kid: string;
  kty: string;
  alg?: string;
  n?: string;
  e?: string;
  use?: string;
}

interface CachedJwks {
  keys: Record<string, JwkKey>;
  expiresAtMs: number;
}

let jwksCache: CachedJwks | null = null;

export interface VerifiedFirebaseUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
  name: string | null;
  isAdmin: boolean;
}

export function isAdminEmail(email?: string | null): boolean {
  return typeof email === "string" && email.trim().toLowerCase() === ADMIN_EMAIL;
}

function base64UrlToBuffer(segment: string): Buffer {
  const padded = segment.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const normalized = mod === 0 ? padded : padded + "=".repeat(4 - mod);
  return Buffer.from(normalized, "base64");
}

function parseMaxAgeSeconds(cacheControl: string | null): number {
  if (!cacheControl) return 3600;
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (!match) return 3600;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 60 ? parsed : 3600;
}

async function getGoogleJwks(forceRefresh = false): Promise<Record<string, JwkKey>> {
  const now = Date.now();
  if (!forceRefresh && jwksCache && jwksCache.expiresAtMs > now) {
    return jwksCache.keys;
  }

  const res = await fetch(GOOGLE_JWKS_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Unable to load Firebase token signing keys.");
  }

  const data = (await res.json()) as { keys?: JwkKey[] };
  const keysMap: Record<string, JwkKey> = {};
  for (const key of data.keys || []) {
    if (key.kid) {
      keysMap[key.kid] = key;
    }
  }

  const maxAge = parseMaxAgeSeconds(res.headers.get("cache-control"));
  jwksCache = {
    keys: keysMap,
    expiresAtMs: now + maxAge * 1000,
  };
  return keysMap;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser> {
  if (!idToken || typeof idToken !== "string") {
    throw new Error("Missing authentication token.");
  }

  const parts = idToken.split(".");
  if (parts.length !== 3) {
    throw new Error("Malformed authentication token.");
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(base64UrlToBuffer(headerB64).toString("utf8")) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(base64UrlToBuffer(payloadB64).toString("utf8")) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    auth_time?: number;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (header.alg !== "RS256" || !header.kid) {
    throw new Error("Unsupported token signing algorithm.");
  }

  const projectId = firebaseConfig.projectId;
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;
  const nowSec = Math.floor(Date.now() / 1000);

  if (payload.aud !== projectId) {
    throw new Error("Token audience does not match this project.");
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error("Token issuer is invalid.");
  }
  if (!payload.sub || typeof payload.sub !== "string" || payload.sub.length > 128) {
    throw new Error("Token subject is invalid.");
  }
  if (typeof payload.exp !== "number" || payload.exp <= nowSec) {
    throw new Error("Authentication token has expired.");
  }
  if (typeof payload.iat !== "number" || payload.iat > nowSec + 300) {
    throw new Error("Authentication token issue time is invalid.");
  }

  let keys = await getGoogleJwks(false);
  let jwk = keys[header.kid];
  if (!jwk) {
    keys = await getGoogleJwks(true);
    jwk = keys[header.kid];
  }
  if (!jwk) {
    throw new Error("Token signing key not recognized.");
  }

  const publicKey = crypto.createPublicKey({
    key: jwk as unknown as crypto.JsonWebKey,
    format: "jwk",
  });

  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, "utf8");
  const signature = base64UrlToBuffer(signatureB64);

  const valid = crypto.verify("RSA-SHA256", signingInput, publicKey, signature);
  if (!valid) {
    throw new Error("Token signature verification failed.");
  }

  const email = typeof payload.email === "string" ? payload.email : null;
  const emailVerified = Boolean(payload.email_verified);

  return {
    uid: payload.sub,
    email,
    emailVerified,
    name: typeof payload.name === "string" ? payload.name : null,
    isAdmin: emailVerified && isAdminEmail(email),
  };
}

export async function verifyFirebaseBearerRequest(
  req: Request
): Promise<VerifiedFirebaseUser> {
  const authHeader = req.headers.get("authorization") || req.headers.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Authorization Bearer token is required.");
  }
  const token = authHeader.slice("Bearer ".length).trim();
  return verifyFirebaseIdToken(token);
}
