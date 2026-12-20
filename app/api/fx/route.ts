import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPPORTED = ["GBP", "EUR", "USD", "PHP", "THB", "VND", "IDR", "MYR"] as const;
type CurrencyCode = (typeof SUPPORTED)[number];

const FALLBACK_RATES: Record<CurrencyCode, number> = {
  GBP: 1,
  EUR: 1.19,
  USD: 1.27,
  PHP: 74,
  THB: 44,
  VND: 32000,
  IDR: 20200,
  MYR: 5.7,
};

interface CachedFx {
  rates: Record<CurrencyCode, number>;
  updatedAt: string;
  fetchedAtMs: number;
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
let cached: CachedFx | null = null;

export async function GET() {
  const now = Date.now();
  if (cached && now - cached.fetchedAtMs < CACHE_TTL_MS) {
    return NextResponse.json({
      base: "GBP",
      rates: cached.rates,
      updatedAt: cached.updatedAt,
      source: "live",
    });
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/GBP", {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`FX upstream HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };

    if (data.result !== "success" || !data.rates) {
      throw new Error("Unexpected FX response payload");
    }

    const nextRates = {} as Record<CurrencyCode, number>;
    for (const code of SUPPORTED) {
      const value = data.rates[code];
      nextRates[code] =
        typeof value === "number" && Number.isFinite(value) && value > 0
          ? value
          : FALLBACK_RATES[code];
    }

    const updatedAt = data.time_last_update_utc || new Date().toISOString();
    cached = {
      rates: nextRates,
      updatedAt,
      fetchedAtMs: now,
    };

    return NextResponse.json({
      base: "GBP",
      rates: nextRates,
      updatedAt,
      source: "live",
    });
  } catch {
    clearTimeout(timer);
    return NextResponse.json({
      base: "GBP",
      rates: cached?.rates ?? FALLBACK_RATES,
      updatedAt: cached?.updatedAt ?? null,
      source: cached ? "cached" : "fallback",
    });
  }
}
