import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Award, Trophy, Search, FileText, FileSpreadsheet, ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { useSiteSettings } from "@/lib/admin-store";
import { useRecords, type RepoRecord } from "@/lib/repository-data";
import { resolveAssetUrl } from "@/lib/storage-service";
import { exportToExcel, exportToPdf, type ExportField } from "@/lib/export-helper";

export const Route = createFileRoute("/awards")({
  head: () => ({
    meta: [
      { title: "Awards & Recognition — Aazhi Research Laboratory" },
      {
        name: "description",
        content: "Awards and recognitions received by laboratory members.",
      },
    ],
  }),
  component: AwardsPage,
});

function isFacultyAward(record: RepoRecord): boolean {
  const cat = (record as any).showcaseCategory?.toLowerCase?.() || "";
  if (cat === "faculty") return true;
  if (cat === "student") return false;
  const recipient = (record.recipient || "").toLowerCase();
  const title = (record.title || "").toLowerCase();
  if (recipient.includes("dr.") || recipient.includes("sakthivel") || title.includes("teacher") || title.includes("faculty") || title.includes("auditor")) {
    return true;
  }
  return false;
}

const EXPORT_FIELDS: ExportField[] = [
  { key: "date", label: "Year" },
  { key: "title", label: "Award / Recognition" },
  { key: "organization", label: "Awarded By" },
  { key: "recipient", label: "Recipient" },
];

interface AwardColumnProps {
  title: string;
  icon: "faculty" | "student";
  awards: RepoRecord[];
  searchPlaceholder: string;
  viewAllLabel: string;
  exportName: string;
}

