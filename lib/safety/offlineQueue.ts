import type {
  SafetyCheckinStatus,
  SosBeaconRecord,
  SosBeaconStatus,
} from "@/lib/safety/cloudSafety";

const SYNC_QUEUE_KEY = "travelkin-safety-sync-queue-v1";
const TIMER_PREFILL_KEY = "travelkin-timer-prefill-v1";

export type CheckinVenueMode = "en_route" | "dead_zone";

export interface TimerPrefill {
  destination: string;
  mode: CheckinVenueMode;
  minutes: number;
  graceMinutes: number;
  createdAt: number;
}

export type QueuedSafetyAction =
  | {
      id: string;
      kind: "update_beacon";
      token: string;
      status: SosBeaconStatus;
      note?: string;
      expectedAt?: string;
      queuedAt: string;
    }
  | {
      id: string;
      kind: "update_checkin";
      uid: string;
      checkinId: string;
      status: SafetyCheckinStatus;
      note?: string;
      expectedAt?: string;
      queuedAt: string;
    };

export interface DeadZoneMeta {
  isDeadZone: boolean;
  graceMinutes: number;
  batteryPct: number | null;
}

export type DerivedBeaconPhase =
  | "active"
  | "quiet_share"
  | "in_venue"
  | "en_route"
  | "grace_window"
  | "overdue"
  | "resolved";

export function formatDeadZoneBeaconNote(params: {
  baseNote: string;
  graceMinutes: number;
  batteryPct?: number | null;
}): string {
  const parts = [
    params.baseNote.trim() || "Low/no signal expected underground",
    `Buffer: +${Math.max(0, Math.min(120, Math.round(params.graceMinutes)))}m`,
  ];
  if (typeof params.batteryPct === "number" && !Number.isNaN(params.batteryPct)) {
    parts.push(`Battery: ${Math.max(0, Math.min(100, Math.round(params.batteryPct)))}%`);
  }
  parts.push("Last synced above ground");
  return parts.join(" · ").slice(0, 280);
}

export function parseDeadZoneMeta(note?: string): DeadZoneMeta {
  const text = (note ?? "").trim();
  const isDeadZone =
    /low\/no signal|underground|dead[- ]zone|expected offline/i.test(text);
  const bufferMatch = text.match(/Buffer:\s*\+(\d{1,3})m/i);
  const batteryMatch = text.match(/Battery:\s*(\d{1,3})%/i);

  const graceMinutes = bufferMatch
    ? Math.max(0, Math.min(120, Number(bufferMatch[1])))
    : isDeadZone
    ? 20
    : 0;
  const batteryPct = batteryMatch
    ? Math.max(0, Math.min(100, Number(batteryMatch[1])))
    : null;

  return { isDeadZone, graceMinutes, batteryPct };
}

export function deriveBeaconDisplayState(
  beacon: SosBeaconRecord,
  nowMs: number
): {
  phase: DerivedBeaconPhase;
  meta: DeadZoneMeta;
  expectedMs: number | null;
  graceEndsMs: number | null;
} {
  const meta = parseDeadZoneMeta(beacon.note);
  const expectedMs = beacon.expectedAt ? Date.parse(beacon.expectedAt) : NaN;
  const validExpectedMs = Number.isFinite(expectedMs) ? expectedMs : null;
  const graceEndsMs =
    validExpectedMs !== null ? validExpectedMs + meta.graceMinutes * 60 * 1000 : null;

  if (beacon.status === "resolved") {
    return { phase: "resolved", meta, expectedMs: validExpectedMs, graceEndsMs };
  }
  if (beacon.status === "active") {
    return { phase: "active", meta, expectedMs: validExpectedMs, graceEndsMs };
  }
  if (beacon.status === "quiet_share") {
    return { phase: "quiet_share", meta, expectedMs: validExpectedMs, graceEndsMs };
  }
  if (beacon.status === "overdue") {
    // Still honor grace window if viewer sees a client write that fired before buffer ended
    if (meta.isDeadZone && graceEndsMs !== null && nowMs < graceEndsMs) {
      return {
        phase: nowMs < (validExpectedMs ?? graceEndsMs) ? "in_venue" : "grace_window",
        meta,
        expectedMs: validExpectedMs,
        graceEndsMs,
      };
    }
    return { phase: "overdue", meta, expectedMs: validExpectedMs, graceEndsMs };
  }

  // arrival_timer: derive live phase directly from expectedAt + buffer even if user is offline
  if (validExpectedMs !== null) {
    if (nowMs < validExpectedMs) {
      return {
        phase: meta.isDeadZone ? "in_venue" : "en_route",
        meta,
        expectedMs: validExpectedMs,
        graceEndsMs,
      };
    }
    if (meta.isDeadZone && graceEndsMs !== null && nowMs < graceEndsMs) {
      return {
        phase: "grace_window",
        meta,
        expectedMs: validExpectedMs,
        graceEndsMs,
      };
    }
    return {
      phase: "overdue",
      meta,
      expectedMs: validExpectedMs,
      graceEndsMs,
    };
  }

  return {
    phase: meta.isDeadZone ? "in_venue" : "en_route",
    meta,
    expectedMs: null,
    graceEndsMs: null,
  };
}

