"use client";

const LIST_CACHE_KEY = "travelkin_destinations_list_v1";
const ITEM_CACHE_PREFIX = "travelkin_destination_v1_";
const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes

interface CacheEntry<T> {
  data: T;
  cachedAt: number;
}

let memoryListCache: CacheEntry<any[]> | null = null;
const memoryItemCache = new Map<string, CacheEntry<any>>();

function readSession<T>(key: string, ttlMs: number): CacheEntry<T> | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.cachedAt !== "number") return null;
    if (Date.now() - parsed.cachedAt > ttlMs) {
      window.sessionStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSession<T>(key: string, entry: CacheEntry<T>): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify(entry));
  } catch {
    // Ignore quota or privacy mode errors
  }
}

export function getCachedDestinationsList(ttlMs = DEFAULT_TTL_MS): any[] | null {
  if (memoryListCache && Date.now() - memoryListCache.cachedAt <= ttlMs) {
    return memoryListCache.data;
  }
  const sessionEntry = readSession<any[]>(LIST_CACHE_KEY, ttlMs);
  if (sessionEntry) {
    memoryListCache = sessionEntry;
    return sessionEntry.data;
  }
  return null;
}

export function setCachedDestinationsList(data: any[]): void {
  const entry: CacheEntry<any[]> = { data, cachedAt: Date.now() };
  memoryListCache = entry;
  writeSession(LIST_CACHE_KEY, entry);
  for (const item of data) {
    if (item?.id) {
      const itemEntry: CacheEntry<any> = { data: item, cachedAt: entry.cachedAt };
      memoryItemCache.set(item.id, itemEntry);
    }
  }
}

export function getCachedDestination(id: string, ttlMs = DEFAULT_TTL_MS): any | null {
  const mem = memoryItemCache.get(id);
  if (mem && Date.now() - mem.cachedAt <= ttlMs) {
    return mem.data;
  }
  const sessionEntry = readSession<any>(`${ITEM_CACHE_PREFIX}${id}`, ttlMs);
  if (sessionEntry) {
    memoryItemCache.set(id, sessionEntry);
    return sessionEntry.data;
  }
  return null;
}

export function setCachedDestination(id: string, data: any): void {
  const entry: CacheEntry<any> = { data, cachedAt: Date.now() };
  memoryItemCache.set(id, entry);
  writeSession(`${ITEM_CACHE_PREFIX}${id}`, entry);
}
