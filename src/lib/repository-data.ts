import { useSyncExternalStore } from "react";
import { parseDateSafe } from "./utils";
import { apiFetch } from "./api";
import { writeAuditLog } from "./audit-logger";
import { toast } from "sonner";
import {
  getRecords,
  saveRecords,
  getCarouselConfig,
  saveCarouselConfig,
  getPageTexts,
  savePageTexts,
  type RecordType,
  type RepoRecord,
  type Attachment,
  type CarouselImage,
  type PageText,
} from "./storage-service";

export type { RecordType, RepoRecord, Attachment, CarouselImage };
export { getCarouselConfig, saveCarouselConfig };

export interface PageMeta {
  label: string;
  plural: string;
  path: string;
  description: string;
}

export const TYPE_META: Record<RecordType, PageMeta> = {
  award: {
    label: "Award",
    plural: "Awards & Recognition",
    path: "/awards",
    description:
      "Honors, awards, and recognitions received by laboratory faculty, scholars and students.",
  },
  talk: {
    label: "Invited Talk",
    plural: "Invited Talks",
    path: "/legacy/talks",
    description:
      "Invited lectures, keynotes, and session chair engagements at academic and industry venues.",
  },
  workshop: {
    label: "Workshop",
    plural: "Workshops",
    path: "/legacy/workshops",
    description:
      "Workshops, tutorials, and short courses organized, hosted, or chaired by laboratory members.",
  },
  publication: {
    label: "Publication",
    plural: "Publications",
    path: "/publications",
    description:
      "Peer-reviewed journal articles, conference papers, and books authored by laboratory members.",
  },
  bos: {
    label: "Board of Studies",
    plural: "Board of Studies",
    path: "/legacy/bos",
    description:
      "Board of studies memberships and academic governance roles held by laboratory faculty.",
  },
  dc: {
    label: "Research Supervision",
    plural: "Research Supervision",
    path: "/legacy/research-supervision",
    description:
      "Research supervision, doctoral committee participations, research advisory panels, and PhD evaluations.",
  },
  host: {
    label: "Host Institution",
    plural: "Host Institution",
    path: "/technical-training?tab=host",
    description:
      "Programmes conducted as visiting faculty or resource person at host institutions.",
  },
  itec: {
    label: "ITEC Programme",
    plural: "ITEC Programmes",
    path: "/technical-training?tab=itec",
    description:
      "Indian Technical and Economic Cooperation (ITEC) programmes delivered to international participants.",
  },
  itp: {
    label: "ITP Programme",
    plural: "ITP Programmes",
    path: "/technical-training?tab=itp",
    description:
      "Industrial Training Programmes conducted for engineering students and industry participants.",
  },
  pdp: {
    label: "PDP as Resource Person",
    plural: "PDP as Resource Person",
    path: "/technical-training?tab=pdp",
    description:
      "Professional Development Programmes conducted as resource person.",
  },
  pg: {
    label: "PG Course",
    plural: "PG Courses",
    path: "/legacy/pg",
    description:
      "Post Graduate (M.Tech VLSI & Embedded Systems) courses taught and subjects coordinated by laboratory faculty.",
  },
  coord: {
    label: "PDP as Coordinator",
    plural: "PDP as Coordinator",
    path: "/technical-training?tab=coordinator",
    description:
      "Professional Development Programmes coordinated and managed by laboratory faculty.",
  },
};

// ------------- react reactive state bindings -------------

let recordsCache: RepoRecord[] = getRecords();
const recordsListeners = new Set<() => void>();

export function triggerRecordsUpdate() {
  recordsCache = getRecords();
  for (const cb of recordsListeners) cb();
}

export function updateRecordsCache(records: RepoRecord[]) {
  recordsCache = records;
  for (const cb of recordsListeners) cb();
}

function subscribeRecords(cb: () => void) {
  recordsListeners.add(cb);
  return () => recordsListeners.delete(cb);
}

