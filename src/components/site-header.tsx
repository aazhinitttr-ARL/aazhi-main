import { useRef, useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronDown, Lock, Menu, X } from "lucide-react";
import { useSiteSettings } from "@/lib/admin-store";
import { resolveAssetUrl } from "@/lib/storage-service";
import { isValidLogo } from "@/lib/asset-validation";
import { hasContent } from "@/lib/utils";

type NavSubItem = {
  label: string;
  hash: string;
};

type NavItem = {
  label: string;
  to: string;
  subItems?: NavSubItem[];
};

const NAV_ROW_1: NavItem[] = [
  { label: "Home", to: "/" },
  {
    label: "Research",
    to: "/research",
    subItems: [
      { label: "Field Activities", hash: "field-activities" },
      { label: "Research Projects", hash: "projects" },
      { label: "PhD Research", hash: "phd-projects-header" },
      { label: "Student Projects", hash: "student-projects-header" },
      { label: "Scientific Colloquia", hash: "discussions" },
      { label: "Research Groups & Equipment", hash: "facilities" },
    ],
  },
  {
    label: "Publications",
    to: "/publications",
    subItems: [
      { label: "Journal Publications", hash: "journal" },
      { label: "Conference Publications", hash: "conference" },
      { label: "Books / Book Chapters", hash: "book" },
      { label: "Publications Through Internship", hash: "internship" },
    ],
  },
  { label: "Awards", to: "/awards" },
  {
    label: "Training",
    to: "/technical-training",
    subItems: [
      { label: "PDP as Coordinator", hash: "coord" },
      { label: "PDP as Resource Person", hash: "pdp" },
      { label: "ITEC Programmes", hash: "itec" },
      { label: "HOST Programmes", hash: "host" },
      { label: "Internships", hash: "internship" },
    ],
  },
];

const NAV_ROW_2: NavItem[] = [
  {
    label: "Academics",
    to: "/academic-activities",
    subItems: [
      { label: "Post Graduate Courses (M.Tech)", hash: "pg" },
      { label: "Invited Talks & Lectures", hash: "talks" },
      { label: "Workshops, Seminars & Tutorials", hash: "workshops" },
      { label: "Board of Studies", hash: "bos" },
      { label: "Research Meetings", hash: "dc" },
    ],
  },
  {
    label: "People",
    to: "/people",
    subItems: [
      { label: "Faculty", hash: "faculty" },
      { label: "Research Scholars", hash: "scholars" },
      { label: "Graduated Doctoral Scholars", hash: "phd" },
      { label: "Project Staff", hash: "staff" },
      { label: "UG & PG Alumni", hash: "ug-alumni" },
    ],
  },
  { label: "Gallery", to: "/gallery" },
  {
    label: "Collaborations",
    to: "/collaborations-consultancy",
    subItems: [
      { label: "MoUs", hash: "mous" },
      { label: "Partner Institutions", hash: "institutions" },
      { label: "Consultancy", hash: "activities" },
    ],
  },
  { label: "Contact", to: "/contact" },
];

const ALL_NAV: NavItem[] = [...NAV_ROW_1, ...NAV_ROW_2];

const NAV_LINK_CLASS =
  "shrink-0 whitespace-nowrap border-b-2 border-transparent px-3 py-4 text-xs font-semibold uppercase tracking-wide text-[#0F172A] transition-colors hover:text-[#0284C7]";
const NAV_LINK_ACTIVE_CLASS =
  "shrink-0 whitespace-nowrap border-b-2 border-[#0284C7] px-3 py-4 text-xs font-semibold uppercase tracking-wide text-[#0284C7]";
// Single-line navigation that scrolls horizontally when the links overflow the
// available width (on both mobile and desktop). Clickable left/right arrows
// appear whenever there is more to scroll in that direction; the native
// scrollbar is hidden and swipe/drag still works.
function scrollToHash(hash: string) {
  window.dispatchEvent(new CustomEvent("uwarl-open-section", { detail: { hash } }));
  const tryScroll = (attemptsLeft: number) => {
    const el = document.getElementById(hash);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (attemptsLeft > 0) {
      setTimeout(() => tryScroll(attemptsLeft - 1), 100);
    }
  };
  tryScroll(10);
}

