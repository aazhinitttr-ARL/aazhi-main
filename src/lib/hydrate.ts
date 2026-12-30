import { apiFetch, getAuthToken } from "./api";
import {
  DATA_SEEDS,
  DEFAULT_SETTINGS,
  type SiteSettings,
  updateDatasetCache,
  updateSettingsCache,
} from "./admin-store";
import {
  updateCarouselCache,
  updatePageTextCache,
  updateRecordsCache,
} from "./repository-data";
import type { CarouselConfig, PageText, RepoRecord } from "./storage-service";

const SETTINGS_KEY = "uwarl-db-settings";
const RECORDS_KEY = "uwarl-repo-records-v3";
const CAROUSEL_KEY = "uwarl-repo-carousels-v1";
const PAGE_TEXT_KEY = "uwarl-repo-pagetext-v1";

let hydrationPromise: Promise<void> | null = null;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function setLocalJson(key: string, value: unknown): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`Failed to cache hydrated payload for ${key}:`, err);
  }
}

function normalizeRecord(record: Partial<RepoRecord> & Record<string, unknown>): RepoRecord {
  return {
    id: String(record.id ?? ""),
    type: record.type as RepoRecord["type"],
    title: String(record.title ?? ""),
    date: String(record.date ?? ""),
    organization: String(record.organization ?? ""),
    summary: String(record.summary ?? ""),
    tags: Array.isArray(record.tags) ? record.tags.map((tag) => String(tag)) : [],
    attachments: Array.isArray(record.attachments)
      ? (record.attachments as RepoRecord["attachments"])
      : [],
    authors: (record.authors as string | undefined) ?? undefined,
    place: (record.place as string | undefined) ?? undefined,
    code: (record.code as string | undefined) ?? undefined,
    duration: (record.duration as string | undefined) ?? undefined,
    mode: (record.mode as string | undefined) ?? undefined,
    role: (record.role as string | undefined) ?? undefined,
    doi: (record.doi as string | undefined) ?? undefined,
    subtype: (record.subtype as string | undefined) ?? undefined,
    recipient: (record.recipient as string | undefined) ?? undefined,
    subtitle: (record.subtitle as string | undefined) ?? undefined,
    showcaseImage: (record.showcaseImage as string | undefined) ?? undefined,
    showInGallery: (record.showInGallery as boolean | undefined) ?? undefined,
    featured: (record.featured as boolean | undefined) ?? undefined,
    showcaseCategory: (record.showcaseCategory as
      | "faculty"
      | "student"
      | undefined) ?? undefined,
    showcasePriority: (record.showcasePriority as number | undefined) ?? undefined,
    awardAudience: (record.awardAudience as
      | "faculty"
      | "student"
      | "faculty-student"
      | undefined) ?? undefined,
    awardCategory: (record.awardCategory as string | undefined) ?? undefined,
  };
}

async function hydrateSettings(): Promise<void> {
  const { data, error } = await apiFetch<Partial<SiteSettings>>("/api/settings");
  if (error || !data || typeof data !== "object") return;
  const hasAnySettings = Object.keys(data).length > 0;
  if (!hasAnySettings) return;

  // Strip blank/empty-string values from the backend payload so they never
  // clobber a sensible default (e.g. an accidentally-cleared map embed URL).
  const sanitized: Partial<SiteSettings> = {};
  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string" && value.trim() === "") continue;
    (sanitized as any)[key] = value;
  }

  const next = { ...DEFAULT_SETTINGS, ...sanitized } as SiteSettings;
  updateSettingsCache(next);
  setLocalJson(SETTINGS_KEY, next);
}

async function hydrateRecords(): Promise<void> {
  const { data, error } = await apiFetch<Array<Partial<RepoRecord> & Record<string, unknown>>>(
    "/api/records",
  );
  if (error || !Array.isArray(data) || data.length === 0) return;
  const next = data.map(normalizeRecord).filter((record) => record.id && record.type);
  if (next.length === 0) return;
  updateRecordsCache(next);
  setLocalJson(RECORDS_KEY, next);
}

