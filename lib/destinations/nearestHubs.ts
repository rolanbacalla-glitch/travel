import { destinations } from "@/lib/data";
import {
  getDestinationFieldGuide,
  getDestinationSpendTier,
  type SpendTier,
} from "@/lib/data/destinationGuides";

export const CURATED_HUB_IDS = destinations
  .map((d) => d.id)
  .filter((id) => id !== "philippines");

export interface NearestHubMatch {
  id: string;
  title: string;
  region: string;
  tag: string;
  image: string;
  vibe: string;
  rating: number;
  spendTier: SpendTier;
  idealStay?: string;
  reason: string;
}

const REGION_ALIASES: Record<string, string[]> = {
  visayas: [
    "visayas",
    "cebu",
    "bohol",
    "siquijor",
    "negros",
    "dumaguete",
    "apo island",
    "dauin",
    "iloilo",
    "gigantes",
    "guimaras",
    "aklan",
    "panay",
    "leyte",
    "kalanggaman",
    "samar",
    "biliran",
    "bantayan",
    "malapascua",
    "camotes",
    "bacolod",
    "silay",
    "tagbilaran",
    "panglao",
    "boracay",
  ],
  palawan: [
    "palawan",
    "el nido",
    "coron",
    "calamian",
    "busuanga",
    "culion",
    "linapacan",
    "balabac",
    "port barton",
    "san vicente",
    "puerto princesa",
    "mimaropa",
  ],
  mindanao: [
    "mindanao",
    "siargao",
    "surigao",
    "hinatuan",
    "tinuy-an",
    "camiguin",
    "cagayan de oro",
    "cdo",
    "bukidnon",
    "davao",
    "samal",
    "mati",
    "dinagat",
    "caraga",
    "zamboanga",
    "dahican",
    "britania",
    "lake sebu",
  ],
  north_luzon: [
    "northern luzon",
    "batanes",
    "ilocos",
    "vigan",
    "pagudpud",
    "laoag",
    "la union",
    "elyu",
    "san juan",
    "cordillera",
    "sagada",
    "baguio",
    "banaue",
    "batad",
    "ifugao",
    "kalinga",
    "buscalan",
    "pulag",
    "mountain province",
    "cagayan",
    "benguet",
    "apayao",
    "isabela",
  ],
  luzon: [
    "luzon",
    "manila",
    "metro manila",
    "ncr",
    "bicol",
    "legazpi",
    "mayon",
    "albay",
    "donsol",
    "sorsogon",
    "caramoan",
    "catanduanes",
    "naga",
    "batangas",
    "tagaytay",
    "taal",
    "zambales",
    "pinatubo",
    "baler",
    "aurora",
    "quezon",
    "laguna",
    "cavite",
    "mindoro",
    "puerto galera",
    "romblon",
    "marinduque",
    "masbate",
    "pampanga",
    "clark",
    "subic",
    "bataan",
    "pangasinan",
    "hundred islands",
  ],
};

function detectRegionBuckets(text: string): Set<string> {
  const normalized = text.toLowerCase();
  const matched = new Set<string>();
  for (const [bucket, terms] of Object.entries(REGION_ALIASES)) {
    if (terms.some((term) => normalized.includes(term))) {
      matched.add(bucket);
    }
  }
  return matched;
}

function getHubRegionBucket(region: string, id: string): string {
  const combined = `${id} ${region}`.toLowerCase();
  if (combined.includes("palawan")) return "palawan";
  if (combined.includes("visayas")) return "visayas";
  if (combined.includes("mindanao")) return "mindanao";
  if (
    combined.includes("northern luzon") ||
    combined.includes("mountain province") ||
    combined.includes("ilocos") ||
    combined.includes("batanes") ||
    combined.includes("sagada") ||
    combined.includes("vigan")
  ) {
    return "north_luzon";
  }
  return "luzon";
}

export function findNearestCuratedHubs(params: {
  query: string;
  region?: string;
  entryHub?: string;
  tag?: string;
  draftNearestIds?: string[];
  limitCount?: number;
}): NearestHubMatch[] {
  const limitCount = params.limitCount ?? 2;
  const combinedText = [params.query, params.region, params.entryHub]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  const queryBuckets = detectRegionBuckets(combinedText);
  const queryNormalized = params.query.trim().toLowerCase();
  const suggestedIds = new Set(
    (params.draftNearestIds ?? []).map((id) => id.trim().toLowerCase())
  );

  const candidates = destinations.filter((d) => d.id !== "philippines");

  const scored = candidates
    .filter((d) => d.id.toLowerCase() !== queryNormalized && d.title.toLowerCase() !== queryNormalized)
    .map((dest) => {
      let score = 0;
      let reason = "Popular curated hub";
      const hubTitleLower = dest.title.toLowerCase();
      const hubKey = dest.id.replace(/-/g, " ");
      const hubBucket = getHubRegionBucket(dest.region, dest.id);

      if (suggestedIds.has(dest.id)) {
        score += 100;
        reason = "Closest curated Travel Kin hub";
      }

      if (
        params.entryHub &&
        (params.entryHub.toLowerCase().includes(hubKey) ||
          params.entryHub.toLowerCase().includes(hubTitleLower.split(/[&,]/)[0].trim()))
      ) {
        score += 65;
        reason = "Main gateway nearby";
      }

      if (queryBuckets.has(hubBucket)) {
        score += 40;
        if (reason === "Popular curated hub") {
          reason = `Nearby in ${dest.region}`;
        }
      }

      if (params.tag && dest.tag.toLowerCase() === params.tag.toLowerCase()) {
        score += 12;
        if (reason === "Popular curated hub") {
          reason = `Similar ${dest.tag} vibe`;
        }
      }

      score += (dest.rating ?? 4.5) * 2;

      return { dest, score, reason };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limitCount).map(({ dest, reason }) => ({
    id: dest.id,
    title: dest.title,
    region: dest.region,
    tag: dest.tag,
    image: dest.image,
    vibe: dest.vibe,
    rating: dest.rating,
    spendTier: getDestinationSpendTier(dest.id),
    idealStay: getDestinationFieldGuide(dest.id)?.idealStay,
    reason,
  }));
}