function MainNav() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateArrows = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanLeft(scrollLeft > 2);
    setCanRight(scrollLeft + clientWidth < scrollWidth - 2);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateArrows();
    const raf = requestAnimationFrame(updateArrows);
    const timer = setTimeout(updateArrows, 250); // re-check after fonts settle
    el.addEventListener("scroll", updateArrows, { passive: true });
    const observer = new ResizeObserver(updateArrows);
    observer.observe(el);
    window.addEventListener("resize", updateArrows);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      el.removeEventListener("scroll", updateArrows);
      observer.disconnect();
      window.removeEventListener("resize", updateArrows);
    };
  }, []);

  const scrollByAmount = (direction: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = Math.max(el.clientWidth * 0.7, 160);
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  const arrowClass =
    "absolute top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md ring-1 ring-white/25 transition-colors hover:bg-white/20";

  const settings = useSiteSettings();
  const cornerLogoUrl = settings.navCornerLogo ? resolveAssetUrl(settings.navCornerLogo, "image") : "";

  return (
    <div className="relative flex min-w-0 flex-1 items-center justify-center">
      {(cornerLogoUrl || settings.navCornerTitle) && (
        <Link to="/" className="mr-auto flex shrink-0 items-center gap-2 pr-2 border-r border-border/50">
          {cornerLogoUrl && (
            <img
              src={cornerLogoUrl}
              alt={settings.navCornerTitle || "Logo"}
              className="h-7 w-7 rounded object-cover"
            />
          )}
          {(settings.navCornerTitle || settings.navCornerSubtitle) && (
            <div className="flex flex-col leading-tight">
              {settings.navCornerTitle && (
                <span className="text-xs font-bold tracking-wide text-foreground whitespace-nowrap">
                  {settings.navCornerTitle}
                </span>
              )}
              {settings.navCornerSubtitle && (
                <span className="text-[10px] font-medium text-muted-foreground whitespace-nowrap">
                  {settings.navCornerSubtitle}
                </span>
              )}
            </div>
          )}
        </Link>
      )}
      {/* Scrollable link row with hover dropdowns */}
      <div
        ref={scrollRef}
        className="mr-auto flex flex-nowrap items-center gap-0.5 overflow-x-auto lg:overflow-visible scroll-smooth px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ALL_NAV.map((item) => (
          <div key={item.to} className="relative group shrink-0">
            <Link
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="nav-underline-sweep whitespace-nowrap rounded-lg px-2 py-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-foreground/80 hover:bg-secondary hover:text-foreground transition-colors inline-flex items-center gap-0.5"
              activeProps={{
                className:
                  "whitespace-nowrap rounded-lg px-2 py-1.5 text-[10.5px] font-bold uppercase tracking-wide bg-sky-500/10 text-sky-700 dark:text-sky-300 inline-flex items-center gap-0.5",
              }}
            >
              {item.label === "Academic Roles & Activities" ? (
                <span className="flex flex-col items-center leading-tight text-center">
                  <span>Academic Roles &amp;</span>
                  <span>Activities</span>
                </span>
              ) : (
                item.label
              )}
              {item.subItems && item.subItems.length > 0 && (
                <ChevronDown className="h-3 w-3 opacity-60 transition-transform group-hover:rotate-180" />
              )}
            </Link>

            {item.subItems && item.subItems.length > 0 && (
              <div className="hidden group-hover:block absolute left-0 top-full pt-1.5 z-50">
                <div className="w-60 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md p-2 shadow-xl space-y-1">
                  {item.subItems.map((sub) => (
                    <a
                      key={sub.hash}
                      href={`${item.to}#${sub.hash}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate({ to: item.to as any }).then(() => {
                          scrollToHash(sub.hash);
                        });
                      }}
                      className="group/sub flex items-center justify-between rounded-xl border border-transparent px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:border-sky-500/40 hover:bg-sky-50/80 dark:hover:bg-sky-950/40 hover:text-sky-700 dark:hover:text-sky-300 hover:shadow-xs transition-all duration-150"
                    >
                      <span>{sub.label}</span>
                      <span className="opacity-0 -translate-x-1 group-hover/sub:opacity-100 group-hover/sub:translate-x-0 transition-all text-sky-600 dark:text-sky-400">
                        →
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function SiteHeader() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedNav, setExpandedNav] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[1000] transition-all duration-300 text-[#0F172A] ${
        scrolled
          ? "bg-white/75 backdrop-blur-md border-b border-slate-200/70 shadow-xs"
          : "bg-[#FFFFFF] border-b border-[#E2E8F0]"
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-3 sm:py-4">
        {/* Mobile/Tablet hamburger + brand */}
        <div className="flex lg:hidden items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="inline-flex items-center justify-center rounded-md border border-[#E2E8F0] p-2 text-[#0F172A] hover:bg-slate-100 transition-colors shrink-0"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="text-xs font-bold tracking-tight text-[#0F172A] truncate"
          >
            NITTTR · Aazhi Lab
          </Link>
        </div>

        {/* Desktop navigation (unchanged) */}
        <nav aria-label="Main navigation" className="hidden lg:flex min-w-0 flex-1 justify-center">
          <MainNav />
        </nav>

        <Link
          to="/admin"
          onClick={() => setMobileOpen(false)}
          className="shrink-0 inline-flex items-center gap-1.5 rounded-md bg-[#0B2545] hover:bg-[#0B2545]/90 px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wide text-white transition-colors whitespace-nowrap"
        >
          <Lock className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Admin Login</span>
          <span className="sm:hidden">Admin</span>
        </Link>
      </div>

      {/* Mobile/Tablet slide-down menu */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#E2E8F0] bg-[#FFFFFF] px-4 py-3 max-h-[75vh] overflow-y-auto space-y-1 shadow-lg"
        >
          {ALL_NAV.map((item) => {
            const hasSubs = Boolean(item.subItems && item.subItems.length > 0);
            const isExpanded = expandedNav === item.to;
            return (
              <div key={item.to} className="border-b border-slate-100 last:border-b-0 pb-1">
                <div className="flex items-center justify-between">
                  <Link
                    to={item.to}
                    activeOptions={{ exact: item.to === "/" }}
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 py-2 px-2 text-xs font-semibold uppercase tracking-wide text-[#0F172A] hover:text-[#0284C7] rounded-md"
                    activeProps={{
                      className:
                        "flex-1 py-2 px-2 text-xs font-bold uppercase tracking-wide text-[#0284C7] bg-sky-50 rounded-md",
                    }}
                  >
                    {item.label === "Academic Roles & Activities" ? (
                <span className="flex flex-col items-center leading-tight text-center">
                  <span>Academic Roles &amp;</span>
                  <span>Activities</span>
                </span>
              ) : (
                item.label
              )}
                  </Link>
                  {hasSubs && (
                    <button
                      type="button"
                      onClick={() => setExpandedNav(isExpanded ? null : item.to)}
                      aria-label={`Toggle ${item.label} submenu`}
                      className="p-2 text-slate-500 hover:text-[#0284C7]"
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  )}
                </div>
                {hasSubs && isExpanded && (
                  <div className="pl-4 pb-2 space-y-1">
                    {item.subItems!.map((sub) => (
                      <a
                        key={sub.hash}
                        href={`${item.to}#${sub.hash}`}
                        onClick={(e) => {
                          e.preventDefault();
                          setMobileOpen(false);
                          navigate({ to: item.to as any }).then(() => {
                            scrollToHash(sub.hash);
                          });
                        }}
                        className="block rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-sky-50 hover:text-[#0284C7]"
                      >
                        {sub.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      )}
      {/* 2px Navy Blue Scroll Progress Bar */}
      <div
        className="h-[2px] bg-[#1E3A6D] transition-[width] duration-75 ease-out pointer-events-none"
        style={{ width: `${scrollProgress}%` }}
      />
    </header>
  );
}

function FooterBubblesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let bubbles: {
      x: number;
      y: number;
      r: number;
      vy: number;
      opacity: number;
    }[] = [];

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let isReducedMotion = reducedMotionQuery.matches;

    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      init();
    };
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    const resize = () => {
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || 200;
      init();
    };

    const init = () => {
      bubbles = [];
      if (isReducedMotion) return;

      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 8 : 22;

      for (let i = 0; i < count; i++) {
        bubbles.push({
          x: Math.random() * canvas.width,
          y: canvas.height + Math.random() * 50,
          r: Math.random() * 2.5 + 1.5,
          vy: -(Math.random() * 0.3 + 0.1),
          opacity: Math.random() * 0.25 + 0.1,
        });
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isReducedMotion) return;

      bubbles.forEach((b) => {
        b.y += b.vy;
        if (b.y < -10) {
          b.y = canvas.height + 10;
          b.x = Math.random() * canvas.width;
        }

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(14, 165, 233, ${b.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.15, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${b.opacity * 1.5})`;
        ctx.fill();
      });

      animationId = requestAnimationFrame(draw);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          draw();
        } else {
          cancelAnimationFrame(animationId);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    window.addEventListener("resize", resize);
    resize();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange,
      );
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-50 z-0"
    />
  );
}

export function SiteFooter() {
  const settings = useSiteSettings();

  return (
    <footer className="relative mt-16 overflow-hidden border-t border-sky-950/40 bg-gradient-to-b from-slate-900 to-indigo-950 text-slate-300 py-10">
      <FooterBubblesCanvas />

      <div className="relative mx-auto max-w-6xl px-6 z-10 text-sm">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Card 1: Organization Details */}
          <div>
            <div className="font-bold text-white text-base tracking-wide">
              {settings.footerOrgName || "Aazhi Research Laboratory"}
            </div>
            {hasContent(settings.footerOrgDesc) && (
              <p className="mt-2.5 text-slate-400 leading-relaxed font-sans">
                {settings.footerOrgDesc}
              </p>
            )}
          </div>

          {/* Card 2: Contact Info */}
          {(hasContent(settings.footerContactEmail) ||
            hasContent(settings.footerContactPhone) ||
            hasContent(settings.footerContactAddress)) && (
              <div>
                <div className="font-bold text-white text-base tracking-wide">
                  {settings.footerContactTitle || "Contact Information"}
                </div>
                <p className="mt-2.5 text-slate-400 leading-relaxed font-sans space-y-1">
                  {hasContent(settings.footerContactEmail) && (
                    <span className="block">
                      <span className="font-semibold text-slate-300">Email:</span>{" "}
                      <a
                        className="text-sky-400 hover:text-sky-300 hover:underline"
                        href={`mailto:${settings.footerContactEmail}`}
                      >
                        {settings.footerContactEmail}
                      </a>
                    </span>
                  )}
                  {hasContent(settings.footerContactPhone) && (
                    <span className="block">
                      <span className="font-semibold text-slate-300">Phone:</span>{" "}
                      {settings.footerContactPhone}
                    </span>
                  )}
                  {hasContent(settings.footerContactAddress) && (
                    <span className="block">
                      <span className="font-semibold text-slate-300">
                        Address:
                      </span>{" "}
                      {settings.footerContactAddress}
                    </span>
                  )}
                </p>
              </div>
            )}

          {/* Card 3: Quick Navigation links */}
          {(settings.footerLinks || []).length > 0 && (
            <div>
              <div className="font-bold text-white text-base tracking-wide">
                {settings.footerLinksTitle || "Quick Links"}
              </div>
              <ul className="mt-2.5 space-y-1.5 font-sans">
                {(settings.footerLinks || []).map((link, lIdx) => {
                  const url = String(link.url || "/").trim();
                  const isExternal = /^https?:\/\//i.test(url);
                  return (
                    <li key={lIdx}>
                      {isExternal ? (
                        <a
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sky-400 hover:text-sky-300 hover:underline"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={(url.startsWith("/") ? url : `/${url}`) as any}
                          className="text-sky-400 hover:text-sky-300 hover:underline"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Card 4: Social Connections */}
          {(settings.footerSocials || []).length > 0 && (
            <div>
              <div className="font-bold text-white text-base tracking-wide">
                {settings.footerSocialTitle || "Connect With Us"}
              </div>
              <ul className="mt-2.5 space-y-1.5 font-sans">
                {(settings.footerSocials || []).map((social, sIdx) => {
                  const lbl = String(social.label || "").toLowerCase();
                  let url = String(social.url || "").trim();
                  if (!url || url === "#") {
                    if (lbl.includes("researchgate")) url = (settings as any).researchGateUrl || "https://www.researchgate.net/lab/Aazhi-Research-Lab";
                    else if (lbl.includes("linkedin")) url = (settings as any).linkedinUrl || "https://www.linkedin.com/company/arl-nitttr";
                    else if (lbl.includes("scholar")) url = settings.googleScholarUrl || "https://scholar.google.com";
                  } else if (!/^https?:\/\//i.test(url) && !url.startsWith("/")) {
                    url = `https://${url}`;
                  }
                  return (
                    <li key={sIdx}>
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sky-400 hover:text-sky-300 hover:underline"
                      >
                        {social.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Card 5: Footer Bottom copyright & links */}
        <div className="mt-10 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-sans">
          <div>
            {settings.footerCopyright ||
              `© ${new Date().getFullYear()} Aazhi Research Laboratory, NITTTR Chennai. All rights reserved.`}
          </div>
          <div className="mt-2 sm:mt-0 flex gap-4">
            <Link to="/" className="hover:text-slate-400 transition-colors">
              Home
            </Link>
            <Link
              to="/publications"
              className="hover:text-slate-400 transition-colors"
            >
              Publications
            </Link>
            <Link
              to="/contact"
              className="hover:text-slate-400 transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
