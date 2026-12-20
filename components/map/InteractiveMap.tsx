"use client";

/**
 * InteractiveMap — Keyless Real-time Safety Heatmap powered by Leaflet + CARTO/OSM tiles.
 * - Uses static top-level Leaflet + CSS imports (parent imports with dynamic(..., { ssr: false })).
 * - Renders multi-ring radial safety heatmap zones (Verified Safe Spaces + Recent Safety Reports)
 *   alongside interactive SafeZone, Solo Kin, and Safety Report markers.
 * - Includes working Locate Me and Layer Filter controls.
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Shield, Users, AlertTriangle, Navigation, Filter, CheckCircle2, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { captureDeviceLocation } from "@/lib/safety/deviceSafety";
import { subscribeSafetyPins, type SafetyPinRecord } from "@/lib/safety/safetyPins";
import type { SOSLocationFix } from "@/lib/stores/useMessages";

/* ─── Types ─────────────────────────────────────────────────────────────── */

interface SafeZonePin {
  id: string;
  type: "safezone";
  lat: number;
  lng: number;
  name: string;
  desc: string;
  safetyScore: number;
  radius: number;
}

interface KinPin {
  id: string;
  type: "kin";
  lat: number;
  lng: number;
  name: string;
  vibe: string;
  status: "online" | "away" | "offline";
}

interface SafetyReportPin {
  id: string;
  type: "report";
  lat: number;
  lng: number;
  name: string;
  desc: string;
  reportedAgo: string;
  radius: number;
}

type Pin = SafetyPinRecord;
type LayerFilter = "all" | "safezone" | "report";

// Default initial viewport only (Siargao safety map) — never used as the user's GPS position
const DEFAULT_MAP_CENTER: [number, number] = [9.7945, 126.1585];

/* ─── InfoCard ───────────────────────────────────────────────────────────── */

function InfoCard({ pin, onClose }: { pin: Pin; onClose: () => void }) {
  const [actionAck, setActionAck] = useState(false);

  useEffect(() => {
    setActionAck(false);
  }, [pin.id]);

  const badgeBg = pin.type === "safezone" ? "bg-ocean" : "bg-red-500";
  const subtitle = pin.type === "safezone" ? "Verified SafeZone" : "Safety Advisory";

  return (
    <motion.div
      key={pin.id}
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.97 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      className="absolute bottom-20 left-1/2 -translate-x-1/2 z-[9999] w-72
                 bg-white rounded-2xl shadow-2xl border border-slate/10 p-5 flex flex-col gap-3"
    >
      <button
        onClick={onClose}
        className="absolute top-3 right-3 text-slate/65 hover:text-slate transition-colors"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>

      <div className="flex items-center gap-3 pr-4">
        <div className={cn("p-2.5 rounded-xl text-white shadow-sm shrink-0", badgeBg)}>
          {pin.type === "safezone" ? (
            <Shield className="w-4 h-4" />
          ) : (
            <AlertTriangle className="w-4 h-4" />
          )}
        </div>
        <div>
          <h5 className="font-bold text-slate text-sm leading-tight">{pin.name}</h5>
          <p className="text-xs text-slate/65 uppercase font-bold tracking-widest mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      <p className="text-xs text-slate/70 leading-relaxed">{pin.desc}</p>

      {pin.type === "safezone" && typeof pin.safetyScore === "number" && (
        <div className="flex items-center justify-between pt-2 border-t border-slate/5">
          <span className="text-xs uppercase font-bold text-slate/65">Safety Score</span>
          <span className="text-xs font-bold text-green-600">{pin.safetyScore}/10</span>
        </div>
      )}

      <button
        onClick={() => setActionAck(true)}
        className={cn(
          "w-full py-2.5 rounded-lg text-xs uppercase font-bold tracking-wide transition-all flex items-center justify-center gap-1.5",
          actionAck
            ? "bg-green-500 text-white"
            : pin.type === "safezone"
              ? "bg-ocean/10 text-ocean hover:bg-ocean hover:text-white"
              : "bg-red-50 text-red-600 hover:bg-red-500 hover:text-white"
        )}
      >
        {actionAck ? (
          <>
            <CheckCircle2 className="w-3.5 h-3.5" />
            {pin.type === "safezone" ? "SafeZone Noted" : "Advisory Acknowledged"}
          </>
        ) : pin.type === "safezone" ? (
          "Note SafeZone"
        ) : (
          "Acknowledge Advisory"
        )}
      </button>
    </motion.div>
  );
}

