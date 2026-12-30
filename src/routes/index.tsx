import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, useMemo } from "react";
import { useSiteSettings, useDatasetRecords, exportSiteBackup, DEFAULT_DOSSIER_ROWS } from "@/lib/admin-store";
import { useRecords } from "@/lib/repository-data";
import { exportProfileCvToWord } from "@/lib/export-helper";
import { resolveAssetUrl } from "@/lib/storage-service";
import { isValidLogo } from "@/lib/asset-validation";


import {
  ArrowRight,
  Award,
  Mic,
  Users,
  FileText,
  GraduationCap,
  BookOpen,
  Globe,
  Building2,
  Briefcase,
  Library,
  GraduationCap as GraduationIcon,
  Compass,
  Bot,
  Cpu,
  Activity,
  Anchor,
  Waves,
  Info,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Camera,
  HelpCircle,
  Lock,
  Download,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aazhi Research Laboratory (ARL) | NITTTR Chennai" },
      {
        name: "description",
        content:
          "The Aazhi Research Laboratory (ARL) at NITTTR Chennai is dedicated to advancing underwater acoustics, ocean engineering, marine sensing technologies, and subsea exploration systems.",
      },
    ],
  }),
  component: Home,
});

// ----------------- CONFIGURABLE DATA MODELS (CMS-READY) -----------------

interface ResearchArea {
  id: string;
  title: string;
  description: string;
  icon: string;
  tags: string[];
}

const RESEARCH_AREAS: ResearchArea[] = [
  {
    id: "acoustics",
    title: "Underwater Acoustics",
    description: "Ambient noise modeling, propagation dynamics, and sonar telemetry characterization in shallow and deep coastal waters.",
    icon: "Compass",
    tags: ["Hydrophones", "Ambient Noise", "Propagation"],
  },
  {
    id: "observation",
    title: "Ocean Observation",
    description: "Development of autonomous subsea sensor networks, marine bio-acoustics mapping, and real-time environment monitoring stations.",
    icon: "Globe",
    tags: ["Sensors", "Monitoring", "Data Collection"],
  },
  {
    id: "signal-processing",
    title: "Marine Signal Processing",
    description: "Advanced algorithms for sonar de-noising, multi-carrier subsea communication (MIMO) structures, and AI-assisted degraded optical restoration.",
    icon: "Cpu",
    tags: ["De-noising", "MIMO Sonar", "AI Restoration"],
  },
  {
    id: "robotics",
    title: "Underwater Robotics",
    description: "Guidance, navigation, and control loop optimization for autonomous underwater vehicles (AUVs) and remotely operated vehicles (ROVs).",
    icon: "Bot",
    tags: ["AUVs & ROVs", "Control Loops", "Navigation"],
  },
];

interface LabHighlight {
  label: string;
  value: string;
  icon: string;
  description: string;
}

const LAB_HIGHLIGHTS: LabHighlight[] = [
  { label: "Publications", value: "169", icon: "FileText", description: "62 Journals, 97 Conferences, and 10 Books." },
  { label: "Awards", value: "26", icon: "Award", description: "National and institutional recognitions." },
  { label: "Invited Talks", value: "22", icon: "Mic", description: "Keynotes and technical sessions delivered." },
  { label: "Research Supervisions", value: "16", icon: "GraduationCap", description: "PhD scholars guided and doctoral committees chaired." },
  { label: "Training Programmes", value: "55", icon: "Briefcase", description: "ITEC international sessions and PDP courses." },
  { label: "Years of Research", value: "15+", icon: "Calendar", description: "Established in 2010 (15+ years of research)." },
];

interface FacilitySpec {
  label: string;
  value: string;
}

interface FacilityHighlight {
  title: string;
  description: string;
  image: string;
  tag: string;
  linkHash: string;
  specs: FacilitySpec[];
}

const FACILITIES_HIGHLIGHTS: FacilityHighlight[] = [
  {
    title: "Indoor Acoustic Test Tank",
    description: "Indoor calibrated water testing facility supporting sensor arrays and subsea platforms.",
    image: "/images/laboratory_workspace.png",
    tag: "Acoustic Testing",
    linkHash: "facilities",
    specs: [
      { label: "Capacity", value: "10,874 Litres" },
      { label: "Purpose", value: "Sensor Calibration & Trim Testing" },
    ],
  },
  {
    title: "ORCA ROV Platform",
    description: "Custom inspection vehicle designed for biological surveying and underwater recording.",
    image: "/images/underwater_robot.png",
    tag: "ROV Platform",
    linkHash: "facilities",
    specs: [
      { label: "Deployment", value: "Inspection class" },
      { label: "Equipment", value: "Modular Thrusters & HD Cam" },
    ],
  },
  {
    title: "Marine Instrumentation",
    description: "State-of-the-art arrays, velocimeters, and side-scan sonar interfaces.",
    image: "/images/academic_seminar.png",
    tag: "Field Systems",
    linkHash: "facilities",
    specs: [
      { label: "Sensing", value: "Hydrophones & SVP Profilers" },
      { label: "Interface", value: "High-resolution side-scan" },
    ],
  },
];

interface FieldActivity {
  title: string;
  description: string;
  image: string;
  tag: string;
  location: string;
  operationType: string;
}

const FIELD_ACTIVITIES: FieldActivity[] = [
  {
    title: "Coral Reef Survey",
    description: "Collected underwater coral reef data using the ROVITO-4 ROV camera Off-Akalmadam, Rameswaram.",
    image: "/images/underwater_robot.png",
    tag: "ROV Survey",
    location: "Off-Akalmadam, Rameswaram",
    operationType: "Survey",
  },
  {
    title: "Sea-bed Mapping Survey",
    description: "Collected underwater data using Side Scan Sonar (SSS) connected with ORV Sagar Manjusha from MoES for sea bed mapping.",
    image: "/images/laboratory_workspace.png",
    tag: "Sonar Mapping",
    location: "Off-Mahabalipuram",
    operationType: "Ocean Expedition",
  },
  {
    title: "Underwater Drone Deployment",
    description: "Deployed the Underwater Drone with GoPro Underwater Camera at Kasimedu Fishing harbour to capture subsea visuals.",
    image: "/images/academic_seminar.png",
    tag: "Drone Deployment",
    location: "Kasimedu Fishing Harbour",
    operationType: "Sea Trial",
  },
];

interface Collaboration {
  title: string;
  description: string;
  type: string;
  partners: string[];
}

const COLLABORATIONS: Collaboration[] = [
  {
    title: "Active MoUs & Agreements",
    description: "Formal research partnerships and joint programs with leading research organizations including the M. S. Swaminathan Research Foundation (MSSRF) for agricultural wireless sensor nodes, and the Tamil Nadu Dr. J. Jayalalithaa Fisheries University (TNJFU) for marine bio-acoustics and sensor calibrations.",
    type: "Institutional Agreements",
    partners: ["MSSRF", "TNJFU", "Marine Bio-acoustics"],
  },
  {
    title: "Consultancy & Validation Services",
    description: "Design validation, acoustic telemetry trials, and subsea hardware diagnostic services conducted for prominent academic and industry bodies including K. S. School of Engineering and Management (KSSEM) and B. S. Abdur Rahman Crescent Institute of Science and Technology.",
    type: "Industrial Consultancies",
    partners: ["KSSEM", "Crescent Institute", "Telemetry Trials"],
  },
  {
    title: "Academic Exchange Partners",
    description: "Collaborative knowledge sharing, faculty exchange programs, student internships, and research partnerships maintained with premier institutions like Sathyabama Institute of Science and Technology, RMK Engineering College, SRM Institute of Science and Technology, and Alagappa University.",
    type: "Partner Institutions",
    partners: ["Sathyabama", "RMK", "SRM", "Alagappa University"],
  },
];