export function useRecords(): RepoRecord[] {
  return useSyncExternalStore(
    subscribeRecords,
    () => recordsCache,
    () => recordsCache,
  );
}

export function getAllRecords(): RepoRecord[] {
  return recordsCache;
}

export function getRecord(id: string): RepoRecord | undefined {
  return recordsCache.find((r) => r.id === id);
}

export function createRecord(input: Omit<RepoRecord, "id">): RepoRecord {
  const id = `${input.type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const rec: RepoRecord = {
    ...input,
    id,
    attachments: input.attachments ?? [],
    tags: input.tags ?? [],
  };
  const current = getRecords();
  const updated = [rec, ...current];
  saveRecords(updated);
  triggerRecordsUpdate();
  
  // Log action (non-blocking)
  writeAuditLog("Create Record", "records", rec.id, `Created ${rec.type} record: "${rec.title}"`);
  
  return rec;
}

export function updateRecord(id: string, patch: Partial<RepoRecord>) {
  const current = getRecords();
  const updated = current.map((r) =>
    r.id === id ? { ...r, ...patch, id: r.id } : r,
  );
  saveRecords(updated);
  triggerRecordsUpdate();

  // Log action (non-blocking)
  writeAuditLog("Update Record", "records", id, `Updated record type '${patch.type || "unknown"}': "${patch.title || "unspecified"}"`);
}

export function deleteRecord(id: string) {
  const current = getRecords();
  const updated = current.filter((r) => r.id !== id);
  saveRecords(updated);
  triggerRecordsUpdate();

  // Log action (non-blocking)
  writeAuditLog("Delete Record", "records", id, `Deleted record: "${id}"`);

  void deleteRecordFromBackend(id);
}

async function deleteRecordFromBackend(id: string): Promise<void> {
  const { error } = await apiFetch(`/api/records/${id}`, { method: "DELETE" });
  if (error) {
    console.warn(`Record deletion failed for ${id}:`, error);
    toast.error(`Failed to delete record: ${error}`);
  }
}

export function addAttachment(recordId: string, att: Omit<Attachment, "id">) {
  const id = `a-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
  const current = getRecords();
  const updated = current.map((r) =>
    r.id === recordId
      ? { ...r, attachments: [...r.attachments, { ...att, id }] }
      : r,
  );
  saveRecords(updated);
  triggerRecordsUpdate();
}

export function removeAttachment(recordId: string, attId: string) {
  const current = getRecords();
  const updated = current.map((r) =>
    r.id === recordId
      ? { ...r, attachments: r.attachments.filter((a) => a.id !== attId) }
      : r,
  );
  saveRecords(updated);
  triggerRecordsUpdate();
}

export function resetRecords() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("uwarl-repo-records-v1");
  }
  triggerRecordsUpdate();
}

// ------------- page title & description overrides -------------

let pageTextCache = getPageTexts();
const pageTextListeners = new Set<() => void>();

function triggerPageTextUpdate() {
  pageTextCache = getPageTexts();
  for (const cb of pageTextListeners) cb();
}

export function updatePageTextCache(next: Record<string, PageText>) {
  pageTextCache = next;
  for (const cb of pageTextListeners) cb();
}

export function usePageText(type: RecordType): {
  title: string;
  description: string;
} {
  const snap = useSyncExternalStore(
    (cb) => {
      pageTextListeners.add(cb);
      return () => pageTextListeners.delete(cb);
    },
    () => pageTextCache,
    () => pageTextCache,
  );
  const meta = TYPE_META[type];
  return {
    title: snap[type]?.title ?? meta.plural,
    description: snap[type]?.description ?? meta.description,
  };
}

export function setPageText(type: RecordType, patch: PageText) {
  const current = getPageTexts();
  const updated = { ...current, [type]: { ...current[type], ...patch } };
  savePageTexts(updated);
  triggerPageTextUpdate();
}

// ------------- carousel config overrides -------------

