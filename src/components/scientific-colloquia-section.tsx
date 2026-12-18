import { useMemo, useState } from "react";
import { ChevronRight, Clock, Search } from "lucide-react";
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
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/40 pb-4">
        <div>
          <span className="text-5xs font-mono font-bold uppercase tracking-wider text-amber-500">
            Scientific Colloquia
          </span>
          <h2 className="text-xl font-bold tracking-tight text-foreground mt-0.5 font-sans">
            Technical Discussions
          </h2>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Search discussions..."
            value={discussionSearch}
            onChange={(e) => setDiscussionSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-card/50 outline-none w-44 focus:border-amber-500/50 transition"
          />
        </div>
      </div>

      {/* Grid Stack */}
      <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
        {filteredDiscussions.map((disc) => (
          <div
            key={disc.id}
            onClick={() => onOpenDetail?.(disc)}
            className="group relative rounded-2xl border border-border bg-card/60 p-4 transition-all duration-300 hover:shadow-md hover:translate-y-[-4px] select-none flex flex-col justify-between cursor-pointer hover:border-amber-500/35"
          >
            <div>
              {disc.images && disc.images.length > 0 && (
                <CardImageCarousel
                  images={disc.images}
                  title={disc.title}
                  activeColorClass="bg-amber-500"
                />
              )}

              <div className="space-y-2 mt-3">
                <h3 className="font-bold text-foreground text-xs leading-snug group-hover:text-amber-500 transition-colors line-clamp-2">
                  {disc.title}
                </h3>

                {disc.participants && (
                  <p className="text-5xs font-semibold text-amber-500 font-sans line-clamp-1">
                    👤 {disc.participants}
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-5xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/25 uppercase font-mono tracking-wider">
                    Technical Meeting
                  </span>
                  <span className="text-5xs text-text-muted font-mono flex items-center gap-1">
                    <Clock className="h-3 w-3" />{" "}
                    {formatDate(disc.date.split("on")[1]?.trim() || disc.date)}
                  </span>
                </div>

                {disc.summary && (
                  <p className="text-4xs text-text-secondary leading-relaxed font-sans line-clamp-3 pt-0.5">
                    {disc.summary}
                  </p>
                )}
              </div>
            </div>

            <div className="pt-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-amber-500 mt-4 border-t border-border/20">
              <span>View Details</span>
              <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        ))}
        {filteredDiscussions.length === 0 && (
          <div className="col-span-3 text-center text-text-muted text-xs py-8">
            {discussions.length === 0
              ? "No records available."
              : "No technical discussions found."}
          </div>
        )}
      </div>
    </section>
  );
}