interface PeopleStat {
  label: string;
  count: string;
  icon: string;
  desc: string;
}

const PEOPLE_STATS: PeopleStat[] = [
  { label: "Faculty Members", count: "5", icon: "Users", desc: "Scientific Directors & Founders" },
  { label: "Research Scholars", count: "4", icon: "GraduationCap", desc: "Ph.D. Candidates & Investigators" },
  { label: "Project Staff", count: "2", icon: "Briefcase", desc: "Hardware & Software Engineers" },
  { label: "Students & Interns", count: "58", icon: "BookOpen", desc: "Post-Graduate & Innovation Teams" },
];

const QUICK_ACCESS_SECTIONS = [
  {
    id: "qa-0",
    label: "Research & Facilities",
    to: "/research",
    icon: "Compass",
    description: "Acoustics modeling and test tank facilities",
    color: "sky",
  },
  {
    id: "qa-1",
    label: "Publications",
    to: "/publications",
    icon: "FileText",
    description: "Peer-reviewed journals and books",
    color: "sky",
  },
  {
    id: "qa-2",
    label: "Technical Training",
    to: "/technical-training",
    icon: "Briefcase",
    description: "ITEC international and PDP courses",
    color: "indigo",
  },
  {
    id: "qa-3",
    label: "Academic Roles & Activities",
    to: "/academic-activities",
    icon: "GraduationCap",
    description: "Supervision registries and workshops",
    color: "violet",
  },
  {
    id: "qa-4",
    label: "Awards & Recognition",
    to: "/awards",
    icon: "Award",
    description: "National and institutional recognitions",
    color: "amber",
  },
  {
    id: "qa-5",
    label: "People",
    to: "/people",
    icon: "Users",
    description: "Faculty, scholars, staff, and alumni",
    color: "indigo",
  },
  {
    id: "qa-6",
    label: "Gallery",
    to: "/gallery",
    icon: "Camera",
    description: "Photo archives of underwater trials",
    color: "cyan",
  },
  {
    id: "qa-7",
    label: "Collaborations",
    to: "/collaborations-consultancy",
    icon: "Globe",
    description: "Joint MoUs and consultancy programs",
    color: "emerald",
  },
];

const ICON_MAP: Record<string, any> = {
  Compass,
  Globe,
  Cpu,
  Bot,
  Users,
  Award,
  BookOpen,
  Briefcase,
  GraduationCap,
  Camera,
  FileText,
  Mail,
  Phone,
  MapPin,
  Anchor,
  Activity,
  Mic,
  Building2,
  Library,
  GraduationIcon,
};

function LucideIcon({ name, className }: { name: string; className?: string }) {
  const IconComponent = ICON_MAP[name];
  if (!IconComponent) return <HelpCircle className={className} />;
  return <IconComponent className={className} />;
}

function AnimatedCounter({ value, duration = 1500 }: { value: string; duration?: number }) {
  const numericMatch = value.match(/^(\d+)/);
  const endValue = numericMatch ? parseInt(numericMatch[1], 10) : 0;
  const suffix = value.replace(/^\d+/, "");
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    let cancelled = false;
    const step = (timestamp: number) => {
      if (cancelled) return;
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setCount(Math.floor(progress * endValue));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
    return () => {
      cancelled = true;
    };
  }, [endValue, duration]);

  return <span>{count}{suffix}</span>;
}