let carouselCache = getCarouselConfig();
const carouselListeners = new Set<() => void>();

function triggerCarouselUpdate() {
  carouselCache = getCarouselConfig();
  for (const cb of carouselListeners) cb();
}

export function updateCarouselCache(next: Record<string, CarouselImage[]>) {
  carouselCache = next as typeof carouselCache;
  for (const cb of carouselListeners) cb();
}

export function useCarousel(type: RecordType): CarouselImage[] {
  const snap = useSyncExternalStore(
    (cb) => {
      carouselListeners.add(cb);
      return () => carouselListeners.delete(cb);
    },
    () => carouselCache,
    () => carouselCache,
  );
  return (snap[type] || []).sort((a, b) => a.order - b.order);
}

export function setCarouselImages(type: RecordType, images: CarouselImage[]) {
  const current = getCarouselConfig();
  const updated = { ...current, [type]: images };
  saveCarouselConfig(updated);
  triggerCarouselUpdate();
}

// ------------- search & date formatting -------------

export function formatDate(dateStr: string): string {
  if (!dateStr) return "N/A";

  const trimStr = dateStr.trim();

  const formatSingleDate = (year: number, month: number, day: number): string => {
    const d = new Date(year, month - 1, day);
    if (
      Number.isNaN(d.getTime()) ||
      d.getFullYear() !== year ||
      d.getMonth() !== month - 1 ||
      d.getDate() !== day
    ) {
      return "";
    }
    const dd = String(day).padStart(2, "0");
    const mm = String(month).padStart(2, "0");
    return `${dd}/${mm}/${year}`;
  };

  // 1. Year only: YYYY
  if (/^\d{4}$/.test(trimStr)) {
    return trimStr;
  }

  // 2. Year + Month: YYYY-MM
  if (/^\d{4}-\d{1,2}$/.test(trimStr)) {
    const [year, month] = trimStr.split("-");
    const monthNum = Number(month);
    const d = new Date(Number(year), monthNum - 1, 1);
    if (!Number.isNaN(d.getTime()) && monthNum >= 1 && monthNum <= 12) {
      return `${String(monthNum).padStart(2, "0")}/${year}`;
    }
    return trimStr;
  }

  // 3. Date ranges: "X to Y", "X - Y", "X – Y", "X — Y"
  const rangeMatch = trimStr.match(/^(.+?)\s+(?:to|-|–|—)\s+(.+)$/i);
  if (rangeMatch) {
    const first = formatDate(rangeMatch[1].trim());
    const second = formatDate(rangeMatch[2].trim());
    if (first && second && first !== "N/A" && second !== "N/A") {
      return `${first} to ${second}`;
    }
    return trimStr;
  }

  // 4. ISO date: YYYY-MM-DD
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(trimStr)) {
    const [year, month, day] = trimStr.split("-");
    const formatted = formatSingleDate(Number(year), Number(month), Number(day));
    return formatted || trimStr;
  }

  // 5. Numeric dates: 10/08/2026, 10-8-26, 10.08.2026, etc.
  const numericMatch = trimStr.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (numericMatch) {
    const day = Number(numericMatch[1]);
    const month = Number(numericMatch[2]);
    let year = Number(numericMatch[3]);
    if (year < 100) year += 2000;
    const formatted = formatSingleDate(year, month, day);
    return formatted || trimStr;
  }

  // 6. Text dates: 10 August 2026, 10th Aug 2026, etc.
  const textDateMatch = trimStr.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/i);
  if (textDateMatch) {
    const day = Number(textDateMatch[1]);
    const monthText = textDateMatch[2].toLowerCase();
    const year = Number(textDateMatch[3]);

    const monthNames = ["january","february","march","april","may","june","july","august","september","october","november","december"];
    const monthShortNames = ["jan","feb","mar","apr","may","jun","jul","aug","sep","sept","oct","nov","dec"];

    let month = monthNames.indexOf(monthText);
    if (month === -1) {
      const shortIndex = monthShortNames.indexOf(monthText);
      if (shortIndex !== -1) {
        const shortToFull = [0,1,2,3,4,5,6,7,8,8,9,10,11];
        month = shortToFull[shortIndex];
      }
    }
    if (month !== -1) {
      const formatted = formatSingleDate(year, month + 1, day);
      return formatted || trimStr;
    }
  }

  // 6b. Month range with shared year: "June-August 2024"
  const monthNames = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  const monthRangeMatch = trimStr.match(/^([A-Za-z]+)\s*[-–—]\s*([A-Za-z]+)\s+(\d{4})$/i);
  if (monthRangeMatch) {
    const m1 = monthNames.indexOf(monthRangeMatch[1].toLowerCase());
    const m2 = monthNames.indexOf(monthRangeMatch[2].toLowerCase());
    const yr = monthRangeMatch[3];
    if (m1 !== -1 && m2 !== -1) {
      return `${String(m1 + 1).padStart(2, "0")}/${yr} to ${String(m2 + 1).padStart(2, "0")}/${yr}`;
    }
  }

  // 6c. Two dates joined by "&" with shared year: "28 September & 4 October 2019"
  const ampMatch = trimStr.match(/^(\d{1,2})\s+([A-Za-z]+)\s*&\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/i);
  if (ampMatch) {
    const m1 = monthNames.indexOf(ampMatch[2].toLowerCase());
    const m2 = monthNames.indexOf(ampMatch[4].toLowerCase());
    const yr = Number(ampMatch[5]);
    if (m1 !== -1 && m2 !== -1) {
      const d1 = formatSingleDate(yr, m1 + 1, Number(ampMatch[1]));
      const d2 = formatSingleDate(yr, m2 + 1, Number(ampMatch[3]));
      if (d1 && d2) return `${d1} & ${d2}`;
    }
  }

  // 7. Final fallback: return the original text unchanged
  return trimStr;
}

