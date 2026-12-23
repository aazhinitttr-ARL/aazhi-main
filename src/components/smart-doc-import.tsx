import { useState } from "react";
import {
  Upload,
  CheckCircle2,
  FileText,
  Loader2,
  Trash2,
  AlertTriangle,
  History,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getDatasetRecords,
  saveDatasetRecords,
  useDatasetRecords,
  DATA_SEEDS,
} from "@/lib/admin-store";

type CategoryKey =
  | "publications"
  | "projects"
  | "awards"
  | "training"
  | "academics"
  | "people"
  | "collaborations";

type ExtractedItem = {
  _uid: string;
  category: CategoryKey;
  title: string;
  date?: string;
  source_page?: number;
  raw_text?: string;
  duplicate_status: "new" | "exact_duplicate" | "possible_duplicate";
  selected: boolean;
  [key: string]: any;
};

const CATEGORY_LABELS: Record<CategoryKey, string> = {
  publications: "Publications",
  projects: "Projects",
  awards: "Awards",
  training: "Training",
  academics: "Academics",
  people: "People",
  collaborations: "Collaborations",
};

export interface TargetSectionOption {
  id: string;
  label: string;
  datasetKey: string;
  type?: string;
  subtype?: string;
}

const TARGET_SECTIONS: TargetSectionOption[] = [
  { id: "auto", label: "Auto-Detect from Document", datasetKey: "" },
  { id: "pub_journal", label: "Publications → Journal Articles", datasetKey: "records", type: "publication", subtype: "journal" },
  { id: "pub_conference", label: "Publications → Conference Papers", datasetKey: "records", type: "publication", subtype: "conference" },
  { id: "pub_book", label: "Publications → Books / Chapters", datasetKey: "records", type: "publication", subtype: "book" },
  { id: "awards", label: "Awards → Awards & Recognition", datasetKey: "records", type: "award" },
  { id: "res_projects", label: "Research → Funded Projects & Grants", datasetKey: "research-projects" },
  { id: "res_equipment", label: "Research → Equipment & Facilities", datasetKey: "research-equipment" },
  { id: "res_activities", label: "Research → Field Activities", datasetKey: "research-activities" },
  { id: "res_discussions", label: "Research → Scientific Colloquia", datasetKey: "research-discussions" },
  { id: "trn_coord", label: "Training → PDP as Coordinator", datasetKey: "training", type: "coord" },
  { id: "trn_pdp", label: "Training → PDP as Resource Person", datasetKey: "training", type: "pdp" },
  { id: "trn_host", label: "Training → HOST Programmes", datasetKey: "training", type: "host" },
  { id: "trn_pg", label: "Training → PG Courses (M.Tech)", datasetKey: "training", type: "pg" },
  { id: "acad_pg", label: "Academic Activities → PG Courses (M.Tech)", datasetKey: "training", type: "pg" },
  { id: "acad_talks", label: "Academic Activities → Invited Talks & Lectures", datasetKey: "records", type: "talk" },
  { id: "acad_workshops", label: "Academic Activities → Workshops & Seminars", datasetKey: "records", type: "workshop" },
  { id: "acad_bos", label: "Academic Activities → Board of Studies", datasetKey: "records", type: "bos" },
  { id: "acad_dc", label: "Academic Activities → Research Meetings", datasetKey: "records", type: "dc" },
  { id: "col_mous", label: "Collaborations → MoUs", datasetKey: "collaborations-mous" },
  { id: "col_institutions", label: "Collaborations → Partner Institutions", datasetKey: "collaborations-institutions" },
  { id: "col_activities", label: "Collaborations → Consultancy Activities", datasetKey: "collaborations-activities" },
  { id: "ppl_members", label: "People → Directory Members", datasetKey: "people-members" },
  { id: "ppl_internships", label: "People → Internships", datasetKey: "people-internships" },
  { id: "gal_records", label: "Gallery → Photo Gallery Records", datasetKey: "gallery-records" },
];