export async function readDeviceBatteryPct(): Promise<number | null> {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & {
    getBattery?: () => Promise<{ level: number }>;
  };
  if (typeof nav.getBattery !== "function") return null;
  try {
    const battery = await nav.getBattery();
    if (typeof battery?.level === "number" && Number.isFinite(battery.level)) {
      return Math.max(0, Math.min(100, Math.round(battery.level * 100)));
    }
    return null;
  } catch {
    return null;
  }
}

export function loadSafetySyncQueue(): QueuedSafetyAction[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(SYNC_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QueuedSafetyAction[]) : [];
  } catch {
    return [];
  }
}

function saveSafetySyncQueue(queue: QueuedSafetyAction[]): void {
  if (typeof window === "undefined") return;
  try {
    if (queue.length === 0) {
      localStorage.removeItem(SYNC_QUEUE_KEY);
    } else {
      localStorage.setItem(SYNC_QUEUE_KEY, JSON.stringify(queue.slice(-30)));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export type QueuedSafetyActionInput =
  | Omit<Extract<QueuedSafetyAction, { kind: "update_beacon" }>, "id" | "queuedAt">
  | Omit<Extract<QueuedSafetyAction, { kind: "update_checkin" }>, "id" | "queuedAt">;

export function enqueueSafetySync(action: QueuedSafetyActionInput): number {
  const existing = loadSafetySyncQueue();
  const next: QueuedSafetyAction = {
    ...action,
    id: `sync-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    queuedAt: new Date().toISOString(),
  } as QueuedSafetyAction;
  const updated = [...existing, next];
  saveSafetySyncQueue(updated);
  return updated.length;
}

export function getPendingSafetySyncCount(): number {
  return loadSafetySyncQueue().length;
}

export async function flushSafetySyncQueue(handlers: {
  applyBeacon: (action: Extract<QueuedSafetyAction, { kind: "update_beacon" }>) => Promise<void>;
  applyCheckin: (action: Extract<QueuedSafetyAction, { kind: "update_checkin" }>) => Promise<void>;
}): Promise<{ flushed: number; remaining: number }> {
  const queue = loadSafetySyncQueue();
  if (queue.length === 0) return { flushed: 0, remaining: 0 };

  const remaining: QueuedSafetyAction[] = [];
  let flushed = 0;

  for (let i = 0; i < queue.length; i++) {
    const item = queue[i];
    try {
      if (item.kind === "update_beacon") {
        await handlers.applyBeacon(item);
      } else {
        await handlers.applyCheckin(item);
      }
      flushed += 1;
    } catch {
      // Stop on first transient network failure so actions replay in order
      remaining.push(...queue.slice(i));
      break;
    }
  }

  saveSafetySyncQueue(remaining);
  return { flushed, remaining: remaining.length };
}

export function saveTimerPrefill(prefill: Omit<TimerPrefill, "createdAt">): void {
  if (typeof window === "undefined") return;
  try {
    const payload: TimerPrefill = { ...prefill, createdAt: Date.now() };
    localStorage.setItem(TIMER_PREFILL_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
}

export function consumeTimerPrefill(): TimerPrefill | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(TIMER_PREFILL_KEY);
    if (!raw) return null;
    localStorage.removeItem(TIMER_PREFILL_KEY);
    const parsed = JSON.parse(raw) as TimerPrefill;
    if (!parsed || typeof parsed.destination !== "string") return null;
    // Expire stale prefill after 15 minutes
    if (Date.now() - parsed.createdAt > 15 * 60 * 1000) return null;
    return parsed;
  } catch {
    return null;
  }
}