function parseTerm(term: string): { kind: "date" | "text"; value: string } {
  if (/^\d{4}$/.test(term)) return { kind: "date", value: term };
  if (/^\d{4}-\d{1,2}$/.test(term)) {
    const [y, m] = term.split("-");
    return { kind: "date", value: `${y}-${m.padStart(2, "0")}` };
  }
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(term)) {
    const [y, m, d] = term.split("-");
    return {
      kind: "date",
      value: `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`,
    };
  }
  return { kind: "text", value: term.toLowerCase() };
}

function recordHaystack(r: RepoRecord): string {
  return [
    r.title,
    r.organization,
    r.summary,
    r.authors ?? "",
    r.place ?? "",
    r.code ?? "",
    r.duration ?? "",
    r.mode ?? "",
    r.role ?? "",
    r.doi ?? "",
    r.subtype ?? "",
    r.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();
}

export function searchRecords(type: RecordType, query: string): RepoRecord[] {
  const list = recordsCache.filter((r) => r.type === type);
  const q = query.trim();
  if (!q) return [...list].sort((a, b) => parseDateSafe(b.date).getTime() - parseDateSafe(a.date).getTime());
  const terms = q.split(/\s+/).map(parseTerm);
  return list
    .filter((r) => {
      const hay = recordHaystack(r);
      return terms.every((t) => {
        if (t.kind === "date") return r.date.startsWith(t.value);
        return hay.includes(t.value);
      });
    })
    .sort((a, b) => parseDateSafe(b.date).getTime() - parseDateSafe(a.date).getTime());
}

export function recordCounts() {
  const out: Record<RecordType, number> = {
    award: 0,
    talk: 0,
    workshop: 0,
    publication: 0,
    bos: 0,
    dc: 0,
    host: 0,
    itec: 0,
    itp: 0,
    pdp: 0,
    pg: 0,
    coord: 0,
  };
  for (const r of recordsCache) {
    if (out[r.type] !== undefined) {
      out[r.type]++;
    }
  }
  return out;
}