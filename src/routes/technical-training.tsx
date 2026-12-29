import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  Building2,
  Globe,
  Briefcase,
  Library,
  Award,
  BookOpen,
  GraduationCap,
  Download,
  FileText,
} from "lucide-react";
import { useRecords, formatDate, type RepoRecord } from "@/lib/repository-data";
import { parseDateSafe, formatDateRange } from "@/lib/utils";
import { StickySectionNav } from "@/components/sticky-section-nav";
import { resolveAssetUrl } from "@/lib/storage-service";
import { PageHero } from "@/components/page-hero";
import { CardImageCarousel } from "@/components/card-image-carousel";
import { useSiteSettings, useDatasetRecords, DATA_SEEDS } from "@/lib/admin-store";

const technicalTrainingSearchSchema = z.object({
  tab: z.enum(["pdp", "coordinator", "itec", "itp", "host", "pg"]).optional(),
});

export const Route = createFileRoute("/technical-training")({
  validateSearch: (search) => technicalTrainingSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Technical Training & PG Courses — Aazhi Research Laboratory" },
      {
        name: "description",
        content:
          "Professional development programmes, ITEC activities, industrial training, PG courses, and host institution engagements at ARL.",
      },
    ],
  }),
  component: TechnicalTrainingPage,
});

function renderAttachments(r: RepoRecord) {
  if (!r.attachments || r.attachments.length === 0) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {r.attachments.map((att) => (
        <a
          key={att.id}
          href={resolveAssetUrl(att.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded bg-secondary px-1.5 py-0.5 text-[9px] font-semibold text-secondary-foreground hover:bg-primary/20 hover:text-primary transition"
        >
          <Paperclip className="h-2.5 w-2.5" />
          {att.name} ({att.size})
        </a>
      ))}
    </div>
  );
}

const extractYear = (dateStr?: string): string => {
  if (!dateStr) return "N/A";
  const match = String(dateStr).match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : formatDate(dateStr);
};

function TrainingTable({
  title,
  id,
  items,
  headers,
  accentClass,
  borderClass,
  icon: Icon,
  renderRow,
  onExportExcel,
  onExportPdf,
}: {
  title: string;
  id: string;
  items: RepoRecord[];
  headers: string[];
  accentClass: string;
  borderClass: string;
  icon: React.ComponentType<{ className?: string }>;
  renderRow: (r: RepoRecord) => React.ReactNode;
  onExportExcel?: () => void;
  onExportPdf?: () => void;
}) {
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [items]);

  const pagedItems = items.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div
        className={`border-b ${borderClass} pb-3 flex flex-col items-center gap-3`}
      >
        <div className="flex items-center gap-2 justify-center">
          <Icon className={`h-6 w-6 ${accentClass}`} />
          <h2 className="text-xl font-bold tracking-tight text-foreground text-center">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {onExportExcel && (
              <button
                onClick={onExportExcel}
                className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground hover:bg-accent hover:text-teal-500 transition-colors cursor-pointer select-none"
              >
                <Download className="h-3 w-3" /> Excel
              </button>
            )}
            {onExportPdf && (
              <button
                onClick={onExportPdf}
                className="inline-flex items-center gap-1 rounded border border-border bg-background px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground hover:bg-accent hover:text-teal-500 transition-colors cursor-pointer select-none"
              >
                <FileText className="h-3 w-3" /> PDF
              </button>
            )}
          </div>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded bg-secondary/80 ${accentClass} font-mono border ${borderClass}`}
          >
            {items.length} records
          </span>
        </div>
      

      <div className="mt-4 orl-table-container">
        <table className="orl-table">
          <thead>
            <tr>
              {headers.map((h) => (
                <th key={h}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pagedItems.map((item) => (
              <tr
                key={item.id}
              >
                {renderRow(item)}
              </tr>
            ))}
            {pagedItems.length === 0 && (
              <tr>
                <td
                  colSpan={headers.length}
                  className="px-4 py-10 text-center text-xs text-text-muted"
                >
                  No records match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3 text-xs text-muted-foreground pt-1">
          <span>
            Showing {(page - 1) * pageSize + 1}–
            {Math.min(page * pageSize, items.length)} of {items.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 disabled:opacity-40 hover:bg-accent hover:text-accent-foreground transition cursor-pointer select-none"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>
            <span className="px-2 tabular-nums">
              Page {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 disabled:opacity-40 hover:bg-accent hover:text-accent-foreground transition cursor-pointer select-none"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function EventShowcase({
  title,
  items,
}: {
  title: string;
  items: { id: string; image?: string; caption?: string; displayOrder?: number }[];
}) {
  const sorted = useMemo(
    () => [...(items || [])].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)),
    [items],
  );
  const [activeIdx, setActiveIdx] = useState(0);

  // Keep the active index valid when the number of images changes.
  useEffect(() => {
    setActiveIdx((prev) => (sorted.length === 0 ? 0 : prev % sorted.length));
  }, [sorted.length]);

  // Auto-advance to the next image every 5 seconds, looping back to the first.
  useEffect(() => {
    if (sorted.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % sorted.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [sorted.length]);

  if (sorted.length === 0) return null;

  const current = sorted[Math.min(activeIdx, sorted.length - 1)];

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="relative aspect-video w-full bg-black/30">
          {sorted.map((item, idx) => (
            <img
              key={item.id}
              src={resolveAssetUrl(item.image)}
              alt={item.caption || title}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-in-out ${
                idx === activeIdx ? "opacity-100" : "opacity-0 pointer-events-none"
              }`}
            />
          ))}

          {/* Slide indicator dots */}
          {sorted.length > 1 && (
            <div className="absolute top-2 right-2 flex gap-1.5">
              {sorted.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Show image ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeIdx ? "w-4 bg-cyan-400" : "w-1.5 bg-white/50 hover:bg-white/80"
                  }`}
                />
              ))}
            </div>
          )}

          {current?.caption && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 py-2 text-[11px] font-semibold text-white">
              {current.caption}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function TechnicalTrainingPage() {
  const settings = useSiteSettings();
  const { tab } = Route.useSearch();
  const records = useRecords();
  const coordImgs = useDatasetRecords("training-img-coord", DATA_SEEDS["training-img-coord"]);
  const pdpImgs = useDatasetRecords("training-img-pdp", DATA_SEEDS["training-img-pdp"]);
  const itecImgs = useDatasetRecords("training-img-itec", DATA_SEEDS["training-img-itec"]);
  const hostImgs = useDatasetRecords("training-img-host", DATA_SEEDS["training-img-host"]);
  const internshipImgs = useDatasetRecords("training-img-internship", DATA_SEEDS["training-img-internship"]);

  const trainingShowcases = useMemo(
    () =>
      [
        { title: "PDP as Coordinator", items: coordImgs },
        { title: "PDP as Resource Person", items: pdpImgs },
        { title: "ITEC Programmes", items: itecImgs },
        { title: "HOST Programmes", items: hostImgs },
        { title: "Internship", items: internshipImgs },
      ],
    [coordImgs, pdpImgs, itecImgs, hostImgs, internshipImgs],
  );

  const [q, setQ] = useState("");
  const [sortDesc, setSortDesc] = useState(true);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [previewTopicId, setPreviewTopicId] = useState<string | null>(null);

  useEffect(() => {
    const openForHash = (hash: string) => {
      const clean = hash.replace(/^#/, "");
      if (["coord", "pdp", "itec", "host", "internship"].includes(clean)) {
        setPreviewTopicId(clean);
        setActiveTopicId(null);
      }
    };
    if (window.location.hash) openForHash(window.location.hash);
    const handler = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail?.hash) openForHash(detail.hash);
    };
    window.addEventListener("uwarl-open-section", handler);
    return () => window.removeEventListener("uwarl-open-section", handler);
  }, []);

  useEffect(() => {
    if (tab) {
      let targetId: string = tab;
      if (tab === "coordinator") targetId = "coord";
      const el = document.getElementById(targetId);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [tab]);

  const rawTraining = useMemo(() => {
    return records.filter((r) =>
      ["pdp", "coord", "itec", "itp", "host", "pg"].includes(r.type),
    );
  }, [records]);

  const filteredTraining = useMemo(() => {
    const query = q.trim().toLowerCase();
    let result = rawTraining;
    if (query) {
      result = rawTraining.filter((r) => {
        const haystack = [
          r.title,
          r.organization ?? "",
          r.code ?? "",
          r.role ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }
    return sortDesc
      ? [...result].sort((a, b) => parseDateSafe(b.date).getTime() - parseDateSafe(a.date).getTime())
      : [...result].sort((a, b) => parseDateSafe(a.date).getTime() - parseDateSafe(b.date).getTime());
  }, [rawTraining, q, sortDesc]);

  // Derived counts for filtered items
  const hostItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "host"),
    [filteredTraining],
  );
  const itecItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "itec"),
    [filteredTraining],
  );
  const itpItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "itp"),
    [filteredTraining],
  );
  // "PDP as Coordinator" shows records stored with type="coord" (default role
  // "Coordinator"), and "PDP as Resource Person" shows records stored with
  // type="pdp" (default role "Resource Person") — matching how records are
  // created in the admin dataset editor.
  const pdpItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "pdp"),
    [filteredTraining],
  );
  const coordItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "coord"),
    [filteredTraining],
  );
  const pgItems = useMemo(
    () => filteredTraining.filter((r) => r.type === "pg"),
    [filteredTraining],
  );

  // Internship records are managed on the People page (people-internships) and
  // mirrored here after the Host section.
  const internships = useDatasetRecords("people-internships", DATA_SEEDS["people-internships"]) as any[];
  const internshipItems = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = query
      ? internships.filter((i) =>
          [i.name, i.institution, i.topic, i.duration]
            .join(" ")
            .toLowerCase()
            .includes(query),
        )
      : internships;
    return [...list].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [internships, q]);

  // Raw counts for nav indicators (always derived from full dataset)
  const rawHostCount = useMemo(
    () => rawTraining.filter((r) => r.type === "host").length,
    [rawTraining],
  );
  const rawItecCount = useMemo(
    () => rawTraining.filter((r) => r.type === "itec").length,
    [rawTraining],
  );
  const rawItpCount = useMemo(
    () => rawTraining.filter((r) => r.type === "itp").length,
    [rawTraining],
  );
  const rawPdpCount = useMemo(
    () => rawTraining.filter((r) => r.type === "pdp").length,
    [rawTraining],
  );
  const rawCoordCount = useMemo(
    () => rawTraining.filter((r) => r.type === "coord").length,
    [rawTraining],
  );
  const rawPgCount = useMemo(
    () => rawTraining.filter((r) => r.type === "pg").length,
    [rawTraining],
  );

  const handleScroll = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const offset = 158;
      const elementPosition = el.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const navItems = useMemo(() => [
    { label: "PDP as Coordinator", id: "coord", icon: Award, count: rawCoordCount, theme: "teal" as const },
    { label: "PDP as Resource Person", id: "pdp", icon: Library, count: rawPdpCount, theme: "teal" as const },
    { label: "ITEC", id: "itec", icon: Globe, count: rawItecCount, theme: "teal" as const },
    { label: "ITP", id: "itp", icon: Briefcase, count: rawItpCount, theme: "teal" as const },
    { label: "Host Programmes", id: "host", icon: Building2, count: rawHostCount, theme: "teal" as const },
    { label: "Internship", id: "internship", icon: GraduationCap, count: internships.length, theme: "teal" as const },
    { label: "PG Programmes", id: "pg", icon: BookOpen, count: rawPgCount, theme: "indigo" as const }
  ], [rawPdpCount, rawCoordCount, rawItecCount, rawItpCount, rawHostCount, rawPgCount, internships.length]);

 
const exportCoordExcel = () => {
  const exportData = coordItems.map(r => ({
    date: extractYear(r.date),
    title: r.title,
    code: r.code || "—",
    duration: formatDateRange(r.duration) || "—",
    mode: r.mode || "—"
  }));

  import("@/lib/export-helper").then(mod => {
    mod.exportToExcel(
      exportData,
      [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Code", key: "code" },
        { label: "Duration", key: "duration" },
        { label: "Mode", key: "mode" }
      ],
      "orl_training_pdp_coordinator"
    );
  });
};

const exportCoordPdf = () => {
  const exportData = coordItems.map(r => ({
    date: extractYear(r.date),
    title: r.title,
    code: r.code || "—",
    duration: formatDateRange(r.duration) || "—",
    mode: r.mode || "—"
  }));

  import("@/lib/export-helper").then(mod => {
    mod.exportToPdf(
      "PDP as Coordinator",
      exportData,
      [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Code", key: "code" },
        { label: "Duration", key: "duration" },
        { label: "Mode", key: "mode" }
      ],
            "orl_training_pdp_coordinator",
      q
    );
  });
};

  const exportItecExcel = () => {
    const exportData = itecItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToExcel(exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_itec");
    });
  };

  const exportItecPdf = () => {
    const exportData = itecItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToPdf("ITEC Programmes", exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_itec", q);
    });
  };

  const exportItpExcel = () => {
    const exportData = itpItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToExcel(exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_itp");
    });
  };

  const exportItpPdf = () => {
    const exportData = itpItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToPdf("ITP Programmes", exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_itp", q);
    });
  };

  const exportHostExcel = () => {
    const exportData = hostItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      organization: r.organization || "—",
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToExcel(exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Host Institution", key: "organization" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_host");
    });
  };

  const exportHostPdf = () => {
    const exportData = hostItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      organization: r.organization || "—",
      duration: r.duration || "—",
      role: r.role || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToPdf("Host Institution Sessions", exportData, [
        { label: "Year", key: "date" },
        { label: "Programme Title", key: "title" },
        { label: "Host Institution", key: "organization" },
        { label: "Duration", key: "duration" },
        { label: "Role", key: "role" }
      ], "orl_training_host", q);
    });
  };

  const exportPgExcel = () => {
    const exportData = pgItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      code: r.code || "—",
      organization: r.organization || "—",
      duration: r.duration || "—",
      mode: r.mode || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToExcel(exportData, [
        { label: "Year", key: "date" },
        { label: "Subject Name", key: "title" },
        { label: "Subject Code", key: "code" },
        { label: "Programme", key: "organization" },
        { label: "Semester", key: "duration" },
        { label: "No. of Students", key: "mode" }
      ], "orl_training_pg");
    });
  };

  const exportPgPdf = () => {
    const exportData = pgItems.map(r => ({
      date: extractYear(r.date),
      title: r.title,
      code: r.code || "—",
      organization: r.organization || "—",
      duration: r.duration || "—",
      mode: r.mode || "—"
    }));
    import("@/lib/export-helper").then(mod => {
      mod.exportToPdf("Post Graduate Courses (M.Tech)", exportData, [
        { label: "Year", key: "date" },
        { label: "Subject Name", key: "title" },
        { label: "Subject Code", key: "code" },
        { label: "Programme", key: "organization" },
        { label: "Semester", key: "duration" },
        { label: "No. of Students", key: "mode" }
      ], "orl_training_pg", q);
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 transition-colors duration-300 page-technical-training">
      <PageHero
        title={settings.trainingHero?.title || "Technical Training & Courses"}
        subtitle={settings.trainingHero?.subtitle || "Capacity building, professional training programmes, and international technical delegations"}
        description={settings.trainingHero?.description || "ITEC international sessions, professional development programs, and post-graduate engineering courses taught and coordinated by the laboratory faculty."}
        mediaType={settings.trainingHero?.mediaType || "none"}
        mediaUrl={settings.trainingHero?.mediaUrl || ""}
        mediaPosition={settings.trainingHero?.mediaPosition || "background"}
        overlayOpacity={settings.trainingHero?.overlayOpacity !== undefined ? settings.trainingHero.overlayOpacity : 60}
      />

      {/* 5 Topic Image Slideshows (2x2 + Centered 5th Card — Click any box to open its table) */}
      <div className="relative mx-auto max-w-5xl px-6 mt-10">
        <div className="pointer-events-none absolute -inset-x-6 -top-6 -bottom-6 -z-10 rounded-3xl bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-50/70 via-slate-50/40 to-transparent dark:from-teal-950/20 dark:via-zinc-950/10 dark:to-transparent" />
        <div className="grid gap-8 grid-cols-1 md:grid-cols-2">
        {trainingShowcases.map((s, idx) => {
          const topicMap: Record<string, string> = {
            "PDP as Coordinator": "coord",
            "PDP as Resource Person": "pdp",
            "ITEC Programmes": "itec",
            "ITEC": "itec",
            "HOST Programmes": "host",
            "Internship": "internship",
          };
          const topicId = topicMap[s.title] || "coord";
          const isLastOdd = trainingShowcases.length % 2 === 1 && idx === trainingShowcases.length - 1;
          return (
            <div
              key={s.title}
              onClick={() => setActiveTopicId(topicId)}
              className={`cursor-pointer group rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-sm p-5 shadow-sm hover:-translate-y-1 hover:border-teal-500/50 hover:shadow-xl transition-all duration-300 ${
                isLastOdd ? "md:col-span-2 md:max-w-[calc(50%-1rem)] md:mx-auto w-full" : ""
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400 group-hover:text-teal-600 transition-colors">
                  {s.title}
                </h3>
                <span className="rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200/70 dark:border-teal-800/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  {s.items.length} {s.items.length === 1 ? "Photo" : "Photos"}
                </span>
              </div>
              {s.items.length > 0 ? (
                <EventShowcase title={s.title} items={s.items} />
              ) : (
                <div className="aspect-video rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-xs font-semibold text-muted-foreground">
                  No preview images
                </div>
              )}
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] font-medium text-muted-foreground">
                  Click to explore records
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50/80 dark:bg-teal-950/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                  View Records <span className="transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                </span>
              </div>
            </div>
          );
        })}
        </div>
      </div>

      {/* Big Image Carousel Preview Modal (when selected from header dropdown) */}
      {previewTopicId && !activeTopicId && (() => {
        const previewMeta: Record<string, { label: string; imgs: any[] }> = {
          coord: { label: "PDP as Coordinator", imgs: coordImgs },
          pdp: { label: "PDP as Resource Person", imgs: pdpImgs },
          itec: { label: "ITEC Programmes", imgs: itecImgs },
          host: { label: "HOST Programmes", imgs: hostImgs },
          internship: { label: "Internships", imgs: internshipImgs },
        };
        const meta = previewMeta[previewTopicId];
        if (!meta) return null;
        const imgUrls = (meta.imgs || [])
          .map((x: any) => (typeof x === "string" ? x : x?.image || x?.url || ""))
          .filter((u: any) => typeof u === "string" && u.trim().length > 0);
        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
            onClick={() => setPreviewTopicId(null)}
          >
            <div
              className="w-full max-w-3xl rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                  {meta.label}
                </h3>
                <button
                  type="button"
                  onClick={() => setPreviewTopicId(null)}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-bold hover:bg-secondary cursor-pointer"
                >
                  Close
                </button>
              </div>
              {imgUrls.length > 0 && (
                <CardImageCarousel
                  images={imgUrls}
                  title={meta.label}
                  activeColorClass="bg-teal-500"
                />
              )}
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTopicId(previewTopicId);
                    setPreviewTopicId(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-5 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  View Records →
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      <StickySectionNav items={navItems} onItemClick={(id) => setActiveTopicId(id)} />

      {/* Slide-over / Modal Drawer for Active Topic Table */}
      {activeTopicId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 md:p-8"
          onClick={() => setActiveTopicId(null)}
        >
          <div
            className="relative w-full max-w-6xl max-h-[88vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-background p-6 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
              <label className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by programme title, code, role or organization..."
                  className="w-full rounded border border-input bg-background py-2 pl-9 pr-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/30 transition-all"
                />
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSortDesc((s) => !s)}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer select-none"
                >
                  <ArrowUpDown className="h-3.5 w-3.5" />
                  Sort by Date ({sortDesc ? "Newest first" : "Oldest first"})
                </button>
                <button
                  onClick={() => setActiveTopicId(null)}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 px-3 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Close ✕
                </button>
              </div>
            </div>

            <div className="space-y-8">
              {activeTopicId === "coord" && (
          <TrainingTable
            title="PDP as Coordinator"
            id="coord"
            items={coordItems}
            icon={Award}
            accentClass="text-teal-600 dark:text-teal-400"
            borderClass="border-teal-500/20"
                   headers={["Year", "Programme Title", "Code", "Duration", "Mode"]}
            onExportExcel={exportCoordExcel}
            onExportPdf={exportCoordPdf}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {extractYear(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground font-mono">
                  {r.code || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
  {formatDateRange(r.duration) || "—"}
</td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.mode || "—"}
                </td>
              </>
            )}
          />
          )}
          {activeTopicId === "pdp" && (
          <TrainingTable
  title="PDP as Resource Person"
  id="pdp"
  items={pdpItems}
  icon={Library}
  accentClass="text-teal-600 dark:text-teal-400"
  borderClass="border-teal-500/20"
  headers={["Year", "Programme Title", "Code", "Duration", "Mode"]}
  onExportExcel={exportPgExcel}
  onExportPdf={exportPgPdf}
  renderRow={(r) => (
    <>
      <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
       {extractYear(r.date)}
      </td>
      <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
        {r.title}
        {renderAttachments(r)}
      </td>
      <td className="px-4 py-3 align-top text-xs text-muted-foreground font-mono">
        {r.code || "—"}
      </td>
           <td className="px-4 py-3 align-top text-xs text-muted-foreground">
        {r.duration || "—"}
      </td>
      <td className="px-4 py-3 align-top text-xs text-muted-foreground">
        {r.mode || "—"}
      </td>
       </>
  )}
/>
          )}

          {activeTopicId === "itec" && (
          <>
          {/* ITEC */}

          {/* ITEC */}
          <TrainingTable
            title="ITEC Programmes"
            id="itec"
            items={[...itecItems, ...itpItems]}
            icon={Globe}
            accentClass="text-teal-600 dark:text-teal-400"
            borderClass="border-teal-500/20"
            headers={["Year", "Programme Title", "Duration", "Role"]}
            onExportExcel={exportItecExcel}
            onExportPdf={exportItecPdf}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {extractYear(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.duration || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.role || "—"}
                </td>
              </>
            )}
          />

          {/* ITP */}
          <TrainingTable
            title="ITP Programmes"
            id="itp"
            items={itpItems}
            icon={Briefcase}
            accentClass="text-teal-600 dark:text-teal-400"
            borderClass="border-teal-500/20"
            headers={["Year", "Programme Title", "Duration", "Role"]}
            onExportExcel={exportItpExcel}
            onExportPdf={exportItpPdf}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {extractYear(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.duration || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.role || "—"}
                </td>
              </>
            )}
          />

          </>
          )}

          {activeTopicId === "host" && (
          <>
          {/* HOST */}
          <TrainingTable
            title="Host Institution Sessions"
            id="host"
            items={hostItems}
            icon={Building2}
            accentClass="text-teal-600 dark:text-teal-400"
            borderClass="border-teal-500/20"
            headers={[
              "Year",
              "Programme Title",
              "Host Institution",
              "Duration",
              "Role",
            ]}
            onExportExcel={exportHostExcel}
            onExportPdf={exportHostPdf}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {extractYear(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.duration || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.role || "—"}
                </td>
              </>
            )}
          />
          </>
          )}

          {activeTopicId === "internship" && (
          <>
          {/* INTERNSHIPS (mirrored from the People dataset) */}
          <TrainingTable
            title="Internships"
            id="internship"
            items={internshipItems as any}
            icon={GraduationCap}
            accentClass="text-teal-600 dark:text-teal-400"
            borderClass="border-teal-500/20"
            headers={["Name", "University/Institute",  "Duration"]}
            renderRow={(r: any) => (
              <>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.name || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.institution || "—"}
                </td>
               
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.duration || "—"}
                </td>
              </>
            )}
          />
          </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )};