const normalizeTitle = (t: string) =>
  String(t || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function SmartDocImport() {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [parseSource, setParseSource] = useState("");
  const [parseError, setParseError] = useState("");
  const [hasParsed, setHasParsed] = useState(false);
  const [items, setItems] = useState<ExtractedItem[]>([]);
  const [targetSectionId, setTargetSectionId] = useState<string>("auto");
  const [activeTab, setActiveTab] = useState<"all" | CategoryKey>("all");
  const [expandedRaw, setExpandedRaw] = useState<string | null>(null);

  const importHistory = useDatasetRecords("smart-import-history", []) as any[];

  const checkDuplicate = (
    title: string,
    existingNormTitles: Set<string>,
  ): "new" | "exact_duplicate" | "possible_duplicate" => {
    const norm = normalizeTitle(title);
    if (!norm) return "new";
    if (existingNormTitles.has(norm)) return "exact_duplicate";
    for (const existing of existingNormTitles) {
      if (existing.length > 15 && (existing.includes(norm) || norm.includes(existing))) {
        return "possible_duplicate";
      }
    }
    return "new";
  };

  const processFile = async (file: File) => {
    setSelectedFile(file);
    setParsing(true);
    setParseError("");
    setHasParsed(false);
    setItems([]);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const token = localStorage.getItem("auth_token") || localStorage.getItem("uwarl_auth_token") || "";
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      const apiBase = isLocal ? "/api" : ((import.meta as any).env?.VITE_API_URL || "/api");
      const res = await fetch(`${apiBase}/import/parse-document`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.detail || `Upload failed (${res.status})`);
      }

      const data = await res.json();
      setParseSource(data.source || "rule_based");

      const safeList = (key: string, seed: any[] = []) => {
        const res = getDatasetRecords(key, Array.isArray(seed) ? seed : []);
        return Array.isArray(res) ? res : [];
      };
      const existingTitles = new Set<string>();
      [
        ...safeList("repo-records", []),
        ...safeList("research-projects", DATA_SEEDS["research-projects"]),
        ...safeList("training-coord", (DATA_SEEDS as Record<string, any>)["training-coord"] || []),
        ...safeList("academic-talks", (DATA_SEEDS as Record<string, any>)["academic-talks"] || []),
        ...safeList("people-faculty", (DATA_SEEDS as Record<string, any>)["people-faculty"] || []),
        ...safeList("collaborations-mous", DATA_SEEDS["collaborations-mous"]),
      ].forEach((r: any) => {
        const n = normalizeTitle(r.title || r.name || "");
        if (n) existingTitles.add(n);
      });

      const flat: ExtractedItem[] = [];
      const sections = data.sections || {};
      (Object.keys(CATEGORY_LABELS) as CategoryKey[]).forEach((cat) => {
        const arr = Array.isArray(sections[cat]) ? sections[cat] : [];
        arr.forEach((raw: any, idx: number) => {
          const title = String(raw.title || raw.name || "").trim();
          const dupStatus = checkDuplicate(title, existingTitles);
          flat.push({
            ...raw,
            _uid: `${cat}-${idx}-${Date.now()}`,
            category: cat,
            title,
            date: raw.date || raw.duration || "",
            duplicate_status: dupStatus,
            selected: dupStatus === "new",
          });
        });
      });

      setItems(flat);
      setHasParsed(true);
      toast.success(`Extracted ${flat.length} record(s). Review before saving.`);
    } catch (err: any) {
      const msg = err?.message || "Failed to parse document.";
      setParseError(msg);
      toast.error(msg);
    } finally {
      setParsing(false);
    }
  };

  const handleConfirmSave = () => {
    const approved = items.filter((i) => i.selected);
    if (approved.length === 0) {
      toast.error("Select at least one record to save.");
      return;
    }
    setSaving(true);
    try {
      let savedCount = 0;

      const targetOpt = TARGET_SECTIONS.find((s) => s.id === targetSectionId);
      if (targetOpt && targetOpt.id !== "auto" && targetOpt.datasetKey) {
        const existing = getDatasetRecords(
          targetOpt.datasetKey,
          Array.isArray((DATA_SEEDS as any)[targetOpt.datasetKey]) ? (DATA_SEEDS as any)[targetOpt.datasetKey] : [],
        );
        const mapped = approved.map((item, idx) => {
          const clean: Record<string, any> = {
            id: `imp_${targetOpt.id}_${Date.now()}_${idx}`,
          };
          if (targetOpt.type) clean.type = targetOpt.type;
          if (targetOpt.subtype) clean.subtype = targetOpt.subtype;
          Object.entries(item).forEach(([k, v]) => {
            if (["_uid", "selected", "duplicate_status", "source_page", "raw_text", "category"].includes(k)) return;
            if (v !== undefined && v !== null && String(v).trim() !== "") {
              clean[k] = v;
            }
          });
          return clean;
        });
        saveDatasetRecords(targetOpt.datasetKey, [...mapped, ...existing] as any);
        savedCount = mapped.length;
        saveDatasetRecords("smart-import-history", [
          {
            id: `hist_${Date.now()}`,
            fileName: selectedFile?.name || "Uploaded Document",
            timestamp: new Date().toISOString(),
            count: savedCount,
            target: targetOpt.label,
          },
          ...importHistory.slice(0, 19),
        ]);
        toast.success("SUCCESSFULLY UPDATED");
        setItems([]);
        setHasParsed(false);
        setSelectedFile(null);
        setSaving(false);
        return;
      }

      const safeList = (key: string, seed: any[] = []) => {
        const res = getDatasetRecords(key, Array.isArray(seed) ? seed : []);
        return Array.isArray(res) ? res : [];
      };

      // 1. Publications, Awards & Academics -> repo-records (used by /publications, /awards, /academic-activities)
      const repoRecs = safeList("repo-records", (DATA_SEEDS as any)["repo-records"] || []);
      const newRepo: any[] = [];
      approved
        .filter((i) => i.category === "publications" || i.category === "awards" || i.category === "academics")
        .forEach((i, idx) => {
          if (i.category === "academics") {
            const low = i.title.toLowerCase();
            const acadType = low.includes("doctoral committee")
              ? "dc"
              : low.includes("board of studies")
                ? "bos"
                : low.includes("workshop")
                  ? "workshop"
                  : "talk";
            newRepo.push({
              id: `acad-imp-${Date.now()}-${idx}`,
              type: acadType,
              title: i.title,
              organization: i.institution || "",
              date: i.date || "",
              summary: i.description || i.raw_text || "",
            });
          } else {
            newRepo.push({
              id: `${i.category}-imp-${Date.now()}-${idx}`,
              type: i.category === "publications" ? "publication" : "award",
              subtype: i.subtype || "Journal",
              category: i.awardCategory || "faculty",
              title: i.title,
              authors: i.authors || "",
              journal: i.journal || "",
              recipient: i.recipient || "",
              organization: i.organization || "",
              date: i.date || "",
            });
          }
          savedCount++;
        });
      if (newRepo.length > 0) {
        saveDatasetRecords("repo-records", [...newRepo, ...repoRecs]);
      }

      // 2. Projects -> research-projects
      const projRecs = getDatasetRecords("research-projects", DATA_SEEDS["research-projects"]);
      const newProj = approved
        .filter((i) => i.category === "projects")
        .map((i, idx) => ({
          id: `proj-imp-${Date.now()}-${idx}`,
          title: i.title,
          fundingAgency: i.fundingAgency || "",
          duration: i.date || "",
          amount: i.amount || "",
          status: i.status || "Completed",
          type: i.type || "external",
          description: i.description || i.raw_text || "",
        }));
      if (newProj.length > 0) {
        saveDatasetRecords("research-projects", [...newProj, ...projRecs]);
        savedCount += newProj.length;
      }

      // 3. Training -> route to training-coord / training-pdp / training-host / training-internship
      const trainingGroups: Record<string, any[]> = {
        "training-coord": [],
        "training-pdp": [],
        "training-host": [],
        "training-internship": [],
      };
      approved
        .filter((i) => i.category === "training")
        .forEach((i, idx) => {
          const sub = String(i.subSection || "").toLowerCase();
          const targetKey = sub.includes("resource")
            ? "training-pdp"
            : sub.includes("internship")
              ? "training-internship"
              : sub.includes("host")
                ? "training-host"
                : "training-coord";
          trainingGroups[targetKey].push({
            id: `trn-imp-${Date.now()}-${idx}`,
            title: i.title,
            venue: i.venue || "",
            date: i.date || "",
            description: i.description || i.raw_text || "",
          });
          savedCount++;
        });
      Object.entries(trainingGroups).forEach(([key, list]) => {
        if (list.length > 0) {
          const existing = getDatasetRecords(key, (DATA_SEEDS as any)[key] || []);
          saveDatasetRecords(key, [...list, ...existing]);
        }
      });

      // 4. Academics already saved to repo-records above for /academic-activities

      // 5. People -> people-faculty
      const pplRecs = getDatasetRecords("people-faculty", (DATA_SEEDS as Record<string, any>)["people-faculty"] || []);
      const newPpl = approved
        .filter((i) => i.category === "people")
        .map((i, idx) => ({
          id: `ppl-imp-${Date.now()}-${idx}`,
          name: i.title,
          designation: i.role || "Member",
        }));
      if (newPpl.length > 0) {
        saveDatasetRecords("people-faculty", [...newPpl, ...pplRecs] as any);
        savedCount += newPpl.length;
      }

      // 6. Collaborations -> collaborations-mous
      const colRecs = getDatasetRecords("collaborations-mous", DATA_SEEDS["collaborations-mous"]);
      const newCol = approved
        .filter((i) => i.category === "collaborations")
        .map((i, idx) => ({
          id: `col-imp-${Date.now()}-${idx}`,
          title: i.title,
          organization: i.organization || "",
          date: i.date || "",
          description: i.description || i.raw_text || "",
        }));
      if (newCol.length > 0) {
        saveDatasetRecords("collaborations-mous", [...newCol, ...colRecs]);
        savedCount += newCol.length;
      }

      // Save Import History
      const historyEntry = {
        id: `hist-${Date.now()}`,
        filename: selectedFile?.name || "document",
        uploadedAt: new Date().toLocaleString(),
        method: parseSource === "gemini" ? "Gemini AI" : "Rule-Based",
        extractedCount: items.length,
        approvedCount: savedCount,
        rejectedCount: items.length - savedCount,
        status: "Completed",
      };
      saveDatasetRecords("smart-import-history", [historyEntry, ...importHistory.slice(0, 19)]);

      toast.success(`Updated successfully! Saved ${savedCount} record(s).`);
      setItems([]);
      setSelectedFile(null);
    } catch (err: any) {
      toast.error(`Updation failed: ${err?.message || "Could not save records."}`);
    } finally {
      setSaving(false);
    }
  };

  const visibleItems = activeTab === "all" ? items : items.filter((i) => i.category === activeTab);
  const exactDups = items.filter((i) => i.duplicate_status === "exact_duplicate").length;
  const possibleDups = items.filter((i) => i.duplicate_status === "possible_duplicate").length;
  const newCount = items.filter((i) => i.duplicate_status === "new").length;

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#1E3A6D]" />
            Smart Document Importer
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Upload a .pdf, .docx, or .txt file (max 10 MB). Records are previewed with duplicate detection before saving.
          </p>
        </div>
      </div>

      {/* Drag & Drop Upload Area */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-border bg-secondary/10 p-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-foreground block">
            Target Page &amp; Section
          </span>
          <span className="text-[11px] text-text-muted">
            Choose where to save extracted rows (partial columns are saved as-is; missing columns are left blank).
          </span>
        </div>
        <select
          value={targetSectionId}
          onChange={(e) => setTargetSectionId(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground outline-none focus:border-[#561C24]"
        >
          {TARGET_SECTIONS.map((sec) => (
            <option key={sec.id} value={sec.id}>
              {sec.label}
            </option>
          ))}
        </select>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          const f = e.dataTransfer.files?.[0];
          if (f) processFile(f);
        }}
        className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${dragActive ? "border-[#1E3A6D] bg-[#EEF3FA]/60" : "border-border bg-secondary/10"
          }`}
      >
        {selectedFile ? (
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs">
            <FileText className="h-5 w-5 text-[#1E3A6D]" />
            <span className="font-bold text-foreground">{selectedFile.name}</span>
            <span className="text-text-muted">({(selectedFile.size / 1024).toFixed(1)} KB)</span>
            {parsing && (
              <span className="inline-flex items-center gap-1 text-[#1E3A6D] font-semibold">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Processing...
              </span>
            )}
            {!parsing && (
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setItems([]);
                }}
                className="inline-flex items-center gap-1 text-destructive hover:underline cursor-pointer"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <Upload className="h-7 w-7 mx-auto text-[#1E3A6D]" />
            <p className="text-xs text-text-secondary">
              Drag &amp; drop your PDF, Word (.docx), or TXT file here, or
            </p>
            <label className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3A6D] hover:bg-[#152A52] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer">
              Browse File
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) processFile(f);
                  e.target.value = "";
                }}
                className="hidden"
              />
            </label>
          </div>
        )}
      </div>

      {/* Error / Empty State */}
      {parseError && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-700 font-medium">
          Error: {parseError}
        </div>
      )}
      {!parsing && !parseError && hasParsed && items.length === 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 font-medium">
          No records were extracted from this document. Make sure the document contains readable text and section headings.
        </div>
      )}

      {/* Preview & Review Screen */}
      {items.length > 0 && (
        <div className="space-y-4 pt-2 border-t border-border">
          {/* Summary Dashboard */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-lg border border-border p-3 bg-secondary/10">
              <div className="text-lg font-extrabold text-foreground">{items.length}</div>
              <div className="text-[11px] text-text-muted">Total Extracted</div>
            </div>
            <div className="rounded-lg border border-emerald-500/30 p-3 bg-emerald-500/5">
              <div className="text-lg font-extrabold text-emerald-600">{newCount}</div>
              <div className="text-[11px] text-text-muted">New Records</div>
            </div>
            <div className="rounded-lg border border-amber-500/30 p-3 bg-amber-500/5">
              <div className="text-lg font-extrabold text-amber-600">{possibleDups}</div>
              <div className="text-[11px] text-text-muted">Possible Duplicates</div>
            </div>
            <div className="rounded-lg border border-rose-500/30 p-3 bg-rose-500/5">
              <div className="text-lg font-extrabold text-rose-600">{exactDups}</div>
              <div className="text-[11px] text-text-muted">Exact Duplicates</div>
            </div>
          </div>

          {/* Category Tabs + Select/Deselect All */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("all")}
                className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${activeTab === "all" ? "bg-[#1E3A6D] text-white" : "bg-secondary text-foreground"
                  }`}
              >
                All ({items.length})
              </button>
              {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((cat) => {
                const count = items.filter((i) => i.category === cat).length;
                if (count === 0) return null;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveTab(cat)}
                    className={`px-3 py-1 rounded-md text-xs font-bold cursor-pointer ${activeTab === cat ? "bg-[#1E3A6D] text-white" : "bg-secondary text-foreground"
                      }`}
                  >
                    {CATEGORY_LABELS[cat]} ({count})
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setItems((prev) =>
                    prev.map((x) =>
                      activeTab === "all" || x.category === activeTab ? { ...x, selected: true } : x,
                    ),
                  )
                }
                className="px-2.5 py-1 rounded-md border border-border bg-background hover:bg-secondary text-[11px] font-bold text-foreground cursor-pointer"
              >
                Select All
              </button>
              <button
                type="button"
                onClick={() =>
                  setItems((prev) =>
                    prev.map((x) =>
                      activeTab === "all" || x.category === activeTab ? { ...x, selected: false } : x,
                    ),
                  )
                }
                className="px-2.5 py-1 rounded-md border border-border bg-background hover:bg-secondary text-[11px] font-bold text-foreground cursor-pointer"
              >
                Deselect All
              </button>
            </div>
          </div>

          {/* Editable Records List (Grouped by Section) */}
          <div className="space-y-4 max-h-[520px] overflow-y-auto pr-1">
            {(activeTab === "all"
              ? (Object.keys(CATEGORY_LABELS) as CategoryKey[]).filter((cat) =>
                items.some((i) => i.category === cat),
              )
              : [activeTab]
            ).map((cat) => {
              const catItems = visibleItems.filter((i) => i.category === cat);
              if (catItems.length === 0) return null;
              return (
                <div key={cat} className="rounded-xl border border-border bg-secondary/10 p-3 space-y-2">
                  <div className="flex items-center justify-between px-1 pb-1 border-b border-border/60">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1E3A6D]">
                      {CATEGORY_LABELS[cat]} ({catItems.length})
                    </span>
                  </div>
                  {catItems.map((item) => (
                    <div key={item._uid} className="rounded-lg border border-border p-3 space-y-2 bg-background">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) => (x._uid === item._uid ? { ...x, selected: e.target.checked } : x)),
                            )
                          }
                        />
                        <select
                          value={item.category}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) =>
                                x._uid === item._uid ? { ...x, category: e.target.value as CategoryKey } : x,
                              ),
                            )
                          }
                          className="rounded border border-border bg-secondary/30 px-2 py-1 text-[11px] font-semibold"
                        >
                          {(Object.keys(CATEGORY_LABELS) as CategoryKey[]).map((c) => (
                            <option key={c} value={c}>
                              {CATEGORY_LABELS[c]}
                            </option>
                          ))}
                        </select>
                        {item.subSection && (
                          <span className="inline-flex items-center rounded bg-[#EEF3FA] border border-[#C5D3E8] text-[#1E3A6D] px-2 py-0.5 text-[10px] font-bold">
                            {item.subSection}
                          </span>
                        )}
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) => (x._uid === item._uid ? { ...x, title: e.target.value } : x)),
                            )
                          }
                          className="flex-1 min-w-[200px] rounded border border-border px-2 py-1 text-xs font-semibold"
                        />
                        <input
                          type="text"
                          value={item.date || ""}
                          placeholder="Year"
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x) => (x._uid === item._uid ? { ...x, date: e.target.value } : x)),
                            )
                          }
                          className="w-20 rounded border border-border px-2 py-1 text-xs"
                        />
                        {item.duplicate_status !== "new" && (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 text-amber-700 px-2 py-0.5 text-[10px] font-bold">
                            <AlertTriangle className="h-3 w-3" />
                            {item.duplicate_status === "exact_duplicate" ? "Exact Duplicate" : "Possible Duplicate"}
                          </span>
                        )}
                        {item.source_page && (
                          <span className="text-[10px] text-text-muted font-mono">p.{item.source_page}</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setExpandedRaw(expandedRaw === item._uid ? null : item._uid)}
                          className="text-[11px] text-sky-600 hover:underline cursor-pointer"
                        >
                          Raw
                        </button>
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((x) => x._uid !== item._uid))}
                          className="p-1 text-text-muted hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {expandedRaw === item._uid && item.raw_text && (
                        <p className="text-[11px] text-text-muted bg-secondary/20 p-2 rounded border border-border/50">
                          {item.raw_text}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setItems([]);
                setSelectedFile(null);
              }}
              className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-secondary cursor-pointer"
            >
              Cancel Import
            </button>
            <button
              type="button"
              onClick={handleConfirmSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? "Saving..." : `Confirm & Save Selected (${items.filter((i) => i.selected).length})`}
            </button>
          </div>
        </div>
      )}

      {/* Import History */}
      {importHistory.length > 0 && (
        <div className="pt-4 border-t border-border space-y-2">
          <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
            <History className="h-3.5 w-3.5 text-[#1E3A6D]" /> Recent Import History
          </h4>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-[11px] text-left">
              <thead className="bg-secondary/40 text-text-muted uppercase">
                <tr>
                  <th className="px-3 py-2">File</th>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Method</th>
                  <th className="px-3 py-2">Approved / Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {importHistory.slice(0, 5).map((h: any) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2 font-semibold">{h.filename}</td>
                    <td className="px-3 py-2 text-text-muted">{h.uploadedAt}</td>
                    <td className="px-3 py-2">{h.method}</td>
                    <td className="px-3 py-2 font-mono">
                      {h.approvedCount} / {h.extractedCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
