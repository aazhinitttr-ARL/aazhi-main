import { useMemo, useState } from "react";
import { Calendar, ChevronRight, Search, Users } from "lucide-react";
import { useDatasetRecords } from "@/lib/admin-store";
import { formatDate } from "@/lib/repository-data";
import { CardImageCarousel } from "@/components/card-image-carousel";

interface TechnicalDiscussion {
  id: string;
  title: string;
  participants: string;
  date: string;
  summary: string;
  images?: string[];
}

export function ScientificColloquiaSection({
  onOpenDetail,
}: {
  onOpenDetail?: (disc: any) => void;
}) {
  const rawDiscussions = useDatasetRecords("research-discussions", []) as any[];
  const [discussionSearch, setDiscussionSearch] = useState("");

  const discussions = useMemo<TechnicalDiscussion[]>(() => {
    return (rawDiscussions || []).map((d) => ({
      id: d.id,
      title: d.title || "",
      participants: d.participants || "",
      date: d.date || "",
      summary: d.summary || d.description || "",
      images: d.images || [],
    }));
  }, [rawDiscussions]);

  const filteredDiscussions = useMemo(() => {
    const q = discussionSearch.trim().toLowerCase();
    if (!q) return discussions;
    return discussions.filter(
      (disc) =>
        disc.title.toLowerCase().includes(q) ||
        disc.participants.toLowerCase().includes(q) ||
        disc.summary.toLowerCase().includes(q)
    );
  }, [discussions, discussionSearch]);

  return (
    <section id="discussions" className="scroll-mt-24 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-900 dark:text-rose-300">
            Scientific Colloquia
          </span>
          <div className="flex items-center gap-2.5 mt-0.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground font-sans">
              Technical Discussions
            </h2>
            <span className="inline-flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              {filteredDiscussions.length}
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search discussions..."
            value={discussionSearch}
            onChange={(e) => setDiscussionSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 outline-none w-48 focus:border-zinc-900 dark:focus:border-white transition"
          />
        </div>
      </div>

      {/* Professional 3-Column Card Grid */}
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {filteredDiscussions.map((disc) => (
          <div
            key={disc.id}
            onClick={() => onOpenDetail?.(disc)}
            className="group relative min-w-0 rounded-xl border border-zinc-200 dark:border-zinc-800 border-t-2 border-t-rose-900 dark:border-t-rose-500 bg-white dark:bg-zinc-950 p-4 sm:p-5 transition-all duration-200 hover:border-rose-900/50 hover:shadow-md hover:-translate-y-0.5 select-none flex flex-col justify-between cursor-pointer"
          >
            <div className="min-w-0">
              {disc.images && disc.images.length > 0 && (
                <div className="mb-3">
                  <CardImageCarousel
                    images={disc.images}
                    title={disc.title}
                    activeColorClass="bg-zinc-900 dark:bg-white"
                  />
                </div>
              )}

              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-900/10 text-rose-900 dark:text-rose-300 border border-rose-900/25 uppercase tracking-wider">
                    Technical Meeting
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-medium tabular-nums inline-flex items-center gap-1 shrink-0">
                    <Calendar className="h-3 w-3 text-rose-900 dark:text-rose-400" />
                    {formatDate(disc.date.split("on")[1]?.trim() || disc.date)}
                  </span>
                </div>

                <h3 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm leading-snug line-clamp-2 group-hover:text-rose-900 dark:group-hover:text-rose-300 transition-colors">
                  {disc.title}
                </h3>

                {disc.participants && (
                  <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 line-clamp-1">
                    <Users className="h-3.5 w-3.5 shrink-0 text-rose-900 dark:text-rose-400" />
                    <span className="truncate">{disc.participants}</span>
                  </p>
                )}

                {disc.summary && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed line-clamp-3 pt-0.5">
                    {disc.summary}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-rose-900 dark:text-rose-300 mt-4 border-t border-zinc-100 dark:border-zinc-800/80">
              <span>View Details</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        ))}
        {filteredDiscussions.length === 0 && (
          <div className="col-span-3 text-center text-zinc-500 dark:text-zinc-400 text-xs py-8">
            {discussions.length === 0
              ? "No records available."
              : "No technical discussions found."}
          </div>
        )}
      </div>
    </section>
  );
}