/* ─── Main ───────────────────────────────────────────────────────────────── */

interface InteractiveMapProps {
  userLocation?: SOSLocationFix | null;
  onLocationCaptured?: (fix: SOSLocationFix) => void;
}

export default function InteractiveMap({
  userLocation = null,
  onLocationCaptured,
}: InteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.CircleMarker | null>(null);
  const userAccuracyRef = useRef<L.Circle | null>(null);

  const [ready, setReady] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layerFilter, setLayerFilter] = useState<LayerFilter>("all");
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [pins, setPins] = useState<Pin[]>([]);
  const [liveFix, setLiveFix] = useState<SOSLocationFix | null>(userLocation);

  useEffect(() => {
    const unsub = subscribeSafetyPins(setPins, () => setPins([]));
    return () => unsub();
  }, []);

  const selectedPin = pins.find((p) => p.id === selectedId) ?? null;

  const drawUserFix = useCallback((fix: SOSLocationFix, fly: boolean) => {
    const map = mapRef.current;
    if (!map) return;

    const coords: [number, number] = [fix.lat, fix.lng];
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }
    if (userAccuracyRef.current) {
      userAccuracyRef.current.remove();
    }

    if (fix.accuracy > 0 && fix.accuracy <= 50000) {
      userAccuracyRef.current = L.circle(coords, {
        radius: fix.accuracy,
        color: "#0EA5E9",
        weight: 1.5,
        opacity: 0.45,
        fillColor: "#0EA5E9",
        fillOpacity: 0.12,
        interactive: false,
      }).addTo(map);
    }

    userMarkerRef.current = L.circleMarker(coords, {
      radius: 8,
      color: "#ffffff",
      weight: 3,
      fillColor: "#0EA5E9",
      fillOpacity: 1,
    })
      .addTo(map)
      .bindTooltip(
        `Your GPS · ${fix.lat}, ${fix.lng} (±${fix.accuracy}m)`,
        { direction: "top", offset: [0, -8] }
      );

    if (fly) {
      const targetZoom = fix.accuracy <= 250 ? 15 : fix.accuracy <= 2000 ? 13 : 11;
      map.flyTo(coords, targetZoom, { duration: 0.85 });
      userMarkerRef.current.openTooltip();
    }
  }, []);

  // 1. Initialise Leaflet Map synchronously
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    // Fix default marker icon asset paths in webpack/Next.js
    // eslint-disable-next-line
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
      iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
      shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
    });

    const map = L.map(containerRef.current, {
      center: DEFAULT_MAP_CENTER,
      zoom: 13.5,
      zoomControl: false,
    });

    // OpenStreetMap standard tiles — 100% free, no API key required
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;

    // Click map background to deselect
    map.on("click", () => setSelectedId(null));

    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      if (containerRef.current && containerRef.current.offsetWidth > 0) {
        map.invalidateSize();
        setReady(true);
      }
    });
    ro.observe(containerRef.current);

    requestAnimationFrame(() => {
      map.invalidateSize();
      setReady(true);
    });

    return () => {
      ro.disconnect();
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layerGroupRef.current = null;
      userMarkerRef.current = null;
      userAccuracyRef.current = null;
    };
  }, []);

  // Keep map GPS pin synced when SafetyDashboard captures or updates location
  useEffect(() => {
    if (!userLocation) return;
    setLiveFix(userLocation);
    if (ready) {
      drawUserFix(userLocation, false);
    }
  }, [userLocation, ready, drawUserFix]);

  // 2. Render live safety pins from Firestore whenever pins or filter changes
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    const visiblePins = pins.filter((pin) =>
      layerFilter === "all" ? true : pin.type === layerFilter
    );

    visiblePins.forEach((pin) => {
      const isSafe = pin.type === "safezone";
      const baseColor = isSafe ? "#22C55E" : "#EF4444";

      L.circle([pin.lat, pin.lng], {
        radius: pin.radius,
        color: baseColor,
        weight: 1,
        opacity: 0.25,
        fillColor: baseColor,
        fillOpacity: 0.1,
        interactive: false,
      }).addTo(layerGroup);

      L.circle([pin.lat, pin.lng], {
        radius: pin.radius * 0.62,
        color: baseColor,
        weight: 0,
        fillColor: baseColor,
        fillOpacity: 0.16,
        interactive: false,
      }).addTo(layerGroup);

      L.circle([pin.lat, pin.lng], {
        radius: pin.radius * 0.3,
        color: baseColor,
        weight: 1.5,
        opacity: 0.45,
        fillColor: baseColor,
        fillOpacity: 0.24,
      })
        .addTo(layerGroup)
        .on("click", (e: any) => {
          e?.originalEvent?.stopPropagation?.();
          setSelectedId((prev) => (prev === pin.id ? null : pin.id));
        });

      const bg = isSafe ? "#2563EB" : "#EF4444";
      const pulseGlow = isSafe
        ? "box-shadow:0 0 0 6px rgba(34,197,94,0.22), 0 4px 14px rgba(0,0,0,0.22);"
        : "box-shadow:0 0 0 6px rgba(239,68,68,0.25), 0 4px 14px rgba(0,0,0,0.22);";

      const svg = isSafe
        ? `<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z'/></svg>`
        : `<svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'><path d='m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z'/><path d='M12 9v4'/><path d='M12 17h.01'/></svg>`;

      const icon = L.divIcon({
        html: `<div style="background:${bg};border:2.5px solid white;border-radius:10px;width:38px;height:38px;display:flex;align-items:center;justify-content:center;${pulseGlow}cursor:pointer;transition:transform 0.15s ease;">${svg}</div>`,
        className: "",
        iconSize: [38, 38],
        iconAnchor: [19, 38],
      });

      L.marker([pin.lat, pin.lng], { icon })
        .addTo(layerGroup)
        .on("click", (e: any) => {
          e?.originalEvent?.stopPropagation?.();
          setSelectedId((prev) => (prev === pin.id ? null : pin.id));
        });
    });
  }, [layerFilter, pins]);

  const handleLocateMe = async () => {
    if (!mapRef.current || locating) return;
    setLocating(true);
    setGpsError(null);
    try {
      const fix = await captureDeviceLocation(10000);
      setLiveFix(fix);
      onLocationCaptured?.(fix);
      drawUserFix(fix, true);
    } catch (err) {
      setGpsError(
        err instanceof Error
          ? err.message
          : "Could not read your device GPS position."
      );
    } finally {
      setLocating(false);
    }
  };

  const handleCycleFilter = () => {
    setSelectedId(null);
    setLayerFilter((prev) =>
      prev === "all" ? "safezone" : prev === "safezone" ? "report" : "all"
    );
  };

  const filterLabel =
    layerFilter === "all"
      ? "All Safety Layers"
      : layerFilter === "safezone"
        ? "SafeZones Only"
        : "Advisories Only";

  return (
    <div className="w-full h-[600px] rounded-2xl overflow-hidden shadow-2xl relative border border-slate/5 bg-slate/5">
      {/* Leaflet renders into this div */}
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Skeleton while loading */}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none bg-slate/5">
          <p className="text-slate/65 font-bold uppercase tracking-widest italic text-sm animate-pulse">
            Initialising Maps Engine...
          </p>
        </div>
      )}

      {/* Top-Left: Honest Map Status */}
      <div className="absolute top-6 left-6 z-[500] max-w-[260px]">
        <div className="px-4 py-3 bg-white/95 backdrop-blur-xl border border-slate/10 rounded-2xl shadow-lg text-xs space-y-0.5">
          <p className="font-bold text-slate leading-tight">
            {liveFix ? "Your Device GPS Ready" : "Live Safety Map"}
          </p>
          <p className="text-slate/65 font-medium tabular-nums leading-snug">
            {liveFix
              ? `${liveFix.lat}, ${liveFix.lng} (±${liveFix.accuracy}m)`
              : pins.length === 0
              ? "No published pins yet · Tap Locate Me for GPS"
              : "Tap Locate Me to pin your real position"}
          </p>
        </div>
        {gpsError && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl shadow-md text-[11px] font-semibold text-amber-950 flex items-start gap-2">
            <span className="leading-snug flex-1">{gpsError}</span>
            <button
              type="button"
              onClick={() => setGpsError(null)}
              aria-label="Dismiss GPS error"
              className="text-amber-800 hover:text-amber-950 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Top-Right: Zone Legend */}
      <div className="absolute top-6 right-6 z-[500] max-w-[210px] hidden sm:block">
        <div className="p-4 bg-white/90 backdrop-blur-md rounded-3xl shadow-xl border border-slate/5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate/65">
              Zone Legend
            </h4>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate/5 text-slate/65">
              {pins.length > 0 ? "Live" : "Empty"}
            </span>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-ocean shrink-0" />
              <span className="text-xs font-bold text-slate/70 leading-tight">
                Verified SafeZone
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0" />
              <span className="text-xs font-bold text-slate/70 leading-tight">
                Safety Advisory
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-sky-500 shrink-0" />
              <span className="text-xs font-bold text-slate/70 leading-tight">
                Your Device GPS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom-Left: Active Layer Mode Badge */}
      <div className="absolute bottom-6 left-6 z-[500] flex items-center gap-2">
        <button
          onClick={handleCycleFilter}
          className="flex items-center gap-2 px-3.5 py-2 bg-white/90 backdrop-blur-md rounded-full shadow-lg border border-white/20 hover:bg-white transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-bold uppercase text-slate/70 tracking-wider">
            {filterLabel}
          </span>
        </button>
      </div>

      {/* Bottom-Right Controls: Locate Me + Filter */}
      <div className="absolute bottom-12 right-6 z-[500] flex flex-col gap-3">
        <button
          onClick={handleLocateMe}
          title="Locate Me"
          aria-label="Locate Me"
          className={cn(
            "p-4 bg-white/90 backdrop-blur-md rounded-2xl shadow-xl text-slate hover:bg-white active:scale-90 transition-all border border-slate/5",
            locating && "text-ocean ring-2 ring-ocean/30"
          )}
        >
          <Navigation className="w-5 h-5" />
        </button>
        <button
          onClick={handleCycleFilter}
          title={`Filter Map (${filterLabel})`}
          aria-label="Filter Map Layers"
          className={cn(
            "p-4 backdrop-blur-md rounded-2xl shadow-xl active:scale-90 transition-all border border-slate/5",
            layerFilter !== "all"
              ? "bg-slate text-white"
              : "bg-white/90 text-slate hover:bg-white"
          )}
        >
          <Filter className="w-5 h-5" />
        </button>
      </div>

      {/* Attribution */}
      <div className="absolute bottom-3 right-6 z-[500] pointer-events-none">
        <span className="text-xs font-bold text-slate/65 uppercase tracking-widest bg-white/80 backdrop-blur px-2.5 py-1 rounded-full">
          Leaflet · OpenStreetMap
        </span>
      </div>

      {/* InfoCard */}
      <AnimatePresence>
        {selectedPin && (
          <InfoCard pin={selectedPin} onClose={() => setSelectedId(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