function AwardColumn({
  title,
  icon,
  awards,
  searchPlaceholder,
  viewAllLabel,
  exportName,
}: AwardColumnProps) {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [showAll, setShowAll] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);

  const featuredSlides = useMemo(() => {
    const slides: { id: string; image: string; award: RepoRecord }[] = [];
    const sorted = [...awards].sort(
      (a, b) => Number((a as any).showcasePriority || 99) - Number((b as any).showcasePriority || 99)
    );
    for (const a of sorted) {
      const imgs: string[] = [];
      if ((a as any).showcaseImage) imgs.push((a as any).showcaseImage);
      if (Array.isArray((a as any).images)) {
        for (const img of (a as any).images) {
          if (typeof img === "string" && img && !imgs.includes(img)) imgs.push(img);
        }
      }
      if (Array.isArray(a.attachments)) {
        for (const att of a.attachments as any[]) {
          const url = typeof att === "string" ? att : att?.url || att?.id;
          const isDoc = typeof url === "string" && /\.pdf($|\?)/i.test(url);
          if (url && !isDoc && !imgs.includes(url)) imgs.push(url);
        }
      }
      imgs.forEach((img, idx) => {
        slides.push({ id: `${a.id}-${idx}`, image: img, award: a });
      });
    }
    return slides;
  }, [awards]);

  useEffect(() => {
    if (featuredSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % featuredSlides.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [featuredSlides.length]);

  const activeEntry = featuredSlides[slideIndex % Math.max(featuredSlides.length, 1)];
  const currentSlide = activeEntry?.award;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = q
      ? awards.filter(
          (a) =>
            (a.title || "").toLowerCase().includes(q) ||
            (a.organization || "").toLowerCase().includes(q) ||
            (a.recipient || "").toLowerCase().includes(q) ||
            (a.date || "").toLowerCase().includes(q)
        )
      : [...awards];

    return list.sort((a, b) => {
      const ya = parseInt(a.date || "0", 10) || 0;
      const yb = parseInt(b.date || "0", 10) || 0;
      return sortOrder === "newest" ? yb - ya : ya - yb;
    });
  }, [awards, search, sortOrder]);

  const visibleRows = showAll ? filtered : filtered.slice(0, 5);
  const isFaculty = icon === "faculty";
  const cardBg = isFaculty
    ? "bg-[#f4f5ff] border-[#e0e3fb]"
    : "bg-[#f0faf5] border-[#d5f0e2]";
  const accentText = "text-[#800020]";
  const activeDot = "bg-[#800020]";

  const slideImage = activeEntry
    ? resolveAssetUrl(activeEntry.image, "image")
    : "/images/faculty_award.png";

  return (
    <div className="flex flex-col space-y-5">
      {/* Featured Showcase Card */}
      <div className={`rounded-2xl border p-5 shadow-sm ${cardBg}`}>
        <div className="flex items-center gap-2 mb-4">
          {isFaculty ? (
            <Award className="h-5 w-5 text-[#800020] shrink-0" />
          ) : (
            <Trophy className="h-5 w-5 text-[#800020] shrink-0" />
          )}
          <h2 className="text-base font-extrabold text-foreground tracking-tight">{title}</h2>
        </div>

        {/* Carousel Image Box */}
        <div className="relative overflow-hidden rounded-xl bg-white h-56 flex items-center justify-center border border-border/50">
          {featuredSlides.length > 0 ? (
            featuredSlides.map((slide, idx) => {
              const isActive = idx === slideIndex % featuredSlides.length;
              return (
                <img
                  key={slide.id}
                  src={resolveAssetUrl(slide.image, "image")}
                  alt={slide.award.title}
                  className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ease-in-out ${
                    isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                  }`}
                />
              );
            })
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground text-xs">
              {isFaculty ? (
                <Award className="h-6 w-6 opacity-50" />
              ) : (
                <Trophy className="h-6 w-6 opacity-50" />
              )}
              <span>No {isFaculty ? "faculty" : "student"} award images available yet.</span>
            </div>
          )}
        </div>

        {/* Active Slide Caption */}
        {currentSlide && (
          <div className="text-center mt-4 space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              {currentSlide.recipient || currentSlide.title}
            </h3>
            <p className={`text-xs font-semibold ${accentText}`}>
              {currentSlide.title}
            </p>
            <p className="text-xs text-muted-foreground">
              {currentSlide.organization}
            </p>
            <p className="text-xs font-medium text-foreground/80">
              {currentSlide.date}
            </p>
          </div>
        )}

        {/* Carousel Pagination Dots */}
        {featuredSlides.length > 1 && (
          <div className="flex items-center justify-center gap-1.5 mt-4">
            {featuredSlides.map((slide, idx) => {
              const active = idx === slideIndex % featuredSlides.length;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Show slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    active ? `w-5 ${activeDot}` : "w-1.5 bg-zinc-300 hover:bg-zinc-400"
                  }`}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Toolbar: Search, Sort, PDF, Excel */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[160px]">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-border bg-card pl-8 pr-3 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <select
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value as "newest" | "oldest")}
          className="rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground outline-none focus:ring-2 focus:ring-ring cursor-pointer"
        >
          <option value="newest">Sort: Newest First</option>
          <option value="oldest">Sort: Oldest First</option>
        </select>
        <button
          type="button"
          onClick={() => exportToPdf(filtered, EXPORT_FIELDS, title, `${exportName}.pdf`)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card hover:bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground transition cursor-pointer"
        >
          <FileText className="h-3.5 w-3.5 text-[#800020]" /> PDF
        </button>
        <button
          type="button"
          onClick={() => exportToExcel(filtered, EXPORT_FIELDS, `${exportName}.xlsx`)}
          className="inline-flex items-center gap-1 rounded-lg border border-border bg-card hover:bg-secondary px-2.5 py-1.5 text-xs font-medium text-foreground transition cursor-pointer"
        >
          <FileSpreadsheet className="h-3.5 w-3.5 text-[#800020]" /> Excel
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-left text-[11px] sm:text-xs border-collapse">
          <thead>
            <tr className="bg-black text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">
              <th className="px-2 py-2.5 sm:px-4 sm:py-3 whitespace-nowrap">Year</th>
              <th className="px-2 py-2.5 sm:px-4 sm:py-3">Award / Recognition</th>
              <th className="px-2 py-2.5 sm:px-4 sm:py-3">Recipient</th>
              <th className="px-2 py-2.5 sm:px-4 sm:py-3">Awarded By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {visibleRows.map((row) => (
              <tr key={row.id} className="hover:bg-secondary/40 transition-colors">
                <td className="px-2 py-2.5 sm:px-4 sm:py-3.5 text-muted-foreground whitespace-nowrap align-top">
                  {row.date}
                </td>
                <td className="px-2 py-2.5 sm:px-4 sm:py-3.5 font-semibold text-foreground align-top leading-snug break-words">
                  {row.title}
                </td>
                <td className="px-2 py-2.5 sm:px-4 sm:py-3.5 italic text-muted-foreground align-top leading-snug break-words">
                  {row.recipient}
                </td>
                <td className="px-2 py-2.5 sm:px-4 sm:py-3.5 text-muted-foreground align-top leading-snug break-words">
                  {row.organization}
                </td>
              </tr>
            ))}
            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-6 text-center text-muted-foreground">
                  No awards found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* View All Toggle */}
      {filtered.length > 5 && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="inline-flex items-center gap-1 w-fit text-xs font-bold text-[#800020] hover:underline cursor-pointer"
        >
          {showAll ? "Show Less" : viewAllLabel}
          {!showAll && <ArrowRight className="h-3.5 w-3.5" />}
        </button>
      )}
    </div>
  );
}

function AwardsPage() {
  const settings = useSiteSettings();
  const allRecords = useRecords();

  const awards = useMemo(
    () => allRecords.filter((r) => r.type === "award"),
    [allRecords]
  );

  const facultyAwards = useMemo(() => awards.filter(isFacultyAward), [awards]);
  const studentAwards = useMemo(() => awards.filter((a) => !isFacultyAward(a)), [awards]);

  const hero = settings.awardsHero || {
    title: "Awards & Recognition",
    subtitle: "Celebrating Scientific & Academic Excellence",
    description:
      "A legacy of research breakthroughs, keynotes, best presentation honors, and national recognitions.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60,
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 transition-colors duration-300">
      <PageHero
        title={hero.title}
        subtitle={hero.subtitle}
        description={hero.description}
        mediaType={hero.mediaType}
        mediaUrl={hero.mediaUrl}
        mediaPosition={hero.mediaPosition}
        overlayOpacity={hero.overlayOpacity}
      />
      <div className="mx-auto max-w-7xl px-6 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <AwardColumn
            title="Faculty Awards"
            icon="faculty"
            awards={facultyAwards}
            searchPlaceholder="Search faculty awards..."
            viewAllLabel="View All Faculty Awards"
            exportName="faculty-awards"
          />
          <AwardColumn
            title="Student Awards"
            icon="student"
            awards={studentAwards}
            searchPlaceholder="Search student awards..."
            viewAllLabel="View All Student Awards"
            exportName="student-awards"
          />
        </div>
      </div>
    </div>
  );
}
