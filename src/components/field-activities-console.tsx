import { useMemo, useState, useEffect } from "react";
import { resolveAssetUrl } from "@/lib/storage-service";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  Wrench,
} from "lucide-react";

export interface FieldActivityRecord {
  id: string;
  year?: string;
  date?: string;
  category?: string;
  title?: string;
  location?: string;
  coordinates?: string;
  description?: string;
  gear?: string[];
  images?: any[];
}

interface FieldActivitiesConsoleProps {
  activities: FieldActivityRecord[];
  onOpenDetail?: (item: FieldActivityRecord) => void;
}

const COASTAL_COORDS: Array<{ match: RegExp; lat: number; lng: number; label: string }> = [
  { match: /kasimedu/i, lat: 13.124, lng: 80.295, label: "Kasimedu" },
  { match: /chennai/i, lat: 13.06, lng: 80.28, label: "Chennai" },
  { match: /kovalam/i, lat: 12.79, lng: 80.25, label: "Kovalam" },
  { match: /chengalpattu/i, lat: 12.69, lng: 80.18, label: "Chengalpattu" },
  { match: /mahabalipuram/i, lat: 12.62, lng: 80.19, label: "Mahabalipuram" },
  { match: /kalpakkam/i, lat: 12.56, lng: 80.17, label: "Kalpakkam" },
  { match: /pondicherry|puducherry/i, lat: 11.93, lng: 79.83, label: "Puducherry" },
  { match: /cuddalore/i, lat: 11.75, lng: 79.77, label: "Cuddalore" },
  { match: /poompuhar/i, lat: 11.14, lng: 79.85, label: "Poompuhar" },
  { match: /akalmadam|rameswaram|ramanathapuram/i, lat: 9.28, lng: 79.22, label: "Akalmadam" },
  { match: /sippikulam|tuticorin|thoothukudi/i, lat: 8.99, lng: 78.25, label: "Sippikulam" },
];

function getActivityCoords(fa: FieldActivityRecord): { lat: number; lng: number; label: string } {
  const hay = `${fa.location || ""} ${fa.title || ""} ${fa.description || ""}`;
  for (const c of COASTAL_COORDS) {
    if (c.match.test(hay)) return { lat: c.lat, lng: c.lng, label: c.label };
  }
  return { lat: 12.62, lng: 80.19, label: fa.location || "Tamil Nadu Coast" };
}

// Web Mercator projection at zoom 7 (256px tiles)
// Covers Tamil Nadu & Puducherry coast: lat ~8.4..13.5, lng ~77.5..80.8
const MAP_ZOOM = 7;
const TILE_SIZE = 256;
// Tile range for Tamil Nadu coast at zoom 7: x = 91..93, y = 59..61 (3x3 square = 768x768)
const TILE_X_MIN = 91;
const TILE_X_MAX = 93;
const TILE_Y_MIN = 59;
const TILE_Y_MAX = 61;

function latLngToWorldPx(lat: number, lng: number, zoom: number): { x: number; y: number } {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const sinLat = Math.sin((lat * Math.PI) / 180);
  const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
  return { x, y };
}

function projectToMapPercent(lat: number, lng: number): { leftPct: number; topPct: number } {
  const totalW = (TILE_X_MAX - TILE_X_MIN + 1) * TILE_SIZE;
  const totalH = (TILE_Y_MAX - TILE_Y_MIN + 1) * TILE_SIZE;
  const originX = TILE_X_MIN * TILE_SIZE;
  const originY = TILE_Y_MIN * TILE_SIZE;
  const pt = latLngToWorldPx(lat, lng, MAP_ZOOM);
  return {
    leftPct: ((pt.x - originX) / totalW) * 100,
    topPct: ((pt.y - originY) / totalH) * 100,
  };
}

const YEAR_NODES = [
  { key: "All", label: "All" },
  { key: "2017", label: "2017" },
  { key: "2018", label: "2018" },
  { key: "2019", label: "2019" },
  { key: "2020-21", label: "2020–21" },
  { key: "2022", label: "2022" },
  { key: "2023", label: "2023" },
  { key: "2025", label: "2025" },
  { key: "Undated", label: "Undated" },
];

function matchesYearNode(fa: FieldActivityRecord, yearKey: string): boolean {
  if (yearKey === "All") return true;
  const y = String(fa.year || fa.date || "").toLowerCase();
  if (yearKey === "Undated") {
    return !y || y.includes("undated") || !/\d{4}/.test(y);
  }
  if (yearKey === "2020-21") {
    return y.includes("2020") || y.includes("2021");
  }
  return y.includes(yearKey);
}

