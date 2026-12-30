import { useState, useMemo, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { getDatasetRecords, DATA_SEEDS, useDatasetRecords, useSiteSettings } from "@/lib/admin-store";
import { StickySectionNav } from "@/components/sticky-section-nav";
import { FieldActivitiesConsole } from "@/components/field-activities-console";
import { ScientificColloquiaSection } from "@/components/scientific-colloquia-section";
import { resolveAssetUrl } from "@/lib/storage-service";
import { PageHero } from "@/components/page-hero";
import { isValidImage, hasContent, parseDateSafe } from "@/lib/utils";
import { normalizeImages } from "@/lib/media-normalizer";
import { ModalImageCarousel } from "@/components/modal-image-carousel";
import { CardImageCarousel } from "@/components/card-image-carousel";

import { z } from "zod";
import {
  Compass,
  Activity,
  Cpu,
  Anchor,
  Layers,
  FlaskConical,
  BookOpen,
  Users,
  ArrowRight,
  Search,
  X,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MapPin,
  ChevronRight,
  Info,
  Waves,
} from "lucide-react";

const researchSearchSchema = z.object({
  tab: z
    .enum([
      "areas",
      "facilities",
      "field-activities",
      "funded-projects",
      "student-projects",
      "supervision",
    ])
    .optional(),
});

export const Route = createFileRoute("/research")({
  validateSearch: (search) => researchSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Research & Facilities | Aazhi Research Laboratory" },
      {
        name: "description",
        content:
          "Explore research areas, advanced testing facilities, subsea robotic platforms, field trials, and funded projects at ARL.",
      },
    ],
  }),
  component: ResearchPage,
});

// ----------------- CONFIGURABLE DATA MODELS (CMS-READY) -----------------
import {
  PLACEHOLDER_IMAGES,
  ProjectRecord,
  EquipmentRecord,
  FieldActivityRecord,
  PROJECTS_DATABASE,
  EQUIPMENT_DATABASE,
  FIELD_ACTIVITIES_DATABASE
} from "@/lib/research-data";

export interface FacilityCategory {
  id: string;
  name: string;
  icon: any;
  count: number;
  description: string;
  images?: string[];
  thumbnail?: string;
}

// Shared CardImageCarousel imported from components


// Facilities categories mapping
const FACILITIES_CATEGORIES: FacilityCategory[] = [
  {
    id: "underwater-platforms",
    name: "Underwater Platforms",
    icon: Compass,
    count: EQUIPMENT_DATABASE.filter(eq => eq.category === "underwater-platforms").length,
    description: "ROVs, underwater drones and inspection systems.",
    thumbnail: PLACEHOLDER_IMAGES.facility,
    images: [PLACEHOLDER_IMAGES.facility]
  },
  {
    id: "acoustic-systems",
    name: "Acoustic & Survey Systems",
    icon: Anchor,
    count: EQUIPMENT_DATABASE.filter(eq => eq.category === "acoustic-systems").length,
    description: "Sonars, hydrophones and survey instrumentation.",
    thumbnail: PLACEHOLDER_IMAGES.facility,
    images: [PLACEHOLDER_IMAGES.facility]
  },
  {
    id: "test-facilities",
    name: "Test Facilities",
    icon: Layers,
    count: EQUIPMENT_DATABASE.filter(eq => eq.category === "test-facilities").length,
    description: "Indoor transparent basins, testing tanks, and soil beds.",
    thumbnail: PLACEHOLDER_IMAGES.facility,
    images: [PLACEHOLDER_IMAGES.facility]
  },
  {
    id: "sensors-comm",
    name: "Sensors & Communication",
    icon: Cpu,
    count: EQUIPMENT_DATABASE.filter(eq => eq.category === "sensors-comm").length,
    description: "Inertial measurement sensors, transceivers and cameras.",
    thumbnail: PLACEHOLDER_IMAGES.facility,
    images: [PLACEHOLDER_IMAGES.facility]
  },
  {
    id: "field-equipment",
    name: "Field Equipment",
    icon: Activity,
    count: EQUIPMENT_DATABASE.filter(eq => eq.category === "field-equipment").length,
    description: "Spools, winches, amplifiers and ocean safety gear.",
    thumbnail: PLACEHOLDER_IMAGES.facility,
    images: [PLACEHOLDER_IMAGES.facility]
  }
];

