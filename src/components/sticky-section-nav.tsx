import { useEffect, useState, useRef } from "react";
import { Layers, X } from "lucide-react";

export interface StickySectionNavItem {
  label: string;
  id: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
  theme?: "sky" | "indigo" | "teal" | "emerald" | "cyan" | "violet" | "blue" | "primary" | "slate";
}

interface StickySectionNavProps {
  items: StickySectionNavItem[];
  onItemClick?: (id: string) => void;
}

const getThemeClasses = (theme: string = "teal", isActive: boolean) => {
  const mapping = {
    sky: {
      active: "border-sky-500 bg-sky-500/20 text-sky-700 dark:text-sky-300 font-extrabold shadow-sm",
      inactive: "border-sky-500/20 bg-sky-500/5 text-sky-600 dark:text-sky-400 hover:bg-sky-500/15"
    },
    indigo: {
      active: "border-indigo-500 bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-extrabold shadow-sm",
      inactive: "border-indigo-500/20 bg-indigo-500/5 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/15"
    },
    teal: {
      active: "border-teal-500 bg-teal-500/20 text-teal-700 dark:text-teal-300 font-extrabold shadow-sm",
      inactive: "border-teal-500/20 bg-teal-500/5 text-teal-600 dark:text-teal-400 hover:bg-teal-500/15"
    },
    emerald: {
      active: "border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-extrabold shadow-sm",
      inactive: "border-emerald-500/20 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/15"
    },
    cyan: {
      active: "border-cyan-500 bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-extrabold shadow-sm",
      inactive: "border-cyan-500/20 bg-cyan-500/5 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/15"
    },
    blue: {
      active: "border-blue-500 bg-blue-500/20 text-blue-700 dark:text-blue-300 font-extrabold shadow-sm",
      inactive: "border-blue-500/20 bg-blue-500/5 text-blue-600 dark:text-blue-400 hover:bg-blue-500/15"
    },
    violet: {
      active: "border-violet-500 bg-violet-500/20 text-violet-700 dark:text-violet-300 font-extrabold shadow-sm",
      inactive: "border-violet-500/20 bg-violet-500/5 text-violet-600 dark:text-violet-400 hover:bg-violet-500/15"
    },
    slate: {
      active: "border-slate-500 bg-slate-500/20 text-slate-700 dark:text-slate-300 font-extrabold shadow-sm",
      inactive: "border-slate-500/20 bg-slate-500/5 text-slate-600 dark:text-slate-400 hover:bg-slate-500/15"
    },
    primary: {
      active: "border-primary bg-primary/20 text-primary font-extrabold shadow-sm",
      inactive: "border-primary/20 bg-primary/5 text-foreground/80 hover:bg-primary/10"
    },
    amber: {
      active: "border-amber-500 bg-amber-500/20 text-amber-700 dark:text-amber-300 font-extrabold shadow-sm",
      inactive: "border-amber-500/20 bg-amber-500/5 text-amber-600 dark:text-amber-400 hover:bg-amber-500/15"
    }
  };

  const key = (mapping[theme as keyof typeof mapping] ? theme : "primary") as keyof typeof mapping;
  return isActive ? mapping[key].active : mapping[key].inactive;
};

export function StickySectionNav({
  items,
  onItemClick,
}: StickySectionNavProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const navRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const handleWindowScroll = () => {
      setIsOpen(false);
    };
    window.addEventListener("scroll", handleWindowScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleWindowScroll);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const checkOverflow = () => {
      setIsOverflowing(container.scrollWidth > container.clientWidth + 5);
    };

    // Use ResizeObserver for robust layout width changes
    const observer = new ResizeObserver(checkOverflow);
    observer.observe(container);

    checkOverflow();

    return () => {
      observer.disconnect();
    };
  }, [items]);

  useEffect(() => {
    if (items.length === 0) return;
    
    // Set initial active section
    setActiveId(items[0].id);

    const observerOptions = {
      root: null,
      rootMargin: "-120px 0px -60% 0px", // triggers when section is near the top
      threshold: 0.1,
    };

    const handleIntersection = (entries: IntersectionObserverEntry[]) => {
      // Find the first intersecting entry
      const visibleEntry = entries.find((entry) => entry.isIntersecting);
      if (visibleEntry) {
        setActiveId(visibleEntry.target.id);
      }
    };

    const observer = new IntersectionObserver(handleIntersection, observerOptions);

    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [items]);

  const handleScroll = (id: string) => {
    setActiveId(id);
    if (onItemClick) {
      onItemClick(id);
      return;
    }

    const el = document.getElementById(id);
    if (el) {
      // Offset scroll height for the stacked sticky bars: 72px main header +
      // ~48px section nav plus a little breathing room.
      const offset = 126;
      const elementPosition = el.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    if (!activeId || !navRef.current) return;
    const container = navRef.current.querySelector(".overflow-x-auto") as HTMLDivElement | null;
    const activeButton = navRef.current.querySelector(`[data-nav-id="${activeId}"]`) as HTMLButtonElement | null;
    if (container && activeButton) {
      const containerWidth = container.offsetWidth;
      const buttonLeft = activeButton.offsetLeft;
      const buttonWidth = activeButton.offsetWidth;

      container.scrollTo({
        left: buttonLeft - (containerWidth / 2) + (buttonWidth / 2),
        behavior: "smooth"
      });
    }
  }, [activeId]);

  return (
    <>
      {/* Desktop Quick Ball + Expandable Sections Menu */}
      <div
        ref={navRef}
        className="hidden xl:block fixed left-5 top-[22rem] z-40"
      >
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isOpen ? "Close sections menu" : "Open sections menu"}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black shadow-lg border border-zinc-200 dark:border-zinc-800 hover:scale-105 transition-transform cursor-pointer select-none"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Layers className="h-5 w-5" />}
        </button>

        {isOpen && (
          <aside className="mt-3 w-64 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 shadow-xl space-y-1.5 max-h-[calc(100vh-11rem)] overflow-y-auto">
            <div className="px-2 pb-2 mb-1 border-b border-zinc-200 dark:border-zinc-800">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-foreground">
                Sections
              </span>
            </div>
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  data-nav-id={item.id}
                  onClick={() => {
                    handleScroll(item.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer select-none ${
                    isActive
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "text-foreground hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    {Icon && <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className={`font-mono text-[11px] px-2 py-0.5 rounded-full shrink-0 ${
                        isActive
                          ? "bg-white/20 text-white dark:bg-black/20 dark:text-black"
                          : "bg-zinc-200/80 dark:bg-zinc-800 text-foreground"
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </aside>
        )}
      </div>

      {/* Mobile / Tablet Compact Monochrome Bar */}
      <div className="xl:hidden sticky top-[72px] z-30 w-full border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-2.5">
        <div
          ref={containerRef}
          className="mx-auto max-w-6xl w-full px-4 overflow-x-auto flex-nowrap scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden flex justify-start"
        >
          <div className="flex items-center gap-2 shrink-0">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              return (
                <button
                  key={item.id}
                  data-nav-id={item.id}
                  onClick={() => handleScroll(item.id)}
                  className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer select-none ${
                    isActive
                      ? "bg-black text-white dark:bg-white dark:text-black"
                      : "bg-zinc-100 dark:bg-zinc-900 text-foreground hover:bg-zinc-200 dark:hover:bg-zinc-800"
                  }`}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {item.label}
                  {item.count !== undefined && (
                    <span className="text-[10px] opacity-75 font-mono">({item.count})</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
