import { useSyncExternalStore } from "react";
import { apiFetch } from "./api";
import { writeAuditLog } from "./audit-logger";
import { toast } from "sonner";

// ----------------- GENERIC ENTITY INTERFACE -----------------
export interface GenericEntity {
  id: string;
  title: string;
  description: string;
  thumbnail?: string;
  images?: string[];
  documents?: string[];
  featured?: boolean;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any; // entity-specific custom fields
}

// ----------------- MEDIA LIBRARY FILE SCHEMA -----------------
export interface MediaFile {
  id: string;
  title: string;
  category: "image" | "document" | "other";
  thumbnail: string; // Base64 URL or image path
  images?: string[];
  documents?: string[];
  uploadedAt: string;
  displayOrder: number;
  featured: boolean;
}


export interface PeopleStatSetting {
  label: string;
  count: string;
  icon: string;
  desc: string;
  displayOrder?: number;
}

export interface DossierLink {
  label: string;
  url: string;
}

export interface DossierRow {
  id: string;
  heading: string;
  description: string;
  links: DossierLink[];
}

export const DEFAULT_DOSSIER_ROWS: DossierRow[] = [
  {
    id: "dossier_1",
    heading: "Full Name",
    description: "Dr. S. Sakthivel Murugan (Sakthivel Murugan Santhanam)",
    links: [],
  },
  {
    id: "dossier_2",
    heading: "Current Role & Designation",
    description: "Professor & Dean (Academics), Department of Electronics and Communication Engineering (ECE)",
    links: [{ label: "Official Home Page", url: "/" }],
  },
  {
    id: "dossier_3",
    heading: "Current Institution",
    description: "National Institute of Technical Teachers Training and Research (NITTTR), Taramani, Chennai (Professor since September 2024)",
    links: [{ label: "Official Website", url: "https://www.nitttrc.ac.in" }],
  },
  {
    id: "dossier_qualification",
    heading: "Qualification",
    description: "B.E. in ECE (Madras University, 1999), M.E in ECE (Pondicherry University, 2001),\nPh.D. in ECE (Anna University, 2015)",
    links: [],
  },
  {
    id: "dossier_4",
    heading: "Career History",
    description: "Over 25 years in teaching, research, and faculty development; previously at Dept. of ECE, SSN College of Engineering, Chennai (June 2001 – Sept 2024).",
    links: [
      { label: "Official Home Page", url: "/" },
      { label: "UWARL-SSN Profile", url: "/people" },
      { label: "ResearchGate Profile", url: "https://www.researchgate.net" },
    ],
  },
  {
    id: "dossier_5",
    heading: "Research & Facilities",
    description: "Indoor transparent test tanks, ROVITO-4 ROV, ORCA Remotely Operated Vehicle, SOFAR Trident drone, side-scan sonar, SV profilers, and hydrophone calibration testbed",
    links: [{ label: "Facilities Page", url: "/research#facilities" }],
  },
  {
    id: "dossier_6",
    heading: "Funded Projects & Grants",
    description: "Completed and ongoing research projects funded by MoES, DST-SSTP, TNSCST, NIOT, and SSN Trust (exceeding 200+ Lakhs total)",
    links: [
      { label: "Projects & Grants", url: "/research#projects" },
      { label: "ResearchGate Profile", url: "https://www.researchgate.net" },
    ],
  },
  {
    id: "dossier_7",
    heading: "Publications & Books",
    description: "169 Publications: 62 Peer-Reviewed International Journal Articles, 97 Conference Papers, and 10 Book Chapters",
    links: [
      { label: "Publications Catalog", url: "/publications" },
      { label: "Google Scholar", url: "https://scholar.google.com" },
    ],
  },
  {
    id: "dossier_8",
    heading: "Awards & Memberships",
    description: "Young Researcher Award (2015), Best Teacher Awards (2), Best Paper Awards (8); Member: LMISTE, LMOSI, M ASA (Acoustical Society of America)",
    links: [{ label: "Awards & Recognition", url: "/awards" }],
  },
  {
    id: "dossier_9",
    heading: "Laboratory & Vision",
    description: "Founder & Principal Investigator, Aazhi Research Laboratory (ARL); focused on indigenous underwater acoustics, subsea systems, marine sensing, and sustainable Blue Economy development",
    links: [{ label: "ARL Laboratory", url: "/" }],
  },
  {
    id: "dossier_10",
    heading: "Core Research Domains",
    description: "Underwater Acoustics; Acoustic Signal Processing; Underwater Image Processing; Subsea Robotics, Multi-Carrier Telemetry (MIMO), Energy Harvesting & AUV/ROV Control Systems",
    links: [
      { label: "Research Focus", url: "/research" },
      { label: "Google Scholar", url: "https://scholar.google.com" },
    ],
  },
  {
    id: "dossier_11",
    heading: "Quick Navigation Links",
    description: "",
    links: [
      { label: "Home", url: "/" },
      { label: "Research & Facilities", url: "/research" },
      { label: "Publications", url: "/publications" },
      { label: "Technical Training", url: "/technical-training" },
      { label: "Google Scholar", url: "https://scholar.google.com" },
      { label: "ResearchGate", url: "https://www.researchgate.net" },
    ],
  },
];

// ----------------- LIGHTWEIGHT SETTINGS SCHEMA -----------------
export interface SiteSettings {
  adminHeaderLogo?: string;
  adminHeaderTitle?: string;
  adminHeaderSubtitle?: string;
  dossierTitle?: string;
  dossierRows?: DossierRow[];
  navCornerLogo?: string;
  navCornerTitle?: string;
  navCornerSubtitle?: string;
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  googleScholarUrl?: string;
  vidwanUrl?: string;
  contactPhone: string;
  workingHours: string;
  footerContent: string;
  homepageStats: { label: string; value: string; description?: string; icon?: string; displayOrder?: number }[];
  peopleStats?: PeopleStatSetting[];
  
  // Hero section additions
  heroName?: string;
  heroDesignation?: string;
  heroDepartment?: string;
  heroInstitution?: string;
  heroPhoto?: string; // asset id or URL, shown below the hero description
  heroPhotoAlt?: string;
  /** @deprecated Use heroName / heroDesignation / heroDepartment / heroInstitution */
  heroTitle?: string | { en?: string; ta?: string; hi?: string };
  heroSubtitle?: string;
  heroDescription?: string | { en?: string; ta?: string; hi?: string };
  heroBgImage?: string; // asset ID or URL
  heroBgVideo?: string; // asset ID or URL
  heroMediaType?: "image" | "video" | "none";
  heroPrimaryBtnText?: string;
  heroPrimaryBtnLink?: string;
  heroSecondaryBtnText?: string;
  heroSecondaryBtnLink?: string;

  // Contact maps management
  googleMapsEmbedUrl?: string;
  googleMapsUrl?: string;
  latitude?: string;
  longitude?: string;
  address?: string;
  additionalAddress?: string;
  joinUsLink?: string;

  // Dynamic Page Heroes configurations
  researchHero?: PageHeroConfig;
  publicationsHero?: PageHeroConfig;
  trainingHero?: PageHeroConfig;
  academicHero?: PageHeroConfig;
  peopleHero?: PageHeroConfig;
  galleryHero?: PageHeroConfig;
  awardsHero?: PageHeroConfig;
  collaborationsHero?: PageHeroConfig;
  contactHero?: PageHeroConfig;
  institutionLogo?: string;
  institutionLogoAlt?: string;
  institutionLogoWidth?: string;
  websiteLogo?: string;
  websiteLogoAlt?: string;
  aboutLabTitle?: string;
  aboutLabDesc?: string;
  visionText?: string;
  missionText?: string;