function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let particles: {
      x: number;
      y: number;
      rx: number;
      ry: number;
      vx: number;
      vy: number;
      rot: number;
      vrot: number;
      opacity: number;
    }[] = [];
    let waves: {
      x: number;
      y: number;
      r: number;
      maxR: number;
      speed: number;
    }[] = [];

    interface FishType {
      x: number;
      y: number;
      size: number;
      speed: number;
      opacity: number;
      direction: number;
      wiggleOffset: number;
      wiggleSpeed: number;
      yOffset: number;
      layer: number; // 0=background, 1=midground, 2=foreground
    }

    interface VegetationType {
      x: number;
      height: number;
      width: number;
      type: "kelp" | "grass";
      swaySpeed: number;
      swayOffset: number;
      opacity: number;
      layer: number; // 0=background, 1=midground, 2=foreground
    }

    interface RockType {
      x: number;
      y: number;
      rx: number;
      ry: number;
      opacity: number;
      layer: number; // 0=background, 1=midground, 2=foreground
    }

    let fish: FishType[] = [];
    let vegetation: VegetationType[] = [];
    let rocks: RockType[] = [];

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
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || window.innerWidth;
      canvas.height = rect?.height || 420;
      init();
    };

    const init = () => {
      particles = [];
      waves = [];
      fish = [];
      vegetation = [];
      rocks = [];

      if (isReducedMotion) return;

      const isMobile = window.innerWidth < 768;
      const particleCount = isMobile ? 12 : 35;

      for (let i = 0; i < particleCount; i++) {
        const rx = Math.random() * 2.2 + 1.0;
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          rx,
          ry: rx * (Math.random() * 0.45 + 0.45), // elongated ellipses representing organic plankton
          vx: (Math.random() - 0.5) * 0.08,
          vy: (Math.random() - 0.7) * 0.12, // slow upward drift
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.004,
          opacity: Math.random() * 0.08 + 0.04, // soft transparency, low contrast
        });
      }

      const waveCount = 3;
      const maxR = Math.max(canvas.width, canvas.height) * 0.75;
      for (let i = 0; i < waveCount; i++) {
        waves.push({
          x: canvas.width / 2,
          y: canvas.height * 0.88,
          r: (maxR / waveCount) * i,
          maxR,
          speed: 0.45,
        });
      }

      // Seed rocks (seabed anchors) at bottom corners to framing text
      const rockCount = isMobile ? 4 : 10;
      for (let i = 0; i < rockCount; i++) {
        const side = Math.random() < 0.5 ? "left" : "right";
        let x = 0;
        if (side === "left") {
          x = Math.random() * canvas.width * 0.18;
        } else {
          x = canvas.width * (0.82 + Math.random() * 0.18);
        }

        const layer = Math.random() < 0.3 ? 0 : Math.random() < 0.65 ? 1 : 2;

        let rx, ry, opacity;
        if (layer === 0) {
          // Background
          rx = Math.random() * 30 + 30;
          ry = Math.random() * 15 + 10;
          opacity = Math.random() * 0.1 + 0.08;
        } else if (layer === 1) {
          // Midground
          rx = Math.random() * 45 + 40;
          ry = Math.random() * 25 + 15;
          opacity = Math.random() * 0.15 + 0.12;
        } else {
          // Foreground
          rx = Math.random() * 65 + 60;
          ry = Math.random() * 35 + 20;
          opacity = Math.random() * 0.25 + 0.2;
        }

        rocks.push({
          x,
          y: canvas.height,
          rx,
          ry,
          opacity,
          layer,
        });
      }

      // Sea plant vegetation near bottom corners (do not obstruct text)
      // Restricted to left 18% and right 18% boundary
      const plantCount = 0;
      for (let i = 0; i < plantCount; i++) {
        let x = 0;
        const side = Math.random() < 0.5 ? "left" : "right";
        if (side === "left") {
          x = Math.random() * canvas.width * 0.18;
        } else {
          x = canvas.width * (0.82 + Math.random() * 0.18);
        }

        const layer = Math.random() < 0.25 ? 0 : Math.random() < 0.7 ? 1 : 2;
        const type = Math.random() < 0.45 ? "kelp" : "grass";

        let height = 0;
        let opacity = 0;
        let width = 0;

        if (layer === 0) {
          // Background (Subtle kelp)
          height =
            type === "kelp"
              ? Math.random() * 80 + 120
              : Math.random() * 60 + 50;
          opacity = Math.random() * 0.06 + 0.04;
          width = Math.random() * 3 + 2;
        } else if (layer === 1) {
          // Midground
          height =
            type === "kelp"
              ? Math.random() * 110 + 170
              : Math.random() * 80 + 70;
          opacity = Math.random() * 0.12 + 0.08;
          width = Math.random() * 4 + 3;
        } else {
          // Foreground (Very tall, highly visible kelp/grass framing the screen)
          height =
            type === "kelp"
              ? Math.random() * 140 + 230
              : Math.random() * 110 + 100;
          opacity = Math.random() * 0.18 + 0.16;
          width = Math.random() * 5 + 4;
        }

        const distToEdge = x < canvas.width / 2 ? x : canvas.width - x;
        const edgeFactor = 1 - distToEdge / (canvas.width * 0.25);
        if (edgeFactor > 0) {
          height += edgeFactor * 60;
        }

        vegetation.push({
          x,
          height,
          width,
          type,
          swaySpeed: Math.random() * 0.006 + 0.003,
          swayOffset: Math.random() * Math.PI * 2,
          opacity,
          layer,
        });
      }

      // Fish silhouettes: schools and solo fish layered in depth
      const fishCount = 0;
      const hasSchool = !isMobile;
      const schoolDirection = Math.random() < 0.5 ? 1 : -1;
      const schoolSpeed = Math.random() * 0.12 + 0.24; // Slow swimming
      const schoolY =
        Math.random() * canvas.height * 0.4 + canvas.height * 0.18;
      const schoolLayer = 1; // Midground school

      for (let i = 0; i < fishCount; i++) {
        let x, y, direction, speed, layer, size, opacity;

        if (hasSchool && i < 6) {
          // Schooling fish (6 fish swimming together)
          layer = schoolLayer;
          direction = schoolDirection;
          speed = schoolSpeed;
          x =
            (direction === 1 ? -120 : canvas.width + 120) +
            (Math.random() * 40 - 20) +
            i * 45 * -direction;
          y = schoolY + (Math.random() * 50 - 25);
          size = Math.random() * 0.2 + 0.65; // Medium size
          opacity = Math.random() * 0.06 + 0.12; // 12% to 18%
        } else {
          // Solo fish distributed across layers
          layer = Math.random() < 0.35 ? 0 : Math.random() < 0.75 ? 1 : 2;
          direction = Math.random() < 0.5 ? 1 : -1;

          if (layer === 0) {
            // Background (Far/Small)
            size = Math.random() * 0.2 + 0.35;
            speed = Math.random() * 0.15 + 0.15;
            opacity = Math.random() * 0.04 + 0.06; // 6% to 10%
          } else if (layer === 1) {
            // Midground (Medium)
            size = Math.random() * 0.25 + 0.65;
            speed = Math.random() * 0.18 + 0.2;
            opacity = Math.random() * 0.08 + 0.12; // 12% to 20%
          } else {
            // Foreground (Close/Large)
            size = Math.random() * 0.4 + 1.1; // 1.1 to 1.5 (High visual impact)
            speed = Math.random() * 0.22 + 0.25;
            opacity = Math.random() * 0.12 + 0.22; // 22% to 34% (Highly visible)
          }

          x = Math.random() * canvas.width;
          y = Math.random() * canvas.height * 0.65 + canvas.height * 0.12;
        }

        fish.push({
          x,
          y,
          size,
          speed,
          opacity,
          direction,
          wiggleOffset: Math.random() * Math.PI * 2,
          wiggleSpeed: Math.random() * 0.035 + 0.02,
          yOffset: (Math.random() - 0.5) * 0.03,
          layer,
        });
      }
    };

    const drawFish = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
      direction: number,
      wiggle: number,
      opacity: number,
      layer: number,
    ) => {
      c.save();
      c.translate(x, y);
      c.scale(direction * size, size);

      // Slate-blue and deep-sea gray-blue tone selection
      let baseColor;
      if (layer === 0) {
        baseColor = `rgba(56, 189, 248, ${opacity})`; // Background (light teal-blue tint)
      } else if (layer === 1) {
        baseColor = `rgba(14, 165, 233, ${opacity})`; // Midground (sky-500 tint)
      } else {
        baseColor = `rgba(8, 47, 73, ${opacity})`; // Foreground (deep blue-sky-950 slate)
      }

      // Torpedo fish body
      c.beginPath();
      c.moveTo(-15, 0);
      c.bezierCurveTo(-5, -5, 5, -4, 15, 0);
      c.bezierCurveTo(5, 4, -5, 5, -15, 0);
      c.closePath();
      c.fillStyle = baseColor;
      c.fill();

      // Dorsal fin (top)
      c.beginPath();
      c.moveTo(-2, -4.5);
      c.quadraticCurveTo(2, -8, 5, -4);
      c.closePath();
      c.fillStyle = baseColor;
      c.fill();

      // Pectoral fin (bottom)
      c.beginPath();
      c.moveTo(2, 3.5);
      c.quadraticCurveTo(4, 7, 6, 4);
      c.closePath();
      c.fillStyle = baseColor;
      c.fill();

      // Forked tail fin with wiggle animation
      c.beginPath();
      c.moveTo(-14, 0);

      const tailX = -21;
      const tailYTop = -6 + wiggle * 2.5;
      const tailYBottom = 6 + wiggle * 2.5;

      c.lineTo(tailX, tailYTop);
      c.quadraticCurveTo(-17, wiggle * 2.5, tailX, tailYBottom);
      c.closePath();

      let tailColor;
      if (layer === 0) {
        tailColor = `rgba(38, 166, 222, ${opacity * 1.1})`;
      } else if (layer === 1) {
        tailColor = `rgba(2, 132, 199, ${opacity * 1.1})`;
      } else {
        tailColor = `rgba(3, 37, 65, ${opacity * 1.1})`;
      }
      c.fillStyle = tailColor;
      c.fill();

      c.restore();
    };

    const drawGrassBlade = (
      c: CanvasRenderingContext2D,
      baseX: number,
      baseY: number,
      height: number,
      width: number,
      swayAngle: number,
      opacity: number,
      layer: number,
    ) => {
      c.save();
      c.beginPath();
      c.moveTo(baseX - width / 2, baseY);

      const tipX = baseX + Math.sin(swayAngle) * (height * 0.25);
      const tipY = baseY - height;

      const cp1X =
        baseX - width / 4 + Math.sin(swayAngle * 0.6) * (height * 0.1);
      const cp1Y = baseY - height * 0.5;

      c.quadraticCurveTo(cp1X, cp1Y, tipX, tipY);

      const cp2X =
        baseX + width / 4 + Math.sin(swayAngle * 0.6) * (height * 0.1);
      const cp2Y = baseY - height * 0.5;
      c.quadraticCurveTo(cp2X, cp2Y, baseX + width / 2, baseY);

      c.closePath();

      const grad = c.createLinearGradient(baseX, baseY, tipX, tipY);
      if (layer === 0) {
        grad.addColorStop(0, `rgba(20, 184, 166, ${opacity})`); // Teal-600
        grad.addColorStop(1, `rgba(14, 165, 233, ${opacity * 0.3})`);
      } else if (layer === 1) {
        grad.addColorStop(0, `rgba(15, 118, 110, ${opacity})`); // Teal-700
        grad.addColorStop(1, `rgba(13, 148, 136, ${opacity * 0.3})`);
      } else {
        grad.addColorStop(0, `rgba(4, 47, 46, ${opacity})`); // Deep forest-teal-950
        grad.addColorStop(1, `rgba(15, 118, 110, ${opacity * 0.4})`);
      }

      c.fillStyle = grad;
      c.fill();
      c.restore();
    };

    const drawKelp = (
      c: CanvasRenderingContext2D,
      baseX: number,
      baseY: number,
      height: number,
      swayAngle: number,
      opacity: number,
      layer: number,
    ) => {
      c.save();
      c.beginPath();
      c.moveTo(baseX, baseY);

      const tipX = baseX + Math.sin(swayAngle) * (height * 0.3);
      const tipY = baseY - height;

      const cpX = baseX + Math.sin(swayAngle * 0.7) * (height * 0.15);
      const cpY = baseY - height * 0.5;

      c.quadraticCurveTo(cpX, cpY, tipX, tipY);

      let stemColor;
      if (layer === 0) {
        stemColor = `rgba(13, 148, 136, ${opacity * 0.5})`;
      } else if (layer === 1) {
        stemColor = `rgba(15, 118, 110, ${opacity * 0.6})`;
      } else {
        stemColor = `rgba(4, 47, 46, ${opacity * 0.7})`;
      }
      c.strokeStyle = stemColor;
      c.lineWidth = layer === 2 ? 3.5 : layer === 1 ? 2.5 : 1.5;
      c.stroke();

      const leafCount = layer === 2 ? 6 : layer === 1 ? 5 : 4;
      for (let i = 1; i <= leafCount; i++) {
        const t = i / (leafCount + 1);
        const x =
          (1 - t) * (1 - t) * baseX + 2 * (1 - t) * t * cpX + t * t * tipX;
        const y =
          (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * cpY + t * t * tipY;

        const leafSize =
          (1 - t * 0.5) * (layer === 2 ? 14 : layer === 1 ? 10 : 7);
        const dir = i % 2 === 0 ? 1 : -1;

        c.save();
        c.translate(x, y);
        c.rotate(swayAngle + (dir * Math.PI) / 4.5);

        c.beginPath();
        c.ellipse(
          dir * leafSize * 0.5,
          0,
          leafSize * 0.65,
          leafSize * 0.25,
          0,
          0,
          Math.PI * 2,
        );

        const leafGrad = c.createRadialGradient(
          0,
          0,
          1,
          dir * leafSize * 0.5,
          0,
          leafSize,
        );
        if (layer === 0) {
          leafGrad.addColorStop(0, `rgba(20, 184, 166, ${opacity})`);
          leafGrad.addColorStop(1, `rgba(13, 148, 136, ${opacity * 0.2})`);
        } else if (layer === 1) {
          leafGrad.addColorStop(0, `rgba(13, 148, 136, ${opacity})`);
          leafGrad.addColorStop(1, `rgba(15, 118, 110, ${opacity * 0.2})`);
        } else {
          leafGrad.addColorStop(0, `rgba(15, 118, 110, ${opacity})`);
          leafGrad.addColorStop(1, `rgba(4, 47, 46, ${opacity * 0.3})`);
        }

        c.fillStyle = leafGrad;
        c.fill();
        c.restore();
      }

      c.restore();
    };

    const drawRock = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      rx: number,
      ry: number,
      opacity: number,
      layer: number,
    ) => {
      c.save();
      c.beginPath();
      c.ellipse(x, y, rx, ry, 0, Math.PI, 0);
      c.closePath();

      let rockColor;
      if (layer === 0) {
        rockColor = `rgba(16, 37, 66, ${opacity})`;
      } else if (layer === 1) {
        rockColor = `rgba(8, 47, 73, ${opacity})`;
      } else {
        rockColor = `rgba(3, 17, 30, ${opacity})`;
      }
      c.fillStyle = rockColor;
      c.fill();

      // Mirror at the top edge for all-corners border design
      c.beginPath();
      c.ellipse(x, 0, rx, ry, 0, 0, Math.PI);
      c.closePath();
      c.fill();
      c.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isReducedMotion) return;

      // ----------------- LAYER 0: BACKGROUND -----------------
      // Draw Background Rocks
      rocks
        .filter((r) => r.layer === 0)
        .forEach((r) => {
          drawRock(ctx, r.x, r.y, r.rx, r.ry, r.opacity, 0);
        });

      // Draw Background Sea Plants
      vegetation
        .filter((v) => v.layer === 0)
        .forEach((v) => {
          v.swayOffset += v.swaySpeed;
          const swayAngle = Math.sin(v.swayOffset) * 0.1;
          if (v.type === "kelp") {
            drawKelp(
              ctx,
              v.x,
              canvas.height,
              v.height,
              swayAngle,
              v.opacity,
              0,
            );
          } else {
            drawGrassBlade(
              ctx,
              v.x,
              canvas.height,
              v.height,
              v.width,
              swayAngle,
              v.opacity,
              0,
            );
          }
        });

      // Draw Background Fish
      fish
        .filter((f) => f.layer === 0)
        .forEach((f) => {
          f.x += f.speed * f.direction;
          f.wiggleOffset += f.wiggleSpeed;
          f.y += f.yOffset + Math.sin(f.wiggleOffset * 0.35) * 0.1;

          if (f.direction === 1 && f.x > canvas.width + 50) {
            f.x = -50;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          } else if (f.direction === -1 && f.x < -50) {
            f.x = canvas.width + 50;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          }

          const wiggle = Math.sin(f.wiggleOffset);
          drawFish(ctx, f.x, f.y, f.size, f.direction, wiggle, f.opacity, 0);
        });

      // ----------------- SONAR GRID / ACTIVE WAVES -----------------
      ctx.save();
      const sonarX = canvas.width / 2;
      const sonarY = canvas.height * 0.88;
      const maxR = Math.max(canvas.width, canvas.height) * 0.75;

      // 1. Static Sonar Bearing spokes
      const angles = [
        (Math.PI * 11) / 12,
        (Math.PI * 5) / 6,
        (Math.PI * 3) / 4,
        (Math.PI * 2) / 3,
        (Math.PI * 7) / 12,
        (Math.PI * 1) / 2,
        (Math.PI * 5) / 12,
        (Math.PI * 1) / 3,
        (Math.PI * 1) / 4,
        (Math.PI * 1) / 6,
        (Math.PI * 1) / 12,
      ];
      ctx.strokeStyle = "rgba(56, 189, 248, 0.02)";
      ctx.lineWidth = 1;
      angles.forEach((angle) => {
        ctx.beginPath();
        ctx.moveTo(sonarX, sonarY);
        ctx.lineTo(
          sonarX + Math.cos(angle) * maxR,
          sonarY - Math.sin(angle) * maxR,
        );
        ctx.stroke();
      });

      // 2. Concentric Active Waves
      waves.forEach((w) => {
        w.r += w.speed;
        if (w.r > w.maxR) {
          w.r = 0;
        }

        const progress = w.r / w.maxR;
        const currentOpacity = (1 - progress) * 0.055;

        // Sonar arc
        ctx.beginPath();
        ctx.arc(sonarX, sonarY, w.r, Math.PI, 0);
        ctx.strokeStyle = `rgba(56, 189, 248, ${currentOpacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();

        // Inner dotted grid ring
        ctx.beginPath();
        ctx.setLineDash([3, 10]);
        ctx.arc(sonarX, sonarY, w.r * 0.95, Math.PI, 0);
        ctx.strokeStyle = `rgba(20, 184, 166, ${currentOpacity * 0.5})`;
        ctx.stroke();
        ctx.setLineDash([]);

        // Dynamic ranges text
        if (w.r > 50) {
          ctx.font = "8px monospace";
          ctx.fillStyle = `rgba(56, 189, 248, ${currentOpacity * 0.75})`;
          ctx.fillText(
            `${Math.round(w.r)}m`,
            sonarX + w.r * Math.cos((Math.PI * 5) / 6) - 15,
            sonarY - w.r * Math.sin((Math.PI * 5) / 6),
          );
          ctx.fillText(
            `${Math.round(w.r)}m`,
            sonarX + w.r * Math.cos((Math.PI * 1) / 6) + 4,
            sonarY - w.r * Math.sin((Math.PI * 1) / 6),
          );
        }
      });

      // 3. Sensor arrays metadata labeling
      ctx.font = "9px monospace";
      ctx.fillStyle = "rgba(56, 189, 248, 0.045)";
      ctx.textAlign = "center";
      ctx.fillText(
        "ACTIVE SONAR TRANSDUCER ARRAY // FREQ 15.4 kHz // HORIZ 180°",
        sonarX,
        sonarY + 12,
      );
      ctx.fillText(
        "ARL MARINE TECHNOLOGY GROUP // RADAR SWEEP R: 500m",
        sonarX,
        sonarY + 23,
      );
      ctx.restore();

      // ----------------- LAYER 1: MIDGROUND -----------------
      // Draw Midground Rocks
      rocks
        .filter((r) => r.layer === 1)
        .forEach((r) => {
          drawRock(ctx, r.x, r.y, r.rx, r.ry, r.opacity, 1);
        });

      // Draw Midground Sea Plants
      vegetation
        .filter((v) => v.layer === 1)
        .forEach((v) => {
          v.swayOffset += v.swaySpeed;
          const swayAngle = Math.sin(v.swayOffset) * 0.12;
          if (v.type === "kelp") {
            drawKelp(
              ctx,
              v.x,
              canvas.height,
              v.height,
              swayAngle,
              v.opacity,
              1,
            );
          } else {
            drawGrassBlade(
              ctx,
              v.x,
              canvas.height,
              v.height,
              v.width,
              swayAngle,
              v.opacity,
              1,
            );
          }
        });

      // Draw Midground Fish (Includes school)
      fish
        .filter((f) => f.layer === 1)
        .forEach((f) => {
          f.x += f.speed * f.direction;
          f.wiggleOffset += f.wiggleSpeed;
          f.y += f.yOffset + Math.sin(f.wiggleOffset * 0.32) * 0.12;

          if (f.direction === 1 && f.x > canvas.width + 60) {
            f.x = -60;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          } else if (f.direction === -1 && f.x < -60) {
            f.x = canvas.width + 60;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          }

          const wiggle = Math.sin(f.wiggleOffset);
          drawFish(ctx, f.x, f.y, f.size, f.direction, wiggle, f.opacity, 1);
        });

      // ----------------- PLANKTON PARTICLES -----------------
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;

        if (p.x < -20) p.x = canvas.width + 20;
        if (p.x > canvas.width + 20) p.x = -20;
        if (p.y < -20) p.y = canvas.height + 20;
        if (p.y > canvas.height + 20) p.y = -20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(56, 189, 248, ${p.opacity})`;
        ctx.fill();
        ctx.restore();
      });

      // ----------------- LAYER 2: FOREGROUND -----------------
      // Draw Foreground Rocks
      rocks
        .filter((r) => r.layer === 2)
        .forEach((r) => {
          drawRock(ctx, r.x, r.y, r.rx, r.ry, r.opacity, 2);
        });

      // Draw Foreground Sea Plants
      vegetation
        .filter((v) => v.layer === 2)
        .forEach((v) => {
          v.swayOffset += v.swaySpeed;
          const swayAngle = Math.sin(v.swayOffset) * 0.14;
          if (v.type === "kelp") {
            drawKelp(
              ctx,
              v.x,
              canvas.height,
              v.height,
              swayAngle,
              v.opacity,
              2,
            );
          } else {
            drawGrassBlade(
              ctx,
              v.x,
              canvas.height,
              v.height,
              v.width,
              swayAngle,
              v.opacity,
              2,
            );
          }
        });

      // Draw Foreground Fish
      fish
        .filter((f) => f.layer === 2)
        .forEach((f) => {
          f.x += f.speed * f.direction;
          f.wiggleOffset += f.wiggleSpeed;
          f.y += f.yOffset + Math.sin(f.wiggleOffset * 0.28) * 0.15;

          if (f.direction === 1 && f.x > canvas.width + 100) {
            f.x = -100;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          } else if (f.direction === -1 && f.x < -100) {
            f.x = canvas.width + 100;
            f.y = Math.random() * canvas.height * 0.55 + canvas.height * 0.12;
          }

          const wiggle = Math.sin(f.wiggleOffset);
          drawFish(ctx, f.x, f.y, f.size, f.direction, wiggle, f.opacity, 2);
        });

      animationId = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange,
      );
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none opacity-80 z-0"
    />
  );
}


