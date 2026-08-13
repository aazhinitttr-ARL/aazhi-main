import { useRef, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSiteSettings } from "@/lib/admin-store";
import { hasContent } from "@/lib/utils";

type NavItem = {
  label: string;
  to: string;
};

const NAV_ROW_1: NavItem[] = [
  { label: "Home", to: "/" },
  { label: "Research & Facilities", to: "/research" },
  { label: "Publications", to: "/publications" },
  { label: "Awards & Recognitions", to: "/awards" },
  { label: "Technical Training", to: "/technical-training" },
];

const NAV_ROW_2: NavItem[] = [
  { label: "Academic Activities", to: "/academic-activities" },
  { label: "Collaborations & Consultancy", to: "/collaborations-consultancy" },
  { label: "People", to: "/people" },
  { label: "Gallery", to: "/gallery" },
  { label: "Contact", to: "/contact" },
];

const ALL_NAV: NavItem[] = [...NAV_ROW_1, ...NAV_ROW_2];

const NAV_LINK_CLASS =
  "shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary-foreground/85 transition-colors hover:bg-white/10 hover:text-primary-foreground";
const NAV_LINK_ACTIVE_CLASS =
  "shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-primary-foreground bg-white/15";

// Single-line navigation that scrolls horizontally when the links overflow the
// available width (on both mobile and desktop). Clickable left/right arrows
// appear whenever there is more to scroll in that direction; the native
// scrollbar is hidden and swipe/drag still works.
function MainNav() {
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

  return (
    <div className="relative flex min-w-0 flex-1 items-center">
      {/* Left scroll arrow */}
      {canLeft && (
        <button
          type="button"
          aria-label="Scroll navigation left"
          onClick={() => scrollByAmount(-1)}
          className={`${arrowClass} left-0`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {/* Edge fades */}
      <div
        className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-primary to-transparent transition-opacity duration-200 ${canLeft ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-primary to-transparent transition-opacity duration-200 ${canRight ? "opacity-100" : "opacity-0"}`}
      />

      {/* Scrollable link row */}
      <div
        ref={scrollRef}
        className="flex flex-nowrap items-center gap-0.5 overflow-x-auto scroll-smooth px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {ALL_NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.to === "/" }}
            className={NAV_LINK_CLASS}
            activeProps={{
              className: NAV_LINK_ACTIVE_CLASS,
            }}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {/* Right scroll arrow */}
      {canRight && (
        <button
          type="button"
          aria-label="Scroll navigation right"
          onClick={() => scrollByAmount(1)}
          className={`${arrowClass} right-0`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-primary text-primary-foreground shadow-md transition-colors duration-300">
      {/* Animated Ocean Current line at the bottom of the sticky header */}
      <div className="nav-current-line" />
      <div className="mx-auto flex min-h-[72px] max-w-6xl items-center px-4 py-3 md:px-6">
        {/* Single-line horizontally-scrollable navigation starts at the left */}
        <nav className="flex min-w-0 flex-1">
          <MainNav />
        </nav>
      </div>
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
          {(hasContent(settings.footerContactEmail) || hasContent(settings.footerContactPhone) || hasContent(settings.footerContactAddress)) && (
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
                    <span className="font-semibold text-slate-300">Address:</span>{" "}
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
                {(settings.footerLinks || []).map((link, lIdx) => (
                  <li key={lIdx}>
                    <Link to={link.url} className="text-sky-400 hover:text-sky-300 hover:underline">
                      {link.label}
                    </Link>
                  </li>
                ))}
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
                {(settings.footerSocials || []).map((social, sIdx) => (
                  <li key={sIdx}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sky-400 hover:text-sky-300 hover:underline"
                    >
                      {social.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Card 5: Footer Bottom copyright & links */}
        <div className="mt-10 border-t border-slate-800/80 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-sans">
          <div>
            {settings.footerCopyright || `© ${new Date().getFullYear()} Aazhi Research Laboratory, NITTTR Chennai. All rights reserved.`}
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