function readLocalArray(storageKey: string): unknown[] | null {
  if (!isBrowser()) return null;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// One-time recovery for content that an admin edited on this device but that
// never reached the backend (e.g. it was saved before the backend accepted the
// dataset key, so the sync was rejected). If the backend has nothing for a key
// but this logged-in admin has non-seed local data, push it up so every visitor
// sees it. Runs only for authenticated admins and skips untouched seed data
// (seeds render identically everywhere from code and don't need persisting).
async function backfillLocalOnlyDataset(key: string): Promise<void> {
  if (!isBrowser() || !getAuthToken()) return;
  const local = readLocalArray(`uwarl-db-${key}`);
  if (!local || local.length === 0) return;
  const seed = (DATA_SEEDS as Record<string, unknown[]>)[key] ?? [];
  if (JSON.stringify(local) === JSON.stringify(seed)) return;
  const { error } = await apiFetch(`/api/datasets/${key}`, {
    method: "POST",
    body: JSON.stringify({ data: local }),
  });
  if (error) {
    console.warn(`Backfill of local-only dataset '${key}' failed:`, error);
  } else {
    console.info(`Synced local-only dataset '${key}' to backend (${local.length} items).`);
  }
}

async function hydrateDatasetKey(key: string): Promise<void> {
  const { data, error } = await apiFetch<{ data: unknown }>(`/api/datasets/${key}`);
  if (error) return;
  const payload = data && typeof data === "object" && "data" in data ? data.data : null;
  if (Array.isArray(payload) && payload.length > 0) {
    updateDatasetCache(key, payload);
    setLocalJson(`uwarl-db-${key}`, payload);
    return;
  }
  await backfillLocalOnlyDataset(key);
}

// Same recovery idea as backfillLocalOnlyDataset but for the object-shaped repo
// stores (carousel config + page-text overrides). Their getters never persist
// defaults, so a value existing in localStorage means an admin explicitly saved
// it — safe to push when the backend has nothing.
async function backfillLocalOnlyObject(storageKey: string, endpoint: string): Promise<void> {
  if (!isBrowser() || !getAuthToken()) return;
  const raw = localStorage.getItem(storageKey);
  if (!raw) return;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return;
  }
  if (!parsed || typeof parsed !== "object" || Object.keys(parsed as object).length === 0) return;
  const { error } = await apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify({ data: parsed }),
  });
  if (error) {
    console.warn(`Backfill of local-only '${endpoint}' failed:`, error);
  } else {
    console.info(`Synced local-only '${endpoint}' to backend.`);
  }
}

async function hydrateRepoDatasets(): Promise<void> {
  const [carouselsRes, pageTextRes] = await Promise.all([
    apiFetch<{ data: CarouselConfig | null }>("/api/datasets/repo-carousels"),
    apiFetch<{ data: Record<string, PageText> | null }>("/api/datasets/repo-pagetext"),
  ]);

  if (!carouselsRes.error && carouselsRes.data?.data) {
    const payload = carouselsRes.data.data as CarouselConfig;
    updateCarouselCache(payload);
    setLocalJson(CAROUSEL_KEY, payload);
  } else if (!carouselsRes.error) {
    await backfillLocalOnlyObject(CAROUSEL_KEY, "/api/datasets/repo-carousels");
  }

  if (!pageTextRes.error && pageTextRes.data?.data) {
    const payload = pageTextRes.data.data as Record<string, PageText>;
    updatePageTextCache(payload);
    setLocalJson(PAGE_TEXT_KEY, payload);
  } else if (!pageTextRes.error) {
    await backfillLocalOnlyObject(PAGE_TEXT_KEY, "/api/datasets/repo-pagetext");
  }
}

export async function hydrateFromBackend(): Promise<void> {
  if (!isBrowser()) return;

  await hydrateSettings();
  await hydrateRecords();
  const datasetKeys = Array.from(new Set([
    ...Object.keys(DATA_SEEDS),
    "academic-responsibilities",
    "research-carousel-left-top",
    "research-carousel-left-bottom",
    "research-carousel-right-top",
    "research-carousel-right-bottom",
  ]));
  await Promise.all(datasetKeys.map((key) => hydrateDatasetKey(key)));
  await hydrateRepoDatasets();
}

export function startBackendHydration(): Promise<void> {
  if (!isBrowser()) return Promise.resolve();
  if (!hydrationPromise) {
    hydrationPromise = hydrateFromBackend().catch((err) => {
      console.warn("Initial backend hydration failed:", err);
    });
  }
  return hydrationPromise;
}