  // Footer settings schema
  footerOrgName?: string;
  footerOrgDesc?: string;
  footerOrgLogo?: string;
  footerContactTitle?: string;
  footerContactEmail?: string;
  footerContactPhone?: string;
  footerContactAddress?: string;
  footerLinksTitle?: string;
  footerLinks?: { label: string; url: string }[];
  footerSocialTitle?: string;
  footerSocials?: { label: string; url: string }[];
  footerCopyright?: string;
}

export interface PageHeroConfig {
  title: string;
  subtitle: string;
  description: string;
  mediaType: "image" | "video" | "none";
  mediaUrl: string;
  mediaPosition: "background" | "left" | "right";
  overlayOpacity?: number; // 0 to 100
}

// Checking browser context
const isBrowser = typeof window !== "undefined";

function getPayloadSizeKB(value: string): number {
  try {
    const bytes = new TextEncoder().encode(value).length;
    return Number((bytes / 1024).toFixed(3));
  } catch (e) {
    return Number((value.length / 1024).toFixed(3));
  }
}

function getTotalLocalStorageSizeKB(): number {
  if (typeof window === "undefined" || !window.localStorage) return 0;
  let totalBytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key) {
      const val = localStorage.getItem(key) || "";
      totalBytes += new TextEncoder().encode(key).length + new TextEncoder().encode(val).length;
    }
  }
  return Number((totalBytes / 1024).toFixed(3));
}

function preSetItemDiagnostics(key: string, value: string): void {
  const payloadSizeKB = getPayloadSizeKB(value);
  const totalLocalStorageKB = getTotalLocalStorageSizeKB();
  console.log("[LocalStorage Diagnostic - Before Write]", {
    key,
    payloadSizeKB,
    totalLocalStorageKB,
    timestamp: new Date().toISOString()
  });
}

function postSetItemFailureDiagnostics(key: string, value: string, error: any): void {
  const payloadSizeKB = getPayloadSizeKB(value);
  const totalLocalStorageKB = getTotalLocalStorageSizeKB();
  const errorName = error?.name || "UnknownError";
  const errorMessage = error?.message || String(error);
  const stack = error?.stack || "";
  console.error("[LocalStorage Diagnostic - Write Failed]", {
    key,
    payloadSizeKB,
    totalLocalStorageKB,
    errorName,
    errorMessage,
    stack
  });
}

export function trackDeletedId(key: string, id: string): void {
  if (!isBrowser) return;
  const dbKey = `uwarl-db-deleted-${key}`;
  try {
    const raw = localStorage.getItem(dbKey);
    let deleted: string[] = [];
    if (raw) {
      try {
        deleted = JSON.parse(raw);
      } catch (err) {
        if (err instanceof SyntaxError) {
          console.error(`[LocalStorage Corruption] Corrupted JSON detected for key: ${dbKey}`, err);
        }
        throw err;
      }
    }
    if (Array.isArray(deleted) && !deleted.includes(id)) {
      deleted.push(id);
      const serialized = JSON.stringify(deleted);
      preSetItemDiagnostics(dbKey, serialized);
      try {
        localStorage.setItem(dbKey, serialized);
      } catch (e) {
        postSetItemFailureDiagnostics(dbKey, serialized, e);
      }
    }
  } catch (e) {
    console.error(`Error saving deleted tracking for ${key}:`, e);
  }
}

// ----------------- LOCAL STORAGE HELPERS -----------------
const datasetCaches = new Map<string, any[]>();

function getStoredData<T>(key: string, fallback: T[]): T[] {
  if (datasetCaches.has(key)) {
    return datasetCaches.get(key) as T[];
  }
  if (!isBrowser) return fallback;
  const dbKey = `uwarl-db-${key}`;
  try {
    const raw = localStorage.getItem(dbKey);
    if (raw) {
      let parsed: T[];
      try {
        parsed = JSON.parse(raw) as T[];
      } catch (err) {
        if (err instanceof SyntaxError) {
          console.error(`[LocalStorage Corruption] Corrupted JSON detected for key: ${dbKey}`, err);
          console.warn(`Warning: Local storage data for '${dbKey}' is corrupted. Falling back to default data.`);
          try { localStorage.removeItem(dbKey); } catch {}
        }
        throw err;
      }
      
      // Self-healing deduplication logic for home-quick-access
      if (key === "home-quick-access" && Array.isArray(parsed)) {
        const initialCount = parsed.length;
        const seen = new Set<string>();
        const cleaned: T[] = [];
        parsed.forEach((item: any) => {
          if (item && item.id) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              cleaned.push(item);
            }
          }
        });
        const duplicateCount = initialCount - cleaned.length;
        console.log(`[Self-Healing Quick Access] Before: ${initialCount}, Duplicates removed: ${duplicateCount}, After: ${cleaned.length}`);
        
        if (duplicateCount > 0 || cleaned.length !== initialCount) {
          parsed = cleaned;
          const serialized = JSON.stringify(parsed);
          preSetItemDiagnostics(dbKey, serialized);
          try {
            localStorage.setItem(dbKey, serialized);
          } catch (e) {
            postSetItemFailureDiagnostics(dbKey, serialized, e);
          }
        }
      }

      // Self-healing migration for research-projects: populate projectSummary and fullDescription from description if they don't exist
      if (key === "research-projects" && Array.isArray(parsed)) {
        let migrated = false;
        parsed = parsed.map((item: any) => {
          if (item && item.description && (!item.projectSummary || !item.fullDescription)) {
            if (!item.projectSummary) {
              item.projectSummary = item.description;
              migrated = true;
            }
            if (!item.fullDescription) {
              item.fullDescription = item.description;
              migrated = true;
            }
          }
          return item;
        }) as any;

        if (migrated) {
          const serialized = JSON.stringify(parsed);
          preSetItemDiagnostics(dbKey, serialized);
          try {
            localStorage.setItem(dbKey, serialized);
          } catch (e) {
            postSetItemFailureDiagnostics(dbKey, serialized, e);
          }
        }
      }
      
      // Auto-merge logic: if the static seed has more items (e.g. newly added static seeds), merge them in
      if (Array.isArray(parsed) && Array.isArray(fallback) && fallback.length > parsed.length) {
        const merged = [...parsed];
        fallback.forEach((item: any) => {
          if (!merged.some((m: any) => m.id === item.id)) {
            merged.push(item);
          }
        });
        
        const serialized = JSON.stringify(merged);
        preSetItemDiagnostics(dbKey, serialized);
        try {
          localStorage.setItem(dbKey, serialized);
        } catch (e) {
          postSetItemFailureDiagnostics(dbKey, serialized, e);
        }
        
        datasetCaches.set(key, merged);
        return merged as T[];
      }
      
      datasetCaches.set(key, parsed);
      return parsed;
    }
    
    const serializedFallback = JSON.stringify(fallback);
    preSetItemDiagnostics(dbKey, serializedFallback);
    try {
      localStorage.setItem(dbKey, serializedFallback);
    } catch (e) {
      postSetItemFailureDiagnostics(dbKey, serializedFallback, e);
    }
  } catch (e) {
    console.error(`Error reading ${key} from localStorage:`, e);
  }
  datasetCaches.set(key, fallback);
  return fallback;
}

function saveStoredData<T>(key: string, data: T[]): void {
  datasetCaches.set(key, data);
  if (!isBrowser) return;
  const dbKey = `uwarl-db-${key}`;
  const serialized = JSON.stringify(data);
  preSetItemDiagnostics(dbKey, serialized);
  try {
    localStorage.setItem(dbKey, serialized);
    cleanupOrphanAssets();
    
    // Log action asynchronously (non-blocking)
    writeAuditLog("Update Dataset", "datasets", key, `Updated dataset '${key}' containing ${data.length} records`);

    void syncDatasetToBackend(key, data);
  } catch (e: any) {
    postSetItemFailureDiagnostics(dbKey, serialized, e);
  }
}

