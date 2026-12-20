import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { CURATED_HUB_IDS } from "@/lib/destinations/nearestHubs";

const requestSchema = z.object({
  query: z.string().trim().min(2, "Place name must be at least 2 characters.").max(80),
  localInsight: z.string().trim().max(500).optional(),
});

const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBuckets = new Map<string, number[]>();

const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 120;
const draftCache = new Map<string, { draft: Record<string, unknown>; expiresAt: number }>();

function normalizeCacheKey(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function getCachedDraft(key: string): Record<string, unknown> | null {
  const hit = draftCache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    draftCache.delete(key);
    return null;
  }
  return hit.draft;
}

function setCachedDraft(key: string, draft: Record<string, unknown>): void {
  if (!key) return;
  if (draftCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = draftCache.keys().next().value;
    if (oldestKey) draftCache.delete(oldestKey);
  }
  draftCache.set(key, { draft, expiresAt: Date.now() + CACHE_TTL_MS });
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const prev = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(key, prev);
    return true;
  }
  prev.push(now);
  rateBuckets.set(key, prev);
  return false;
}

const DRAFT_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Clean destination display name." },
    region: { type: "string", description: "Region or province, e.g. Visayas, Luzon, Mindanao." },
    tag: {
      type: "string",
      enum: ["islands", "mountains", "jungles", "cities"],
      description: "Primary Travel Kin category.",
    },
    vibe: { type: "string", description: "Short 2-4 word atmosphere description." },
    tagline: { type: "string", description: "Concise single-sentence hook (max 140 chars)." },
    description: { type: "string", description: "2-3 sentence solo-traveller overview." },
    idealStay: { type: "string", description: "Suggested stay length, e.g. 3 – 5 days." },
    bestMonths: { type: "string", description: "Dry or best season, e.g. Dec – May." },
    entryHub: { type: "string", description: "Nearest main airport or ferry port." },
    pace: { type: "string", description: "Short pacing label, e.g. Relaxed coastal base." },
    spendTier: {
      type: "string",
      enum: ["Budget-friendly", "Moderate", "Higher-end"],
      description: "Qualitative spend tier only. Never include currency figures or prices.",
    },
    landmarks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          area: { type: "string" },
          tip: { type: "string" },
        },
        required: ["name", "area", "tip"],
      },
    },
    activities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          format: { type: "string", enum: ["Great Solo", "Better with a Crew"] },
          summary: { type: "string" },
        },
        required: ["title", "format", "summary"],
      },
    },
    whereToStay: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          vibe: { type: "string" },
          summary: { type: "string" },
        },
        required: ["name", "vibe", "summary"],
      },
    },
    localFood: {
      type: "array",
      items: {
        type: "object",
        properties: {
          dish: { type: "string" },
          note: { type: "string" },
        },
        required: ["dish", "note"],
      },
    },
    nearestHubIds: {
      type: "array",
      items: {
        type: "string",
        enum: CURATED_HUB_IDS,
      },
      description:
        "1 to 2 closest curated Travel Kin destination IDs geographically or by ferry/flight gateway.",
    },
    logistics: {
      type: "object",
      properties: {
        gettingThere: { type: "string" },
        gettingAround: { type: "string" },
        connectivity: { type: "string" },
        cashAndAtms: { type: "string" },
        safetyNote: { type: "string" },
      },
      required: [
        "gettingThere",
        "gettingAround",
        "connectivity",
        "cashAndAtms",
        "safetyNote",
      ],
    },
  },
  required: [
    "title",
    "region",
    "tag",
    "vibe",
    "tagline",
    "description",
    "idealStay",
    "bestMonths",
    "entryHub",
    "pace",
    "spendTier",
    "landmarks",
    "activities",
    "whereToStay",
    "localFood",
    "nearestHubIds",
    "logistics",
  ],
};

export async function GET() {
  return NextResponse.json({
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    rateLimitPer5Min: RATE_MAX_REQUESTS,
  });
}

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown";

  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      {
        error: "rate_limited",
        message: "Too many draft requests. Please wait a few minutes before trying again.",
      },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "invalid_json", message: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "validation_error",
        message: parsed.error.issues[0]?.message || "Please enter a valid place name.",
      },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: "not_configured",
        message:
          "Live destination drafting is not configured yet. You can still submit this place and any local tips directly to the Admin Queue.",
      },
      { status: 503 }
    );
  }

  const { query, localInsight } = parsed.data;
  const cacheKey = normalizeCacheKey(query);
  const useCache = !localInsight && cacheKey.length >= 2;

  if (useCache) {
    const cachedDraft = getCachedDraft(cacheKey);
    if (cachedDraft) {
      return NextResponse.json({ draft: cachedDraft, cached: true });
    }
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const userPrompt = [
      `Create a practical, honest Travel Kin solo-travel draft guide for: "${query}".`,
      localInsight
        ? `A local contributor also shared this note to incorporate thoughtfully (do not repeat verbatim as verified fact if unconfirmed): "${localInsight}".`
        : "",
      `Choose 1-2 closest curated Travel Kin destination IDs for nearestHubIds from: ${CURATED_HUB_IDS.join(", ")}.`,
      "Keep all content concise, accurate, and grounded in real geography. Include 3-4 landmarks, 3-4 activities, 2 best areas to stay, and 2-3 local dishes.",
      "Do NOT include any currency figures, prices, £, $, or PHP daily budget ranges — only use the qualitative spendTier field.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      system_instruction:
        "You are a knowledgeable travel field-guide editor for Travel Kin, a solo travel community focused on the Philippines and Southeast Asia. Prioritize honest, practical solo-safety, landmarks, transport realities, and authentic local culture. Never invent fake prices, ratings, or review counts.",
      input: userPrompt,
      generation_config: { thinking_level: "low" },
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: DRAFT_RESPONSE_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      return NextResponse.json(
        {
          error: "empty_response",
          message: "Could not draft a guide for this query. Try a more specific place name.",
        },
        { status: 502 }
      );
    }

    const parsedDraft = JSON.parse(rawText) as Record<string, unknown>;
    const allowedSet = new Set(CURATED_HUB_IDS);
    const sanitizedHubs = Array.isArray(parsedDraft.nearestHubIds)
      ? parsedDraft.nearestHubIds
          .filter((id): id is string => typeof id === "string" && allowedSet.has(id))
          .slice(0, 2)
      : [];
    const draft = { ...parsedDraft, nearestHubIds: sanitizedHubs };

    if (useCache) {
      setCachedDraft(cacheKey, draft);
      const correctedTitle =
        typeof parsedDraft.title === "string" ? normalizeCacheKey(parsedDraft.title) : "";
      if (correctedTitle && correctedTitle.length >= 2 && correctedTitle !== cacheKey) {
        setCachedDraft(correctedTitle, draft);
      }
    }

    return NextResponse.json({ draft, cached: false });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("Destination draft generation error:", msg);

    if (msg.includes("429") || msg.includes("RESOURCE_EXHAUSTED")) {
      return NextResponse.json(
        {
          error: "quota_exceeded",
          message: "Drafting quota reached temporarily. You can still submit this place to the Admin Queue.",
        },
        { status: 429 }
      );
    }

    if (msg.includes("403") || msg.includes("PERMISSION_DENIED") || msg.includes("API_KEY_INVALID")) {
      return NextResponse.json(
        {
          error: "api_key_error",
          message: "The drafting service key is unavailable. Please check Settings > Secrets.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        error: "draft_failed",
        message: "Could not generate a draft preview right now. You can still submit this place to the Admin Queue.",
      },
      { status: 502 }
    );
  }
}