function Home() {
  const settings = useSiteSettings();
  const repoRecords = useRecords();
  const mediaType = settings.heroMediaType || "none";
  const heroBg = mediaType === "image" ? resolveAssetUrl(settings.heroBgImage) : null;
  const heroVid = mediaType === "video" ? resolveAssetUrl(settings.heroBgVideo, "video") : null;

  // Dynamic homepage sections
  const dynamicResearchAreas = useDatasetRecords("home-research-focus", RESEARCH_AREAS);
  const dynamicFacts = useDatasetRecords("home-facts", []);
  const dynamicQuickAccess = useDatasetRecords("home-quick-access", QUICK_ACCESS_SECTIONS);

  // Sort by displayOrder
  const sortedFocus = useMemo(() => {
    return [...dynamicResearchAreas].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [dynamicResearchAreas]);

  const sortedFacts = useMemo(() => {
    const factsList = dynamicFacts.length > 0 ? dynamicFacts : [
      { id: "fact-1", title: "Established", value: "2015", displayOrder: 1, active: true },
      { id: "fact-2", title: "Institution", value: "NITTTR Chennai", displayOrder: 2, active: true },
      { id: "fact-3", title: "Origin", value: "UWARL, SSN College", displayOrder: 3, active: true },
      { id: "fact-4", title: "Domains", value: "Acoustics & Subsea Systems", displayOrder: 5, active: true },
      { id: "fact-5", title: "Core Focus", value: "Research, Training & Consultancy", displayOrder: 6, active: true }
    ];
    return factsList
      .filter((f) => f.active === true)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [dynamicFacts]);

  const sortedQuickAccess = useMemo(() => {
    return [...dynamicQuickAccess].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [dynamicQuickAccess]);

  const stats = useMemo(() => {
    return [...(settings.homepageStats || [])].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [settings.homepageStats]);

  return (
    <div
      className="bg-white text-foreground min-h-screen transition-colors duration-300 font-semibold"
    >
      {/* 1. UNIFIED SPLIT-FADE HERO WITH RIGHT-SIDE BANNER VIDEO */}
      <section className="relative overflow-hidden border-b border-border bg-[#EFF6FB] text-slate-900">
        {/* Background Video / Image on Right Side */}
        {heroVid ? (
          <video
            src={heroVid}
            autoPlay
            loop
            muted
            playsInline
            className="hidden md:block absolute inset-y-0 right-0 w-3/5 h-full object-cover object-[50%_25%]"
            style={{ zIndex: 0 }}
          />
        ) : heroBg ? (
          <div
            className="hidden md:block absolute inset-y-0 right-0 w-3/5 h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${heroBg})`, zIndex: 0 }}
          />
        ) : null}

        {/* Smooth Feathered Pastel Sea-Blue Left-to-Right Fade (no hard edge) */}
        <div
          className="hidden md:block absolute inset-0 pointer-events-none"
          style={{
            zIndex: 1,
            background:
              "linear-gradient(to right, #EFF6FB 0%, #EFF6FB 40%, rgba(239, 246, 251, 0.82) 48%, rgba(239, 246, 251, 0) 60%)",
          }}
        />

        {/* NITTTR Logo at Top-Right Corner */}
        {isValidLogo(settings.institutionLogo) && (
          <div className="hidden sm:flex absolute top-5 right-6 z-20 h-16 sm:h-20 lg:h-24 w-auto select-none pointer-events-none items-center justify-end">
            <img
              src={resolveAssetUrl(settings.institutionLogo)}
              alt={settings.institutionLogoAlt || "NITTTR Chennai Logo"}
              className="h-full w-auto object-contain drop-shadow-sm"
            />
          </div>
        )}

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-10 md:py-14">
          <div className="max-w-2xl space-y-6">
            {/* Top Row: Profile Photo + Name & Title */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 animate-fade-up">
              {settings.heroPhoto && (
                <img
                  src={resolveAssetUrl(settings.heroPhoto)}
                  alt={settings.heroPhotoAlt || settings.heroName || "Dr. S. Sakthivel Murugan"}
                  className="h-32 w-28 sm:h-36 sm:w-32 rounded-xl border-2 border-[#C5D3E8] object-cover shadow-md shrink-0"
                />
              )}
              <div className="space-y-1.5 text-center flex-1">
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1E3A6D]">
                  {settings.heroName || "Dr. S. Sakthivel Murugan"}
                </h1>
                <p className="text-sm sm:text-base font-bold text-[#1E3A6D]">
                  {settings.heroDesignation || (settings as any).heroBadge || "Professor & Dean (Academics)"}
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-700 leading-snug">
                  {settings.heroDepartment || "Department of Electronics and Communication Engineering"}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 leading-snug">
                  {(settings.heroInstitution || "National Institute of Technical Teachers Training and Research (NITTTR), Chennai").replace(/,\s*Chennai$/i, "")}
                  <br />
                  {(settings as any).heroPlace || "Chennai"}
                </p>
              </div>
            </div>

            {/* Bio */}
            <div
              className="space-y-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed text-justify animate-fade-up"
              style={{ animationDelay: "0.08s" }}
            >
              <p>
                {(typeof settings.heroDescription === "object" ? settings.heroDescription?.en : settings.heroDescription) ||
                  "With over 25 years of distinguished experience in teaching, research, and technical faculty development, Dr. S. Sakthivel Murugan leads pioneering research in shallow-water ambient noise modeling, indigenous ROV/AUV navigation (ORCA ROV), and AI-driven underwater image restoration."}
              </p>
            </div>

            {/* Stats Bar */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-[#C5D3E8] bg-white/70 backdrop-blur-sm p-4 shadow-xs animate-fade-up"
              style={{ animationDelay: "0.16s" }}
            >
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-[#1E3A6D]">{(settings as any).heroStat1Value || "25+"}</div>
                <div className="text-[11px] text-slate-600">{(settings as any).heroStat1Label || "Years Experience"}</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-[#1E3A6D]">{(settings as any).heroStat2Value || "210+"}</div>
                <div className="text-[11px] text-slate-600">{(settings as any).heroStat2Label || "Peer-Reviewed Publications"}</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-[#1E3A6D]">{(settings as any).heroStat3Value || "15+"}</div>
                <div className="text-[11px] text-slate-600">{(settings as any).heroStat3Label || "Funded Ocean Projects"}</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl font-extrabold text-[#1E3A6D]">{(settings as any).heroStat4Value || "Dean"}</div>
                <div className="text-[11px] text-slate-600">{(settings as any).heroStat4Label || "Academics & Faculty Development"}</div>
              </div>
            </div>

            {/* Action Buttons */}
            <div
              className="flex flex-wrap items-center gap-3 animate-fade-up"
              style={{ animationDelay: "0.24s" }}
            >
              <Link
                to="/research"
                className="group inline-flex items-center gap-2 rounded-md bg-[#1E3A6D] hover:bg-[#152A52] text-white font-bold text-xs uppercase px-5 py-2.5 transition-colors"
              >
                Explore Research <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/publications"
                className="inline-flex items-center gap-2 rounded-md border border-[#C5D3E8] bg-white hover:bg-[#EEF3FA] text-[#1E3A6D] font-bold text-xs uppercase px-4 py-2.5 transition-colors"
              >
                View Publications
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-md border border-[#C5D3E8] bg-white hover:bg-[#EEF3FA] text-[#1E3A6D] font-bold text-xs uppercase px-4 py-2.5 transition-colors"
              >
                Contact Me
              </Link>
              <button
                type="button"
                onClick={async () => {
                  const data = exportSiteBackup();
                  await exportProfileCvToWord(data, "sakthivel_murugan_cv", repoRecords as unknown as Record<string, unknown>[]);
                }}
                className="inline-flex items-center gap-2 rounded-md border border-[#C5D3E8] bg-white hover:bg-[#EEF3FA] text-[#1E3A6D] font-bold text-xs uppercase px-4 py-2.5 transition-colors cursor-pointer select-none"
              >
                <Download className="h-4 w-4" /> Download CV
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Legacy hero container hidden */}
      {false && (
        <section className="relative border-b border-border bg-[#F2F3F5] text-slate-900 py-14 md:py-16 px-6">
          {isValidLogo(settings.institutionLogo) && (
            <div className="relative mx-auto mb-4 lg:mb-0 lg:mx-0 lg:absolute lg:top-6 lg:left-6 z-20 h-20 sm:h-24 lg:h-32 max-w-40 sm:max-w-50 lg:max-w-75 w-auto select-none pointer-events-none flex items-center justify-center lg:justify-start">
              <img
                src={resolveAssetUrl(settings.institutionLogo)}
                alt={settings.institutionLogoAlt || "NITTTR Chennai Logo"}
                className="h-full w-auto object-contain"
              />
            </div>
          )}
          {isValidLogo(settings.websiteLogo) && (
            <div className="hidden xl:flex absolute top-8 right-10 z-20 h-24 max-w-60 w-auto select-none pointer-events-none items-center justify-center">
              <img
                src={resolveAssetUrl(settings.websiteLogo)}
                alt={settings.websiteLogoAlt || "ARL Website Logo"}
                className="h-full w-auto object-contain"
              />
            </div>
          )}
          <div className="relative mx-auto max-w-[1200px] flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 z-10">
            <div className="order-1 flex-1 max-w-2xl text-center flex flex-col items-center">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl md:text-5xl lg:text-6xl leading-tight mb-3">
                {settings.heroName
                  || (typeof settings.heroTitle === "object" && settings.heroTitle ? (settings.heroTitle as { en?: string }).en : settings.heroTitle)
                  || "Dr. S. Sakthivel Murugan"}
              </h1>
              {(settings.heroDesignation || settings.heroDepartment || settings.heroInstitution) && (
                <div className="space-y-1.5 mb-2 text-slate-800">
                  {settings.heroDesignation && (
                    <p className="text-lg sm:text-xl md:text-2xl font-semibold text-slate-800 tracking-wide">
                      {settings.heroDesignation}
                    </p>
                  )}
                  {settings.heroDepartment && (
                    <p className="text-base sm:text-lg md:text-xl text-slate-700 tracking-wide">
                      {settings.heroDepartment}
                    </p>
                  )}
                  {settings.heroInstitution && (
                    <p className="text-base sm:text-lg md:text-xl font-medium text-slate-700 tracking-wide">
                      {settings.heroInstitution}
                    </p>
                  )}
                </div>
              )}
              <div className="mt-6 w-full max-w-3xl border-t border-slate-300 pt-6 text-center text-slate-800">
                <p className="text-base md:text-lg text-slate-800 leading-relaxed font-semibold whitespace-pre-line text-justify">
                  {settings.heroSubtitle || `Aazhi Research Laboratory, National Institute of Technical Teachers Training and Research (NITTTR), Chennai.\nA Pioneering Center for Ocean Engineering, Underwater Acoustics & Marine Technology`}
                </p>
                <p className="mt-5 text-base md:text-lg text-slate-700 leading-relaxed max-w-3xl mx-auto font-semibold whitespace-pre-line text-justify">
                  {typeof settings.heroDescription === "object" && settings.heroDescription
                    ? (settings.heroDescription as { en?: string }).en || ""
                    : settings.heroDescription ||
                    "The Aazhi Research Laboratory (ARL) at NITTTR Chennai is dedicated to advancing underwater acoustics, ocean engineering, marine sensing technologies, and subsea exploration systems through research, innovation, technical training, and field validation."}
                </p>
                {(settings.heroPrimaryBtnText || settings.heroSecondaryBtnText) && (
                  <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
                    {settings.heroPrimaryBtnText && (
                      <Link
                        to={settings.heroPrimaryBtnLink || "/research"}
                        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0B2545] hover:bg-[#0B2545]/90 text-white font-semibold text-xs uppercase px-5 py-3 transition-colors cursor-pointer select-none"
                      >
                        {settings.heroPrimaryBtnText} <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                    {settings.heroSecondaryBtnText && (
                      <Link
                        to={settings.heroSecondaryBtnLink || "/contact"}
                        className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] font-semibold text-xs uppercase px-5 py-3 transition-colors cursor-pointer select-none"
                      >
                        {settings.heroSecondaryBtnText}
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        const data = exportSiteBackup();
                        await exportProfileCvToWord(data, "sakthivel_murugan_cv", repoRecords as unknown as Record<string, unknown>[]);
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-slate-50 text-[#0F172A] font-semibold text-xs uppercase px-5 py-3 transition-colors cursor-pointer select-none"
                    >
                      <Download className="h-4 w-4" /> Download CV
                    </button>
                  </div>
                )}
              </div>
            </div>
            {settings.heroPhoto && (
              <div className="order-2 shrink-0 flex flex-col items-center">
                <img
                  src={resolveAssetUrl(settings.heroPhoto)}
                  alt={settings.heroPhotoAlt || settings.heroName || "Profile photo"}
                  className="h-48 w-48 sm:h-56 sm:w-56 lg:h-60 lg:w-60 rounded-md border border-[#E2E8F0] object-cover shadow-sm"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. ABOUT ARL SECTION — moved to the Research & Facilities page; hidden on home */}
      {false && (
        <section className="mx-auto max-w-6xl px-6 py-16" id="about">
          <div className="grid gap-12 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex items-center gap-2 mb-4">
                <span className="h-0.5 w-8 bg-accent"></span>
                <span className="text-xs font-bold uppercase tracking-widest text-accent">
                  About the Laboratory
                </span>
              </div>
              <h2 className="text-3xl font-bold text-foreground tracking-tight mb-5">
                {settings.aboutLabTitle || "Advancing Deep-Ocean Exploration"}
              </h2>
              <div className="space-y-4 text-sm md:text-base text-text-secondary leading-relaxed">
                <p className="whitespace-pre-line">
                  {settings.aboutLabDesc || "The Aazhi Research Laboratory (ARL) is a multidisciplinary research facility focused on underwater acoustics, ocean observation, subsea systems, marine instrumentation, and technical education."}
                </p>
                {!settings.aboutLabDesc && (
                  <ul className="space-y-2.5 text-xs md:text-sm text-text-secondary pl-1 mt-4">
                    <li className="flex items-start gap-2.5">
                      <span className="text-accent text-sm mt-0.5">•</span>
                      <span>Supports capacity building, educators' training, and defense consultancies.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-accent text-sm mt-0.5">•</span>
                      <span>Fosters post-graduate academic research and mechanical deployment trials.</span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <span className="text-accent text-sm mt-0.5">•</span>
                      <span>Established in 2015 and currently operating in the ECE Department at NITTTR Chennai.</span>
                    </li>
                  </ul>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="w-full rounded-2xl border border-border bg-card p-6 relative overflow-hidden shadow-sm flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-2xl pointer-events-none"></div>
                <div>
                  <div className="flex items-center gap-3 border-b border-border pb-3 mb-4">
                    <Info className="h-5 w-5 text-accent" />
                    <h3 className="text-sm font-bold text-foreground tracking-wide">
                      Key Laboratory Facts
                    </h3>
                  </div>
                  <div className="mb-3 flex items-start gap-2.5 rounded-lg border-l-2 border-sky-500 bg-sky-500/5 px-3 py-2.5">
                    <Waves className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <p className="text-xs font-normal leading-relaxed text-sky-900 dark:text-sky-200">
                      Towards achieving excellence in Sustainable Development Goals (SDG), particularly Life Below Water.
                    </p>
                  </div>
                  <div className="mb-4 border-b border-border"></div>
                  <div className="space-y-3">
                    {sortedFacts.map((fact, fIdx) => (
                      <div key={fact.id || fIdx} className={`flex justify-between items-start ${fIdx < sortedFacts.length - 1 ? 'border-b border-border/40 pb-2' : ''} text-xs`}>
                        <span className="text-text-muted font-semibold">{fact.title}</span>
                        <span className="font-bold text-foreground text-right ml-2">{fact.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2B. COMPREHENSIVE ACADEMIC BIODATA & DOSSIER */}
      <section
        className="bg-white py-14 px-6 border-b border-border"
        id="biodata-dossier"
      >
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-8">
            <h2 className="text-xl sm:text-2xl font-bold uppercase tracking-wider text-slate-900">
              {settings.dossierTitle || "Dossier"}
            </h2>
            <div className="mx-auto mt-2 h-0.5 w-12 bg-amber-600/60 rounded-full" />
          </div>

          <div className="overflow-x-auto rounded-[2px] border border-[#E2E8F0] bg-[#FFFFFF]">
            <table className="w-full text-left border-collapse text-xs sm:text-sm bg-[#FFFFFF]">
              <thead>
                <tr className="bg-[#F8FAFC] text-[#0F172A] border-b border-[#E2E8F0]">
                  <th className="py-4 px-6 font-bold w-48 sm:w-64 border-r border-[#E2E8F0]">Profile Section</th>
                  <th className="py-4 px-6 font-bold">Detailed Information</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-black">
                {(() => {
                  const baseRows = settings.dossierRows?.length ? settings.dossierRows : DEFAULT_DOSSIER_ROWS;
                  const normalized: typeof baseRows = [];
                  const hasQual = baseRows.some((r) => /qualification/i.test(r.heading || ""));
                  baseRows.forEach((r) => {
                    if (/career history/i.test(r.heading || "")) {
                      if (!hasQual) {
                        normalized.push({
                          id: "dossier_qualification",
                          heading: "Qualification",
                          description:
                            "B.E. in ECE (Madras University, 1999), M.E in ECE (Pondicherry University, 2001),\nPh.D. in ECE (Anna University, 2015)",
                          links: [],
                        });
                      }
                      normalized.push({
                        ...r,
                        heading: "Career History",
                        description: (r.description || "").replace(/\s*B\.E\. in ECE[\s\S]*?2015\)/i, "").trim(),
                      });
                    } else {
                      normalized.push(r);
                    }
                  });
                  return normalized;
                })().map((row, idx) => (
                  <tr key={row.id || idx} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-5 font-semibold align-top border-r border-black">{row.heading}</td>
                    <td className="py-3.5 px-5">
                      {row.description && <span>{row.description} </span>}
                      {(row.links || [])
                        .filter((lnk) => lnk.label?.trim() && lnk.url?.trim())
                        .map((lnk, lIdx) => {
                          const rawUrl = lnk.url.trim();
                          let isExternal = true;
                          let toPath = "/";
                          let hashVal = "";

                          if (rawUrl.startsWith("/")) {
                            isExternal = false;
                            const [pathPart, hashPart] = rawUrl.split("#");
                            toPath = pathPart || "/";
                            hashVal = hashPart || "";
                          } else {
                            try {
                              const parsed = new URL(rawUrl);
                              const host = parsed.hostname.toLowerCase();
                              const isSameSite =
                                (typeof window !== "undefined" && parsed.origin === window.location.origin) ||
                                host === "sakthivelmurugan.com" ||
                                host === "www.sakthivelmurugan.com" ||
                                host === "localhost";
                              if (isSameSite) {
                                isExternal = false;
                                toPath = parsed.pathname || "/";
                                hashVal = parsed.hash.replace(/^#/, "");
                              }
                            } catch {
                              // Keep as external if URL parsing fails
                            }
                          }

                          return !isExternal ? (
                            <Link
                              key={lIdx}
                              to={toPath as any}
                              hash={hashVal || undefined}
                              className="text-sky-700 hover:underline font-medium mr-2"
                            >
                              [{lnk.label}]
                            </Link>
                          ) : (
                            <a
                              key={lIdx}
                              href={rawUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sky-700 hover:underline font-medium mr-2"
                            >
                              [{lnk.label}]
                            </a>
                          );
                        })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3 & 4. RESEARCH FOCUS AREAS (LEFT 2x2) & VISION / MISSION (RIGHT STACKED) */}
      <section
        className="relative mx-auto max-w-6xl px-6 py-16"
        id="research-focus"

      >
        <div className="grid gap-10 grid-cols-1">
          {/* RESEARCH FOCUS AREAS (1-ROW ON DESKTOP) */}
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center justify-between border-b border-border pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center text-xl font-black uppercase tracking-wider text-[#0A192F]">
                    Core Domains
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-foreground">
                  Research Focus Areas
                </h2>
                <div className="h-1 w-16 bg-black rounded-full mt-2"></div>
              </div>
              <Link
                to="/research"
                className="text-xs font-bold text-black hover:underline inline-flex items-center gap-1"
              >
                Explore Technical Framework &rarr;
              </Link>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 flex-1 auto-rows-fr">
              {sortedFocus.map((area) => (
                <div
                  key={area.id}
                  className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] p-4 flex flex-col justify-between hover:border-[#0284C7] transition-colors"
                >
                  <div>
                    <div className="rounded-lg bg-black/10 p-2 w-fit text-black mb-2 dark:bg-black/20">
                      <LucideIcon name={area.icon || "Compass"} className="h-5 w-5" />
                    </div>
                    <h3 className="text-xs font-bold text-foreground mb-1">
                      {area.title}
                    </h3>
                    <p className="text-3xs text-black leading-snug line-clamp-3">
                      {area.description}
                    </p>
                  </div>
                  <Link
                    to="/research"
                    className="mt-2.5 text-3xs font-semibold text-black hover:underline w-fit inline-flex items-center gap-1 group"
                  >
                    Learn more <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              ))}
            </div>
          </div>

          {/* VISION & MISSION (VERTICALLY STACKED) - LEFT ON DESKTOP */}
          <div className="hidden" id="vision-mission">
            <div className="border-b border-border pb-4 mb-6">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="h-0.5 w-6 bg-accent"></span>
                <span className="text-xs font-bold uppercase tracking-widest text-accent">
                  Our Foundations
                </span>
              </div>
              <h2 className="text-2xl font-bold text-foreground tracking-tight">
                Vision & Mission
              </h2>
              <div className="h-1 w-16 bg-accent rounded-full mt-2"></div>
            </div>

            <div className="flex flex-col gap-6">
              {/* Vision Card */}
              <div className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] p-6 flex flex-col justify-center">
                <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full blur-xl pointer-events-none"></div>
                <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent"></span>
                  <span>Vision</span>
                </h3>
                <p className="text-xs md:text-sm text-black leading-relaxed border-l-2 border-accent pl-4">
                  &ldquo;{settings.visionText || "To be recognized globally as an institutional center of excellence in ocean technologies and underwater acoustics. We pioneer sustainable engineering models, foster interdisciplinary marine studies, and empower technical educators."}&rdquo;
                </p>
              </div>

              {/* Mission Card */}
              <div className="rounded-md border border-[#E2E8F0] bg-[#FFFFFF] p-6 flex flex-col justify-center">
                <div className="absolute top-0 right-0 w-24 h-24 bg-accent-secondary/5 rounded-full blur-xl pointer-events-none"></div>
                <h3 className="text-base font-bold text-foreground mb-3 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-accent-secondary"></span>
                  <span>Mission</span>
                </h3>
                <p className="text-xs md:text-sm text-black leading-relaxed border-l-2 border-accent-secondary pl-4 whitespace-pre-line">
                  {settings.missionText || `Publish high-impact research in digital signal processing, coral diagnostics, and subsea automation.\n\nDeliver specialized technical courses for educators, scholars, and international delegations.\n\nPrototype subsea platforms (ORCA ROV), sensor arrays, and seawater green energy converters.`}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LABORATORY HIGHLIGHTS SECTION */}
      <section className="bg-white border-y border-border py-16" id="highlights">
        <div className="mx-auto max-w-6xl px-6">
          <div className="border-b border-border pb-4 mb-8">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center text-xl font-black uppercase tracking-wider text-[#0A192F]">
                Scientific Metrics
              </span>
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              Laboratory Highlights
            </h2>
            <div className="h-1 w-16 bg-cyan-500 rounded-full mt-2"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {stats.map((stat, idx) => (
              <div
                key={idx}
                className="p-2 text-center flex flex-col items-center justify-center"
              >
                <div className="flex flex-col items-center">
                  <div className="font-bold text-4xl md:text-5xl text-[#0B2545] mb-2 tabular-nums">
                    <AnimatedCounter value={stat.value || "0"} />
                  </div>
                  <div className="text-sm md:text-base font-bold text-foreground uppercase tracking-wider">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
