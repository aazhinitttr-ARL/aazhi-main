import { useState } from "react";
import { Upload, CheckCircle2, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  getDatasetRecords,
  saveDatasetRecords,
  DATA_SEEDS,
} from "@/lib/admin-store";

type ParsedSections = {
  publications: any[];
  projects: any[];
  awards: any[];
  training: any[];
  academics: any[];
  collaborations: any[];
};

const SECTION_LABELS: Record<keyof ParsedSections, string> = {
  publications: "Publications (Journals / Conferences / Books)",
  projects: "Research Projects",
  awards: "Awards & Recognitions",
  training: "Training & Workshops",
  academics: "Academic Roles & Activities (Talks / BoS / DC)",
  collaborations: "Collaborations & MoUs",
};

export function SmartDocImport() {
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [parseSource, setParseSource] = useState<string>("");
  const [parsed, setParsed] = useState<ParsedSections | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsing(true);
    setParsed(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const token = localStorage.getItem("uwarl_auth_token") || "";
      const apiBase = (import.meta as any).env?.VITE_API_URL || "/api";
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
      const sections: ParsedSections = data.sections || {
        publications: [],
        projects: [],
        awards: [],
        training: [],
        academics: [],
        collaborations: [],
      };
      setParsed(sections);
      setParseSource(data.source || "rule_based");

      const initialSelected: Record<string, boolean> = {};
      (Object.keys(sections) as Array<keyof ParsedSections>).forEach((sec) => {
        sections[sec].forEach((_: any, idx: number) => {
          initialSelected[`${sec}:${idx}`] = true;
        });
      });
      setSelected(initialSelected);
      toast.success("Document parsed! Review the extracted items below.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to parse document.");
    } finally {
      setParsing(false);
      e.target.value = "";
    }
  };

  const handleConfirmSave = () => {
    if (!parsed) return;
    setSaving(true);
    try {
      let addedCount = 0;

      // 1. Publications & Awards -> repo-records dataset
      const existingRecords = getDatasetRecords("repo-records", []);
      const existingTitles = new Set(
        existingRecords.map((r: any) => String(r.title || "").trim().toLowerCase())
      );
      const newRecords: any[] = [];

      parsed.publications.forEach((item, idx) => {
        if (!selected[`publications:${idx}`]) return;
        const t = String(item.title || "").trim();
        if (!t || existingTitles.has(t.toLowerCase())) return;
        existingTitles.add(t.toLowerCase());
        newRecords.push({
          id: `pub-imp-${Date.now()}-${idx}`,
          type: "publication",
          subtype: item.subtype || "Journal",
          title: t,
          authors: item.authors || "",
          journal: item.journal || "",
          date: item.date || "",
        });
        addedCount++;
      });

      parsed.awards.forEach((item, idx) => {
        if (!selected[`awards:${idx}`]) return;
        const t = String(item.title || "").trim();
        if (!t || existingTitles.has(t.toLowerCase())) return;
        existingTitles.add(t.toLowerCase());
        newRecords.push({
          id: `awd-imp-${Date.now()}-${idx}`,
          type: "award",
          category: item.category || "faculty",
          title: t,
          recipient: item.recipient || "",
          organization: item.organization || "",
          date: item.date || "",
        });
        addedCount++;
      });

      if (newRecords.length > 0) {
        saveDatasetRecords("repo-records", [...newRecords, ...existingRecords]);
      }

      // 2. Projects -> research-projects dataset
      const existingProjects = getDatasetRecords("research-projects", DATA_SEEDS["research-projects"]);
      const projTitles = new Set(existingProjects.map((p: any) => String(p.title || "").trim().toLowerCase()));
      const newProjects = parsed.projects
        .filter((item, idx) => selected[`projects:${idx}`] && item.title && !projTitles.has(String(item.title).trim().toLowerCase()))
        .map((item, idx) => ({
          id: `proj-imp-${Date.now()}-${idx}`,
          title: item.title,
          fundingAgency: item.fundingAgency || "",
          duration: item.duration || "",
          amount: item.amount || "",
          status: item.status || "Completed",
          type: item.type || "external",
          description: item.description || "",
        }));
      if (newProjects.length > 0) {
        saveDatasetRecords("research-projects", [...newProjects, ...existingProjects]);
        addedCount += newProjects.length;
      }

      // 3. Training -> training-coord dataset
      const existingTraining = getDatasetRecords("training-coord", DATA_SEEDS["training-coord"]);
      const trainTitles = new Set(existingTraining.map((t: any) => String(t.title || "").trim().toLowerCase()));
      const newTraining = parsed.training
        .filter((item, idx) => selected[`training:${idx}`] && item.title && !trainTitles.has(String(item.title).trim().toLowerCase()))
        .map((item, idx) => ({
          id: `trn-imp-${Date.now()}-${idx}`,
          title: item.title,
          venue: item.venue || "",
          date: item.date || "",
          description: item.description || "",
        }));
      if (newTraining.length > 0) {
        saveDatasetRecords("training-coord", [...newTraining, ...existingTraining]);
        addedCount += newTraining.length;
      }

      // 4. Academics -> academic-talks dataset
      const existingTalks = getDatasetRecords("academic-talks", DATA_SEEDS["academic-talks"]);
      const talkTitles = new Set(existingTalks.map((t: any) => String(t.title || "").trim().toLowerCase()));
      const newTalks = parsed.academics
        .filter((item, idx) => selected[`academics:${idx}`] && item.title && !talkTitles.has(String(item.title).trim().toLowerCase()))
        .map((item, idx) => ({
          id: `acad-imp-${Date.now()}-${idx}`,
          title: item.title,
          institution: item.institution || "",
          date: item.date || "",
          description: item.description || "",
        }));
      if (newTalks.length > 0) {
        saveDatasetRecords("academic-talks", [...newTalks, ...existingTalks]);
        addedCount += newTalks.length;
      }

      // 5. Collaborations -> collaborations-mous dataset
      const existingMous = getDatasetRecords("collaborations-mous", DATA_SEEDS["collaborations-mous"]);
      const mouTitles = new Set(existingMous.map((m: any) => String(m.title || "").trim().toLowerCase()));
      const newMous = parsed.collaborations
        .filter((item, idx) => selected[`collaborations:${idx}`] && item.title && !mouTitles.has(String(item.title).trim().toLowerCase()))
        .map((item, idx) => ({
          id: `mou-imp-${Date.now()}-${idx}`,
          title: item.title,
          organization: item.organization || "",
          date: item.date || "",
          description: item.description || "",
        }));
      if (newMous.length > 0) {
        saveDatasetRecords("collaborations-mous", [...newMous, ...existingMous]);
        addedCount += newMous.length;
      }

      toast.success(`Saved ${addedCount} new record(s) across sections!`);
      setParsed(null);
    } finally {
      setSaving(false);
    }
  };

  const totalFound = parsed
    ? (Object.values(parsed) as any[][]).reduce((acc, arr) => acc + arr.length, 0)
    : 0;

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
            <FileText className="h-4 w-4 text-sky-600" />
            Smart Document Import (PDF / Word)
          </h3>
          <p className="text-xs text-text-muted mt-0.5">
            Upload a single .pdf, .docx, or .txt file with monthly updates. Extracted items are previewed before saving.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0 self-start sm:self-auto">
          {parsing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {parsing ? "Parsing..." : "Upload PDF / Word"}
          <input
            type="file"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            disabled={parsing}
            className="hidden"
          />
        </label>
      </div>

      {parsed && (
        <div className="space-y-4 pt-2 border-t border-border">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-foreground">
              Found {totalFound} item(s){" "}
              <span className="text-text-muted font-normal">
                (parsed via {parseSource === "gemini" ? "Gemini AI" : "Heading Parser"})
              </span>
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setParsed(null)}
                className="px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                disabled={saving || totalFound === 0}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Confirm & Save Selected"}
              </button>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {(Object.keys(parsed) as Array<keyof ParsedSections>).map((sec) => {
              const items = parsed[sec];
              if (!items || items.length === 0) return null;
              return (
                <div key={sec} className="rounded-lg border border-border p-3 space-y-2 bg-secondary/10">
                  <div className="text-xs font-bold text-foreground">
                    {SECTION_LABELS[sec]} ({items.length})
                  </div>
                  <div className="space-y-1.5">
                    {items.map((item, idx) => {
                      const key = `${sec}:${idx}`;
                      return (
                        <label key={key} className="flex items-start gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(selected[key])}
                            onChange={(e) => setSelected((prev) => ({ ...prev, [key]: e.target.checked }))}
                            className="mt-0.5"
                          />
                          <span className="leading-snug">
                            <span className="font-semibold text-foreground">{item.title}</span>
                            {item.date && <span className="text-text-muted ml-1.5">({item.date})</span>}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