async function syncDatasetToBackend<T>(key: string, data: T[]): Promise<void> {
  const { error } = await apiFetch(`/api/datasets/${key}`, {
    method: "POST",
    body: JSON.stringify({ data }),
  });
  if (error) {
    console.warn(`Dataset save failed for ${key}:`, error);
    if (isBrowser) {
      toast.error(`Failed to save '${key}' to backend: ${error}`);
    }
  }
}

// ----------------- INITIAL DEFAULT DATA (SEED) -----------------
import {
  PROJECTS_DATABASE,
  EQUIPMENT_DATABASE,
  FIELD_ACTIVITIES_DATABASE
} from "./research-data";

const INITIAL_PROJECTS: GenericEntity[] = PROJECTS_DATABASE.map(p => {
  const projectSummary = p.projectSummary || p.description || "";
  const fullDescription = p.fullDescription || p.description || "";
  return {
    ...p,
    title: p.title || p.scholar || "",
    description: p.description || "",
    projectSummary,
    fullDescription
  };
}) as any[];

const INITIAL_EQUIPMENT: GenericEntity[] = EQUIPMENT_DATABASE.map(eq => ({
  id: eq.id,
  title: eq.name,
  name: eq.name,
  description: eq.shortDescription || eq.purpose || "",
  category: eq.category,
  specs: Array.isArray(eq.specs) ? JSON.stringify(eq.specs) : eq.specs || "",
  purpose: eq.purpose || "",
  url: eq.url || "",
  thumbnail: eq.thumbnail || eq.image || "",
  images: eq.images || [],
  applications: (eq as any).applications || [],
  featured: false,
  displayOrder: 1
})) as any[];

const INITIAL_FIELD_ACTIVITIES: GenericEntity[] = FIELD_ACTIVITIES_DATABASE.map(fa => ({
  id: fa.id,
  title: fa.title,
  description: fa.description || "",
  location: fa.location,
  date: fa.date,
  year: fa.year.toString(),
  activityType: fa.activityType,
  equipmentTags: Array.isArray(fa.equipmentTags) ? fa.equipmentTags.join(", ") : fa.equipmentTags || "",
  team: Array.isArray(fa.team) ? fa.team.join(", ") : fa.team || "",
  thumbnail: fa.thumbnail || "",
  images: Array.isArray(fa.images) ? fa.images : fa.images ? [fa.images] : [],
  featured: false,
  displayOrder: 1
})) as any[];

const INITIAL_PEOPLE: GenericEntity[] = [
  {
    id: "peop-1",
    title: "Dr. K. Muthumeenakshi",
    description: "Associate Professor in ECE, SSNCE. Principal investigator in automated deep ocean object mapping consortiums.",
    designation: "Associate Professor",
    role: "faculty",
    institution: "SSNCE",
    link: "https://www.ssn.edu.in/staff-members/dr-k-muthumeenakshi/",
    associatedProjects: ["Deep Ocean Object Mapping", "Smart Underground MI Sensor Network"],
    projectRoles: ["Principal Investigator"],
    thumbnail: "/images/faculty_award.png",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 1
  },
  {
    id: "peop-2",
    title: "Dr. S. Sakthivel Murugan",
    description: "Professor in Department of ECE, NITTTR Chennai. Completed/ongoing research projects worth more than 200 lakhs funded by MoES, DST, TNSCST, NIOT.",
    designation: "Professor",
    role: "faculty",
    institution: "NITTTR, Taramani, Chennai",
    link: "https://www.ssn.edu.in/staff-members/dr-s-sakthivel-murugan/",
    associatedProjects: ["Submerged Poompuhar ML Exploration", "Underground Communication System"],
    projectRoles: ["Principal Investigator", "Research Advisor"],
    thumbnail: "/images/faculty_award.png",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 2
  },
  {
    id: "peop-3",
    title: "M. Vimal Raj",
    description: "Full-time scholar who has submitted his doctoral thesis. Serving as Project Associate-II under MoES-DOM Project.",
    designation: "Project Associate-II & Scholar",
    role: "scholar",
    mode: "Full Time",
    status: "Thesis Submitted",
    associatedProjects: ["MoES-DOM Pamc Project"],
    link: "https://www.researchgate.net/profile/Vimal_Madhaiyan",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 3
  },
  {
    id: "peop-4",
    title: "S. Sabareesan",
    description: "Project Associate - I working under MoES DOM Project.",
    designation: "Project Associate - I",
    role: "staff",
    institution: "SSNCE",
    associatedProjects: ["MoES-DOM pamc Project"],
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 4
  },
  {
    id: "peop-5",
    title: "Dr. S. Swathi",
    description: "PhD Graduate under UWARL specializing in Underground Communication systems.",
    designation: "Doctoral Graduate",
    role: "phd",
    graduationDate: "October 2022",
    researchArea: "Underground Communication",
    status: "Graduated",
    thumbnail: "/images/student_award.png",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 5
  }
];

const INITIAL_INTERNSHIPS: GenericEntity[] = [
  {
    id: "int-1",
    title: "Mr. Kavin R B",
    description: "Trilateration based acoustic beacons mapping for Autonomous Underwater Vehicle pathing.",
    institution: "SSNCE",
    topic: "Localization of AUV : Trilateration and Triangle Localization",
    duration: "July - August 2024",
    featured: false,
    displayOrder: 1
  },
  {
    id: "int-2",
    title: "Mr. R P Parvath Balaji",
    description: "Embedded motor actuators controller logic design for subsea robotic arms.",
    institution: "Anna University Regional Campus, Tirunelveli",
    topic: "Control of ARM in ROV",
    duration: "June - July 2024",
    featured: false,
    displayOrder: 2
  }
];

const INITIAL_FACILITIES: GenericEntity[] = [
  {
    id: "underwater-platforms",
    title: "Underwater Platforms",
    name: "Underwater Platforms",
    description: "ROVs, underwater drones and inspection systems.",
    fullDescription: "Detailed engineering inspection systems, underwater robotic platforms, ROV platforms, and associated testing frameworks utilized to model dynamic underwater vehicle motions.",
    thumbnail: "",
    displayOrder: 1
  },
  {
    id: "acoustic-systems",
    name: "Acoustic & Survey Systems",
    title: "Acoustic & Survey Systems",
    description: "Sonars, hydrophones and survey instrumentation.",
    fullDescription: "Highly precise acoustic instrumentation calibration gear, multi-beam echo sounders, hydrophone arrays, side-scan sonar arrays, and marine positioning devices.",
    thumbnail: "",
    displayOrder: 2
  },
  {
    id: "test-facilities",
    name: "Test Facilities",
    title: "Test Facilities",
    description: "Indoor transparent basins, testing tanks, and soil beds.",
    fullDescription: "Our primary indoor calibrated testing basin (10,874-liter) equipped with overhead translation gantries, hydrophone mounts, and soil profiling beds.",
    thumbnail: "",
    displayOrder: 3
  },
  {
    id: "sensors-comm",
    name: "Sensors & Communication",
    title: "Sensors & Communication",
    description: "Inertial measurement sensors, transceivers and cameras.",
    fullDescription: "Magnetic induction subsea transceivers, underwater optical fiber transceivers, depth gauges, and high-frequency communication modules.",
    thumbnail: "",
    displayOrder: 4
  },
  {
    id: "field-equipment",
    name: "Field Equipment",
    title: "Field Equipment",
    description: "Spools, winches, amplifiers and ocean safety gear.",
    fullDescription: "Hydraulic spools, electrical winches, power amplifiers, signal filters, and offshore safety gears supporting field trials in estuary zones.",
    thumbnail: "",
    displayOrder: 5
  }
];