const CATEGORIES = [
  "All",
  "Survey",
  "ROV Testing",
  "Ocean Expedition",
  "Laboratory Validation",
  "Sea Trial",
  "Data Collection",
];

export function FieldActivitiesConsole({ activities, onOpenDetail }: FieldActivitiesConsoleProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [yearNode, setYearNode] = useState("All");
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((fa) => {
      const matchesYear = matchesYearNode(fa, yearNode);
      const matchesCat =
        category === "All" ||
        (fa.category || "").toLowerCase().includes(category.toLowerCase());
      const matchesQ =
        !q ||
        (fa.title || "").toLowerCase().includes(q) ||
        (fa.location || "").toLowerCase().includes(q) ||
        (fa.description || "").toLowerCase().includes(q) ||
        (fa.gear || []).some((g) => g.toLowerCase().includes(q));
      return matchesYear && matchesCat && matchesQ;
    });
  }, [activities, search, category, yearNode]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(0);
    }
  }, [filtered.length, activeIndex]);

  const activeItem = filtered[activeIndex] || filtered[0] || null;

  const pins = useMemo(() => {
    return filtered.map((fa, idx) => {
      const coords = getActivityCoords(fa);
      const pos = projectToMapPercent(coords.lat, coords.lng);
      return {
        fa,
        idx,
        coords,
        leftPct: pos.leftPct,
        topPct: pos.topPct,
      };
    });
  }, [filtered]);

  return (
    <section id="field-activities" className="space-y-4">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm overflow-hidden">
        {/* A. Top Control Bar */}
        <div className="border-b border-zinc-200 dark:border-zinc-800 px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-zinc-50/70 dark:bg-zinc-900/40">
          <div className="space-y-3">
            <h2 className="text-lg md:text-xl font-bold tracking-tight text-foreground">
              Field Activities &amp; Underwater Deployments
            </h2>
            {/* Clean Segmented Year Timeline */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-1">
              {YEAR_NODES.map((node) => {
                const active = yearNode === node.key;
                return (
                  <button
                    key={node.key}
                    onClick={() => {
                      setYearNode(node.key);
                      setActiveIndex(0);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-xs"
                        : "text-zinc-600 dark:text-zinc-400 hover:text-foreground hover:bg-white/70 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search location, gear, or mission..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 outline-none focus:border-teal-600 w-52 transition"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1.5 outline-none focus:border-teal-600 cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === "All" ? "All Categories" : c}
                </option>
              ))}
            </select>

            <div className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-0.5">
              <button
                onClick={() => setViewMode("map")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "map"
                    ? "bg-teal-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <MapIcon className="h-3.5 w-3.5" />
                Map View
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  viewMode === "list"
                    ? "bg-teal-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List View
              </button>
            </div>
          </div>
        </div>

        {/* Main Body */}
        {viewMode === "map" ? (
          <div className="grid lg:grid-cols-2 items-stretch">
            {/* B. Left Pane: Interactive Tamil Nadu Coastal Map + Horizontal Year Scrubber */}
            <div className="relative bg-slate-50 dark:bg-zinc-900/60 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 flex flex-col justify-between overflow-hidden min-h-[380px]">
              {/* Floating Active Date/Location Badge */}
              {activeItem && (
                <div className="absolute top-3 right-3 z-10 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white/95 dark:bg-zinc-950/95 px-3 py-1.5 shadow-sm backdrop-blur-xs text-right">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                    {activeItem.date || activeItem.year || "Undated"}
                  </div>
                  <div className="text-xs font-bold text-foreground line-clamp-1 max-w-[180px]">
                    {activeItem.location || "Tamil Nadu Coast"}
                  </div>
                </div>
              )}

              {/* Real OpenStreetMap 3x3 Square Tile Grid (1:1 aspect ratio so pins align exactly) */}
              <div className="flex-1 relative overflow-hidden bg-slate-100 dark:bg-zinc-900 flex items-center justify-center p-2">
                <div className="relative w-full max-w-[490px] aspect-square rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-xs">
                  {(() => {
                    const isAllMode = yearNode === "All";
                    const activePin = !isAllMode ? pins[activeIndex] : null;
                    const zoomOrigin = activePin
                      ? `${activePin.leftPct}% ${activePin.topPct}%`
                      : "50% 50%";
                    return (
                      <div
                        className="absolute inset-0 transition-transform duration-500 ease-out"
                        style={{
                          transform: activePin ? "scale(3.2)" : "scale(1.25)",
                          transformOrigin: activePin ? zoomOrigin : "55% 45%",
                        }}
                      >
                        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                          {[59, 60, 61].map((ty) =>
                            [91, 92, 93].map((tx) => (
                              <img
                                key={`${tx}-${ty}`}
                                src={`https://tile.openstreetmap.org/7/${tx}/${ty}.png`}
                                alt=""
                                draggable={false}
                                className="w-full h-full block select-none pointer-events-none"
                              />
                            ))
                          )}
                        </div>

                        {isAllMode ? (
                          /* All Mode: show all expedition places as black dots */
                          pins.map(({ fa, idx, coords, leftPct, topPct }) => (
                            <button
                              key={fa.id || idx}
                              type="button"
                              onClick={() => {
                                const yr = YEAR_NODES.find(
                                  (n) => n.key !== "All" && matchesYearNode(fa, n.key)
                                );
                                if (yr) {
                                  setYearNode(yr.key);
                                  setActiveIndex(0);
                                }
                              }}
                              style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                              title={`${coords.label} — ${fa.title || ""}`}
                              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer focus:outline-none"
                              aria-label={`${coords.label}: ${fa.title || "Expedition"}`}
                            >
                              <span className="relative block h-1.5 w-1.5 rounded-full border border-white/80 bg-black shadow-xs hover:scale-150 transition-transform" />
                            </button>
                          ))
                        ) : (
                          /* Specific Year Mode: show all year's locations as black dots, and current expedition with red pointer */
                          pins.map(({ fa, idx, coords, leftPct, topPct }) => {
                            const isActive = idx === activeIndex;
                            return (
                              <button
                                key={fa.id || idx}
                                type="button"
                                onClick={() => setActiveIndex(idx)}
                                style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                                title={`${coords.label} — ${fa.title || ""}`}
                                className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none ${
                                  isActive ? "z-20" : "z-10"
                                }`}
                                aria-label={`${coords.label}: ${fa.title || "Expedition"}`}
                              >
                                <span className="relative block h-1.5 w-1.5 rounded-full border border-white/80 bg-black shadow-xs hover:scale-150 transition-transform" />
                                {isActive && (
                                  <>
                                    <span
                                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full text-2xl leading-none drop-shadow-md select-none pointer-events-none"
                                      style={{ transform: "scale(0.7)" }}
                                    >
                                      📍
                                    </span>
                                    <span
                                      className="absolute left-3.5 -top-1 whitespace-nowrap rounded bg-zinc-900/90 dark:bg-white/95 px-1.5 py-0.5 text-[7px] font-semibold text-white dark:text-zinc-900 shadow-sm pointer-events-none"
                                    >
                                      {coords.label}
                                    </span>
                                  </>
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>

            {/* C. Right Pane: Overview in "All" mode, or Active Expedition Dossier in Year mode */}
            <div className="flex flex-col justify-start p-5">
              {yearNode === "All" ? (
                (() => {
                  const uniqueLocations = Array.from(
                    new Set(pins.map((p) => p.coords.label))
                  );
                  const uniqueGear = Array.from(
                    new Set(filtered.flatMap((f) => f.gear || []))
                  );
                  const categoryCounts = filtered.reduce<Record<string, number>>((acc, f) => {
                    const cat = f.category || "Expedition";
                    acc[cat] = (acc[cat] || 0) + 1;
                    return acc;
                  }, {});

                  return (
                    <div className="space-y-5">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                          Expeditions Overview
                        </span>
                        <h3 className="text-xl font-bold text-foreground mt-0.5">
                          Oceanographic &amp; Subsea Operations
                        </h3>
                        <p className="text-xs text-muted-foreground mt-1">
                          Select a year in the timeline or click any black dot on the map to inspect individual expeditions and photos.
                        </p>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-3.5">
                          <div className="text-2xl font-extrabold text-foreground tabular-nums">
                            {filtered.length}
                          </div>
                          <div className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                            Total Expeditions
                          </div>
                        </div>
                        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-3.5">
                          <div className="text-2xl font-extrabold text-foreground tabular-nums">
                            {uniqueLocations.length}
                          </div>
                          <div className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                            Coastal Sites
                          </div>
                        </div>
                        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-3.5">
                          <div className="text-2xl font-extrabold text-foreground tabular-nums">
                            {uniqueGear.length}
                          </div>
                          <div className="text-[11px] font-semibold text-muted-foreground mt-0.5">
                            Instruments Used
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          By Category
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(categoryCounts).map(([cat, count]) => (
                            <span
                              key={cat}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-2.5 py-1 text-xs font-semibold text-foreground"
                            >
                              {cat}
                              <span className="font-mono text-[11px] text-teal-700 dark:text-teal-400">
                                {count}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                          Deployment Locations
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {uniqueLocations.map((loc) => (
                            <span
                              key={loc}
                              className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2 py-1 text-[11px] font-medium text-foreground"
                            >
                              <MapPin className="h-3 w-3 text-teal-600" />
                              {loc}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : activeItem ? (
                <div className="space-y-4">
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-muted-foreground font-mono">
                          Expedition {String(activeIndex + 1).padStart(2, "0")} of{" "}
                          {String(filtered.length).padStart(2, "0")}
                        </span>
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() =>
                              setActiveIndex((prev) =>
                                (prev - 1 + filtered.length) % filtered.length
                              )
                            }
                            disabled={filtered.length <= 1}
                            className="inline-flex items-center gap-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 px-2 py-1 text-[11px] font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="h-3 w-3" /> Prev
                          </button>
                          <button
                            onClick={() =>
                              setActiveIndex((prev) => (prev + 1) % filtered.length)
                            }
                            disabled={filtered.length <= 1}
                            className="inline-flex items-center gap-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 px-2 py-1 text-[11px] font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-900 disabled:opacity-40 cursor-pointer"
                          >
                            Next <ChevronRight className="h-3 w-3" />
                          </button>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-foreground">
                        <Calendar className="h-3 w-3 text-teal-600" />
                        {activeItem.date || activeItem.year || "Undated"}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="space-y-2.5">
                      {activeItem.category && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                          {activeItem.category}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-foreground leading-snug">
                        {activeItem.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {activeItem.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-teal-600 shrink-0" />
                            {activeItem.location}
                          </span>
                        )}
                        {activeItem.coordinates && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                            <Compass className="h-3 w-3 text-sky-600 shrink-0" />
                            {activeItem.coordinates}
                          </span>
                        )}
                      </div>
                      {activeItem.description && (
                        <p className="text-xs md:text-sm text-text-secondary leading-relaxed">
                          {activeItem.description}
                        </p>
                      )}
                    </div>

                    {/* Expedition Images (Full-width showcase) */}
                    {activeItem.images && activeItem.images.length > 0 && (
                      <div className="space-y-2">
                        <div
                          onClick={() => onOpenDetail?.(activeItem)}
                          className="w-full rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 cursor-pointer"
                        >
                          <img
                            src={resolveAssetUrl(
                              typeof activeItem.images[0] === "string"
                                ? activeItem.images[0]
                                : activeItem.images[0]?.url || activeItem.images[0]?.image
                            )}
                            alt={activeItem.title || "Expedition photo"}
                            className="w-full h-auto max-h-80 object-cover"
                          />
                        </div>
                        {activeItem.images.length > 1 && (
                          <div className="grid grid-cols-3 gap-2">
                            {activeItem.images.slice(1).map((img: any, imgIdx: number) => (
                              <div
                                key={imgIdx}
                                onClick={() => onOpenDetail?.(activeItem)}
                                className="h-20 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900 cursor-pointer hover:opacity-90 transition-opacity"
                              >
                                <img
                                  src={resolveAssetUrl(typeof img === "string" ? img : img?.url || img?.image)}
                                  alt={`${activeItem.title || "Expedition"} photo ${imgIdx + 2}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Equipment Footer */}
                    {activeItem.gear && activeItem.gear.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeItem.gear.map((g, gIdx) => (
                          <span
                            key={gIdx}
                            className="inline-flex items-center gap-1 rounded-md border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-2 py-1 text-[11px] font-medium text-foreground"
                          >
                            <Wrench className="h-3 w-3 text-teal-600" />
                            {g}
                          </span>
                        ))}
                      </div>
                    )}
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground py-12">
                  No field activities match the current filters.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Compact List View */
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-[520px] overflow-y-auto">
            {filtered.map((fa, idx) => (
              <div
                key={fa.id || idx}
                onClick={() => onOpenDetail?.(fa)}
                className="p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-teal-500/10 text-teal-700 dark:text-teal-300">
                      {fa.category || "Expedition"}
                    </span>
                    <span className="text-xs font-mono text-muted-foreground">
                      {fa.date || fa.year || "Undated"}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-foreground">{fa.title}</h4>
                  {fa.location && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-teal-600" />
                      {fa.location}
                    </p>
                  )}
                </div>
                {fa.gear && fa.gear.length > 0 && (
                  <div className="flex flex-wrap gap-1 shrink-0 sm:max-w-xs sm:justify-end">
                    {fa.gear.slice(0, 3).map((g, gIdx) => (
                      <span
                        key={gIdx}
                        className="text-[10px] px-2 py-0.5 rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center text-xs text-muted-foreground py-12">
                No field activities match the current filters.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
