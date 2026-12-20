import type { User } from "firebase/auth";
import type { EmergencyContact } from "@/lib/safety/deviceSafety";
import type { SOSLocationFix } from "@/lib/stores/useMessages";

export interface DispatchGatewayStatus {
  configured: boolean;
  providers: {
    twilio: boolean;
    semaphore: boolean;
  };
  maxRecipients?: number;
  rateLimitPer5Min?: number;
}

export interface DispatchRecipientResult {
  name: string;
  provider: "twilio" | "semaphore";
  ok: boolean;
  error?: string;
}

export interface DispatchResponse {
  status: "sent" | "partial" | "failed" | "not_configured" | "error";
  configured: boolean;
  sentCount?: number;
  totalCount?: number;
  message?: string;
  error?: string;
  results?: DispatchRecipientResult[];
}

export async function fetchDispatchStatus(): Promise<DispatchGatewayStatus> {
  try {
    const res = await fetch("/api/sos/dispatch", {
      method: "GET",
      cache: "no-store",
    });
    if (!res.ok) {
      return { configured: false, providers: { twilio: false, semaphore: false } };
    }
    return (await res.json()) as DispatchGatewayStatus;
  } catch {
    return { configured: false, providers: { twilio: false, semaphore: false } };
  }
}

export async function sendCloudSmsAlert(params: {
  user: User;
  mode: "sos" | "quiet_share" | "overdue" | "test";
  displayName: string;
  note?: string;
  destination?: string;
  liveUrl?: string | null;
  location?: SOSLocationFix | null;
  recipients: EmergencyContact[];
}): Promise<DispatchResponse> {
  if (params.recipients.length === 0) {
    return {
      status: "error",
      configured: false,
      error: "Add at least one emergency contact before sending a cloud SMS alert.",
    };
  }

  let idToken: string;
  try {
    idToken = await params.user.getIdToken();
  } catch {
    return {
      status: "error",
      configured: false,
      error: "Could not verify your sign-in session. Please sign in again.",
    };
  }

  try {
    const res = await fetch("/api/sos/dispatch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        mode: params.mode,
        displayName: params.displayName,
        note: params.note ?? "",
        ...(params.destination ? { destination: params.destination } : {}),
        ...(params.liveUrl ? { liveUrl: params.liveUrl } : {}),
        location: params.location
          ? {
              lat: params.location.lat,
              lng: params.location.lng,
              accuracy: params.location.accuracy,
            }
          : null,
        recipients: params.recipients.slice(0, 5).map((r) => ({
          name: r.name,
          phone: r.phone,
        })),
      }),
    });

    const data = (await res.json()) as DispatchResponse;
    if (!res.ok) {
      return {
        status: "error",
        configured: false,
        error: data.error || `Request failed (${res.status}).`,
      };
    }
    return data;
  } catch {
    return {
      status: "error",
      configured: false,
      error: "Network error reaching SMS gateway. Use your phone's direct SMS button instead.",
    };
  }
}
