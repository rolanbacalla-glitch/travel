import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "@/lib/firebase";

export const DRIVE_SCOPES = [
  "https://www.googleapis.com/auth/drive.readonly",
  "https://www.googleapis.com/auth/drive.file",
] as const;

export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  webViewLink?: string;
}

// Strict in-memory token cache — never persisted to localStorage or sessionStorage.
let cachedDriveToken: string | null = null;
let authListenerBound = false;

function ensureAuthCleanupListener(): void {
  if (authListenerBound || typeof window === "undefined") return;
  authListenerBound = true;
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      cachedDriveToken = null;
    }
  });
}

export function getCachedDriveToken(): string | null {
  ensureAuthCleanupListener();
  return cachedDriveToken;
}

export function clearCachedDriveToken(): void {
  cachedDriveToken = null;
}

export async function connectGoogleDrive(): Promise<string> {
  ensureAuthCleanupListener();
  const provider = new GoogleAuthProvider();
  DRIVE_SCOPES.forEach((scope) => provider.addScope(scope));
  provider.setCustomParameters({ prompt: "consent select_account" });

  const result = await signInWithPopup(auth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  if (!credential?.accessToken) {
    throw new Error("Could not obtain Google Drive access. Please try signing in again.");
  }
  cachedDriveToken = credential.accessToken;
  return cachedDriveToken;
}

export class DriveAuthError extends Error {
  constructor(message = "Google Drive session expired. Please reconnect.") {
    super(message);
    this.name = "DriveAuthError";
  }
}

async function driveFetch(
  url: string,
  token: string,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers ?? {}),
    },
  });
  if (res.status === 401) {
    cachedDriveToken = null;
    throw new DriveAuthError();
  }
  return res;
}

export async function searchDriveRoadmapsAndPrds(
  token: string,
  customQuery?: string
): Promise<DriveFileSummary[]> {
  const safeTerm = (customQuery ?? "")
    .trim()
    .replace(/['\\]/g, "")
    .slice(0, 60);

  const nameFilter = safeTerm
    ? `name contains '${safeTerm}'`
    : `(name contains 'roadmap' or name contains 'Roadmap' or name contains 'PRD' or name contains 'prd' or name contains 'Travel Kin' or name contains 'travelkin' or name contains 'product')`;

  const q = encodeURIComponent(`trashed = false and ${nameFilter}`);
  const fields = encodeURIComponent(
    "files(id, name, mimeType, modifiedTime, webViewLink)"
  );
  const url = `https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=25&orderBy=modifiedTime%20desc&fields=${fields}`;

  const res = await driveFetch(url, token);
  if (!res.ok) {
    throw new Error(`Could not search Google Drive (${res.status}).`);
  }
  const data = (await res.json()) as { files?: DriveFileSummary[] };
  return Array.isArray(data.files) ? data.files : [];
}

export async function readDriveFileText(
  token: string,
  file: DriveFileSummary,
  maxChars = 3500
): Promise<string> {
  let url: string | null = null;
  if (file.mimeType === "application/vnd.google-apps.document") {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      file.id
    )}/export?mimeType=text/plain`;
  } else if (file.mimeType === "application/vnd.google-apps.spreadsheet") {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      file.id
    )}/export?mimeType=text/csv`;
  } else if (
    file.mimeType.startsWith("text/") ||
    file.mimeType === "application/json" ||
    file.name.toLowerCase().endsWith(".md")
  ) {
    url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      file.id
    )}?alt=media`;
  } else {
    return `(File type "${file.mimeType}" cannot be extracted as plain text automatically — linked above as reference.)`;
  }

  const res = await driveFetch(url, token);
  if (!res.ok) {
    return "(Could not read text content from this file — linked above as reference.)";
  }
  const raw = await res.text();
  const trimmed = raw.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars)}\n\n…(truncated — see full file in Google Drive)`;
}

export async function createPrdGoogleDoc(
  token: string,
  title: string,
  htmlContent: string
): Promise<DriveFileSummary> {
  const boundary = `travelkin-prd-${Date.now()}`;
  const metadata = {
    name: title,
    mimeType: "application/vnd.google-apps.document",
  };

  const body = [
    `--${boundary}`,
    "Content-Type: application/json; charset=UTF-8",
    "",
    JSON.stringify(metadata),
    `--${boundary}`,
    "Content-Type: text/html; charset=UTF-8",
    "",
    htmlContent,
    `--${boundary}--`,
  ].join("\r\n");

  const res = await driveFetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,modifiedTime,webViewLink",
    token,
    {
      method: "POST",
      headers: {
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `Could not create PRD document in Google Drive (${res.status})${
        errText ? `: ${errText.slice(0, 140)}` : "."
      }`
    );
  }
  return (await res.json()) as DriveFileSummary;
}

export async function updatePrdGoogleDoc(
  token: string,
  fileId: string,
  htmlContent: string
): Promise<DriveFileSummary> {
  const res = await driveFetch(
    `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(
      fileId
    )}?uploadType=media&fields=id,name,mimeType,modifiedTime,webViewLink`,
    token,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "text/html; charset=UTF-8",
      },
      body: htmlContent,
    }
  );

  if (!res.ok) {
    throw new Error(
      `Could not update the existing PRD document (${res.status}). You can save it as a new Google Doc instead.`
    );
  }
  return (await res.json()) as DriveFileSummary;
}