const INITIAL_MOUS: GenericEntity[] = [
  {
    id: "mou-1",
    title: "M. S. Swaminathan Research Foundation",
    description: "Agreement on smart agricultural underground wireless sensors development for underground water table monitoring.",
    date: "21 July 2017",
    researchFocus: "Underground Communication – Smart Irrigation System",
    notes: "Initiated and organized by Dr. S. Sakthivel Murugan, Associate Professor, for Underground Communication and Smart Irrigation.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 1
  },
  {
    id: "mou-2",
    title: "Tamil Nadu Dr. J. Jayalalithaa Fisheries University",
    description: "Agreement focused on animal bio-acoustics research, coastal recording trials, and hydrophone calibrations.",
    date: "31 March 2021",
    researchFocus: "Animal Bio-acoustics Research",
    notes: "Initiated and organized by Dr. S. Sakthivel Murugan, Associate Professor, for collaborative animal bio-acoustics projects.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 2
  }
];

const INITIAL_PARTNERS: GenericEntity[] = [
  { id: "part-1", title: "Satyabhama University", location: "Chennai, India", description: "Consortium partner for coastal trials data extraction.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 1 },
  { id: "part-2", title: "RMK Engineering College", location: "Chennai, India", description: "Consortium partner for subsea acoustic modeling.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 2 },
  { id: "part-3", title: "SRM University", location: "Chennai, India", description: "Technical exchange partner for subsea robot testings.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 3 },
  { id: "part-4", title: "Alagappa College of Technology", location: "Chennai, India", description: "Material analysis consultancy partner.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 4 },
  { id: "part-5", title: "SRM Eswari Engineering College", location: "Chennai, India", description: "Joint academic technical workshop partner.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 5 },
  { id: "part-6", title: "B. S. Abdur Rahman Crescent Institute of Science & Technology", location: "Chennai, India", description: "Research consultancy partner for data processing.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 6 },
  { id: "part-7", title: "K S School of Engineering and Management", location: "Bangalore, India", description: "Joint consultancy for shallow water trial surveys.", thumbnail: "", images: [], documents: [], featured: false, displayOrder: 7 }
];

const INITIAL_CONSULTANCY: GenericEntity[] = [
  {
    id: "con-1",
    title: "K S School of Engineering and Management",
    description: "Assisted faculties in acoustic transceiver data extraction and test tank validation trials.",
    date: "27 April 2024",
    participants: "Dr. P. Karthik (Professor) and Mr. Gopalakrishna Murthy C R (Associate Professor)",
    purpose: "Collected data through consultancy for the research work carried out in the lab.",
    equipment: "UWARL Testing Basin, Transceiver Setup",
    thumbnail: "",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 1
  },
  {
    id: "con-2",
    title: "B. S. Abdur Rahman Crescent Institute of Science and Technology",
    description: "Acoustic signal processing data extraction consultancy conducted in UWARL facilities.",
    date: "13 March 2024",
    participants: "Miss. A. Priya (Associate Professor, ECE) and Mr. Afzar Ali (Research Scholar), along with their students",
    purpose: "Collected data through consultancy for the research work carried out in the lab.",
    equipment: "Hydrophone Arrays, Test Tanks",
    thumbnail: "",
    images: [],
    documents: [],
    featured: true,
    displayOrder: 2
  }
];

const INITIAL_GALLERY: GenericEntity[] = [
  {
    id: "gal-1",
    title: "Acoustic Signal Validation",
    description: "Processing transceiver backscatter arrays in shallow ocean trial zones.",
    category: "research",
    date: "2024",
    thumbnail: "/images/academic_seminar.png",
    images: ["/images/academic_seminar.png", "/images/laboratory_workspace.png"],
    tags: ["Acoustics", "Signal Validation"],
    documents: [],
    featured: true,
    displayOrder: 1,
    sectionId: "imported-gallery"
  },
  {
    id: "gal-2",
    title: "ORCA ROV Deployments",
    description: "Buoyancy calibration testing of ORCA ROV in open water estuary trials.",
    category: "field",
    date: "2022",
    thumbnail: "/images/underwater_robot.png",
    images: ["/images/underwater_robot.png", "/images/laboratory_workspace.png"],
    tags: ["ROV", "Trials"],
    documents: [],
    featured: true,
    displayOrder: 2,
    sectionId: "imported-gallery"
  },
  {
    id: "gal-3",
    title: "Indoor Acoustic Test Tank",
    description: "Our 10,874-liter testing basin configured with transducer calibration gear.",
    category: "facilities",
    date: "2023",
    thumbnail: "/images/laboratory_workspace.png",
    images: ["/images/laboratory_workspace.png"],
    tags: ["Basin", "Test Tank"],
    documents: [],
    featured: true,
    displayOrder: 3,
    sectionId: "imported-gallery"
  },
  {
    id: "gal-4",
    title: "ITEC Delegations Lectures",
    description: "Academic sessions organized on subsea wireless arrays and acoustic propagation.",
    category: "events",
    date: "2021",
    thumbnail: "/images/academic_seminar.png",
    images: ["/images/academic_seminar.png", "/images/faculty_award.png"],
    tags: ["ITEC", "Seminar"],
    documents: [],
    featured: true,
    displayOrder: 4,
    sectionId: "imported-gallery"
  }
];

// Combine dynamic cards for gallery internships
const INITIAL_GALLERY_ALL = [
  ...INITIAL_GALLERY,
  {
    id: "gal-5",
    title: "Localization of AUV : Trilateration and Triangle Localization",
    description: "Internship topic by Mr. Kavin R B from SSNCE on Localization of AUV.",
    category: "internships",
    date: "July - August 2024",
    thumbnail: "",
    images: [],
    tags: ["AUV Navigation", "Trilateration"],
    documents: [],
    featured: false,
    displayOrder: 5,
    sectionId: "imported-gallery"
  },
  {
    id: "gal-6",
    title: "Control of ARM in ROV",
    description: "Internship topic by Mr. R P Parvath Balaji from Anna University Tirunelveli.",
    category: "internships",
    date: "June - July 2024",
    thumbnail: "",
    images: [],
    tags: ["ROV Controls", "Robotic Arm"],
    documents: [],
    featured: false,
    displayOrder: 6,
    sectionId: "imported-gallery"
  }
];

const INITIAL_GALLERY_SECTIONS = [
  { id: "imported-gallery", name: "Imported Gallery", displayOrder: 1 }
];

const INITIAL_MEDIA_LIBRARY: MediaFile[] = [
  {
    id: "med-1",
    title: "underwater_robot.png",
    category: "image",
    thumbnail: "/images/underwater_robot.png",
    uploadedAt: new Date().toISOString(),
    displayOrder: 1,
    featured: true
  },
  {
    id: "med-2",
    title: "academic_seminar.png",
    category: "image",
    thumbnail: "/images/academic_seminar.png",
    uploadedAt: new Date().toISOString(),
    displayOrder: 2,
    featured: true
  },
  {
    id: "med-3",
    title: "laboratory_workspace.png",
    category: "image",
    thumbnail: "/images/laboratory_workspace.png",
    uploadedAt: new Date().toISOString(),
    displayOrder: 3,
    featured: false
  },
  {
    id: "med-4",
    title: "faculty_award.png",
    category: "image",
    thumbnail: "/images/faculty_award.png",
    uploadedAt: new Date().toISOString(),
    displayOrder: 4,
    featured: false
  },
  {
    id: "med-5",
    title: "student_award.png",
    category: "image",
    thumbnail: "/images/student_award.png",
    uploadedAt: new Date().toISOString(),
    displayOrder: 5,
    featured: false
  }
];

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Aazhi Research Laboratory",
  siteDescription: "National Institute of Technical Teachers Training and Research (NITTTR), Chennai",
  contactEmail: "orl@nitttrc.ac.in",
  contactPhone: "+91 44 2254 5400",
  workingHours: "Monday – Friday: 9:00 AM – 5:30 PM",
  footerContent: "© 2026 Aazhi Research Laboratory, NITTTR Chennai. All rights reserved.",
  homepageStats: [
    { label: "Publications", value: "169", icon: "FileText", description: "62 Journals, 97 Conferences, and 10 Books.", displayOrder: 1 },
    { label: "Awards", value: "26", icon: "Award", description: "National and institutional recognitions.", displayOrder: 2 },
    { label: "Invited Talks", value: "22", icon: "Mic", description: "Keynotes and technical sessions delivered.", displayOrder: 3 },
    { label: "Research Supervisions", value: "16", icon: "GraduationCap", description: "PhD scholars guided and doctoral committees chaired.", displayOrder: 4 },
    { label: "Training Programmes", value: "55", icon: "Briefcase", description: "ITEC international sessions and PDP courses.", displayOrder: 5 },
    { label: "Years of Research", value: "15+", icon: "Calendar", description: "Established in 2010 (15+ years of research).", displayOrder: 6 }
  ],
  peopleStats: [
    { label: "Faculty Members", count: "5", icon: "Users", desc: "Scientific Directors & Founders", displayOrder: 1 },
    { label: "Research Scholars", count: "4", icon: "GraduationCap", desc: "Ph.D. Candidates & Investigators", displayOrder: 2 },
    { label: "Project Staff", count: "2", icon: "Briefcase", desc: "Hardware & Software Engineers", displayOrder: 3 },
    { label: "Students & Interns", count: "58", icon: "BookOpen", desc: "Post-Graduate & Innovation Teams", displayOrder: 4 }
  ],
  heroName: "Dr. S. Sakthivel Murugan",
  heroDesignation: "Professor",
  heroDepartment: "Department of Electronics and Communication Engineering",
  heroInstitution: "NITTTR Chennai",
  heroPhoto: "",
  heroPhotoAlt: "",
  heroSubtitle: "Aazhi Research Laboratory, National Institute of Technical Teachers Training and Research (NITTTR), Chennai.\nA Pioneering Center for Ocean Engineering, Underwater Acoustics & Marine Technology",
  heroDescription: "The Aazhi Research Laboratory (ARL) at NITTTR Chennai is dedicated to advancing underwater acoustics, ocean engineering, marine sensing technologies, and subsea exploration systems through research, innovation, technical training, and field validation.",
  heroBgImage: "",
  heroBgVideo: "",
  heroMediaType: "none",
  heroPrimaryBtnText: "Explore Research",
  heroPrimaryBtnLink: "/research",
  heroSecondaryBtnText: "Contact Us",
  heroSecondaryBtnLink: "/contact",
  googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.8967468114467!2d80.24716497479017!3d12.97841101473636!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a525d614ffdfdd9%3A0xe5a363cb05697d!2sNITTTR%20Chennai!5e0!3m2!1sen!2sin!4v1718000000000!5m2!1sen!2sin",
  googleMapsUrl: "https://maps.google.com/?q=NITTTR+Chennai",
  latitude: "12.9784",
  longitude: "80.2472",
  address: "Department of ECE, NITTTR Chennai, Taramani, Chennai, Tamil Nadu - 600113",
  additionalAddress: "",

  // Default page heroes configuration
  researchHero: {
    title: "Research & Facilities",
    subtitle: "Ocean Engineering & Applied Acoustics",
    description: "Explore authentic research projects, advanced oceanographic testing facilities, subsea robotic platforms, and coastal deployments mapping the depths of shallow water basins.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  publicationsHero: {
    title: "Publications",
    subtitle: "Disseminating Scientific Insights & Research Breakthroughs",
    description: "Explore the peer-reviewed research outputs, IEEE conference papers, book chapters, and engineering reference volumes authored by ARL faculty and researchers.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  trainingHero: {
    title: "Technical Training & Courses",
    subtitle: "Capacity building, professional training programmes, and international technical delegations",
    description: "ITEC international sessions, professional development programs, and post-graduate engineering courses taught and coordinated by the laboratory faculty.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  academicHero: {
    title: "Academic Roles & Activities",
    subtitle: "Workshops, Seminars, & Technical Events",
    description: "Explore doctoral research supervision, academic committee memberships, invited presentations, keynotes, workshops, and educational governance roles managed by ARL members.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  peopleHero: {
    title: "People",
    subtitle: "ARL Research Personnel",
    description: "Meet the faculty, research scholars, project engineers, and student cohorts driving underwater acoustic telemetry, subsea vehicle designs, and optical communication trials.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  galleryHero: {
    title: "Photo Gallery",
    subtitle: "Professional media archive of subsea deployments, trials, and research",
    description: "A visual record of our research journey, laboratory workspace, field testing, and milestone achievements.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  awardsHero: {
    title: "Awards & Recognition",
    subtitle: "Celebrating Scientific & Academic Excellence",
    description: "A legacy of research breakthroughs, keynotes, best presentation honors, and national recognitions.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  collaborationsHero: {
    title: "Collaborations & Consultancy",
    subtitle: "Bridging Academia, Industry, and Marine Field Operations",
    description: "MoUs, industry projects, consultancy initiatives, and technical committees where ARL faculty actively participate.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  contactHero: {
    title: "Contact Details",
    subtitle: "Aazhi Research Laboratory",
    description: "Reach out to the ARL team for academic collaborations, industrial consultancy, student internships, or technical facility usage requests.",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  },
  institutionLogo: "",
  institutionLogoAlt: "Aazhi Research Laboratory Logo",
  institutionLogoWidth: "120",
  websiteLogo: "",
  websiteLogoAlt: "ARL Website Logo",
  aboutLabTitle: "Advancing Deep-Ocean Exploration",
  aboutLabDesc: "The Aazhi Research Laboratory (ARL) is a multidisciplinary research facility focused on underwater acoustics, ocean observation, subsea systems, marine instrumentation, and technical education.",
  visionText: "To be recognized globally as an institutional center of excellence in ocean technologies and underwater acoustics. We pioneer sustainable engineering models, foster interdisciplinary marine studies, and empower technical educators.",
  missionText: "Publish high-impact research in digital signal processing, coral diagnostics, and subsea automation.\n\nDeliver specialized technical courses for educators, scholars, and international delegations.\n\nPrototype subsea platforms (ORCA ROV), sensor arrays, and seawater green energy converters.",
  
  // Footer default settings
  footerOrgName: "Aazhi Research Laboratory",
  footerOrgDesc: "National Institute of Technical Teachers Training and Research (NITTTR), Chennai",
  footerOrgLogo: "",
  footerContactTitle: "Contact Information",
  footerContactEmail: "orl@nitttrc.ac.in",
  footerContactPhone: "+91 44 2254 5400",
  footerContactAddress: "Taramani, Chennai, Tamil Nadu - 600113",
  footerLinksTitle: "Quick Links",
  footerLinks: [
    { label: "Home", url: "/" },
    { label: "Research", url: "/research" },
    { label: "Publications", url: "/publications" },
    { label: "People", url: "/people" },
    { label: "Contact", url: "/contact" }
  ],
  footerSocialTitle: "Connect With Us",
  footerSocials: [
    { label: "ResearchGate", url: "https://www.researchgate.net" },
    { label: "LinkedIn", url: "https://www.linkedin.com" },
    { label: "Google Scholar", url: "https://scholar.google.com" }
  ],
  footerCopyright: "© 2026 Aazhi Research Laboratory, NITTTR Chennai. All rights reserved."
};

// ----------------- REACT STATE MANAGERS & TRIGGER HOOKS -----------------

const storeListeners = new Map<string, Set<() => void>>();

function subscribeStore(key: string, listener: () => void) {
  if (!storeListeners.has(key)) {
    storeListeners.set(key, new Set());
  }
  storeListeners.get(key)!.add(listener);
  return () => {
    storeListeners.get(key)?.delete(listener);
  };
}

function notifyStoreChange(key: string) {
  storeListeners.get(key)?.forEach((cb) => cb());
}

export function notifyAllStoreListeners() {
  storeListeners.forEach((listeners) => {
    listeners.forEach((cb) => cb());
  });
}

// Force new snapshot references so useSyncExternalStore subscribers actually
// re-render. Needed when an asset URL resolves asynchronously (resolveAssetUrl)
// after the initial render: without changing the cached object references, the
// snapshots are reference-equal and React skips the update, so a background-
// resolved image/video URL stays cached but never displays.
export function bumpAllCaches() {
  if (settingsCache) {
    settingsCache = { ...settingsCache };
  }
  datasetCaches.forEach((value, key) => {
    datasetCaches.set(key, Array.isArray(value) ? [...value] : value);
  });
  notifyAllStoreListeners();
}

export function updateSettingsCache(settings: SiteSettings) {
  settingsCache = settings;
  notifyStoreChange("settings");
}

export function updateDatasetCache(key: string, data: any[]) {
  datasetCaches.set(key, data);
  notifyStoreChange(key);
}

export function getDatasetRecords(key: string, seed: any[]): GenericEntity[] {
  return getStoredData(key, seed);
}

export function saveDatasetRecords(key: string, records: GenericEntity[]): void {
  saveStoredData(key, records);
  notifyStoreChange(key);
}

export async function saveDatasetRecordsAsync(key: string, records: GenericEntity[]): Promise<{ error: string | null }> {
  const { error } = await apiFetch(`/api/datasets/${key}`, {
    method: "POST",
    body: JSON.stringify({ data: records }),
  });
  if (error) {
    console.error(`Backend save failed for dataset '${key}':`, error);
    return { error };
  }
  datasetCaches.set(key, records);
  if (isBrowser) {
    try {
      localStorage.setItem(`uwarl-db-${key}`, JSON.stringify(records));
    } catch {}
    writeAuditLog("Update Dataset", "datasets", key, `Updated dataset '${key}' containing ${records.length} records`);
  }
  notifyStoreChange(key);
  return { error: null };
}

let settingsCache: SiteSettings | null = null;

export function getSettings(): SiteSettings {
  if (settingsCache) return settingsCache;
  if (!isBrowser) return DEFAULT_SETTINGS;
  const key = "uwarl-db-settings";
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        settingsCache = JSON.parse(raw) as SiteSettings;
        return settingsCache;
      } catch (err) {
        if (err instanceof SyntaxError) {
          console.error(`[LocalStorage Corruption] Corrupted JSON detected for key: ${key}`, err);
          console.warn(`Warning: Local storage data for '${key}' is corrupted. Falling back to default site settings.`);
          try { localStorage.removeItem(key); } catch {}
        }
        throw err;
      }
    }
    
    const serialized = JSON.stringify(DEFAULT_SETTINGS);
    preSetItemDiagnostics(key, serialized);
    try {
      localStorage.setItem(key, serialized);
    } catch (e) {
      postSetItemFailureDiagnostics(key, serialized, e);
    }
  } catch (e) {
    console.error("Error reading site settings:", e);
  }
  settingsCache = DEFAULT_SETTINGS;
  return settingsCache;
}

export function saveSettings(settings: SiteSettings): void {
  settingsCache = settings;
  if (!isBrowser) return;
  const key = "uwarl-db-settings";
  const serialized = JSON.stringify(settings);
  preSetItemDiagnostics(key, serialized);
  try {
    localStorage.setItem(key, serialized);
    notifyStoreChange("settings");
    cleanupOrphanAssets();

    // Log action asynchronously (non-blocking)
    writeAuditLog("Update Site Settings", "site_settings", "site_settings", "Updated site settings branding and hero sections");

    void syncSettingsToBackend(settings);
  } catch (e: any) {
    postSetItemFailureDiagnostics(key, serialized, e);
  }
}

async function syncSettingsToBackend(settings: SiteSettings): Promise<void> {
  const { error } = await apiFetch("/api/settings", {
    method: "POST",
    body: JSON.stringify(settings),
  });
  if (error) {
    console.warn("Settings save failed:", error);
    if (isBrowser) {
      toast.error(`Failed to save settings: ${error}`);
    }
  }
}

const INITIAL_HOME_RESEARCH_FOCUS: GenericEntity[] = [
  {
    id: "focus-1",
    title: "Underwater Acoustics",
    description: "Ambient noise modeling, propagation dynamics, and sonar telemetry characterization in shallow and deep coastal waters.",
    icon: "Compass",
    tags: ["Hydrophones", "Ambient Noise", "Propagation"],
    displayOrder: 1
  },
  {
    id: "focus-2",
    title: "Ocean Observation",
    description: "Development of autonomous subsea sensor networks, marine bio-acoustics mapping, and real-time environment monitoring stations.",
    icon: "Globe",
    tags: ["Sensors", "Monitoring", "Data Collection"],
    displayOrder: 2
  },
  {
    id: "focus-3",
    title: "Marine Signal Processing",
    description: "Advanced algorithms for sonar de-noising, multi-carrier subsea communication (MIMO) structures, and AI-assisted degraded optical restoration.",
    icon: "Cpu",
    tags: ["De-noising", "MIMO Sonar", "AI Restoration"],
    displayOrder: 3
  },
  {
    id: "focus-4",
    title: "Underwater Robotics",
    description: "Guidance, navigation, and control loop optimization for autonomous underwater vehicles (AUVs) and remotely operated vehicles (ROVs).",
    icon: "Bot",
    tags: ["AUVs & ROVs", "Control Loops", "Navigation"],
    displayOrder: 4
  }
];

const INITIAL_HOME_HIGHLIGHTS: GenericEntity[] = [
  {
    id: "h-high-1",
    title: "Indoor Acoustic Test Tank",
    description: "Indoor calibrated water testing facility supporting sensor arrays and subsea platforms.",
    image: "/images/laboratory_workspace.png",
    tag: "Acoustic Testing",
    link: "facilities",
    specs: [
      { label: "Capacity", value: "10,874 Litres" },
      { label: "Purpose", value: "Sensor Calibration & Trim Testing" }
    ],
    displayOrder: 1
  },
  {
    id: "h-high-2",
    title: "ORCA ROV Platform",
    description: "Custom inspection vehicle designed for biological surveying and underwater recording.",
    image: "/images/underwater_robot.png",
    tag: "ROV Platform",
    link: "facilities",
    specs: [
      { label: "Deployment", value: "Inspection class" },
      { label: "Equipment", value: "Modular Thrusters & HD Cam" }
    ],
    displayOrder: 2
  },
  {
    id: "h-high-3",
    title: "Marine Instrumentation",
    description: "State-of-the-art arrays, velocimeters, and side-scan sonar interfaces.",
    image: "/images/academic_seminar.png",
    tag: "Field Systems",
    link: "facilities",
    specs: [
      { label: "Sensing", value: "Hydrophones & SVP Profilers" },
      { label: "Interface", value: "High-resolution side-scan" }
    ],
    displayOrder: 3
  }
];

const INITIAL_HOME_QUICK_ACCESS: GenericEntity[] = ([
  { label: "Research & Facilities", to: "/research", icon: "Compass", description: "Acoustics modeling and test tank facilities", color: "sky", displayOrder: 1 },
  { label: "Publications", to: "/publications", icon: "FileText", description: "Peer-reviewed journals and books", color: "sky", displayOrder: 2 },
  { label: "Technical Training", to: "/technical-training", icon: "Briefcase", description: "ITEC international and PDP courses", color: "indigo", displayOrder: 3 },
  { label: "Academic Roles & Activities", to: "/academic-activities", icon: "GraduationCap", description: "Supervision registries and workshops", color: "violet", displayOrder: 4 },
  { label: "Awards & Recognition", to: "/awards", icon: "Award", description: "National and institutional recognitions", color: "amber", displayOrder: 5 },
  { label: "People", to: "/people", icon: "Users", description: "Faculty, scholars, staff, and alumni", color: "indigo", displayOrder: 6 },
    { label: "Gallery", to: "/gallery", icon: "Camera", description: "Photo archives of underwater trials", color: "cyan", displayOrder: 7 },
    { label: "Collaborations", to: "/collaborations-consultancy", icon: "Globe", description: "Joint MoUs and consultancy programs", color: "emerald", displayOrder: 8 }
  ] as any[]).map((item, idx) => ({ id: `qa-${idx}`, title: item.label, ...item }));

const INITIAL_HOME_FACTS: GenericEntity[] = [
  { id: "fact-1", title: "Established", value: "2015", displayOrder: 1, active: true, description: "" },
  { id: "fact-2", title: "Institution", value: "NITTTR Chennai", displayOrder: 2, active: true, description: "" },
  { id: "fact-3", title: "Origin", value: "UWARL, SSN College", displayOrder: 3, active: true, description: "" },
  { id: "fact-4", title: "Domains", value: "Acoustics & Subsea Systems", displayOrder: 5, active: true, description: "" },
  { id: "fact-5", title: "Core Focus", value: "Research, Training & Consultancy", displayOrder: 6, active: true, description: "" }
];

// ----------------- GLOBAL BACKUP & RESTORE SYSTEMS -----------------
import {
  resolveAssetUrl,
  registerAsset,
  getAssets,
  saveAssets,
  getRecords,
  getCarouselConfig,
  getPageTexts,
  type UploadedAsset,
  type Attachment,
  cleanupOrphanAssets,
} from "@/lib/storage-service";

export function exportSiteBackup(): string {
  const backup = {
    settings: getSettings(),
    assets: getAssets(),
    datasets: {} as Record<string, any>
  };
  
  const keys = [
    "research-projects",
    "research-equipment",
    "research-activities",
    "research-discussions",
    "people-members",
    "people-internships",
    "collaborations-mous",
    "collaborations-institutions",
    "collaborations-activities",
    "gallery-records",
    "gallery-sections",
    "home-research-focus",
    "home-highlights",
    "home-quick-access",
    "home-facts",
    "media-library",
    "publication-carousel-groups",
    "publication-carousel-items",
    "academic-responsibilities",
    "records"
  ];
  
  keys.forEach(key => {
    try {
      const raw = localStorage.getItem(`uwarl-db-${key}`);
      if (raw) {
        backup.datasets[key] = JSON.parse(raw);
      } else {
        backup.datasets[key] = DATA_SEEDS[key as keyof typeof DATA_SEEDS] || [];
      }
    } catch (e) {
      console.error(`Error exporting ${key}:`, e);
    }
  });

  try {
    const rawRecords = localStorage.getItem("uwarl-repo-records-v3");
    if (rawRecords) {
      backup.datasets["repo-records"] = JSON.parse(rawRecords);
    }
    const rawCarousels = localStorage.getItem("uwarl-repo-carousels-v1");
    if (rawCarousels) {
      backup.datasets["repo-carousels"] = JSON.parse(rawCarousels);
    }
  } catch (e) {
    console.error("Error exporting repo records:", e);
  }

  return JSON.stringify(backup, null, 2);
}

export function importSiteBackup(jsonString: string): void {
  try {
    const backup = JSON.parse(jsonString);
    if (!backup || typeof backup !== "object") {
      throw new Error("Invalid backup data format.");
    }

    if (backup.settings) {
      saveSettings(backup.settings);
    }
    if (backup.assets) {
      saveAssets(backup.assets);
    }
    
    if (backup.datasets && typeof backup.datasets === "object") {
      Object.entries(backup.datasets).forEach(([key, data]) => {
        let storageKey = "";
        if (key === "repo-records") {
          storageKey = "uwarl-repo-records-v3";
        } else if (key === "repo-carousels") {
          storageKey = "uwarl-repo-carousels-v1";
        } else {
          storageKey = `uwarl-db-${key}`;
        }
        const serialized = JSON.stringify(data);
        preSetItemDiagnostics(storageKey, serialized);
        try {
          localStorage.setItem(storageKey, serialized);
          if (storageKey.startsWith("uwarl-db-")) {
            datasetCaches.delete(key);
            notifyStoreChange(key);
          }
        } catch (e) {
          postSetItemFailureDiagnostics(storageKey, serialized, e);
        }
      });
    }
    
    notifyStoreChange("settings");
    notifyStoreChange("repo-records");
    cleanupOrphanAssets();
  } catch (e) {
    console.error("Error restoring backup:", e);
    throw e;
  }
}

export function resetSiteToDefaults(): void {
  const keys = [
    "settings",
    "assets-v1",
    "research-projects",
    "research-equipment",
    "research-facilities",
    "research-activities",
    "research-discussions",
    "people-members",
    "people-internships",
    "collaborations-mous",
    "collaborations-institutions",
    "collaborations-activities",
    "gallery-records",
    "gallery-sections",
    "home-research-focus",
    "home-highlights",
    "home-quick-access",
    "media-library",
    "repo-records-v3",
    "repo-carousels-v1",
    "publication-carousel-groups",
    "publication-carousel-items",
    "academic-responsibilities",
    "records"
  ];
  keys.forEach(k => {
    localStorage.removeItem(`uwarl-db-${k}`);
    localStorage.removeItem(`uwarl-${k}`);
  });
  datasetCaches.clear();
  settingsCache = null;
  
  if (typeof window !== "undefined") {
    window.location.reload();
  }
}

export async function publishAllToBackend(): Promise<{ published: number }> {
  const failures: string[] = [];
  let published = 0;

  const save = async (label: string, path: string, body: unknown) => {
    const { error } = await apiFetch(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
    if (error) {
      failures.push(`${label}: ${error}`);
      return;
    }
    published += 1;
  };

  await save("settings", "/api/settings", getSettings());

  for (const key of Object.keys(DATA_SEEDS)) {
    const records = getDatasetRecords(key, DATA_SEEDS[key as keyof typeof DATA_SEEDS]);
    await save(`dataset:${key}`, `/api/datasets/${key}`, { data: records });
  }

  await save("records", "/api/records", getRecords());
  await save("repo-carousels", "/api/datasets/repo-carousels", {
    data: getCarouselConfig(),
  });
  await save("repo-pagetext", "/api/datasets/repo-pagetext", {
    data: getPageTexts(),
  });

  if (failures.length) {
    throw new Error(failures.join("\n"));
  }

  return { published };
}

// React hooks to sync variables
export function useDatasetRecords(key: string, seed: any[]): GenericEntity[] {
  return useSyncExternalStore(
    (cb) => subscribeStore(key, cb),
    () => getStoredData(key, seed),
    () => seed
  );
}

export function useSiteSettings(): SiteSettings {
  return useSyncExternalStore(
    (cb) => subscribeStore("settings", cb),
    () => getSettings(),
    () => DEFAULT_SETTINGS
  );
}

const INITIAL_PUB_CAROUSEL_GROUPS: GenericEntity[] = [
  { id: "pcg-1", title: "Acoustic Telemetry Validation", name: "Acoustic Telemetry Validation", description: "Highlights of ocean transceivers testing, ambient measurements, and coastal shallow trials.", displayOrder: 1, visible: true },
  { id: "pcg-2", title: "Subsea Robotics & Vehicles", name: "Subsea Robotics & Vehicles", description: "Design documentation, trim calibrations, and deployment profiles of custom autonomous subsea systems.", displayOrder: 2, visible: true },
  { id: "pcg-3", title: "Optical Restoration Trials", name: "Optical Restoration Trials", description: "Signal analysis, de-noising validations, and high-frequency optical transceivers.", displayOrder: 3, visible: true }
];

const INITIAL_PUB_CAROUSEL_ITEMS: GenericEntity[] = [
  { id: "pci-1", groupId: "pcg-1", image: "/images/laboratory_workspace.png", title: "Basin Sensor Testbed", caption: "Basin Sensor Testbed", description: "Transducer arrays calibrated in laboratory testing tank.", altText: "Transducer arrays in laboratory testing tank", displayOrder: 1 },
  { id: "pci-2", groupId: "pcg-1", image: "/images/academic_seminar.png", title: "Field Acoustic Telemetry", caption: "Field Acoustic Telemetry", description: "Acoustic signal verification in coastal shallow estuary zone.", altText: "Acoustic signal verification in coastal shallow estuary zone", displayOrder: 2 },
  { id: "pci-3", groupId: "pcg-2", image: "/images/underwater_robot.png", title: "ORCA Trim Calibrations", caption: "ORCA Trim Calibrations", description: "Trim tank balancing trials for inspecting ocean platforms.", altText: "ORCA trim tank balancing trials for inspecting ocean platforms", displayOrder: 1 },
  { id: "pci-4", groupId: "pcg-2", image: "/images/laboratory_workspace.png", title: "Hull Integrity Test", caption: "Hull Integrity Test", description: "Validating structural seals of vehicle housings under pressure.", altText: "Validating structural seals of vehicle housings under pressure", displayOrder: 2 },
  { id: "pci-5", groupId: "pcg-3", image: "/images/academic_seminar.png", title: "Optical Scatter Array", caption: "Optical Scatter Array", description: "Testing high-frequency light pulses through micro-turbulent media.", altText: "Testing high-frequency light pulses through micro-turbulent media", displayOrder: 1 },
  { id: "pci-6", groupId: "pcg-3", image: "/images/underwater_robot.png", title: "Subsea Fiber Interface", caption: "Subsea Fiber Interface", description: "Calibrating receiver diodes for multi-point high-speed telemetry.", altText: "Calibrating receiver diodes for multi-point high-speed telemetry", displayOrder: 2 }
];

const INITIAL_RESEARCH_DISCUSSIONS: GenericEntity[] = [
  {
    id: "disc-1",
    title: "Intern Students Discussion on Testing of an Audio Signal in Underwater test tank and Control of ARM in ROV",
    date: "June-August 2024",
    participants: "Intern students at ARL",
    summary: "Active review sessions covering experimental setups for acoustic signal transmission, hydrophone calibration, and joint testing of robotic arms for subsea remotely operated vehicles.",
    description: "Active review sessions covering experimental setups for acoustic signal transmission, hydrophone calibration, and joint testing of robotic arms for subsea remotely operated vehicles.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 1
  },
  {
    id: "disc-2",
    title: "One Day Workshop on Design of ROV",
    date: "28 September & 4 October 2019",
    participants: "Dr. R. Satish (Guest Speaker), ARL Team & Scholars",
    summary: "One Day workshop by Dr. R. Satish on Design of Remotely Operated Vehicles (ROV) held inside the laboratory workspace to outline structural, buoyancy, and end-cap layout calculations.",
    description: "One Day workshop by Dr. R. Satish on Design of Remotely Operated Vehicles (ROV) held inside the laboratory workspace to outline structural, buoyancy, and end-cap layout calculations.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 2
  },
  {
    id: "disc-3",
    title: "Technical Discussion of Development of ROV at Arobotics",
    date: "22 October 2019",
    participants: "Arobotics Engineers, Dr. S. Sakthivel Murugan, and Project Associates",
    summary: "Collaborative systems engineering review regarding industrial fabrication of waterproof ROV chassis hulls and thruster power allocation tables.",
    description: "Collaborative systems engineering review regarding industrial fabrication of waterproof ROV chassis hulls and thruster power allocation tables.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 3
  },
  {
    id: "disc-4",
    title: "Discussion on Development of Underwater Sea-Battery",
    date: "14 October 2019",
    participants: "Mr. S. R. Elamaran & colleague (AMET University), Dr. S. Sakthivel Murugan",
    summary: "Research alignment session detailing materials and stack configurations for sea-water activated galvanic batteries designed for long-duration low-power subsea transponders.",
    description: "Research alignment session detailing materials and stack configurations for sea-water activated galvanic batteries designed for long-duration low-power subsea transponders.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 4
  },
  {
    id: "disc-5",
    title: "Academic Research Collaborative Discussion Visit",
    date: "17 March 2022",
    participants: "Miss. A. Priya (Associate Professor, Crescent Institute), Scholars & Students",
    summary: "Miss. A. Priya along with her research scholars and PG cohorts visited the lab and discussed ongoing research on magnetic induction-based underwater networks.",
    description: "Miss. A. Priya along with her research scholars and PG cohorts visited the lab and discussed ongoing research on magnetic induction-based underwater networks.",
    thumbnail: "",
    images: [],
    documents: [],
    featured: false,
    displayOrder: 5
  }
];

// ----------------- DATA SEEDS REGISTRY EXPORTS -----------------
export const DATA_SEEDS = {
  "research-projects": INITIAL_PROJECTS,
  "research-equipment": INITIAL_EQUIPMENT,
  "research-facilities": INITIAL_FACILITIES,
  "research-activities": INITIAL_FIELD_ACTIVITIES,
  "research-discussions": INITIAL_RESEARCH_DISCUSSIONS,
  "people-members": INITIAL_PEOPLE,
  "people-internships": INITIAL_INTERNSHIPS,
  "collaborations-mous": INITIAL_MOUS,
  "collaborations-institutions": INITIAL_PARTNERS,
  "collaborations-activities": INITIAL_CONSULTANCY,
  "gallery-records": INITIAL_GALLERY_ALL,
  "gallery-sections": INITIAL_GALLERY_SECTIONS,
  "media-library": INITIAL_MEDIA_LIBRARY,
  "home-research-focus": INITIAL_HOME_RESEARCH_FOCUS,
  "home-highlights": INITIAL_HOME_HIGHLIGHTS,
  "home-quick-access": INITIAL_HOME_QUICK_ACCESS,
  "home-facts": INITIAL_HOME_FACTS,
  "publication-carousel-groups": INITIAL_PUB_CAROUSEL_GROUPS,
  "publication-carousel-items": INITIAL_PUB_CAROUSEL_ITEMS,
  "training-presentations": [] as GenericEntity[],
  "training-participated": [] as GenericEntity[],
  "training-img-coord": [] as GenericEntity[],
  "training-img-pdp": [] as GenericEntity[],
  "training-img-itec": [] as GenericEntity[],
  "training-img-host": [] as GenericEntity[],
  "training-img-internship": [] as GenericEntity[],
  "research-carousel": [] as GenericEntity[],
  "academic-carousel": [] as GenericEntity[],
  "academic-responsibilities": [] as any[]
};

// --- ONE-TIME GALLERY MIGRATION ---
if (isBrowser) {
  try {
    const migrated = localStorage.getItem("uwarl-gallery-migration-v1");
    if (migrated !== "true") {
      // Ensure "gallery-sections" has "Imported Gallery"
      let sections = getStoredData("gallery-sections", INITIAL_GALLERY_SECTIONS);
      if (!sections.some(s => s.id === "imported-gallery")) {
        sections = [{ id: "imported-gallery", name: "Imported Gallery", displayOrder: 1 }, ...sections];
        saveStoredData("gallery-sections", sections);
      }
      
      // Map existing gallery-records images to this section
      let gallery = getStoredData("gallery-records", INITIAL_GALLERY_ALL);
      let updated = false;
      gallery = gallery.map(item => {
        if (!item.sectionId) {
          item.sectionId = "imported-gallery";
          updated = true;
        }
        return item;
      });
      if (updated) {
        saveStoredData("gallery-records", gallery);
      }
      
      const migrationKey = "uwarl-gallery-migration-v1";
      const migrationVal = "true";
      preSetItemDiagnostics(migrationKey, migrationVal);
      try {
        localStorage.setItem(migrationKey, migrationVal);
      } catch (e) {
        postSetItemFailureDiagnostics(migrationKey, migrationVal, e);
      }
    }
  } catch (err) {
    console.error("Gallery migration error:", err);
  }
}
