import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import {
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  GraduationCap,
  MessagesSquare,
  Presentation,
  ClipboardList,
  Download,
  FileText,
} from "lucide-react";
import { useRecords, formatDate, type RepoRecord } from "@/lib/repository-data";
import {
  parseDateSafe,
  isValidImage,
  formatDateRange,
} from "@/lib/utils";
import { StickySectionNav } from "@/components/sticky-section-nav";
import { resolveAssetUrl } from "@/lib/storage-service";
import { PageHero } from "@/components/page-hero";
import { CardImageCarousel } from "@/components/card-image-carousel";
import { useSiteSettings, useDatasetRecords, DATA_SEEDS } from "@/lib/admin-store";

const academicActivitiesSearchSchema = z.object({
  tab: z.enum(["dc", "talks", "workshops", "bos"]).optional(),
});

export const Route = createFileRoute("/academic-activities")({
  validateSearch: (search) => {
    const res = academicActivitiesSearchSchema.safeParse(search);
    return res.success ? res.data : {};
  },
  head: () => ({
    meta: [
      { title: "Academic Roles & Activities — Aazhi Research Laboratory" },
      {
        name: "description",
        content:
          "Explore doctoral research supervision, invited academic talks, workshops, and board of studies governance at ARL.",
      },
    ],
  }),
  component: AcademicActivitiesPage,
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

function AcademicTable({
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
      id={id}
      className={`scroll-mt-28 rounded-xl border border-border bg-card p-6 shadow-sm hover:${borderClass} transition-all duration-300`}
    >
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
</div>

      {/* Mobile Card View (fits 100% width, no horizontal scroll) */}
      <div className="mt-4 space-y-3 md:hidden">
        {pagedItems.map((item) => {
          const venue = item.institution || item.venue || item.organization || item.department || "";
          const roleOrType = item.role || item.type || item.category || "";
          return (
            <div
              key={item.id}
              className="rounded-lg border border-border bg-card p-3.5 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center rounded bg-zinc-950 text-white dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold tabular-nums">
                  {item.date || item.year || "—"}
                </span>
                {roleOrType && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    {roleOrType}
                  </span>
                )}
              </div>
              <h4 className="text-xs font-bold text-foreground leading-snug break-words">
                {item.title || item.topic || item.name}
              </h4>
              {venue && (
                <p className="text-[11px] text-text-secondary leading-snug break-words">
                  {venue}
                </p>
              )}
              {item.description && (
                <p className="text-[11px] text-text-muted leading-snug break-words pt-1 border-t border-border/50">
                  {item.description}
                </p>
              )}
            </div>
          );
        })}
        {pagedItems.length === 0 && (
          <div className="rounded-lg border border-border bg-card px-4 py-10 text-center text-xs text-text-muted">
            No records match the current filters.
          </div>
        )}
      </div>

      <div className="hidden md:block mt-4 orl-table-container">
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

function AcademicActivitiesPage() {
  const settings = useSiteSettings();
  const pgCourses = useDatasetRecords("academic-pg-courses", []) as any[];
  const { tab } = Route.useSearch();
  const records = useRecords();

  const [q, setQ] = useState("");
  const [sortDesc, setSortDesc] = useState(true);

  useEffect(() => {
    if (tab) {
      let targetId: string = tab;
      if (tab === "dc") targetId = "supervision";
      const el = document.getElementById(targetId);
      if (el) {
        const timer = setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth" });
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [tab]);

  const rawActivities = useMemo(() => {
    return records.filter((r) =>
      ["dc", "talk", "workshop", "bos"].includes(r.type),
    );
  }, [records]);

  const filteredActivities = useMemo(() => {
    const query = q.trim().toLowerCase();
    let result = rawActivities;
    if (query) {
      result = rawActivities.filter((r) => {
        const haystack = [
          r.title,
          r.organization ?? "",
          r.place ?? "",
          r.summary ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }
    return sortDesc
      ? [...result].sort((a, b) => parseDateSafe(b.date).getTime() - parseDateSafe(a.date).getTime())
      : [...result].sort((a, b) => parseDateSafe(a.date).getTime() - parseDateSafe(b.date).getTime());
  }, [rawActivities, q, sortDesc]);

  // Derived counts for filtered items
  const dcItems = useMemo(
    () => filteredActivities.filter((r) => r.type === "dc"),
    [filteredActivities],
  );
  const talkItems = useMemo(
    () => filteredActivities.filter((r) => r.type === "talk"),
    [filteredActivities],
  );
  const workshopItems = useMemo(
    () => filteredActivities.filter((r) => r.type === "workshop"),
    [filteredActivities],
  );
  const bosItems = useMemo(
    () => filteredActivities.filter((r) => r.type === "bos"),
    [filteredActivities],
  );

  // Raw counts for nav indicators (always derived from full dataset)
  const rawDcCount = useMemo(
    () => rawActivities.filter((r) => r.type === "dc").length,
    [rawActivities],
  );
  const rawTalkCount = useMemo(
    () => rawActivities.filter((r) => r.type === "talk").length,
    [rawActivities],
  );
  const rawWorkshopCount = useMemo(
    () => rawActivities.filter((r) => r.type === "workshop").length,
    [rawActivities],
  );
  const rawBosCount = useMemo(
    () => rawActivities.filter((r) => r.type === "bos").length,
    [rawActivities],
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

  const rawTraining = useDatasetRecords("training", DATA_SEEDS["training"] || []) as any[];
  const pgItems = useMemo(() => {
    const query = q.trim().toLowerCase();
    const list = rawTraining.filter((r) => r.type === "pg");
    const filtered = query
      ? list.filter((r) =>
          [r.title, r.code, r.organization, r.duration, r.date]
            .join(" ")
            .toLowerCase()
            .includes(query),
        )
      : list;
    return [...filtered].sort((a, b) => {
      const da = parseDateSafe(a.date).getTime();
      const db = parseDateSafe(b.date).getTime();
      return sortDesc ? db - da : da - db;
    });
  }, [rawTraining, q, sortDesc]);
  const rawPgCount = useMemo(() => rawTraining.filter((r) => r.type === "pg").length, [rawTraining]);

  const navItems = useMemo(() => [
    { label: "PG Courses", id: "pg", icon: GraduationCap, count: rawPgCount, theme: "indigo" as const },
    { label: "Invited Talks", id: "talks", icon: MessagesSquare, count: rawTalkCount, theme: "sky" as const },
    { label: "Workshops", id: "workshops", icon: Presentation, count: rawWorkshopCount, theme: "cyan" as const },
    { label: "Board of Studies", id: "bos", icon: ClipboardList, count: rawBosCount, theme: "emerald" as const },
    { label: "Research Meetings", id: "dc", icon: GraduationCap, count: rawDcCount, theme: "indigo" as const }
  ], [rawPgCount, rawDcCount, rawTalkCount, rawWorkshopCount, rawBosCount]);

  // Admin-managed carousel images (add/delete in the CMS); fall back to images
  // from the academic activity records when none are set.
  const carouselDataset = useDatasetRecords("academic-carousel", DATA_SEEDS["academic-carousel"]);
  const carouselImages = useMemo(() => {
    const adminImgs = [...carouselDataset]
      .sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .map((c: any) => c.image)
      .filter(isValidImage);
    if (adminImgs.length > 0) return adminImgs;

    const imgs: string[] = [];
    rawActivities.forEach((r: any) => {
      if (r.showcaseImage) imgs.push(r.showcaseImage);
      if (Array.isArray(r.images)) imgs.push(...r.images);
      if (Array.isArray(r.attachments)) {
        r.attachments.forEach((a: any) => {
          if (a && a.kind === "Image" && a.url) imgs.push(a.url);
        });
      }
    });
    return Array.from(new Set(imgs.filter(isValidImage)));
  }, [carouselDataset, rawActivities]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 transition-colors duration-300 page-academic-activities">
      <PageHero
        title={settings.academicHero?.title && settings.academicHero.title !== "Academic Activities" ? settings.academicHero.title : "Academic Roles & Activities"}
        subtitle={settings.academicHero?.subtitle || "Workshops, Seminars, & Technical Events"}
        description={settings.academicHero?.description || "Explore doctoral research supervision, academic committee memberships, invited presentations, keynotes, workshops, and educational governance roles managed by ARL members."}
        mediaType={settings.academicHero?.mediaType || "none"}
        mediaUrl={settings.academicHero?.mediaUrl || ""}
        mediaPosition={settings.academicHero?.mediaPosition || "background"}
        overlayOpacity={settings.academicHero?.overlayOpacity !== undefined ? settings.academicHero.overlayOpacity : 60}
      />

      {/* 16:9 image carousel, centered, above the section navigation */}
      {carouselImages.length > 0 && (
        <div className="mx-auto max-w-2xl px-6 mt-8">
          <CardImageCarousel
            images={carouselImages}
            title="Academic Roles & Activities"
            activeColorClass="bg-sky-500"
          />
        </div>
      )}

      <StickySectionNav items={navItems} />

      {/* Main Content Area */}
      <div className="mx-auto max-w-6xl px-6 mt-10 space-y-10">

        {/* Global Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-secondary/20 max-w-6xl mx-auto">
          <label className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by candidate, role, talk title or institution..."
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
          </div>
        </div>

        {/* Post Graduate Courses (M.Tech) + Responsibilities 2-Column Grid */}
        <div className="grid gap-6 lg:grid-cols-2 items-start">
          <AcademicTable
            title="Post Graduate Courses (M.Tech)"
            id="pg-courses"
            icon={GraduationCap}
            accentClass="text-indigo-600 dark:text-indigo-400"
            borderClass="border-indigo-500/30"
            items={pgCourses}
            headers={["Year", "Subject Name", "Subject Code", "Programme", "Semester", "No. of Students"]}
            renderRow={(r) => (
              <>
                <td className="px-3 py-2.5 text-xs tabular-nums">{r.year || r.date || "—"}</td>
                <td className="px-3 py-2.5 text-xs font-semibold">{r.subjectName || r.title || "—"}</td>
                <td className="px-3 py-2.5 text-xs font-mono">{r.subjectCode || "—"}</td>
                <td className="px-3 py-2.5 text-xs">{r.programme || "—"}</td>
                <td className="px-3 py-2.5 text-xs">{r.semester || "—"}</td>
                <td className="px-3 py-2.5 text-xs tabular-nums">{r.studentsCount || r.students || "—"}</td>
              </>
            )}
          />

          <div
            id="responsibilities"
            className="rounded-xl border border-indigo-500/30 bg-card p-6 shadow-xs space-y-4"
          >
            <div className="flex items-center justify-center gap-2 border-b-2 border-indigo-500/60 pb-3">
              <GraduationCap className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-lg font-bold text-foreground">Responsibilities</h3>
            </div>
            <p className="text-xs text-text-secondary leading-relaxed">
              Key roles, academic stewardship, and leadership responsibilities within NITTTR Aazhi Research Laboratory and postgraduate engineering programs.
            </p>
            <ul className="space-y-3 text-xs">
              <li className="space-y-1">
                <div className="font-bold text-foreground flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" />
                  Academic Leadership &amp; Mentorship
                </div>
                <p className="text-text-secondary pl-3.5 leading-relaxed">
                  Leading postgraduate research, supervising M.Tech thesis projects, and guiding students in advanced research methodologies and laboratory experiments.
                </p>
              </li>
              <li className="space-y-1">
                <div className="font-bold text-foreground flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" />
                  Research Lab Oversight
                </div>
                <p className="text-text-secondary pl-3.5 leading-relaxed">
                  Managing state-of-the-art laboratory equipment, research project timelines, industry collaborations, and technical publication reviews.
                </p>
              </li>
              <li className="space-y-1">
                <div className="font-bold text-foreground flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" />
                  Curriculum &amp; Institutional Duties
                </div>
                <p className="text-text-secondary pl-3.5 leading-relaxed">
                  Contributing to curriculum design, coordinating training workshops, academic committee service, and fostering innovation in engineering education.
                </p>
              </li>
            </ul>
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-12">
          {/* PG COURSES */}
          <AcademicTable
            title="Post Graduate Courses (M.Tech)"
            id="pg"
            items={pgItems}
            icon={GraduationCap}
            accentClass="text-indigo-600 dark:text-indigo-400"
            borderClass="border-indigo-500/20"
            headers={[
              "Year",
              "Subject Name",
              "Subject Code",
              "Programme",
              "Semester",
              "No. of Students",
            ]}
            onExportExcel={() => {
              const exportData = pgItems.map((r) => ({
                date: r.date || "—",
                title: r.title,
                code: r.code || "—",
                organization: r.organization || "—",
                duration: r.duration || "—",
                mode: r.mode || "—",
              }));
              import("@/lib/export-helper").then((mod) => {
                mod.exportToExcel(
                  exportData,
                  [
                    { label: "Year", key: "date" },
                    { label: "Subject Name", key: "title" },
                    { label: "Subject Code", key: "code" },
                    { label: "Programme", key: "organization" },
                    { label: "Semester", key: "duration" },
                    { label: "No. of Students", key: "mode" },
                  ],
                  "orl_training_pg",
                );
              });
            }}
            onExportPdf={() => {
              const exportData = pgItems.map((r) => ({
                date: r.date || "—",
                title: r.title,
                code: r.code || "—",
                organization: r.organization || "—",
                duration: r.duration || "—",
                mode: r.mode || "—",
              }));
              import("@/lib/export-helper").then((mod) => {
                mod.exportToPdf(
                  "Post Graduate Courses (M.Tech)",
                  exportData,
                  [
                    { label: "Year", key: "date" },
                    { label: "Subject Name", key: "title" },
                    { label: "Subject Code", key: "code" },
                    { label: "Programme", key: "organization" },
                    { label: "Semester", key: "duration" },
                    { label: "No. of Students", key: "mode" },
                  ],
                  "orl_training_pg",
                  q,
                );
              });
            }}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {String(r.date || "").match(/\d{4}/)?.[0] || r.date || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs font-semibold text-foreground">
                  {r.title}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground font-mono">
                  {r.code || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  Semester {r.duration || "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {r.mode || "—"}
                </td>
              </>
            )}
          />

          {/* INVITED TALKS */}
          <AcademicTable
            title="Invited Talks & Lectures"
            id="talks"
            items={talkItems}
            icon={MessagesSquare}
            accentClass="text-sky-600 dark:text-sky-400"
            borderClass="border-sky-500/20"
            headers={["Date", "Title of the Talk", "Venue", "Place"]}
            onExportExcel={() => {
              const exportData = talkItems.map(r => ({
                date: formatDate(r.date),
                title: r.title + (r.subtitle ? ` (${r.subtitle})` : ""),
                organization: r.organization || "—",
                place: r.place || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToExcel(exportData, [
                  { label: "Date", key: "date" },
                  { label: "Title of the Talk", key: "title" },
                  { label: "Venue", key: "organization" },
                  { label: "Place", key: "place" }
                ], "orl_academic_talks");
              });
            }}
            onExportPdf={() => {
              const exportData = talkItems.map(r => ({
                date: formatDate(r.date),
                title: r.title + (r.subtitle ? ` (${r.subtitle})` : ""),
                organization: r.organization || "—",
                place: r.place || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToPdf("Invited Talks & Lectures", exportData, [
                  { label: "Date", key: "date" },
                  { label: "Title of the Talk", key: "title" },
                  { label: "Venue", key: "organization" },
                  { label: "Place", key: "place" }
                ], "orl_academic_talks", q);
              });
            }}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {formatDate(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground leading-snug">
                  <div className="font-semibold text-foreground">{r.title}</div>
                  {r.subtitle && (
                    <div className="text-3xs text-sky-600 dark:text-sky-400 font-semibold mt-1 tracking-wide uppercase">
                      {r.subtitle}
                    </div>
                  )}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.place || "—"}
                </td>
              </>
            )}
          />

          {/* WORKSHOPS */}
          <AcademicTable
            title="Workshops, Seminars & Tutorials"
            id="workshops"
            items={workshopItems}
            icon={Presentation}
            accentClass="text-cyan-600 dark:text-cyan-400"
            borderClass="border-cyan-500/20"
            headers={[
              "Date",
              "Workshop Title",
              "Host / Organizing Body",
              "Duration",
              "Mode",
            ]}
            onExportExcel={() => {
              const exportData = workshopItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—",
                duration: r.duration || "—",
                mode: r.mode || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToExcel(exportData, [
                  { label: "Date", key: "date" },
                  { label: "Workshop Title", key: "title" },
                  { label: "Host / Organizing Body", key: "organization" },
                  { label: "Duration", key: "duration" },
                  { label: "Mode", key: "mode" }
                ], "orl_academic_workshops");
              });
            }}
            onExportPdf={() => {
              const exportData = workshopItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—",
                duration: r.duration || "—",
                mode: r.mode || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToPdf("Workshops, Seminars & Tutorials", exportData, [
                  { label: "Date", key: "date" },
                  { label: "Workshop Title", key: "title" },
                  { label: "Host / Organizing Body", key: "organization" },
                  { label: "Duration", key: "duration" },
                  { label: "Mode", key: "mode" }
                ], "orl_academic_workshops", q);
              });
            }}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {formatDate(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-semibold text-foreground leading-snug">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.duration ? formatDateRange(r.duration) : "—"}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.mode || "—"}
                </td>
              </>
            )}
          />

          {/* BOARD OF STUDIES */}
          <AcademicTable
            title="Board of Studies"
            id="bos"
            items={bosItems}
            icon={ClipboardList}
            accentClass="text-emerald-600 dark:text-emerald-400"
            borderClass="border-emerald-500/20"
            headers={[
              "Date",
              "Role ",
              "Institution / University",
              "Details ",
            ]}
            onExportExcel={() => {
              const exportData = bosItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—",
                summary: r.summary || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToExcel(exportData, [
                  { label: "Date", key: "date" },
                  { label: "Role", key: "title" },
                  { label: "Institution / University", key: "organization" },
                  { label: "Details ", key: "summary" }
                ], "orl_academic_bos");
              });
            }}
            onExportPdf={() => {
              const exportData = bosItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—",
                summary: r.summary || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToPdf("Board of Studies", exportData, [
                  { label: "Date", key: "date" },
                  { label: "Role ", key: "title" },
                  { label: "Institution / University", key: "organization" },
                  { label: "Details", key: "summary" }
                ], "orl_academic_bos", q);
              });
            }}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {formatDate(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-semibold text-foreground leading-snug">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground max-w-sm whitespace-normal leading-relaxed">
                  {r.summary || "—"}
                </td>
              </>
            )}
          />

          {/* Research Meetings */}
          <AcademicTable
            title="Research Meetings"
            id="dc"
            items={dcItems}
            icon={GraduationCap}
            accentClass="text-indigo-600 dark:text-indigo-400"
            borderClass="border-indigo-500/20"
            headers={[
              "Date",
              "Research Scholar",
              "Institution",
            ]}
            onExportExcel={() => {
              const exportData = dcItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToExcel(exportData, [
                  { label: "Date", key: "date" },
                  { label: "Research Scholar", key: "title" },
                  { label: "Institution", key: "organization" }
                ], "orl_academic_dc");
              });
            }}
            onExportPdf={() => {
              const exportData = dcItems.map(r => ({
                date: formatDate(r.date),
                title: r.title,
                organization: r.organization || "—"
              }));
              import("@/lib/export-helper").then(mod => {
                mod.exportToPdf("Research Meetings", exportData, [
                  { label: "Date", key: "date" },
                  { label: "Research Scholar ", key: "title" },
                  { label: "Institution", key: "organization" }
                ], "orl_academic_dc", q);
              });
            }}
            renderRow={(r) => (
              <>
                <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                  {formatDate(r.date)}
                </td>
                <td className="px-4 py-3 align-top text-xs font-medium text-foreground">
                  {r.title}
                  {renderAttachments(r)}
                </td>
                <td className="px-4 py-3 align-top text-xs text-muted-foreground">
                  {r.organization}
                </td>
              </>
            )}
          />
        </div>
      </div>
    </div>
  );
}
