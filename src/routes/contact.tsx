import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Mail, Phone, MapPin, Clock, ArrowRight, Map, Briefcase, GraduationCap, FileText, Globe } from "lucide-react";
import { useSiteSettings, DEFAULT_SETTINGS } from "@/lib/admin-store";
import { resolveAssetUrl } from "@/lib/storage-service";
import { PageHero } from "@/components/page-hero";
import { hasContent } from "@/lib/utils";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Aazhi Research Laboratory" },
      {
        name: "description",
        content:
          "Get in touch with the Aazhi Research Laboratory at NITTTR Chennai.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const settings = useSiteSettings();
  const mapEmbedUrl = hasContent(settings.googleMapsEmbedUrl)
    ? settings.googleMapsEmbedUrl
    : DEFAULT_SETTINGS.googleMapsEmbedUrl;
  const mapExternalUrl = hasContent(settings.googleMapsUrl)
    ? settings.googleMapsUrl
    : DEFAULT_SETTINGS.googleMapsUrl;

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      
      {/* 1. Hero Section */}
      <PageHero
        title={settings.contactHero?.title || "Contact"}
        subtitle={settings.contactHero?.subtitle || "Aazhi Research Laboratory"}
        description={settings.contactHero?.description || "Reach out to the ARL team for academic collaborations, industrial consultancy, student internships, or technical facility usage requests."}
        mediaType={settings.contactHero?.mediaType || "none"}
        mediaUrl={settings.contactHero?.mediaUrl || ""}
        mediaPosition={settings.contactHero?.mediaPosition || "background"}
        overlayOpacity={settings.contactHero?.overlayOpacity !== undefined ? settings.contactHero.overlayOpacity : 60}
      />

      <div className="mx-auto max-w-4xl px-6 mt-12 space-y-16">
        
        {/* Section 2 – Contact Information Cards (2-Column Official + Profiles) */}
        <section className="space-y-6">
          <div className="text-center pb-2">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-teal-600">Channels</span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground mt-1 font-sans">Contact Information</h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Left Card: Official Contact Details */}
            <div className="rounded-xl border border-teal-500/30 border-t-4 border-t-teal-500 bg-card shadow-sm overflow-hidden">
              <div className="bg-teal-50/70 dark:bg-teal-950/30 px-5 py-3.5 border-b border-teal-500/20 flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Official Contact Details
                </h3>
              </div>
              <div className="p-4 space-y-3">
                <a
                  href={`mailto:${settings.contactEmail || "orl@nitttrc.ac.in"}`}
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-teal-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Email</span>
                    <span className="text-xs text-text-secondary break-all">
                      {settings.contactEmail || "orl@nitttrc.ac.in"}
                    </span>
                  </div>
                </a>

                <a
                  href={`tel:${(settings.contactPhone || "+91 44 2254 5400").replace(/[^+\d]/g, "")}`}
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-teal-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Office Contact</span>
                    <span className="text-xs text-text-secondary">
                      {settings.contactPhone || "+91 44 2254 5400"}
                    </span>
                  </div>
                </a>

                <div className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Working Hours</span>
                    <p className="text-xs text-text-secondary">
                      {settings.workingHours || "Monday – Friday: 9:00 AM – 5:30 PM"}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-lg bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 shrink-0">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Postal Address</span>
                    <p className="text-xs text-text-secondary leading-relaxed break-words">
                      {settings.address || "Department of ECE, NITTTR Chennai, Taramani, Chennai, Tamil Nadu - 600113"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Research & Professional Profiles */}
            <div className="rounded-xl border border-blue-500/30 border-t-4 border-t-blue-500 bg-card shadow-sm overflow-hidden">
              <div className="bg-blue-50/70 dark:bg-blue-950/30 px-5 py-3.5 border-b border-blue-500/20 flex items-center gap-2.5">
                <Globe className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                  Research &amp; Professional Profiles
                </h3>
              </div>
              <div className="p-4 space-y-3">
                <a
                  href={(settings as any).linkedinUrl || "https://www.linkedin.com/company/arl-nitttr"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-blue-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-blue-600/10 border border-blue-600/20 flex items-center justify-center text-blue-600 font-extrabold text-xs shrink-0">
                    in
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">LinkedIn Profile</span>
                    <span className="text-xs text-text-secondary break-all">
                      {(settings as any).linkedinUrl || "linkedin.com/company/arl-nitttr"}
                    </span>
                  </div>
                </a>

                <a
                  href={settings.googleScholarUrl || "https://scholar.google.com"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-sky-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-600 font-extrabold text-xs shrink-0">
                    GS
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Google Scholar</span>
                    <span className="text-xs text-text-secondary break-all">
                      {settings.googleScholarUrl || "Aazhi Research Lab, NITTTR Chennai"}
                    </span>
                  </div>
                </a>

                <a
                  href={(settings as any).researchGateUrl || "https://www.researchgate.net/lab/Aazhi-Research-Lab"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-emerald-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    R<sup className="text-[8px]">G</sup>
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">ResearchGate ID</span>
                    <span className="text-xs text-text-secondary break-all">
                      {(settings as any).researchGateUrl || "researchgate.net/lab/Aazhi-Research-Lab"}
                    </span>
                  </div>
                </a>

                <a
                  href={settings.vidwanUrl || "https://vidwan.inflibnet.ac.in/profile/246810"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-border bg-secondary/10 px-3.5 py-3 flex items-center gap-3 hover:border-slate-500/40 transition-colors"
                >
                  <div className="h-9 w-9 rounded-lg bg-slate-500/10 border border-slate-500/20 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold text-xs shrink-0">
                    ID
                  </div>
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-foreground block">Vidwan Profile ID</span>
                    <span className="text-xs text-text-secondary break-all">
                      {settings.vidwanUrl || "Vidwan ID: NITTTR-ARL / 246810"}
                    </span>
                  </div>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 – Lab Location */}
        {hasContent(mapEmbedUrl) && (
          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border/40 pb-4">
              <div>
                <span className="text-5xs font-mono font-bold uppercase tracking-wider text-teal-500">Mapping</span>
                <h2 className="text-xl font-bold tracking-tight text-foreground mt-0.5 font-sans">Lab Location</h2>
              </div>
              
              {/* Open in Google Maps link */}
              {hasContent(mapExternalUrl) && (
                <a
                  href={mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-teal-500/25 bg-teal-500/5 hover:bg-teal-500/10 text-teal-500 text-4xs font-bold uppercase tracking-wider transition cursor-pointer select-none"
                >
                  <Map className="h-3.5 w-3.5" /> Open in Google Maps
                </a>
              )}
            </div>
   
            {/* Container designed to prevent layout shifts */}
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-border bg-muted group shadow-xs">
              <iframe
                title="NITTTR Chennai Location Map"
                src={mapEmbedUrl}
                className="w-full h-full border-0 transition duration-300 dark:brightness-[0.75] dark:contrast-[1.2] dark:invert-[0.9] dark:hue-rotate-[180deg]"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </section>
        )}

        {/* Section 4 – Collaboration & Research CTA */}
        <section className="font-sans">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-teal-950/20 via-background to-background p-6 md:p-8 space-y-5">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_60%_at_bottom_right,rgba(20,184,166,0.08),rgba(255,255,255,0))]" />
            <div className="relative z-10 space-y-4 text-center sm:text-left">
              <span className="inline-flex items-center px-2 py-0.5 rounded text-5xs font-extrabold bg-[#800020]/10 text-[#800020] border border-[#800020]/25 uppercase font-mono tracking-wider">
                Explore Laboratory Ecosystem
              </span>
              <h3 className="text-lg font-black text-foreground">
                Join our research projects and collaborations
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed font-medium max-w-2xl">
                Discover active agreements, industrial support services, doctoral candidates and underwater telemetry equipment configurations currently running at UWARL.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                {settings.joinUsLink ? (
                  <a
                    href={settings.joinUsLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#800020] text-white hover:bg-[#800020]/90 transition cursor-pointer text-2xs font-bold uppercase tracking-wider"
                  >
                    Join Us
                  </a>
                ) : (
                  <Link
                    to="/collaborations-consultancy"
                    className="inline-flex items-center justify-center gap-1.5 px-6 py-2.5 rounded-xl bg-[#800020] text-white hover:bg-[#800020]/90 transition cursor-pointer text-2xs font-bold uppercase tracking-wider"
                  >
                    Join Us
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
