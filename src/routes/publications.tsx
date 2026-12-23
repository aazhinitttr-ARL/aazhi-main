import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import {
  BookOpen,
  Presentation,
  Book,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Paperclip,
  ExternalLink,
  Download,
  FileText,
} from "lucide-react";
import { useRecords, formatDate, type RepoRecord } from "@/lib/repository-data";
import { StickySectionNav } from "@/components/sticky-section-nav";
import { parseDateSafe } from "@/lib/utils";
import { PageHero } from "@/components/page-hero";
import { useSiteSettings, useDatasetRecords, DATA_SEEDS } from "@/lib/admin-store";
import { resolveAssetUrl } from "@/lib/storage-service";

const publicationsSearchSchema = z.object({
  tab: z.enum(["journals", "conferences", "books"]).optional(),
});

export const Route = createFileRoute("/publications")({
  validateSearch: (search) => publicationsSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Publications — Aazhi Research Laboratory" },
      {
        name: "description",
        content:
          "Peer-reviewed journal articles, conference papers, and books by ARL members.",
      },
    ],
  }),
  component: PublicationsPage,
});

function renderAttachments(r: RepoRecord) {
  if (!r.attachments || r.attachments.length === 0) return null;
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      {r.attachments.map((att) => (
        <a
          key={att.id}
          href={att.url}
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

const highlightAuthor = (authors?: string): React.ReactNode => {
  if (!authors) return "—";
  const regex = /(S\.?\s*Sakthivel\s*Murugan(?:\s*Santhanam)?|Sakthivel\s*Murugan(?:\s*(?:Santhanam|S\.?))?)/gi;
  const parts = authors.split(regex);
  return parts.map((part, idx) =>
    regex.test(part) ? (
      <strong key={idx} className="font-extrabold not-italic text-sky-700 dark:text-sky-300">
        {part}
      </strong>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
};

function PublicationTable({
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
      className="scroll-mt-28 rounded-xl border border-zinc-300 dark:border-zinc-800 border-t-4 border-t-black dark:border-t-white bg-white dark:bg-zinc-950 p-6 shadow-sm transition-all duration-300"
    >
      <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-black dark:text-white">
              {title}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            {onExportExcel && (
              <button
                onClick={onExportExcel}
                className="inline-flex items-center gap-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer select-none"
              >
                <Download className="h-3 w-3" /> Excel
              </button>
            )}
            {onExportPdf && (
              <button
                onClick={onExportPdf}
                className="inline-flex items-center gap-1 rounded border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors cursor-pointer select-none"
              >
                <FileText className="h-3 w-3" /> PDF
              </button>
            )}
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded bg-black text-white dark:bg-white dark:text-black font-mono">
            {items.length} records
          </span>
        </div>
      </div>

  {/* Mobile Card View (fits 100% width, no horizontal scroll) */ }
  <div className="mt-4 space-y-3 md:hidden">
    {pagedItems.map((item) => {
      const venue = item.journal || item.conference || item.publisher || item.venue || "";
      const pubUrl = item.link || item.url || "";
      return (
        <div
          key={item.id}
          className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3.5 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded bg-zinc-950 text-white dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-bold tabular-nums">
              {item.date || "—"}
            </span>
            {pubUrl && (
              <a
                href={pubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                View <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <h4 className="text-xs font-bold text-foreground leading-snug break-words">
            {item.title}
          </h4>
          {item.authors && (
            <p className="text-[11px] italic text-muted-foreground leading-snug break-words">
              {highlightAuthor(item.authors)}
            </p>
          )}
          {venue && (
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-snug break-words pt-0.5 border-t border-zinc-100 dark:border-zinc-800/80">
              {venue}
            </p>
          )}
        </div>
      );
    })}
    {pagedItems.length === 0 && (
      <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-4 py-10 text-center text-xs text-zinc-500 dark:text-zinc-400">
        No publications match the current filters.
      </div>
    )}
  </div>

  {/* Desktop Table View */ }
  <div className="hidden md:block mt-4 w-full max-w-full overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-zinc-950 text-white dark:bg-zinc-900 border-b border-zinc-800">
            {headers.map((h) => (
              <th key={h} className="px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-white">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 bg-white dark:bg-zinc-950">
          {pagedItems.map((item) => (
            <tr
              key={item.id}
              className="hover:bg-zinc-100/80 dark:hover:bg-zinc-900/60 transition-colors"
            >
              {renderRow(item)}
            </tr>
          ))}
          {pagedItems.length === 0 && (
            <tr>
              <td
                colSpan={headers.length}
                className="px-4 py-10 text-center text-xs text-zinc-500 dark:text-zinc-400"
              >
                No publications match the current filters.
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

function CarouselViewport({ items, groupName }: { items: any[]; groupName: string }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="relative w-full rounded-lg overflow-hidden aspect-video bg-black/10 border border-border/40 select-none">
      {items.map((item: any, idx: number) => (
        <div
          key={item.id || idx}
          className={`absolute inset-0 transition-opacity duration-700 ${idx === activeIdx ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
            }`}
        >
          <img
            src={resolveAssetUrl(item.image)}
            alt={item.altText || item.caption || groupName}
            className="w-full h-full object-cover"
          />

          {/* Caption overlays */}
          {(item.caption || item.description) && (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 text-white text-left font-sans">
              {item.caption && (
                <p className="text-[10px] md:text-xs font-bold leading-tight line-clamp-1">{item.caption}</p>
              )}
              {item.description && (
                <p className="text-[9px] md:text-[10px] text-slate-300 leading-normal line-clamp-1 mt-0.5">{item.description}</p>
              )}
            </div>
          )}
        </div>
      ))}

      {/* Carousel controls - arrows */}
      {items.length > 1 && (
        <>
          <button
            onClick={() => setActiveIdx((prev) => (prev - 1 + items.length) % items.length)}
            className="absolute left-1.5 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full bg-black/60 text-white text-[10px] hover:bg-black/80 transition cursor-pointer select-none z-10"
            aria-label="Previous image"
          >
            ◀
          </button>
          <button
            onClick={() => setActiveIdx((prev) => (prev + 1) % items.length)}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-5 w-5 flex items-center justify-center rounded-full bg-black/60 text-white text-[10px] hover:bg-black/80 transition cursor-pointer select-none z-10"
            aria-label="Next image"
          >
            ▶
          </button>
        </>
      )}

      {/* Carousel indicator dots */}
      {items.length > 1 && (
        <div className="absolute bottom-2 right-2 flex gap-1 z-10">
          {items.map((_: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setActiveIdx(idx)}
              className={`h-1 w-1 rounded-full transition-all ${idx === activeIdx ? "w-2.5 bg-white" : "w-1 bg-white/50 hover:bg-white"
                }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function PublicationCarouselCard({ group, splitDual = false }: { group: any; splitDual?: boolean }) {
  const items = group.items || [];

  if (items.length === 0) return null;

  const mid = Math.ceil(items.length / 2);
  const firstHalf = splitDual ? items.slice(0, mid) : items;
  const secondHalf = splitDual ? items.slice(mid) : [];

  return (
    <div className="flex flex-col h-full rounded-xl border border-border bg-card p-4 shadow-sm hover:border-indigo-500/35 transition-all duration-300">
      <div className="border-b border-border/40 pb-2 mb-3">
        <h3 className="font-bold text-xs md:text-sm tracking-tight text-foreground line-clamp-1">{group.name}</h3>
        {group.description && (
          <p className="text-[11px] text-text-secondary leading-relaxed mt-0.5 line-clamp-2">{group.description}</p>
        )}
      </div>

      <div className="flex flex-col gap-3 flex-1 justify-between">
        <CarouselViewport items={firstHalf} groupName={group.name} />
        {secondHalf.length > 0 && (
          <CarouselViewport items={secondHalf} groupName={group.name} />
        )}
      </div>
    </div>
  );
}

function PublicationsPage() {
  const { tab } = Route.useSearch();
  const records = useRecords();
  const settings = useSiteSettings();

  const rawGroups = useDatasetRecords("publication-carousel-groups", DATA_SEEDS["publication-carousel-groups"]);
  const rawItems = useDatasetRecords("publication-carousel-items", DATA_SEEDS["publication-carousel-items"]);

  // Filter visible groups & sort
  const visibleGroups = useMemo(() => {
    return [...rawGroups]
      .filter(g => g.visible !== false)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawGroups]);

  // Associate items with groups
  const carouselData = useMemo(() => {
    return visibleGroups.map(group => {
      const items = [...rawItems]
        .filter(item => item.groupId === group.id)
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
      return {
        ...group,
        items
      };
    });
  }, [visibleGroups, rawItems]);

  const [q, setQ] = useState("");
  const [sortDesc, setSortDesc] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  useEffect(() => {
    const syncFromHashOrTab = () => {
      const hash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
      const target = hash || tab || "";
      if (target === "journal" || target === "conference" || target === "book" || target === "all") {
        setSelectedCategory(target);
      }
      if (target) {
        const el = document.getElementById(target);
        if (el) {
          setTimeout(() => {
            el.scrollIntoView({ behavior: "smooth" });
          }, 150);
        }
      }
    };
    syncFromHashOrTab();
    window.addEventListener("hashchange", syncFromHashOrTab);
    return () => window.removeEventListener("hashchange", syncFromHashOrTab);
  }, [tab]);

  const rawPublications = useMemo(() => {
    return records.filter((r) => r.type === "publication");
  }, [records]);

  const filteredPublications = useMemo(() => {
    const query = q.trim().toLowerCase();
    let result = rawPublications;
    if (query) {
      result = rawPublications.filter((r) => {
        const haystack = [r.title, r.organization, r.authors ?? "", r.doi ?? ""]
          .join(" ")
          .toLowerCase();
        return haystack.includes(query);
      });
    }
    return sortDesc
      ? [...result].sort((a, b) => parseDateSafe(b.date).getTime() - parseDateSafe(a.date).getTime())
      : [...result].sort((a, b) => parseDateSafe(a.date).getTime() - parseDateSafe(b.date).getTime());
  }, [rawPublications, q, sortDesc]);

  // Extract publication subtypes dynamically from the database records
  const subtypes = useMemo(() => {
    const set = new Set(rawPublications.map((r) => r.subtype || "Other"));
    set.add("Internship");
    const list = Array.from(set);
    const order = ["Journal", "Conference", "Book", "Internship"];
    return list.sort((a, b) => {
      const idxA = order.indexOf(a);
      const idxB = order.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [rawPublications]);

  // Derived counts for filtered items per subtype
  const countsBySubtype = useMemo(() => {
    const counts: Record<string, number> = {};
    subtypes.forEach((sub) => {
      counts[sub] = rawPublications.filter((r) => (r.subtype || "Other") === sub).length;
    });
    return counts;
  }, [subtypes, rawPublications]);

  const handleScroll = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const navItems = useMemo(() => {
    return subtypes.map((subtype) => {
      const count = countsBySubtype[subtype] || 0;
      let label = `${subtype}s`;
      if (subtype === "Book") label = "Books / Book Chapters";
      else if (subtype === "Journal") label = "Journals";
      else if (subtype === "Conference") label = "Conferences";
      else if (subtype === "Internship") label = "Publications Through Internship";

      let icon = BookOpen;
      if (subtype === "Conference") icon = Presentation;
      else if (subtype === "Book") icon = Book;

      let theme: "sky" | "indigo" | "teal" | "cyan" | "violet" | "emerald" = "sky";
      if (subtype === "Journal") theme = "sky";
      else if (subtype === "Conference") theme = "indigo";
      else if (subtype === "Book") theme = "teal";

      return {
        label,
        id: subtype.toLowerCase().replace(/[^a-z0-9]/g, "-"),
        icon,
        count,
        theme,
      };
    });
  }, [subtypes, countsBySubtype]);

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 transition-colors duration-300 page-publications">
      <PageHero
        title={settings.publicationsHero?.title || "Publications"}
        subtitle={settings.publicationsHero?.subtitle || "Disseminating Scientific Insights & Research Breakthroughs"}
        description={settings.publicationsHero?.description || "Explore the peer-reviewed research outputs, IEEE conference papers, book chapters, and engineering reference volumes authored by ARL faculty and researchers."}
        mediaType={settings.publicationsHero?.mediaType || "none"}
        mediaUrl={settings.publicationsHero?.mediaUrl || ""}
        mediaPosition={settings.publicationsHero?.mediaPosition || "background"}
        overlayOpacity={settings.publicationsHero?.overlayOpacity !== undefined ? settings.publicationsHero.overlayOpacity : 60}
      />

      {/* Main Content Area with Publications Hub Sidebar */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-10 flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Sidebar: Publications Hub */}
        <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-24 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5 border-b border-zinc-200 dark:border-zinc-800 pb-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black">
              <BookOpen className="h-4 w-4" />
            </div>
            <h2 className="text-sm font-extrabold tracking-tight text-foreground">
              Publications Hub
            </h2>
          </div>

          {/* Category Filters */}
          <div className="space-y-1.5">
            <button
              onClick={() => setSelectedCategory("all")}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${selectedCategory === "all"
                  ? "bg-black text-white dark:bg-white dark:text-black"
                  : "text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900"
                }`}
            >
              <span>All Research</span>
              <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-foreground">
                {rawPublications.length}
              </span>
            </button>
            {navItems.map((item) => {
              const Icon = item.icon;
              const subtypeKey =
                item.label === "Journals"
                  ? "Journal"
                  : item.label === "Conferences"
                    ? "Conference"
                    : item.label === "Books / Book Chapters"
                      ? "Book"
                      : item.id;
              const isActive = selectedCategory === subtypeKey;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedCategory("all");
                    setTimeout(() => handleScroll(item.id), 50);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${isActive
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    }`}
                >
                  <span className="flex items-center gap-2 text-left">
                    <Icon className="h-3.5 w-3.5 opacity-80 shrink-0" />
                    {item.label === "Books / Book Chapters" ? "Books & Chapters" : item.label}
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-zinc-200/80 dark:bg-zinc-800 text-foreground">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sidebar Search */}
          <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter by title, author, journal..."
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-800 bg-background py-2 pl-8 pr-3 text-xs outline-none focus:border-black dark:focus:border-white transition-all"
              />
            </label>
          </div>
        </aside>

        {/* Right Main Content */}
        <div className="w-full flex-1 min-w-0 space-y-10">
          {/* Featured Publication Carousels: Left Dual-Carousel (National) + Right Stacked (International & Participated) */}
          {carouselData.length > 0 && (() => {
            const nationalGroup =
              carouselData.find((g) => /national/i.test(g.title) && !/international/i.test(g.title)) ||
              carouselData[0];
            const internationalGroup =
              carouselData.find((g) => /international/i.test(g.title)) ||
              carouselData.find((g) => g !== nationalGroup);
            const participatedGroup =
              carouselData.find((g) => /participat/i.test(g.title)) ||
              carouselData.find((g) => g !== nationalGroup && g !== internationalGroup);
            const rightGroups = [internationalGroup, participatedGroup].filter(
              (g): g is NonNullable<typeof g> => Boolean(g),
            );

            return (
              <div className="grid gap-6 lg:grid-cols-12 items-stretch">
                {nationalGroup && (
                  <div className="lg:col-span-6 flex flex-col min-w-0">
                    <PublicationCarouselCard group={nationalGroup} splitDual />
                  </div>
                )}
                {rightGroups.length > 0 && (
                  <div className="lg:col-span-6 flex flex-col gap-6 justify-between min-w-0">
                    {rightGroups.map((group) => (
                      <div key={group.id} className="flex-1 min-w-0">
                        <PublicationCarouselCard group={group} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Global Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-border bg-secondary/20">
            <label className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Filter publications by title, author, journal or publisher..."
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

          {/* Sections */}
          <div className="space-y-12">
            {subtypes
              .filter((subtype) => selectedCategory === "all" || subtype === selectedCategory)
              .map((subtype) => {
                const items = filteredPublications.filter((r) => (r.subtype || "Other") === subtype);
                const id = subtype.toLowerCase().replace(/[^a-z0-9]/g, "-");

                let label = `${subtype} Publications`;
                if (subtype === "Book") label = "Books / Book Chapters";
                else if (subtype === "Internship") label = "Publications Through Internship";

                let icon = BookOpen;
                const accentClass = "text-black dark:text-white";
                const borderClass = "border-zinc-300 dark:border-zinc-700";

                if (subtype === "Conference") {
                  icon = Presentation;
                } else if (subtype === "Book") {
                  icon = Book;
                }

                let headers = ["Year", "Title of the Paper", "Authors", "Journal/Publisher/Venue", "DOI"];
                if (subtype === "Book") {
                  headers = ["Year", "Book / Chapter Title", "Authors", "Edition"];
                } else if (subtype === "Conference") {
                  headers = ["Year", "Title of the Paper", "Authors", "Conference Name"];
                }

                // Export Excel
                const handleExportExcel = () => {
                  const exportData = items.map((r) => ({
                    date: formatDate(r.date),
                    subtype: r.subtype || "Other",
                    title: r.title,
                    authors: r.authors || "—",
                    organization: r.organization || "—",
                    doi: r.doi || "—"
                  }));
                  import("@/lib/export-helper").then((mod) => {
                    mod.exportToExcel(
                      exportData,
                      [
                        { label: "Year", key: "date" },
                        { label: "Subtype", key: "subtype" },
                        { label: "Title of Paper", key: "title" },
                        { label: "Authors", key: "authors" },
                        { label: "Journal/Publisher/Venue", key: "organization" },
                        { label: "DOI Reference", key: "doi" }
                      ],
                      `orl_publications_${id}`
                    );
                  });
                };

                // Export PDF
                const handleExportPdf = () => {
                  const exportData = items.map((r) => ({
                    date: formatDate(r.date),
                    subtype: r.subtype || "Other",
                    title: r.title,
                    authors: r.authors || "—",
                    organization: r.organization || "—",
                    doi: r.doi || "—"
                  }));
                  import("@/lib/export-helper").then((mod) => {
                    mod.exportToPdf(
                      `${subtype} Publications`,
                      exportData,
                      [
                        { label: "Year", key: "date" },
                        { label: "Subtype", key: "subtype" },
                        { label: "Title of Paper", key: "title" },
                        { label: "Authors", key: "authors" },
                        { label: "Journal/Publisher/Venue", key: "organization" },
                        { label: "DOI Reference", key: "doi" }
                      ],
                      `orl_publications_${id}`,
                      q
                    );
                  });
                };

                return (
                  <PublicationTable
                    key={subtype}
                    title={label}
                    id={id}
                    items={items}
                    icon={icon}
                    accentClass={accentClass}
                    borderClass={borderClass}
                    headers={headers}
                    onExportExcel={handleExportExcel}
                    onExportPdf={handleExportPdf}
                    renderRow={(r) => (
                      <>
                        <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-muted-foreground tabular-nums">
                          {formatDate(r.date)}
                        </td>
                        <td className="px-4 py-3 align-top text-xs font-semibold text-foreground leading-snug">
                          {r.title}
                          {renderAttachments(r)}
                        </td>
                        <td className="px-4 py-3 align-top text-xs text-muted-foreground italic max-w-xs">
                          {highlightAuthor(r.authors)}
                        </td>
                        <td className="px-4 py-3 align-top text-xs text-muted-foreground max-w-xs">
                          {r.organization || "—"}
                        </td>
                        {subtype !== "Book" && subtype !== "Conference" ? (
                          <td className="px-4 py-3 align-top text-xs text-muted-foreground whitespace-nowrap">
                            {r.doi ? (
                              <a
                                href={
                                  r.doi.startsWith("http")
                                    ? r.doi
                                    : `https://doi.org/${r.doi}`
                                }
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded bg-black px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 transition-colors"
                              >
                                DOI Link <ExternalLink className="h-3 w-3 inline" />
                              </a>
                            ) : (
                              "—"
                            )}
                          </td>
                        ) : null}
                      </>
                    )}
                  />
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}