function EquipmentModalContent({ item }: { item: any }) {
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  const specsArray = useMemo(() => {
    if (!item.specs) return [];
    if (Array.isArray(item.specs)) return item.specs;
    if (typeof item.specs === "string") {
      try {
        const parsed = JSON.parse(item.specs);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return item.specs.split(",").map((s: string) => {
          const parts = s.split(":");
          return { label: parts[0]?.trim() || "Spec", value: parts.slice(1).join(":")?.trim() || "" };
        });
      }
    }
    return [];
  }, [item.specs]);

  const galleryImages = useMemo(() => {
    const list: string[] = [];
    if (item.thumbnail || item.image) list.push(item.thumbnail || item.image);
    if (item.images && Array.isArray(item.images)) {
      item.images.forEach((img: string) => {
        if (img && !list.includes(img)) list.push(img);
      });
    }
    return list;
  }, [item.thumbnail, item.image, item.images]);

  const appsArray = useMemo(() => {
    if (!item.applications) return [];

    let rawList: any[] = [];
    if (Array.isArray(item.applications)) {
      rawList = item.applications;
    } else if (typeof item.applications === "string") {
      const trimmed = item.applications.trim();
      if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            rawList = parsed;
          } else {
            rawList = [parsed];
          }
        } catch {
          rawList = trimmed.split(/[,\n;]/);
        }
      } else {
        rawList = trimmed.split(/[,\n;]/);
      }
    } else {
      rawList = [item.applications];
    }

    const processed = rawList
      .map((x) => String(x).trim())
      .filter((x) => x !== "" && x !== "null" && x !== "undefined" && x !== "—");

    return Array.from(new Set(processed));
  }, [item.applications]);

  return (
    <div className="space-y-4 text-left font-sans text-xs">
      {/* Equipment Image Gallery Carousel */}
      {galleryImages.length > 0 && (
        <div className="space-y-2">
          <div className="relative rounded-xl overflow-hidden aspect-video bg-black/10 border border-border/40 select-none">
            {galleryImages.map((img: string, idx: number) => (
              <div
                key={idx}
                className={`absolute inset-0 transition-opacity duration-500 ${idx === activeImgIdx ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                  }`}
              >
                <img
                  src={resolveAssetUrl(img)}
                  alt={`${item.name} Image ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}

            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImgIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/60 text-white text-xs hover:bg-black/80 transition cursor-pointer select-none z-10 font-bold"
                >
                  ◀
                </button>
                <button
                  onClick={() => setActiveImgIdx((prev) => (prev + 1) % galleryImages.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 flex items-center justify-center rounded-full bg-black/60 text-white text-xs hover:bg-black/80 transition cursor-pointer select-none z-10 font-bold"
                >
                  ▶
                </button>

                <div className="absolute bottom-3 right-3 flex gap-1.5 z-10">
                  {galleryImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImgIdx(idx)}
                      className={`h-1.5 rounded-full transition-all ${idx === activeImgIdx ? "w-4 bg-white" : "w-1.5 bg-white/50 hover:bg-white"
                        }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Thumbnails below main image */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {galleryImages.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImgIdx(idx)}
                  className={`relative h-12 w-20 shrink-0 rounded-lg overflow-hidden border transition-all ${idx === activeImgIdx ? "border-cyan-500 ring-2 ring-cyan-500/20" : "border-border/60 opacity-60 hover:opacity-100"
                    }`}
                >
                  <img src={resolveAssetUrl(img)} alt="thumbnail" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Description */}
      {(item.description || item.purpose) && (
        <div className="space-y-2 pt-4 border-t border-border/30 first:pt-0 first:border-0">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Description</h4>
          <p className="text-xs text-text-secondary leading-relaxed font-sans">{item.description || item.purpose}</p>
        </div>
      )}

      {/* Specifications */}
      {specsArray.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-border/30">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Technical Specifications</h4>
          <div className="grid gap-2 sm:grid-cols-2">
            {specsArray.map((spec: any, sIdx: number) => (
              <div key={sIdx} className="flex justify-between items-start text-xs border-b border-border/10 pb-1.5 pr-2">
                <span className="text-text-muted font-medium font-sans">{spec.label}</span>
                <span className="font-semibold text-foreground font-sans text-right">{spec.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notes */}
      {item.notes && (
        <div className="space-y-2 pt-4 border-t border-border/30">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Notes</h4>
          <p className="text-xs text-text-muted italic leading-relaxed font-sans">{item.notes}</p>
        </div>
      )}

      {/* Applications */}
      {appsArray.length > 0 && (
        <div className="space-y-2 pt-4 border-t border-border/30">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Applications</h4>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {appsArray.map((app, idx) => (
              <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {app}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface DetailModalProps {
  item: any;
  type: "project" | "equipment" | "activity" | null;
  onClose: () => void;
}

function DetailModal({ item, type, onClose }: DetailModalProps) {
  if (!item || !type) return null;

  // Safe parsing for array fields that could be stored as strings in database
  const specsArray = useMemo(() => {
    if (!item.specs) return [];
    if (Array.isArray(item.specs)) return item.specs;
    if (typeof item.specs === "string") {
      try {
        const parsed = JSON.parse(item.specs);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return item.specs.split(",").map((s: string) => {
          const parts = s.split(":");
          return { label: parts[0]?.trim() || "Spec", value: parts.slice(1).join(":")?.trim() || "" };
        });
      }
    }
    return [];
  }, [item.specs]);

  const teamArray = useMemo(() => {
    if (!item.team) return [];
    if (Array.isArray(item.team)) return item.team;
    if (typeof item.team === "string") {
      try {
        const parsed = JSON.parse(item.team);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return item.team.split(",").map((t: string) => t.trim()).filter(Boolean);
      }
    }
    return [];
  }, [item.team]);

  const equipmentTagsArray = useMemo(() => {
    if (!item.equipmentTags) return [];
    if (Array.isArray(item.equipmentTags)) return item.equipmentTags;
    if (typeof item.equipmentTags === "string") {
      try {
        const parsed = JSON.parse(item.equipmentTags);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return item.equipmentTags.split(",").map((t: string) => t.trim()).filter(Boolean);
      }
    }
    return [];
  }, [item.equipmentTags]);

  // Determine available sections
  const modalDescription = type === "project" && item.type === "phd"
    ? (item.fullDescription || item.description || "")
    : (item.description || "");
  const hasOverview = !!(modalDescription || item.purpose);

  const hasProjectDetails = !!(
    item.fundingAgency ||
    item.amount ||
    item.duration ||
    item.pi ||
    item.copi ||
    item.role ||
    item.location ||
    item.date ||
    (specsArray.length > 0) ||
    item.url
  );

  const hasTeam = teamArray.length > 0;
  const hasEquipment = equipmentTagsArray.length > 0;
  const hasPublications = !!(item.publicationCount && item.publicationCount > 0);
  const isFundedProject = type === "project" && (item.type === "external" || item.type === "internal");

  const modalThumbnail = !isFundedProject ? (item.thumbnail || item.image) : null;

  // Deduplicate gallery images so we don't display the cover image/thumbnail twice
  const galleryImages = useMemo(() => {
    if (isFundedProject) return [];
    const list: string[] = [];
    if (modalThumbnail && isValidImage(modalThumbnail)) list.push(modalThumbnail);
    if (item.images && Array.isArray(item.images)) {
      item.images.forEach((img: string) => {
        if (img && isValidImage(img) && !list.includes(img)) list.push(img);
      });
    }
    return list;
  }, [modalThumbnail, item.images, isFundedProject]);

  const hasGallery = galleryImages.length > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl border border-cyan-500/20 bg-card p-6 shadow-2xl text-foreground scrollbar-thin md:p-8 space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 bg-secondary text-text-muted hover:text-foreground transition cursor-pointer hover:bg-secondary/80"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-3 pr-8">
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-5xs font-bold uppercase tracking-wider bg-black text-white border border-black">
              {type === "project" ? `${item.type} project` : type}
            </span>
            {item.status && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-5xs font-bold uppercase tracking-wider bg-black text-white border border-black">
                {item.status}
              </span>
            )}
            {item.activityType && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-5xs font-bold uppercase tracking-wider bg-black text-white border border-black">
                {item.activityType}
              </span>
            )}
          </div>
          <h3 className="text-lg font-bold text-foreground leading-snug font-sans">
            {type === "project" && item.type === "phd" ? (item.scholar || item.title || item.name) : (item.title || item.name)}
          </h3>
          {item.scholar && !(type === "project" && item.type === "phd") && (
            <p className="text-xs text-text-secondary font-medium font-sans">
              Scholar: <span className="text-foreground">{item.scholar}</span>
            </p>
          )}
          {item.researchArea && (
            <p className="text-xs text-text-secondary font-medium font-sans">
              Area: <span className="text-foreground">{item.researchArea}</span>
            </p>
          )}
        </div>

        {/* Modal Content Flow */}
        <div className="space-y-6">
          {type === "equipment" ? (
            <EquipmentModalContent item={item} />
          ) : type === "activity" ? (
            // Dedicated Field Activity modal layout
            <>
              {/* Reusable Modal Carousel */}
              {item.images && item.images.length > 0 && (
                <div className="mb-4">
                  <ModalImageCarousel images={item.images} title={item.title || item.name} themeColor="cyan" />
                </div>
              )}

              {/* Overview */}
              {item.description && (
                <div className="space-y-3 pt-4 border-t border-border/30">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Overview</h4>
                  <p className="text-xs text-text-secondary leading-relaxed font-sans">{item.description}</p>
                </div>
              )}

              {/* Location */}
              {item.location && (
                <div className="space-y-3 pt-4 border-t border-border/30">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Location</h4>
                  <div className="flex items-center gap-2 text-xs font-sans text-foreground font-semibold">
                    <MapPin className="h-4 w-4 text-[#800020] shrink-0" />
                    <span>{item.location}</span>
                  </div>
                </div>
              )}

              {/* Date */}
              {item.date && (
                <div className="space-y-3 pt-4 border-t border-border/30">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Date</h4>
                  <span className="text-xs font-semibold text-foreground font-sans">{item.date}</span>
                </div>
              )}

              {/* Equipment Used */}
              {hasEquipment && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Equipment Used</h4>
                  <div className="flex flex-wrap gap-2">
                    {equipmentTagsArray.map((tag: string, tIdx: number) => (
                      <span key={tIdx} className="text-4xs font-mono font-bold bg-indigo-500/10 text-indigo-500 px-2.5 py-1 rounded border border-indigo-500/25">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Team Members */}
              {hasTeam && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Team Members</h4>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {teamArray.map((member: string, mIdx: number) => (
                      <li key={mIdx} className="flex items-center gap-2 text-xs text-text-secondary bg-secondary/30 px-3 py-2 rounded-lg border border-border/10">

                        <span className="font-medium text-foreground">{member}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Additional Details */}
              {item.url && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Additional Details</h4>
                  <div className="pt-1">
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-[#800020] font-extrabold hover:underline"
                    >
                      View System Documentation <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )}
            </>
          ) : (
            // Projects and Equipment standard layout
            <>
              {/* Overview */}
              {hasOverview && (
                <div className="space-y-3 pt-4 border-t border-border/30 first:pt-0 first:border-0">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Overview</h4>
                  {modalDescription && (
                    <p className="text-xs text-text-secondary leading-relaxed font-sans">{modalDescription}</p>
                  )}
                  {item.purpose && (
                    <p className="text-xs text-text-secondary leading-relaxed font-sans">{item.purpose}</p>
                  )}
                </div>
              )}

              {/* Details */}
              {hasProjectDetails && (
                <div className="space-y-3 pt-4 border-t border-border/30 first:pt-0 first:border-0">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono font-bold">Details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    {item.fundingAgency && (
                      <div>
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Funding Agency</span>
                        <span className="font-semibold text-foreground">{item.fundingAgency}</span>
                      </div>
                    )}
                    {item.amount && (
                      <div>
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Project Cost / Grant</span>
                        <span className="font-semibold text-foreground">{item.amount}</span>
                      </div>
                    )}
                    {item.duration && (
                      <div>
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Duration</span>
                        <span className="font-semibold text-foreground">{item.duration}</span>
                      </div>
                    )}
                    {item.role && (
                      <div>
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Role</span>
                        <span className="font-semibold text-foreground">{item.role}</span>
                      </div>
                    )}
                    {item.pi && (
                      <div>
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Principal Investigator (PI)</span>
                        <span className="font-semibold text-foreground">{item.pi}</span>
                      </div>
                    )}
                    {item.copi && (
                      <div className="col-span-2">
                        <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Co-Investigator(s) (Co-PI)</span>
                        <span className="font-semibold text-foreground">{item.copi}</span>
                      </div>
                    )}
                  </div>

                  {/* Specs */}
                  {specsArray.length > 0 && (
                    <div className="border-t border-border/20 pt-3 space-y-2">
                      <span className="text-5xs font-bold uppercase tracking-wider text-text-muted block">Technical Specifications</span>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {specsArray.map((spec: any, sIdx: number) => (
                          <div key={sIdx} className="flex justify-between items-start text-xs border-b border-border/10 pb-1.5 pr-2">
                            <span className="text-text-muted font-medium">{spec.label}</span>
                            <span className="font-semibold text-foreground text-right">{spec.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {item.url && (
                    <div className="pt-2">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#800020] font-extrabold hover:underline"
                      >
                        View System Documentation <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  )}
                </div>
              )}

              {/* Team Members */}
              {hasTeam && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Team Members</h4>
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {teamArray.map((member: string, mIdx: number) => (
                      <li key={mIdx} className="flex items-center gap-2 text-xs text-text-secondary bg-secondary/30 px-3 py-2 rounded-lg border border-border/10">

                        <span className="font-medium text-foreground">{member}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Publications */}
              {hasPublications && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Publications</h4>
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-secondary/15 rounded-xl border border-border/30">
                    <div className="flex items-center gap-3">
                      <div className="text-left">
                        <div className="text-base font-black text-[#800020] leading-none">{item.publicationCount}</div>
                        <span className="text-5xs font-bold text-text-secondary uppercase tracking-wider">Publications Produced</span>
                      </div>
                    </div>
                    <Link
                      to="/publications"
                      className="inline-flex items-center gap-1.5 text-xs text-[#800020] font-extrabold hover:underline"
                    >
                      View Publications Catalog <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Associated Documents */}
              {item.documents && item.documents.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Associated Documents</h4>
                  <div className="flex flex-wrap gap-2">
                    {item.documents.map((doc: string, docIdx: number) => (
                      <a
                        key={docIdx}
                        href={resolveAssetUrl(doc)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#800020] font-extrabold hover:underline"
                      >
                        View Report {docIdx + 1} <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Gallery (bottom) */}
              {hasGallery && (
                <div className="space-y-3 pt-4 border-t border-border/30 font-sans">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#800020] font-mono">Gallery</h4>
                  <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
                    {galleryImages.map((img: string, index: number) => (
                      <div key={index} className="relative aspect-video overflow-hidden rounded-lg border border-border/40 bg-muted">
                        <img
                          src={resolveAssetUrl(img)}
                          alt={`${item.title || item.name || "Asset"} ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ResearchPage() {
  const settings = useSiteSettings();
  const groups = useDatasetRecords("research-facilities", DATA_SEEDS["research-facilities"]);
  const PROJECTS_DATABASE = useDatasetRecords("research-projects", DATA_SEEDS["research-projects"]) as ProjectRecord[];
  const EQUIPMENT_DATABASE = useDatasetRecords("research-equipment", DATA_SEEDS["research-equipment"]);
  const FIELD_ACTIVITIES_DATABASE = useDatasetRecords("research-activities", DATA_SEEDS["research-activities"]) as any[];

  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<"project" | "equipment" | "activity" | null>(null);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [expandedEquipmentIdx, setExpandedEquipmentIdx] = useState<number | null>(null);

  // Accordion Expand States
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({
    external: false,
    internal: false,
    student: false,
    phd: false,
  });

  const toggleProjectSection = (sec: string) => {
    setExpandedProjects((prev) => ({
      ...prev,
      [sec]: !prev[sec],
    }));
  };

  useEffect(() => {
    const openForHash = (hash: string) => {
      const clean = hash.replace(/^#/, "");
      if (clean === "phd-projects-header") {
        setExpandedProjects((prev) => ({ ...prev, phd: true }));
      } else if (clean === "student-projects-header") {
        setExpandedProjects((prev) => ({ ...prev, student: true }));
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

  const scrollToAndExpandSection = (sec: "external" | "internal" | "student" | "phd") => {
    setExpandedProjects((prev) => ({
      ...prev,
      [sec]: true,
    }));
    setTimeout(() => {
      const el = document.getElementById(`${sec}-projects-header`);
      if (el) {
        const offset = 158;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - offset,
          behavior: "smooth"
        });
      }
    }, 100);
  };

  // Student Projects Search & Sort States
  const [studentSearch, setStudentSearch] = useState("");
  const [studentSortField, setStudentSortField] = useState<"title" | "amount" | "duration" | "agency" | "role" | null>(null);
  const [studentSortOrder, setStudentSortOrder] = useState<"asc" | "desc">("asc");

  // Sorted and searched student projects
  const processedStudentProjects = useMemo(() => {
    let list = PROJECTS_DATABASE.filter((p) => p.type === "student");

    // Search filter (updates in real-time by title)
    if (studentSearch.trim()) {
      const q = studentSearch.toLowerCase().trim();
      list = list.filter((p) => String(p.title ?? "").toLowerCase().includes(q));
    }

    // Sort processing
    if (studentSortField) {
      list.sort((a, b) => {
        let valA: any = "";
        let valB: any = "";

        if (studentSortField === "title") {
          valA = String(a.title ?? "").toLowerCase();
          valB = String(b.title ?? "").toLowerCase();
        } else if (studentSortField === "amount") {
          const parseAmount = (str?: string) => {
            if (!str) return 0;
            const match = str.match(/[\d\.]+/);
            return match ? parseFloat(match[0]) : 0;
          };
          valA = parseAmount(a.amount);
          valB = parseAmount(b.amount);
        } else if (studentSortField === "duration") {
          valA = String(a.duration ?? "");
          valB = String(b.duration ?? "");
        } else if (studentSortField === "agency") {
          valA = String(a.fundingAgency ?? "").toLowerCase();
          valB = String(b.fundingAgency ?? "").toLowerCase();
        } else if (studentSortField === "role") {
          valA = String(a.role ?? "").toLowerCase();
          valB = String(b.role ?? "").toLowerCase();
        }

        if (valA < valB) return studentSortOrder === "asc" ? -1 : 1;
        if (valA > valB) return studentSortOrder === "asc" ? 1 : -1;
        return 0;
      });
    }

    return list;
  }, [studentSearch, studentSortField, studentSortOrder, PROJECTS_DATABASE]);

  const handleStudentSort = (field: "title" | "amount" | "duration" | "agency" | "role") => {
    if (studentSortField === field) {
      setStudentSortOrder(studentSortOrder === "asc" ? "desc" : "asc");
    } else {
      setStudentSortField(field);
      setStudentSortOrder("asc");
    }
  };

  // Search & Filters States
  const [projectSearch, setProjectSearch] = useState("");
  const [projectAgency, setProjectAgency] = useState("All");
  const [projectStatus, setProjectStatus] = useState("All");
  const [showAllFunded, setShowAllFunded] = useState(false);

  const [facilitiesSearch, setFacilitiesSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("underwater-platforms");

  const [activitiesSearch, setActivitiesSearch] = useState("");
  const [activitiesYear, setActivitiesYear] = useState("All");

  const openDetail = (item: any, type: "project" | "equipment" | "activity") => {
    setSelectedItem(item);
    setSelectedType(type);
  };

  const closeDetail = () => {
    setSelectedItem(null);
    setSelectedType(null);
  };

  // Unique lists for dropdown filters
  const agencies = useMemo(() => {
    const list = new Set<string>();
    PROJECTS_DATABASE.forEach((p) => {
      if (p.fundingAgency) {
        if (p.fundingAgency.includes("MoES")) list.add("MoES");
        else if (p.fundingAgency.includes("DST")) list.add("DST");
        else if (p.fundingAgency.includes("TNSCST")) list.add("TNSCST");
        else if (p.fundingAgency.includes("NIOT")) list.add("NIOT");
        else if (p.fundingAgency.includes("SSNCE")) list.add("SSNCE");
        else list.add("Internal");
      }
    });
    return ["All", ...Array.from(list)];
  }, [PROJECTS_DATABASE]);

  const statuses = ["All", "Ongoing", "Completed", "Coursework Completed", "Thesis Submitted"];

  const years = useMemo(() => {
    const list = new Set<string>();
    FIELD_ACTIVITIES_DATABASE.forEach((fa) => {
      list.add(fa.year.toString());
    });
    return ["All", ...Array.from(list).sort().reverse()];
  }, [FIELD_ACTIVITIES_DATABASE]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return PROJECTS_DATABASE.filter((p) => {
      // search
      const q = String(projectSearch ?? "").toLowerCase().trim();
      const matchField = (val: any) => String(val ?? "").toLowerCase().includes(q);
      const matchesSearch =
        matchField(p.title) ||
        matchField(p.scholar) ||
        matchField(p.researchArea) ||
        matchField(p.fundingAgency) ||
        matchField(p.description) ||
        matchField(p.purpose) ||
        matchField(p.keywords) ||
        matchField(p.location);

      // agency
      let matchesAgency = true;
      if (projectAgency !== "All") {
        if (projectAgency === "Internal") {
          matchesAgency = String(p.fundingAgency ?? "").includes("Internal") || p.fundingAgency === "SSNCE Internal Funding";
        } else {
          matchesAgency = String(p.fundingAgency ?? "").includes(projectAgency) || false;
        }
      }

      // status
      const matchesStatus = projectStatus === "All" || p.status === projectStatus;

      return matchesSearch && matchesAgency && matchesStatus;
    }).sort((a: any, b: any) => {
      const getStartYear = (item: any) => {
        const raw = String(item.duration || item.period || item.date || item.year || "");
        const years = raw.match(/\b(?:19|20)\d{2}\b/g);
        if (years && years.length > 0) return Number(years[0]);
        return Number(parseDateSafe(raw));
      };
      return getStartYear(b) - getStartYear(a);
    });
  }, [PROJECTS_DATABASE, projectSearch, projectAgency, projectStatus]);

  // Filtered equipment list
  const filteredEquipment = useMemo(() => {
    return EQUIPMENT_DATABASE.filter((eq) => {
      const matchesCategory = eq.category === activeCategory;
      const q = String(facilitiesSearch ?? "").toLowerCase();
      const matchesSearch =
        String(eq.name ?? "").toLowerCase().includes(q) ||
        String(eq.shortDescription ?? "").toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [EQUIPMENT_DATABASE, activeCategory, facilitiesSearch]);

  // Filtered field activities
  const filteredActivities = useMemo(() => {
    return FIELD_ACTIVITIES_DATABASE.filter((fa) => {
      const q = String(activitiesSearch ?? "").toLowerCase();
      const tagsArray = Array.isArray(fa.equipmentTags)
        ? fa.equipmentTags
        : typeof fa.equipmentTags === "string"
          ? fa.equipmentTags.split(",").map((t: string) => t.trim()).filter(Boolean)
          : [];

      const matchesSearch =
        String(fa.title ?? "").toLowerCase().includes(q) ||
        String(fa.location ?? "").toLowerCase().includes(q) ||
        tagsArray.some((t: string) => String(t ?? "").toLowerCase().includes(q));

      const matchesYear = activitiesYear === "All" || fa.year.toString() === activitiesYear;

      return matchesSearch && matchesYear;
    }).map((fa) => {
      const normImages = normalizeImages(fa);
      return {
        ...fa,
        imageUrl: normImages[0] || null,
        images: normImages,
      };
    });
  }, [FIELD_ACTIVITIES_DATABASE, activitiesSearch, activitiesYear]);

  // Group field activities by year
  const groupedActivities = useMemo(() => {
    const groups: Record<string, FieldActivityRecord[]> = {};
    filteredActivities.forEach((fa) => {
      const yr = fa.year.toString();
      if (!groups[yr]) groups[yr] = [];
      groups[yr].push(fa);
    });
    // Sort years descending but keep "Undated" at the bottom
    const sortedYears = Object.keys(groups).sort((a, b) => {
      if (a === "Undated") return 1;
      if (b === "Undated") return -1;
      return b.localeCompare(a);
    });
    return { sortedYears, groups };
  }, [filteredActivities]);

  const navItems = [
    { label: "Funded Projects", id: "projects", icon: FlaskConical, count: PROJECTS_DATABASE.filter(p => p.type === "external" || p.type === "internal").length, theme: "teal" as const },
    { label: "PhD Research", id: "phd-projects-header", icon: BookOpen, count: PROJECTS_DATABASE.filter(p => p.type === "phd").length, theme: "indigo" as const },
    { label: "Student Projects", id: "student-projects-header", icon: Users, count: PROJECTS_DATABASE.filter(p => p.type === "student").length, theme: "sky" as const },
    { label: "Research Groups", id: "facilities", icon: Cpu, count: EQUIPMENT_DATABASE.length, theme: "cyan" as const },
    { label: "Field Activities", id: "field-activities", icon: Anchor, count: FIELD_ACTIVITIES_DATABASE.length, theme: "emerald" as const }
  ];

  // Admin-managed carousel images (add/delete in the CMS); when none are set we
  // fall back to the existing facility / equipment / field images.
  const carouselDataset = useDatasetRecords("research-carousel", DATA_SEEDS["research-carousel"]);
  const leftTopDataset = useDatasetRecords("research-carousel-left-top", []);
  const leftBottomDataset = useDatasetRecords("research-carousel-left-bottom", []);
  const rightTopDataset = useDatasetRecords("research-carousel-right-top", []);
  const rightBottomDataset = useDatasetRecords("research-carousel-right-bottom", []);
  const { carouselImages, carouselCaptions } = useMemo(() => {
    const adminItems = [...carouselDataset]
      .sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0))
      .filter((c: any) => isValidImage(c.image));
    if (adminItems.length > 0) {
      return {
        carouselImages: adminItems.map((c: any) => c.image),
        carouselCaptions: adminItems.map((c: any) => c.caption || ""),
      };
    }

    const imgs: string[] = [];
    EQUIPMENT_DATABASE.forEach((eq: any) => {
      if (Array.isArray(eq.images)) imgs.push(...eq.images);
      if (eq.image) imgs.push(eq.image);
      if (eq.thumbnail) imgs.push(eq.thumbnail);
    });
    FIELD_ACTIVITIES_DATABASE.forEach((fa: any) => {
      imgs.push(...normalizeImages(fa));
    });
    return {
      carouselImages: Array.from(new Set(imgs.filter(isValidImage))),
      carouselCaptions: [] as string[],
    };
  }, [carouselDataset]);

  // "Key Laboratory Facts" share the same data as the homepage (home-facts)
  const factsRecords = useDatasetRecords("home-facts", DATA_SEEDS["home-facts"]);
  const sortedFacts = useMemo(() => {
    return [...factsRecords]
      .filter((f: any) => f.active === true)
      .sort((a: any, b: any) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [factsRecords]);

  const handleNavScroll = (id: string) => {
    if (id === "projects") {
      setExpandedProjects(prev => ({ ...prev, external: true }));
    } else if (id === "phd-projects-header") {
      setExpandedProjects(prev => ({ ...prev, phd: true }));
    } else if (id === "student-projects-header") {
      setExpandedProjects(prev => ({ ...prev, student: true }));
    }

    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        const offset = 158;
        const elementPosition = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - offset,
          behavior: "smooth"
        });
      }
    }, 100);
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300 page-research">
      {/* 1. Hero Section */}
      <PageHero
        title={settings.researchHero?.title || "Research & Facilities"}
        subtitle={settings.researchHero?.subtitle || "Ocean Engineering & Applied Acoustics"}
        description={settings.researchHero?.description || "Explore authentic research projects, advanced oceanographic testing facilities, subsea robotic platforms, and coastal deployments mapping the depths of shallow water basins."}
        mediaType={settings.researchHero?.mediaType || "none"}
        mediaUrl={settings.researchHero?.mediaUrl || ""}
        mediaPosition={settings.researchHero?.mediaPosition || "background"}
        overlayOpacity={settings.researchHero?.overlayOpacity !== undefined ? settings.researchHero.overlayOpacity : 60}
      />

      {/* Sticky Section Navigation */}
      <StickySectionNav items={navItems} onItemClick={handleNavScroll} />

      {/* Bento Showcase: 2 Left Carousels + Center Lab Video Player + 2 Right Carousels */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 mt-10">
        {(() => {
          const splitSlice = (slot: number) => {
            if (carouselImages.length === 0) return { imgs: [] as string[], caps: [] as string[] };
            const imgs = carouselImages.filter((_, i) => i % 4 === slot);
            const caps = carouselCaptions.filter((_, i) => i % 4 === slot);
            return imgs.length > 0 ? { imgs, caps } : { imgs: carouselImages, caps: carouselCaptions };
          };
          const toSlides = (items: any[], fallbackSlot: number) => {
            const valid = (items || []).filter((x: any) => x?.image || x?.url);
            if (valid.length > 0) {
              return {
                imgs: valid.map((x: any) => resolveAssetUrl(x.image || x.url)),
                caps: valid.map((x: any) => x.caption || ""),
              };
            }
            return splitSlice(fallbackSlot);
          };
          const s0 = toSlides(leftTopDataset, 0);
          const s1 = toSlides(leftBottomDataset, 1);
          const s2 = toSlides(rightTopDataset, 2);
          const s3 = toSlides(rightBottomDataset, 3);
          return (
            <div className="grid gap-4 lg:grid-cols-12 items-stretch">
              {/* Left Column: 2 Stacked Carousels */}
              <div className="lg:col-span-4 flex flex-col gap-4 min-w-0">
                {s0.imgs.length > 0 && (
                  <CardImageCarousel
                    images={s0.imgs}
                    captions={s0.caps}
                    title="Underwater Research & Data Collection"
                    activeColorClass="bg-cyan-500"
                  />
                )}
                {s1.imgs.length > 0 && (
                  <CardImageCarousel
                    images={s1.imgs}
                    captions={s1.caps}
                    title="Acoustic Sensors & Instrumentation"
                    activeColorClass="bg-cyan-500"
                  />
                )}
              </div>

              {/* Center Column: Aazhi Research Laboratory Video Player (Landscape) */}
              <div className="lg:col-span-4 self-center rounded-2xl border border-slate-800 bg-[#0B1B36] text-white p-4 flex flex-col justify-center shadow-lg">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-sm font-bold tracking-tight">Aazhi Research Laboratory</span>
                </div>
                <div className="relative w-full h-[260px] sm:h-[300px] rounded-xl overflow-hidden bg-black flex items-center justify-center">
                  {(settings as any).researchSideVideoUrl ? (() => {
                    const rawUrl = String((settings as any).researchSideVideoUrl || "").trim();
                    const driveMatch =
                      rawUrl.match(/drive\.google\.com\/file\/d\/([^/]+)/i) ||
                      rawUrl.match(/drive\.google\.com\/open\?id=([^&]+)/i) ||
                      rawUrl.match(/drive\.google\.com\/uc\?.*id=([^&]+)/i);
                    if (driveMatch && driveMatch[1]) {
                      return (
                        <iframe
                          src={`https://drive.google.com/file/d/${driveMatch[1]}/preview`}
                          allow="autoplay; fullscreen"
                          allowFullScreen
                          title="Research & Facilities Video"
                          className="w-full h-full border-0"
                        />
                      );
                    }
                    return (
                      <video
                        src={resolveAssetUrl(rawUrl)}
                        autoPlay
                        loop
                        muted
                        controls
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    );
                  })() : (
                    <div className="p-6 text-center space-y-2 text-slate-400">
                      <div className="mx-auto h-12 w-12 rounded-full border border-slate-700 bg-slate-900/80 flex items-center justify-center text-sm font-bold text-white">
                        ▶
                      </div>
                      <p className="text-xs font-semibold text-slate-300">Aazhi Research Laboratory</p>
                      <p className="text-[11px] text-slate-500">Upload video in Admin → Research</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: 2 Stacked Carousels */}
              <div className="lg:col-span-4 flex flex-col gap-4 min-w-0">
                {s2.imgs.length > 0 && (
                  <CardImageCarousel
                    images={s2.imgs}
                    captions={s2.caps}
                    title="Inauguration & Milestones"
                    activeColorClass="bg-cyan-500"
                  />
                )}
                {s3.imgs.length > 0 && (
                  <CardImageCarousel
                    images={s3.imgs}
                    captions={s3.caps}
                    title="Field Activities & Ocean Expeditions"
                    activeColorClass="bg-cyan-500"
                  />
                )}
              </div>
            </div>
          );
        })()}
      </section>

      <div className="mx-auto max-w-5xl px-6 mt-12 space-y-16">
        {/* Data Collection & Field Activities */}
        <FieldActivitiesConsole
          activities={FIELD_ACTIVITIES_DATABASE.map((fa: any) => ({
            id: fa.id,
            year: fa.year || (fa.date?.match(/\b\d{4}\b/)?.[0] ?? "Undated"),
            date: fa.date || "",
            category: fa.activityType || fa.category || "Survey",
            title: fa.title || "",
            location: fa.location || "",
            coordinates: fa.coordinates || "",
            description: fa.description || "",
            gear: Array.isArray(fa.equipmentTags)
              ? fa.equipmentTags
              : typeof fa.equipmentTags === "string"
                ? fa.equipmentTags.split(",").map((t: string) => t.trim()).filter(Boolean)
                : Array.isArray(fa.gear)
                  ? fa.gear
                  : [],
            images: fa.images || [],
          }))}
          onOpenDetail={(item) => {
            const raw = FIELD_ACTIVITIES_DATABASE.find((f: any) => f.id === item.id) || item;
            openDetail(raw, "activity");
          }}
        />

        {/* 3. Research Projects */}
        <section id="projects" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2">
            <div className="flex items-center gap-2.5">
              <h2 className="text-2xl font-bold tracking-tight text-foreground font-sans">Research Projects</h2>
              <span className="inline-flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
                {filteredProjects.filter(p => p.type === "external" || p.type === "internal").length}
              </span>
            </div>

            {/* Simple Filters */}
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-text-muted" />
                <input
                  type="text"
                  placeholder="Search projects..."
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-card/50 outline-none focus:border-cyan-500/50 w-44 transition"
                />
              </div>
              <select
                value={projectAgency}
                onChange={(e) => setProjectAgency(e.target.value)}
                className="text-xs bg-card/50 border border-border rounded-lg px-2.5 py-1.5 outline-none focus:border-cyan-500/50 cursor-pointer"
              >
                <option value="All">All Agencies</option>
                {agencies.filter(a => a !== "All").map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
              <select
                value={projectStatus}
                onChange={(e) => setProjectStatus(e.target.value)}
                className="text-xs bg-card/50 border border-border rounded-lg px-2.5 py-1.5 outline-none focus:border-cyan-500/50 cursor-pointer"
              >
                <option value="All">All Statuses</option>
                {statuses.filter(s => s !== "All").map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {/* Subsection: Funded Projects (External + Internal combined) */}
            {(() => {
              const fundedList = filteredProjects.filter(p => p.type === "external" || p.type === "internal");
              const visibleFunded = showAllFunded ? fundedList : fundedList.slice(0, 5);
              return (
                <div id="external-projects-header" className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-hidden shadow-xs">
                  <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {visibleFunded.map((proj) => {
                      const isOngoing = proj.status === "Ongoing";
                      return (
                        <div
                          key={proj.id}
                          onClick={() => openDetail(proj, "project")}
                          className={`p-5 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${isOngoing ? "border-l-2 border-l-teal-700 dark:border-l-teal-400" : ""
                            }`}
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                              {proj.fundingAgency ? (proj.fundingAgency.split("(")[0].trim() || proj.fundingAgency) : "SSNCE INTERNAL FUNDING"}
                            </p>
                            {proj.title && (
                              <h4 className="font-bold text-zinc-900 dark:text-zinc-100 text-sm leading-snug">
                                {proj.title}
                              </h4>
                            )}
                            {(proj.description || (proj as { objectives?: string }).objectives) && (
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">
                                {proj.description || (proj as { objectives?: string }).objectives}
                              </p>
                            )}
                          </div>
                          <div className="sm:text-right shrink-0 space-y-0.5">
                            {proj.amount && (
                              <div className="text-sm font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">
                                {proj.amount}
                              </div>
                            )}
                            {proj.duration && (
                              <div className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
                                {proj.duration}
                              </div>
                            )}
                            {proj.status && (
                              <div className={`text-xs font-medium inline-flex items-center gap-1.5 sm:justify-end ${isOngoing ? "text-amber-600 dark:text-amber-400" : "text-zinc-500 dark:text-zinc-400"
                                }`}>

                                {proj.status}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {fundedList.length === 0 && (
                      <div className="text-center text-zinc-500 dark:text-zinc-400 text-xs py-8">
                        {PROJECTS_DATABASE.filter(p => p.type === "external" || p.type === "internal").length === 0 ? "No records available." : "No funded projects match the active filters."}
                      </div>
                    )}
                  </div>
                  {fundedList.length > 5 && (
                    <button
                      onClick={() => setShowAllFunded((prev) => !prev)}
                      className="w-full py-3 border-t border-zinc-200 dark:border-zinc-800 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
                    >
                      {showAllFunded ? "Show less ↑" : `Show ${fundedList.length - 5} more projects ↓`}
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Subsection: PhD Research */}
            <div id="phd-projects-header" className="rounded-xl border border-border bg-card/40 overflow-hidden">
              <button
                onClick={() => toggleProjectSection("phd")}
                className="w-full flex items-center justify-between p-4 bg-secondary/15 hover:bg-secondary/30 transition text-left cursor-pointer select-none border-b border-border/40"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-emerald-500" />
                  <span className="text-sm font-bold text-foreground uppercase tracking-wider">PhD Research Registry</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-5xs font-mono font-bold bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded border border-emerald-500/25">
                    {(() => {
                      const seen = new Set<string>();
                      return filteredProjects
                        .filter((p) => p.type === "phd")
                        .filter((p) => {
                          if (!p.scholar) return true;
                          const name = p.scholar.trim().toLowerCase();
                          if (seen.has(name)) return false;
                          seen.add(name);
                          return true;
                        }).length;
                    })()} Listed
                  </span>
                  {expandedProjects.phd ? <ChevronUp className="h-4 w-4 text-text-muted" /> : <ChevronDown className="h-4 w-4 text-text-muted" />}
                </div>
              </button>
              {expandedProjects.phd && (
                <div className="p-4 md:p-6 space-y-6">
                  {/* Vertical Timeline */}
                  <div className="relative pl-6 md:pl-8 border-l border-border/80 space-y-6 ml-2 md:ml-4 py-2">
                    {(() => {
                      const seen = new Set<string>();
                      const list = filteredProjects
                        .filter((p) => p.type === "phd")
                        .filter((p) => {
                          if (!p.scholar) return true;
                          const name = p.scholar.trim().toLowerCase();
                          if (seen.has(name)) return false;
                          seen.add(name);
                          return true;
                        });
                      return list.map((proj) => (
                        <div key={proj.id} className="relative group">
                          {/* Timeline Bullet */}
                          <span className={`absolute -left-[31px] md:-left-[39px] top-1.5 h-4.5 w-4.5 rounded-full border bg-card flex items-center justify-center transition duration-300 ${proj.status === "Coursework Completed" ? "border-amber-500 ring-4 ring-amber-500/10" :
                              proj.status === "Thesis Submitted" || proj.status === "Completed" ? "border-cyan-500 ring-4 ring-cyan-500/10" :
                                "border-emerald-500 ring-4 ring-emerald-500/10"
                            }`}>
                            <span className={`h-2 w-2 rounded-full ${proj.status === "Coursework Completed" ? "bg-amber-500" :
                                proj.status === "Thesis Submitted" || proj.status === "Completed" ? "bg-cyan-500" :
                                  "bg-emerald-500"
                              }`} />
                          </span>
                          <div
                            onClick={() => {
                              setSelectedItem(proj);
                              setSelectedType("project");
                            }}
                            className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-5 select-none hover:border-cyan-500/40 hover:bg-secondary/10 transition duration-300 cursor-pointer w-full"
                          >
                            <div className="flex-1 space-y-2 text-left">
                              <div className="space-y-0.5">
                                <h4 className="font-bold text-foreground text-xs leading-snug">
                                  {proj.scholar || proj.title}
                                </h4>
                                {(proj.researchArea || (proj.scholar && proj.title && proj.title !== proj.scholar)) && (
                                  <p className="text-4xs text-text-secondary font-medium font-sans">
                                    {proj.researchArea || proj.title}
                                  </p>
                                )}
                              </div>

                              {(proj.projectSummary || proj.description) && (
                                <p className="text-4xs text-text-muted leading-relaxed font-sans line-clamp-3">
                                  {proj.projectSummary || proj.description}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-2 pt-1">
                                {(proj.publicationCount !== undefined && proj.publicationCount !== null && proj.publicationCount > 0) && (
                                  <span className="text-5xs font-mono font-bold bg-secondary text-text-secondary border border-border/40 px-2 py-0.5 rounded">
                                    {proj.publicationCount} Publications
                                  </span>
                                )}
                                {proj.status && (
                                  <span className={`rounded-sm px-2 py-0.5 text-5xs font-semibold uppercase tracking-wide border ${proj.status === "Coursework Completed" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
                                      proj.status === "Thesis Submitted" || proj.status === "Completed" ? "bg-cyan-500/10 text-[#800020] border-cyan-500/20" :
                                        "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                    }`}>
                                    {proj.status}
                                  </span>
                                )}
                              </div>
                            </div>

                            {isValidImage(proj.thumbnail) && (
                              <div className="w-16 h-20 sm:w-20 sm:h-24 shrink-0 rounded-lg overflow-hidden border border-border/60 bg-secondary/20 self-center md:self-start">
                                <img
                                  src={resolveAssetUrl(proj.thumbnail)}
                                  alt={proj.scholar || "Scholar Portrait"}
                                  className="w-full h-full object-contain"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ));
                    })()}
                    {filteredProjects.filter(p => p.type === "phd").length === 0 && (
                      <div className="text-center text-text-muted text-xs py-4">
                        {PROJECTS_DATABASE.filter(p => p.type === "phd").length === 0 ? "No records available." : "No scholars match the active filters."}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Subsection: Student Projects */}
            <div id="student-projects-header" className="rounded-xl border border-border bg-card/40 overflow-hidden">
              <button
                onClick={() => toggleProjectSection("student")}
                className="w-full flex items-center justify-between p-4 bg-secondary/15 hover:bg-secondary/30 transition text-left cursor-pointer select-none border-b border-border/40"
              >
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-indigo-500" />
                  <span className="text-sm font-bold text-foreground uppercase tracking-wider">Student Projects</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-5xs font-mono font-bold bg-indigo-500/10 text-indigo-500 px-2 py-0.5 rounded border border-indigo-500/25">
                    {filteredProjects.filter(p => p.type === "student").length} Listed
                  </span>
                  {expandedProjects.student ? <ChevronUp className="h-4 w-4 text-text-muted" /> : <ChevronDown className="h-4 w-4 text-text-muted" />}
                </div>
              </button>
              {expandedProjects.student && (
                <div className="p-4 space-y-4">
                  {/* Search box above table */}
                  <div className="flex gap-2 max-w-sm">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                      <input
                        type="text"
                        placeholder="Search student projects by title..."
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-border bg-card/50 outline-none transition focus:border-indigo-500/50"
                      />
                    </div>
                  </div>

                  {/* Responsive Table */}
                  <div className="orl-table-container max-h-[500px]">
                    <table className="orl-table">
                      <thead>
                        <tr>
                          <th className="w-14 text-center">Sl.No</th>
                          <th
                            className="cursor-pointer hover:bg-secondary/80 transition-colors"
                            onClick={() => handleStudentSort("title")}
                          >
                            <div className="flex items-center gap-1.5">
                              Project Title
                              {studentSortField === "title" && (
                                <span className="text-indigo-500">{studentSortOrder === "asc" ? "▲" : "▼"}</span>
                              )}
                            </div>
                          </th>
                          <th
                            className="w-40 cursor-pointer hover:bg-secondary/80 transition-colors"
                            onClick={() => handleStudentSort("agency")}
                          >
                            <div className="flex items-center gap-1.5">
                              Funding Agency
                              {studentSortField === "agency" && (
                                <span className="text-indigo-500">{studentSortOrder === "asc" ? "▲" : "▼"}</span>
                              )}
                            </div>
                          </th>
                          <th
                            className="w-32 cursor-pointer hover:bg-secondary/80 transition-colors"
                            onClick={() => handleStudentSort("amount")}
                          >
                            <div className="flex items-center gap-1.5">
                              Amount (Lakhs)
                              {studentSortField === "amount" && (
                                <span className="text-indigo-500">{studentSortOrder === "asc" ? "▲" : "▼"}</span>
                              )}
                            </div>
                          </th>
                          <th
                            className="w-32 cursor-pointer hover:bg-secondary/80 transition-colors"
                            onClick={() => handleStudentSort("role")}
                          >
                            <div className="flex items-center gap-1.5">
                              Role
                              {studentSortField === "role" && (
                                <span className="text-indigo-500">{studentSortOrder === "asc" ? "▲" : "▼"}</span>
                              )}
                            </div>
                          </th>
                          <th
                            className="w-32 cursor-pointer hover:bg-secondary/80 transition-colors"
                            onClick={() => handleStudentSort("duration")}
                          >
                            <div className="flex items-center gap-1.5">
                              Duration
                              {studentSortField === "duration" && (
                                <span className="text-indigo-500">{studentSortOrder === "asc" ? "▲" : "▼"}</span>
                              )}
                            </div>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {processedStudentProjects.map((proj, idx) => (
                          <tr
                            key={proj.id}
                            onClick={() => openDetail(proj, "project")}
                            className="cursor-pointer"
                          >
                            <td className="text-center font-mono">{idx + 1}</td>
                            <td className="font-semibold text-foreground leading-snug">{proj.title}</td>
                            <td className="text-text-secondary">{proj.fundingAgency}</td>
                            <td className="font-mono text-text-primary">{proj.amount}</td>
                            <td className="text-text-secondary">{proj.role}</td>
                            <td className="font-mono text-text-secondary">{proj.duration}</td>
                          </tr>
                        ))}
                        {processedStudentProjects.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-text-muted">
                              {PROJECTS_DATABASE.filter(p => p.type === "student").length === 0 ? "No records available." : "No student projects match your search query."}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Scientific Colloquia / Technical Discussions (moved from People page) */}
        <ScientificColloquiaSection onOpenDetail={(disc) => openDetail(disc, "activity")} />

        {/* 4. Research Groups & Equipment */}
        <section id="facilities" className="space-y-12">
          <div>
            <span className="text-5xs font-mono font-extrabold uppercase tracking-wider text-[#800020]">Infrastructure Divisions</span>
            <h2 className="text-xl font-bold tracking-tight text-foreground mt-0.5 font-sans">Research Groups & Equipment</h2>
          </div>

          <div className="space-y-12">
            {[...groups].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)).map((group) => {
              const groupEquipment = EQUIPMENT_DATABASE.filter(eq => eq.category === group.id)
                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

              return (
                <div key={group.id} className="space-y-4 pt-6 first:pt-0 border-t border-border/20 first:border-t-0 animate-fade-in">
                  {/* Group Header */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/40 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-foreground font-sans">{group.name || group.title}</h3>
                      {(group.description || group.fullDescription) && (
                        <p className="text-xs text-text-secondary font-sans leading-relaxed mt-0.5 max-w-3xl">
                          {group.description || group.fullDescription}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-5xs font-mono font-bold bg-secondary text-text-secondary border border-border/40 px-2 py-0.5 rounded self-start sm:self-auto">
                      {groupEquipment.length} Systems
                    </span>
                  </div>

                  {/* Equipment Grid for this Group */}
                  <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    {groupEquipment.map((eq) => {
                      const primaryImage = eq.thumbnail || (eq.images && eq.images[0]) || "";
                      return (
                        <div
                          key={eq.id}
                          onClick={() => openDetail(eq, "equipment")}
                          className="p-4 rounded-xl border border-border bg-card/65 hover:border-cyan-500/35 shadow-xs hover:shadow-md hover:translate-y-[-2px] transition-all duration-300 flex flex-col justify-between cursor-pointer group"
                        >
                          <div className="space-y-3">
                            {isValidImage(primaryImage) && (
                              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-secondary/50 border border-border/40">
                                <img
                                  src={resolveAssetUrl(primaryImage)}
                                  alt={eq.name}
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                />
                              </div>
                            )}
                            <div className="space-y-1">
                              <span className="text-[9px] font-bold text-[#800020]/80 uppercase tracking-wider block font-mono">
                                {group.name || group.title}
                              </span>
                              <h4 className="font-bold text-foreground text-xs leading-snug group-hover:text-[#800020] transition-colors font-sans">
                                {eq.name}
                              </h4>
                              {(eq.shortDescription || eq.description) && (
                                <p className="text-[11px] text-text-secondary leading-relaxed font-sans line-clamp-3">
                                  {eq.shortDescription || eq.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {groupEquipment.length === 0 && (
                      <div className="col-span-3 text-text-muted text-xs font-sans py-4 italic">
                        No equipment or instrumentation currently registered in this group.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Research Outputs Connection */}
        <section id="outputs" className="pt-6 border-t border-border">
          <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 dark:from-blue-500/5 dark:to-indigo-500/5 rounded-2xl border border-blue-500/20 p-8 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-5xs font-bold uppercase tracking-wider bg-black text-white border border-black">
                Academic Output
              </span>
              <h2 className="text-xl font-bold tracking-tight text-foreground font-sans">
                Research Publications
              </h2>
              <p className="text-xs text-text-secondary leading-relaxed font-sans">
                Our team publishes high-impact work detailing underwater acoustics telemetry, bio-acoustics mapping, and subsea digital signal processing algorithms across peer-reviewed international channels.
              </p>
              <div className="flex flex-wrap gap-x-12 gap-y-4 pt-2">
                <div>
                  <div className="text-base font-bold text-blue-500">62</div>
                  <div className="text-5xs text-text-muted font-bold uppercase">Journals</div>
                </div>
                <div>
                  <div className="text-base font-bold text-blue-500">97</div>
                  <div className="text-5xs text-text-muted font-bold uppercase">Conferences</div>
                </div>
                <div>
                  <div className="text-base font-bold text-blue-500">10</div>
                  <div className="text-5xs text-text-muted font-bold uppercase font-sans">Books / Chapters</div>
                </div>
              </div>
            </div>
            <div className="shrink-0">
              <Link
                to="/publications"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase px-5 py-3.5 transition duration-300 shadow-md cursor-pointer select-none"
              >
                Publications Catalog <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Tabbed Detail Modal Overlay */}
      {selectedItem && selectedType && (
        <DetailModal
          item={selectedItem}
          type={selectedType}
          onClose={closeDetail}
        />
      )}
    </div>
  );
}
