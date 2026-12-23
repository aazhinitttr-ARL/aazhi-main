import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useState, useEffect, useMemo, useRef } from "react";
import { SmartDocImport } from "@/components/smart-doc-import";
import {
  LayoutDashboard,
  FolderGit2,
  Wrench,
  Map,
  Users,
  GraduationCap,
  Briefcase,
  Network,
  FileSpreadsheet,
  Image as ImageIcon,
  BookOpen,
  Award,
  Settings as SettingsIcon,
  Search,
  Plus,
  Trash2,
  Pencil,
  X,
  Menu,
  Save,
  Upload,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  FileText,
  Clock,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
  Download,
  ShieldCheck,
  UserX,
  PlusCircle,
  Eye,
  Trash,
  LogOut,
  Bell,
  ArrowUpRight,
  Globe,
  User
} from "lucide-react";
import { toast } from "sonner";
import { exportWebsiteToWord, exportProfileCvToWord } from "@/lib/export-helper";
import {
  getSettings,
  saveSettings,
  getDatasetRecords,
  saveDatasetRecords,
  exportSiteBackup,
  importSiteBackup,
  publishAllToBackend,
  resetSiteToDefaults,
  useSiteSettings,
  useDatasetRecords,
  DATA_SEEDS,
  trackDeletedId,
  DEFAULT_SETTINGS,
  type SiteSettings,
  type GenericEntity,
  type PeopleStatSetting,
  type PageHeroConfig,
  DEFAULT_DOSSIER_ROWS,
  type DossierRow,
} from "@/lib/admin-store";
import { resolveAssetUrl, registerAsset, getAssets, type UploadedAsset, type Attachment } from "@/lib/storage-service";
import { cleanCaptionOrText } from "./gallery";
import {
  useRecords,
  createRecord,
  updateRecord,
  deleteRecord,
  getCarouselConfig,
  saveCarouselConfig,
  type RepoRecord,
  type CarouselImage
} from "@/lib/repository-data";
import { apiFetch, getAuthToken, clearAuthToken, type AuthUser } from "@/lib/api";
import { writeAuditLog } from "@/lib/audit-logger";

export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ location }) => {
    if (typeof window !== "undefined") {
      const token = getAuthToken();
      if (!token) {
        throw redirect({
          to: "/login",
          search: { redirect: location.href }
        });
      }
      const { data: user, error } = await apiFetch<AuthUser>("/api/auth/me");
      if (error || !user) {
        clearAuthToken();
        throw redirect({
          to: "/login",
          search: { redirect: location.href }
        });
      }
      if (user.status !== "active") {
        throw redirect({
          to: "/access-denied",
          search: { reason: "disabled" }
        });
      }
    }
  },
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Website Content Manager" },
      { name: "robots", content: "noindex" }
    ]
  }),
  component: Admin
});

// ----------------- PURPOSE-BUILT DIRECT FILE UPLOAD INPUT -----------------
function AssetUploadInput({
  label,
  value,
  type,
  onChange,
  category = "",
  placeholder = ""
}: {
  label: string;
  value: string;
  type: "image" | "document" | "video";
  onChange: (assetId: string) => void;
  category?: string;
  placeholder?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [altText, setAltText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resolvedUrl = resolveAssetUrl(value, type);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const assetId = await registerAsset(file, type, category, altText);
      onChange(assetId);
      toast.success(`${type === "image" ? "Image" : type === "video" ? "Video" : "PDF Document"} uploaded successfully!`);
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to upload file");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3 bg-secondary/30 rounded-xl border border-border/60 space-y-2 font-sans text-xs">
<<<<<<< Updated upstream
      <span className="text-[10px] font-bold text-black uppercase tracking-wider block">{label}</span>
=======
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">{label}</span>
>>>>>>> Stashed changes

      <div className="flex items-center gap-3">
        {type === "image" && resolvedUrl ? (
          <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-border shrink-0 bg-muted">
            <img src={resolvedUrl} className="h-full w-full object-cover" alt="Profile/Asset Preview" />
          </div>
        ) : type === "video" && resolvedUrl ? (
          <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-border shrink-0 bg-muted flex items-center justify-center">
            <video src={resolvedUrl} className="h-full w-full object-cover" muted playsInline />
          </div>
        ) : type === "document" && value ? (
          <div className="flex items-center gap-1.5 bg-secondary px-2.5 py-1.5 rounded-lg border border-border text-4xs font-mono font-bold text-black">
            <FileText className="h-3.5 w-3.5" /> PDF Reference
          </div>
        ) : (
          <div className="h-10 w-10 rounded-lg border border-dashed border-border flex items-center justify-center text-black shrink-0 text-black">
            None
          </div>
        )}

        <div className="flex-1 space-y-1">
          <div className="flex gap-2">
            <label className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-4xs font-bold uppercase tracking-wider transition cursor-pointer select-none ${value ? "border-[#561C24] bg-[#561C24] hover:bg-[#43151B] text-white" : "border-border bg-card hover:bg-secondary text-foreground"}`}>
              <Upload className={`h-3.5 w-3.5 ${value ? "text-white" : "text-black"}`} />
              {loading ? "Uploading..." : value ? "Change File" : "Select File"}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept={type === "image" ? "image/*" : type === "video" ? "video/mp4,video/webm" : "application/pdf"}
                onChange={handleFileChange}
                disabled={loading}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="px-2.5 py-1.5 text-4xs font-bold text-black hover:text-black border border-border rounded-lg bg-card uppercase tracking-wider"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {type === "image" && !value && (
        <input
          type="text"
          placeholder="Image Alt Text (Accessibility description)"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-2.5 py-1.5 text-4xs outline-none focus:border-teal-500"
        />
      )}

      {value && <div className="text-[9px] text-black font-mono truncate">{value}</div>}
    </div>
  );
}

// ----------------- PURPOSE-BUILT MULTI-FILE UPLOAD INPUT -----------------

function MultiAssetUploadInput({
  label,
  values = [],
  type,
  onChange,
  category = ""
}: {
  label: string;
  values: string[];
  type: "image" | "document";
  onChange: (assetIds: string[]) => void;
  category?: string;
}) {
  const handleAddAsset = (newAssetId: string) => {
    if (newAssetId && !values.includes(newAssetId)) {
      onChange([...values, newAssetId]);
    }
  };

  const handleRemoveAsset = (idxToRemove: number) => {
    onChange(values.filter((_, i) => i !== idxToRemove));
  };

  const handleMoveAsset = (idx: number, dir: "up" | "down") => {
    const list = [...values];

    if (dir === "up" && idx > 0) {
      const temp = list[idx];
      list[idx] = list[idx - 1];
      list[idx - 1] = temp;
    } else if (dir === "down" && idx < list.length - 1) {
      const temp = list[idx];
      list[idx] = list[idx + 1];
      list[idx + 1] = temp;
    }

    onChange(list);
  };

  return (
    <div className="p-3 bg-secondary/30 rounded-xl border border-border/60 space-y-3 font-sans text-xs">
      <span className="text-[10px] font-bold text-black uppercase tracking-wider block">
        {label}
      </span>

      {values.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {values.map((val, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 p-2 bg-card rounded-lg border border-border"
            >
              <div className="flex items-center gap-2 min-w-0">
                {type === "image" ? (
                  <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-border shrink-0 bg-muted">
                    <img
                      src={resolveAssetUrl(val)}
                      className="h-full w-full object-cover"
                      alt="Uploaded asset"
                    />
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 bg-secondary px-2 py-1 rounded border border-border text-[9px] font-mono font-bold text-black shrink-0">
                    <FileText className="h-3 w-3" />
                    PDF
                  </div>
                )}

                <div className="text-[9px] text-black font-mono truncate">
                  {val}
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {/* Move Up */}
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMoveAsset(idx, "up")}
                  className="p-1 rounded bg-secondary/60 disabled:opacity-30 border border-border/50 text-foreground"
                  aria-label="Move asset up"
                >
                  <ChevronUp className="h-3 w-3" />
                </button>

                {/* Move Down */}
                <button
                  type="button"
                  disabled={idx === values.length - 1}
                  onClick={() => handleMoveAsset(idx, "down")}
                  className="p-1 rounded bg-secondary/60 disabled:opacity-30 border border-border/50 text-foreground"
                  aria-label="Move asset down"
                >
                  <ChevronDown className="h-3 w-3" />
                </button>

                {/* Remove */}
                <button
                  type="button"
                  onClick={() => handleRemoveAsset(idx)}
                  className="p-1 rounded text-black hover:text-black"
                  aria-label="Remove asset"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AssetUploadInput
        label={`Upload New ${type === "image" ? "Image" : "Document"
          } Slide`}
        value=""
        type={type}
        onChange={handleAddAsset}
        category={category}
      />
    </div>
  );
}
// ----------------- REUSABLE DISPLAY ORDER CONTROL PANEL -----------------
function OrderControls({
  index,
  total,
  onMoveUp,
  onMoveDown
}: {
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        onClick={onMoveUp}
        disabled={index === 0}
        className="p-1 rounded bg-secondary/60 text-foreground hover:bg-secondary disabled:opacity-30 disabled:pointer-events-none border border-border/50"
        aria-label="Move Up"
      >
        <ChevronUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onMoveDown}
        disabled={index === total - 1}
        className="p-1 rounded bg-secondary/60 text-foreground hover:bg-secondary disabled:opacity-30 disabled:pointer-events-none border border-border/50"
        aria-label="Move Down"
      >
        <ChevronDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ----------------- AUTO-RESIZING TEXTAREA WITH COUNTER -----------------
function ResizingTextarea({
  value,
  onChange,
  placeholder = "",
  maxLength = 1000
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  maxLength?: number;
}) {
  return (
    <div className="space-y-1">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
        placeholder={placeholder}
        rows={4}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 transition-all leading-relaxed"
      />
      <div className="flex justify-between items-center text-[10px] text-black font-mono">
        <span>Avoid markup - write in plain text.</span>
        <span>{value.length} / {maxLength} characters</span>
      </div>
    </div>
  );
}

// ----------------- REUSABLE ATTACHMENTS LIST MANAGER -----------------
function AttachmentsManager({
  label,
  attachments = [],
  onChange,
  category = ""
}: {
  label: string;
  attachments: Attachment[];
  onChange: (attachments: Attachment[]) => void;
  category?: string;
}) {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    try {
      const assetId = await registerAsset(file, "document", category, "");
      const newAttachment: Attachment = {
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        kind: "PDF",
        url: assetId
      };
      onChange([...attachments, newAttachment]);
      toast.success("Attachment uploaded successfully!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to upload attachment");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = (idxToRemove: number) => {
    onChange(attachments.filter((_, i) => i !== idxToRemove));
  };

  const handleRename = (idx: number, newName: string) => {
    const updated = attachments.map((att, i) => i === idx ? { ...att, name: newName } : att);
    onChange(updated);
  };

  return (
    <div className="p-3 bg-secondary/30 rounded-xl border border-border/60 space-y-3 font-sans text-xs">
<<<<<<< Updated upstream
      <span className="text-[10px] font-bold text-black uppercase tracking-wider block">{label}</span>
=======
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider block">{label}</span>
>>>>>>> Stashed changes

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att, idx) => (
            <div key={att.id} className="flex items-center gap-3 p-2 bg-card rounded-lg border border-border">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <FileText className="h-4 w-4 text-black shrink-0" />
                <div className="min-w-0 flex-1 space-y-1">
                  <input
                    type="text"
                    value={att.name}
                    onChange={(e) => handleRename(idx, e.target.value)}
                    className="w-full bg-transparent border-b border-transparent hover:border-border focus:border-teal-500 px-1 py-0.5 outline-none font-bold text-xs"
                  />
                  <div className="text-[9px] text-black font-mono truncate">{att.url} ({att.size})</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-1 rounded text-black hover:text-black shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-secondary text-foreground text-4xs font-bold uppercase tracking-wider transition cursor-pointer select-none">
          <Upload className="h-3.5 w-3.5 text-black" />
          {loading ? "Uploading..." : "Attach Document (PDF)"}
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="application/pdf"
            onChange={handleFileChange}
            disabled={loading}
          />
        </label>
      </div>
    </div>
  );
}

// ----------------- PAGE HERO CONFIGURATION EDITOR -----------------
function PageHeroEditor({
  settingsKey,
  label
}: {
  settingsKey: "researchHero" | "publicationsHero" | "trainingHero" | "academicHero" | "peopleHero" | "galleryHero" | "awardsHero" | "collaborationsHero" | "contactHero";
  label: string;
}) {
  const settings = useSiteSettings();
  const [isOpen, setIsOpen] = useState(false);

  const defaultVal = DEFAULT_SETTINGS[settingsKey] || {
    title: "",
    subtitle: "",
    description: "",
    mediaType: "none",
    mediaUrl: "",
    mediaPosition: "background",
    overlayOpacity: 60
  };
  const heroConfig = settings[settingsKey] || defaultVal;

  const handleUpdate = (updated: Partial<PageHeroConfig>) => {
    saveSettings({
      ...settings,
      [settingsKey]: {
        ...heroConfig,
        ...updated
      }
    });
  };

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm transition-all duration-300 mb-6">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-secondary/15 hover:bg-secondary/35 transition font-sans cursor-pointer select-none text-left"
      >
        <div className="flex items-center gap-2.5">
          <div>
            <h4 className="text-xs font-extrabold text-foreground uppercase tracking-wider">{label} Banner Configuration</h4>
            <p className="text-[10px] text-black mt-0.5 font-normal normal-case">Customize title, subtitle, media, position, and overlay opacity</p>
          </div>
        </div>
        <div>
          {isOpen ? <ChevronUp className="h-4 w-4 text-black" /> : <ChevronDown className="h-4 w-4 text-black" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 border-t border-border/60 space-y-4 font-sans text-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Title</label>
              <input
                type="text"
                value={heroConfig.title || ""}
                onChange={(e) => handleUpdate({ title: e.target.value })}
                placeholder="Enter page title..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 transition-all font-semibold"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Subtitle</label>
              <input
                type="text"
                value={heroConfig.subtitle || ""}
                onChange={(e) => handleUpdate({ subtitle: e.target.value })}
                placeholder="Enter page subtitle..."
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 transition-all font-semibold"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Description</label>
            <ResizingTextarea
              value={heroConfig.description || ""}
              onChange={(val) => handleUpdate({ description: val })}
              placeholder="Enter page description text..."
              maxLength={500}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Media Type</label>
              <select
                value={heroConfig.mediaType || "none"}
                onChange={(e) => handleUpdate({ mediaType: e.target.value as any })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 transition-all cursor-pointer font-bold"
              >
                <option value="none">No Media (Solid Color / Banner)</option>
                <option value="image">Background Image</option>
                <option value="video">Background Video</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Media Position</label>
              <select
                value={heroConfig.mediaPosition || "background"}
                onChange={(e) => handleUpdate({ mediaPosition: e.target.value as any })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 transition-all cursor-pointer font-bold"
              >
                <option value="background">Background (Overlay Text)</option>
                <option value="left">Left Column (Side-by-side)</option>
                <option value="right">Right Column (Side-by-side)</option>
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Overlay Opacity</label>
                <span className="text-[10px] font-mono font-bold text-black">{heroConfig.overlayOpacity ?? 60}%</span>
              </div>
              <div className="flex items-center gap-2 py-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={heroConfig.overlayOpacity ?? 60}
                  onChange={(e) => handleUpdate({ overlayOpacity: parseInt(e.target.value, 10) })}
                  className="w-full h-1.5 bg-secondary rounded-lg appearance-none cursor-pointer accent-teal-500"
                />
              </div>
            </div>
          </div>

          {(heroConfig.mediaType === "image" || heroConfig.mediaType === "video") && (
            <div className="pt-2">
              <AssetUploadInput
                label={heroConfig.mediaType === "image" ? "Hero Banner Image" : "Hero Banner Video"}
                value={heroConfig.mediaUrl || ""}
                type={heroConfig.mediaType}
                onChange={(val) => handleUpdate({ mediaUrl: val })}
                category={`${settingsKey}-hero`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ----------------- MY ACCOUNT (self-service email + password) -----------------
function AccountManager({
  currentUser,
  onUpdated,
}: {
  currentUser: any;
  onUpdated: (user: any) => void;
}) {
  const savedPwd = typeof window !== "undefined" ? localStorage.getItem("aazhi_admin_current_password") || "" : "";
  const [email, setEmail] = useState<string>(currentUser?.email || "");
<<<<<<< Updated upstream
  const [emailPassword, setEmailPassword] = useState(savedPwd);
  const [showEmailPassword, setShowEmailPassword] = useState(true);
=======
  const [emailPassword, setEmailPassword] = useState("");
>>>>>>> Stashed changes
  const [savingEmail, setSavingEmail] = useState(false);

  const [currentPassword, setCurrentPassword] = useState(savedPwd);
  const [showCurrentPassword, setShowCurrentPassword] = useState(true);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setEmail(currentUser?.email || "");
  }, [currentUser?.email]);

  const inputClass =
    "w-full rounded-xl border border-[#D6CFD1] bg-[#F5F3F4]/80 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-black outline-none focus:border-[#561C24] focus:bg-white focus:ring-2 focus:ring-[#561C24]/15 transition font-sans";
  const labelClass =
    "text-[11px] font-semibold uppercase tracking-[0.08em] text-[#111111] block mb-1.5";
  const buttonClass =
    "inline-flex items-center gap-1.5 rounded-lg bg-[#561C24] hover:bg-[#6D2932] active:bg-[#3F1218] text-white text-xs font-bold uppercase tracking-wider px-4 py-2 transition disabled:opacity-40 cursor-pointer";
  const discardButtonClass =
    "inline-flex items-center gap-1.5 rounded-lg border border-[#D6CFD1] bg-white hover:bg-[#F5F3F4] text-[#111111] text-xs font-semibold px-4 py-2 transition cursor-pointer";

  const handleEmailSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextEmail = email.trim();
    if (!nextEmail) {
      toast.error("Email cannot be empty.");
      return;
    }
    setSavingEmail(true);
    const { data, error } = await apiFetch<{ user?: any }>("/api/auth/change-email", {
      method: "POST",
      body: JSON.stringify({ new_email: nextEmail, current_password: emailPassword }),
    });
    setSavingEmail(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Email updated successfully.");
    if (typeof window !== "undefined" && emailPassword) {
      localStorage.setItem("aazhi_admin_current_password", emailPassword);
      setCurrentPassword(emailPassword);
    }
    if (data?.user) onUpdated(data.user);
    writeAuditLog("Update Account Email", "auth", currentUser?.id || nextEmail, `Changed own login email to ${nextEmail}`);
  };

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match.");
      return;
    }
    setSavingPassword(true);
    const { error } = await apiFetch("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    });
    setSavingPassword(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Password updated successfully.");
    if (typeof window !== "undefined") {
      localStorage.setItem("aazhi_admin_current_password", newPassword);
    }
    setCurrentPassword(newPassword);
    setEmailPassword(newPassword);
    setNewPassword("");
    setConfirmPassword("");
    writeAuditLog("Update Account Password", "auth", currentUser?.id || "self", "Changed own account password");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">My Account</h1>
        <p className="text-xs text-black mt-1">
          Update your own login email and password. Signed in as{" "}
          <span className="font-semibold text-[#111111]">{currentUser?.email}</span>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Change Email */}
        <form onSubmit={handleEmailSave} className="rounded-xl border border-[#E6E0E2] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6E0E2] pb-3.5">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#561C24]" />
              <h2 className="text-sm font-bold text-[#111111]">Change Email</h2>
            </div>
          </div>
          <div>
            <label className={labelClass}>Email Address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={savingEmail} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Current Password</label>
<<<<<<< Updated upstream
            <div className="relative">
              <input
                type={showEmailPassword ? "text" : "password"}
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                placeholder="Confirm with your current password"
                autoComplete="current-password"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowEmailPassword((prev) => !prev)}
                aria-label={showEmailPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#111111] transition cursor-pointer"
              >
                {showEmailPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
=======
            <input type="password" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} placeholder="Confirm with your current password" autoComplete="current-password" className={inputClass} />
>>>>>>> Stashed changes
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <button type="submit" disabled={savingEmail} className={buttonClass}>
              <Save className="h-3.5 w-3.5" /> {savingEmail ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail(currentUser?.email || "");
                setEmailPassword("");
              }}
              className={discardButtonClass}
            >
              Discard
            </button>
          </div>
        </form>

        {/* Change Password */}
        <form onSubmit={handlePasswordSave} className="rounded-xl border border-[#E6E0E2] bg-white p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#E6E0E2] pb-3.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#561C24]" />
              <h2 className="text-sm font-bold text-[#111111]">Change Password</h2>
            </div>
          </div>
          <div>
            <label className={labelClass}>Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword((prev) => !prev)}
                aria-label={showCurrentPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-black hover:text-[#111111] transition cursor-pointer"
              >
                {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className={labelClass}>New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" required className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Confirm New Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" required className={inputClass} />
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <button type="submit" disabled={savingPassword} className={buttonClass}>
              <Save className="h-3.5 w-3.5" /> {savingPassword ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
              }}
              className={discardButtonClass}
            >
              Discard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ----------------- ADMIN DASHBOARD CONTENT MANAGER -----------------
function Admin() {
  const settings = useSiteSettings();
  const [activeTab, setActiveTab] = useState<string>("home");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [activeSubTabPub, setActiveSubTabPub] = useState<"catalog" | "groups" | "items" | "hero">("catalog");
  const [pubSearch, setPubSearch] = useState("");
  const [pubSubtypeFilter, setPubSubtypeFilter] = useState<"All" | "Journal" | "Conference" | "Book" | "Internship">("All");
  const [pubSortOrder, setPubSortOrder] = useState<"newest" | "oldest">("newest");
  const [pubPage, setPubPage] = useState(1);
  const [pubToDelete, setPubToDelete] = useState<{ id: string; title: string } | null>(null);
  const [selectedPubGroup, setSelectedPubGroup] = useState<string>("pcg-1");

  const [forensicMetrics, setForensicMetrics] = useState<any>(null);
  const [simulationRunning, setSimulationRunning] = useState<boolean>(false);
  const [simulationResults, setSimulationResults] = useState<any>(null);
  const [publishingToBackend, setPublishingToBackend] = useState(false);

  // Authentication & Authorization states
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // User Management CRUD states
  const [userList, setUserList] = useState<any[]>([]);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUserItem] = useState<any | null>(null);
  const [userNameInput, setUserNameInput] = useState("");
  const [userEmailInput, setUserEmailInput] = useState("");
  const [userRoleInput, setUserRoleInput] = useState<"super_admin" | "editor" | "viewer">("editor");
  const [userStatusInput, setUserStatusInput] = useState<"active" | "inactive">("active");
  const [addingUser, setAddingUser] = useState(false);

  // Audit Logs states
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [searchLogQuery, setSearchLogQuery] = useState("");
  const [sortLogOrder, setSortLogOrder] = useState<"desc" | "asc">("desc");

  const refreshForensicMetrics = async () => {
    if (typeof window !== "undefined" && (window as any).getForensicStorageMetrics) {
      const m = await (window as any).getForensicStorageMetrics();
      setForensicMetrics(m);
      return m;
    }
    return null;
  };

  const fetchUsersAndLogs = async (role: string) => {
    if (role !== "super_admin") return;
    try {
      const { data: users } = await apiFetch<any[]>("/api/users");
      if (users) setUserList(users);

      const { data: logs } = await apiFetch<any[]>("/api/audit-logs");
      if (logs) setAuditLogs(logs);
    } catch (e) {
      console.warn("Failed to load users or audit logs:", e);
    }
  };

  const handleLogout = () => {
    writeAuditLog("Logout Successful", "auth", currentUser?.auth_user_id || currentUser?.id || "unknown", `User logged out: ${currentUser?.email}`);
    clearAuthToken();
    toast.success("Successfully logged out.");
    window.location.href = "/";
  };

  useEffect(() => {
    refreshForensicMetrics();

    const token = getAuthToken();
    if (!token) {
      setCurrentUser({
        email: "offline@mock.local",
        full_name: "Offline Administrator",
        role: "super_admin",
        status: "active"
      });
      setCheckingAuth(false);
      return;
    }

    const checkAuth = async () => {
      try {
        const { data: user, error } = await apiFetch<AuthUser>("/api/auth/me");
        if (error || !user) {
          clearAuthToken();
          window.location.href = "/";
          return;
        }
        if (user.status !== "active") {
          clearAuthToken();
          window.location.href = "/access-denied?reason=disabled";
          return;
        }
        setCurrentUser(user);
        await fetchUsersAndLogs(user.role);
      } catch {
        window.location.href = "/";
      } finally {
        setCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  // Load all repository academic records reactive hooks
  const repoRecords = useRecords();

  // Load datasets lists from reactive hooks
  const focusCards = useDatasetRecords("home-research-focus", DATA_SEEDS["home-research-focus"]);
  const homeFacts = useDatasetRecords("home-facts", DATA_SEEDS["home-facts"]);
  const sortedHomeFacts = useMemo(() => {
    return [...homeFacts].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [homeFacts]);
  const metrics = useDatasetRecords("home-highlights", DATA_SEEDS["home-highlights"]);
  const quickAccess = useDatasetRecords("home-quick-access", DATA_SEEDS["home-quick-access"]);
  const rawEquipment = useDatasetRecords("research-equipment", DATA_SEEDS["research-equipment"]);
  const equipment = useMemo(() => {
    return [...rawEquipment].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawEquipment]);

  const rawFacilities = useDatasetRecords("research-facilities", DATA_SEEDS["research-facilities"]);
  const facilities = useMemo(() => {
    return [...rawFacilities].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  }, [rawFacilities]);
  const projects = useDatasetRecords("research-projects", DATA_SEEDS["research-projects"]);
  const fieldActivities = useDatasetRecords("research-activities", DATA_SEEDS["research-activities"]);
  const discussions = useDatasetRecords("research-discussions", DATA_SEEDS["research-discussions"]);
  const members = useDatasetRecords("people-members", DATA_SEEDS["people-members"]);
  const internships = useDatasetRecords("people-internships", DATA_SEEDS["people-internships"]);
  const mous = useDatasetRecords("collaborations-mous", DATA_SEEDS["collaborations-mous"]);
  const partners = useDatasetRecords("collaborations-institutions", DATA_SEEDS["collaborations-institutions"]);
  const consultancy = useDatasetRecords("collaborations-activities", DATA_SEEDS["collaborations-activities"]);
  const gallery = useDatasetRecords("gallery-records", DATA_SEEDS["gallery-records"]);
  const gallerySections = useDatasetRecords("gallery-sections", DATA_SEEDS["gallery-sections"]);
  const carouselGroups = useDatasetRecords("publication-carousel-groups", DATA_SEEDS["publication-carousel-groups"]);
  const carouselItems = useDatasetRecords("publication-carousel-items", DATA_SEEDS["publication-carousel-items"]);
  const trainingImgCoord = useDatasetRecords("training-img-coord", DATA_SEEDS["training-img-coord"]);
  const trainingImgPdp = useDatasetRecords("training-img-pdp", DATA_SEEDS["training-img-pdp"]);
  const trainingImgItec = useDatasetRecords("training-img-itec", DATA_SEEDS["training-img-itec"]);
  const trainingImgHost = useDatasetRecords("training-img-host", DATA_SEEDS["training-img-host"]);
  const trainingImgInternship = useDatasetRecords("training-img-internship", DATA_SEEDS["training-img-internship"]);
  const researchCarousel = useDatasetRecords("research-carousel", DATA_SEEDS["research-carousel"]);
  const researchCarouselSorted = [...researchCarousel].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  const academicCarousel = useDatasetRecords("academic-carousel", DATA_SEEDS["academic-carousel"]);
  const academicCarouselSorted = [...academicCarousel].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
  const academicResponsibilities = useDatasetRecords("academic-responsibilities", []) as any[];

  // Local config state for awards carousels
  const [carouselConfig, setCarouselConfigState] = useState(getCarouselConfig());

  // Edit modals state
  const [editingItem, setEditingItem] = useState<{ key: string; isNew: boolean; index?: number; data: any } | null>(null);
  const [deletingFacility, setDeletingFacility] = useState<any>(null);
  const [targetMoveCategory, setTargetMoveCategory] = useState<string>("");
  const [deletingSection, setDeletingSection] = useState<any>(null);
  const [selectedAdminSection, setSelectedAdminSection] = useState("imported-gallery");

  // Sidebar list mapping
  const SIDEBAR_ITEMS = [
    { id: "home", label: "Home", icon: LayoutDashboard },
    { id: "research", label: "Research", icon: FolderGit2 },
    { id: "publications", label: "Publications", icon: BookOpen },
    { id: "awards", label: "Awards & Recognition", icon: Award },
    { id: "training", label: "Technical Training", icon: GraduationCap },
    { id: "activities", label: "Academic Roles & Activities", icon: FileText },
    { id: "collaborations", label: "Collaborations & Consultancy", icon: Network },
    { id: "people", label: "People", icon: Users },
    { id: "gallery", label: "Photo Gallery", icon: ImageIcon },
    { id: "contact", label: "Contact Details", icon: MapPin },
    { id: "footer", label: "Footer Settings", icon: FileText },
    { id: "backup", label: "Settings & Backup", icon: SettingsIcon }
  ];

  // Backup file import handler
  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = event.target?.result as string;
        importSiteBackup(json);
        toast.success("Website backup restored successfully! Reloading...");
        setTimeout(() => window.location.reload(), 1200);
      } catch (err: any) {
        toast.error("Failed to restore backup: File format invalid.");
      }
    };
    reader.readAsText(file);
  };

  const handlePublishAllToBackend = async () => {
    setPublishingToBackend(true);
    try {
      const result = await publishAllToBackend();
      toast.success(`Published ${result.published} dataset groups to Supabase backend. Other devices will see the changes on their next refresh.`);
    } catch (err: any) {
      const msg = String(err?.message || err);
      if (/not authenticated|could not validate|credentials|401|403/i.test(msg)) {
        toast.error("Your login session has expired. Please log out, log in again, then click Publish Now.");
      } else {
        toast.error(`Publish failed: ${msg}`);
      }
    } finally {
      setPublishingToBackend(false);
    }
  };

  // Generic Move List Item Helper
  const handleMoveItem = (key: string, list: any[], index: number, direction: "up" | "down") => {
    const updated = [...list];
    if (direction === "up" && index > 0) {
      const temp = updated[index];
      updated[index] = updated[index - 1];
      updated[index - 1] = temp;
    } else if (direction === "down" && index < updated.length - 1) {
      const temp = updated[index];
      updated[index] = updated[index + 1];
      updated[index + 1] = temp;
    }
    // Update display orders
    const ordered = updated.map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
    saveDatasetRecords(key, ordered);
    toast.success("Item display order updated successfully.");
  };

  // Swap within filtered list in people-members dataset
  const handleMoveMember = (id: string, direction: "up" | "down", filteredList: any[]) => {
    const listIndex = filteredList.findIndex(m => m.id === id);
    if (listIndex === -1) return;

    let swapWithId = "";
    if (direction === "up" && listIndex > 0) {
      swapWithId = filteredList[listIndex - 1].id;
    } else if (direction === "down" && listIndex < filteredList.length - 1) {
      swapWithId = filteredList[listIndex + 1].id;
    }

    if (!swapWithId) return;

    const updated = [...members];
    const idxA = updated.findIndex(m => m.id === id);
    const idxB = updated.findIndex(m => m.id === swapWithId);
    if (idxA !== -1 && idxB !== -1) {
      const temp = updated[idxA];
      updated[idxA] = updated[idxB];
      updated[idxB] = temp;
      const ordered = updated.map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
      saveDatasetRecords("people-members", ordered);
      toast.success("Item display order updated successfully.");
    }
  };

  const toggleMemberStatus = (id: string, newStatus: "active" | "past-contributor") => {
    const updated = members.map(m => m.id === id ? { ...m, status: newStatus } : m);
    saveDatasetRecords("people-members", updated);
    toast.success("Status updated successfully.");
  };

  const toggleInternStatus = (id: string, newStatus: "active" | "past-contributor") => {
    const updated = internships.map(i => i.id === id ? { ...i, status: newStatus } : i);
    saveDatasetRecords("people-internships", updated);
    toast.success("Internship status updated successfully.");
  };

  const handleMoveGalleryRecord = (id: string, direction: "up" | "down", sectionId: string) => {
    const sectionRecs = gallery
      .filter(r => r.sectionId === sectionId)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    const listIndex = sectionRecs.findIndex(r => r.id === id);
    if (listIndex === -1) return;

    let swapWithId = "";
    if (direction === "up" && listIndex > 0) {
      swapWithId = sectionRecs[listIndex - 1].id;
    } else if (direction === "down" && listIndex < sectionRecs.length - 1) {
      swapWithId = sectionRecs[listIndex + 1].id;
    }

    if (!swapWithId) return;

    const idxA = gallery.findIndex(r => r.id === id);
    const idxB = gallery.findIndex(r => r.id === swapWithId);
    if (idxA !== -1 && idxB !== -1) {
      const updated = [...gallery];
      const tempOrder = updated[idxA].displayOrder || 0;
      updated[idxA].displayOrder = updated[idxB].displayOrder || 0;
      updated[idxB].displayOrder = tempOrder || 1;

      if (updated[idxA].displayOrder === updated[idxB].displayOrder) {
        const temp = updated[idxA];
        updated[idxA] = updated[idxB];
        updated[idxB] = temp;
        let secOrder = 1;
        updated.forEach(item => {
          if (item.sectionId === sectionId) {
            item.displayOrder = secOrder++;
          }
        });
      }
      saveDatasetRecords("gallery-records", updated);
      toast.success("Gallery record display order updated.");
    }
  };

  // Swap within filtered list in award-banners carouselConfig
  const handleMoveAwardCarouselItem = (id: string, direction: "up" | "down", category: "faculty" | "student") => {
    const fullList = [...(carouselConfig["award"] || [])];
    const subset = fullList.filter(item => (item.category || "faculty") === category);
    const idx = subset.findIndex(item => item.id === id);
    if (idx === -1) return;

    let swapWithId = "";
    if (direction === "up" && idx > 0) {
      swapWithId = subset[idx - 1].id;
    } else if (direction === "down" && idx < subset.length - 1) {
      swapWithId = subset[idx + 1].id;
    }

    if (!swapWithId) return;

    const idxA = fullList.findIndex(item => item.id === id);
    const idxB = fullList.findIndex(item => item.id === swapWithId);
    if (idxA !== -1 && idxB !== -1) {
      const temp = fullList[idxA];
      fullList[idxA] = fullList[idxB];
      fullList[idxB] = temp;
      const updatedList = fullList.map((item, index) => ({ ...item, order: index + 1 }));
      const updatedConfig = { ...carouselConfig, award: updatedList };
      setCarouselConfigState(updatedConfig);
      saveCarouselConfig(updatedConfig);
      toast.success("Showcase order updated.");
    }
  };

  // Swap within filtered list in research-projects dataset
  const handleMoveProject = (id: string, direction: "up" | "down", filteredList: any[]) => {
    const listIndex = filteredList.findIndex(p => p.id === id);
    if (listIndex === -1) return;

    let swapWithId = "";
    if (direction === "up" && listIndex > 0) {
      swapWithId = filteredList[listIndex - 1].id;
    } else if (direction === "down" && listIndex < filteredList.length - 1) {
      swapWithId = filteredList[listIndex + 1].id;
    }

    if (!swapWithId) return;

    const updated = [...projects];
    const idxA = updated.findIndex(p => p.id === id);
    const idxB = updated.findIndex(p => p.id === swapWithId);
    if (idxA !== -1 && idxB !== -1) {
      const temp = updated[idxA];
      updated[idxA] = updated[idxB];
      updated[idxB] = temp;
      const ordered = updated.map((item, idx) => ({ ...item, displayOrder: idx + 1 }));
      saveDatasetRecords("research-projects", ordered);
      toast.success("Project display order updated successfully.");
    }
  };

  // Close modals listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setEditingItem(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F8] text-[#111111] font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#561C24] border-t-transparent" />
          <p className="text-xs text-black uppercase tracking-widest font-mono">Loading ARL Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F8] text-[#111111] flex flex-col">

      {/* Unified Top Header Bar */}
      <header className="sticky top-0 z-30 flex items-center bg-white border-b border-[#E6E0E2] h-16 shrink-0">
        {/* Left Brand Block (matches sidebar width on desktop) */}
        <div className="w-64 px-5 h-full flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-extrabold text-sm uppercase tracking-tight text-[#111111]">Content Manager</h2>
            <p className="text-[11px] font-medium text-[#561C24] mt-0.5">Aazhi Research Laboratory</p>
          </div>
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-1.5 rounded-lg border border-[#D6CFD1] text-[#111111] hover:bg-[#F5F3F4] transition"
            aria-label="Toggle menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Right Header Controls */}
        <div className="flex-1 px-6 md:px-8 flex items-center justify-end gap-4 min-w-0">
          <div className="flex items-center gap-2.5 ml-auto">
            <div className="relative hidden md:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black" />
              <input
                type="search"
                placeholder="Search"
                aria-label="Search CMS"
                className="w-44 rounded-full border border-[#D6CFD1] bg-white py-1.5 pl-8 pr-3 text-xs text-[#111111] placeholder:text-black outline-none focus:border-[#561C24] transition"
              />
            </div>

            <button
              type="button"
              onClick={() => setActiveTab("logs")}
              aria-label="Notifications & Audit Logs"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#E6E0E2] bg-white text-black hover:text-[#561C24] transition cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5" />
            </button>

            {currentUser && (() => {
              const displayName = settings.heroName || (typeof settings.heroTitle === "object" ? settings.heroTitle?.en : settings.heroTitle) || currentUser.full_name || "Admin";
              return (
                <div className="flex items-center gap-2.5 bg-white border border-[#E6E0E2] px-3 py-1 rounded-full select-none">
                  <div className="h-7 w-7 rounded-full bg-[#561C24] text-white flex items-center justify-center font-bold text-[11px] shrink-0">
                    {displayName.split(' ').filter(Boolean).map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || "A"}
                  </div>
                  <div className="text-left leading-tight hidden sm:block">
                    <div className="text-xs font-bold text-[#111111]">{displayName}</div>
                    <div className="text-[10px] text-black font-medium">{currentUser.role === 'super_admin' ? 'Admin' : currentUser.role === 'editor' ? 'Editor' : 'Viewer'}</div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1 rounded-full hover:bg-[#F5F3F4] text-black hover:text-[#561C24] transition ml-0.5 cursor-pointer"
                    title="Log Out"
                    aria-label="Log Out"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })()}
          </div>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar Panel Navigation */}
        <aside className={`fixed inset-y-0 left-0 w-64 bg-white border-r border-[#E6E0E2] flex flex-col z-40 transition-transform duration-300 md:translate-x-0 md:sticky md:top-16 md:h-[calc(100vh-4rem)] ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"
          }`}>
          <div className="md:hidden px-5 py-4 border-b border-[#E6E0E2] flex items-center justify-between shrink-0">
<<<<<<< Updated upstream
            <div className="flex items-center gap-2.5 min-w-0">
              {settings.adminHeaderLogo && (
                <img
                  src={resolveAssetUrl(settings.adminHeaderLogo)}
                  alt={settings.adminHeaderTitle || "Admin Header Logo"}
                  className="h-8 w-8 rounded-lg object-contain shrink-0"
                />
              )}
              <div className="min-w-0">
                <h2 className="font-extrabold text-sm uppercase tracking-tight text-[#111111] truncate">{settings.adminHeaderTitle || "Content Manager"}</h2>
                <p className="text-[11px] font-medium text-[#561C24] mt-0.5 truncate">{settings.adminHeaderSubtitle || "Aazhi Research Laboratory"}</p>
              </div>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 rounded hover:bg-[#F5F3F4] text-black hover:text-[#111111]"
=======
            <div>
              <h2 className="font-extrabold text-sm uppercase tracking-tight text-[#111111]">Content Manager</h2>
              <p className="text-[11px] font-medium text-[#561C24] mt-0.5">Aazhi Research Laboratory</p>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 rounded hover:bg-[#F5F3F4] text-[#5C5557] hover:text-[#111111]"
>>>>>>> Stashed changes
              aria-label="Close menu"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
            {SIDEBAR_ITEMS.concat([
              { id: "account", label: "My Account", icon: ShieldCheck },
              { id: "users", label: "User Management", icon: Users },
              { id: "logs", label: "Audit Logs", icon: FileSpreadsheet }
            ]).filter(item => {
              if (item.id === "users" || item.id === "logs") {
                return currentUser?.role === "super_admin";
              }
              return true;
            }).map(item => (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-[13px] font-semibold transition text-left cursor-pointer ${activeTab === item.id
                    ? "bg-[#561C24] text-white shadow-xs"
                    : "text-[#111111] hover:bg-[#F5F3F4] hover:text-[#561C24]"
                  }`}
              >
<<<<<<< Updated upstream
                <item.icon className={`h-4 w-4 shrink-0 ${activeTab === item.id ? "text-white" : "text-black"}`} />
=======
                <item.icon className={`h-4 w-4 shrink-0 ${activeTab === item.id ? "text-white" : "text-[#5C5557]"}`} />
>>>>>>> Stashed changes
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-[#E6E0E2] shrink-0">
            <Link
              to="/"
              className="flex items-center justify-center gap-2 w-full rounded-lg border border-[#D6CFD1] bg-white px-3 py-2 text-xs font-semibold text-[#561C24] hover:bg-[#FAF5F2] transition"
            >
              <Globe className="h-3.5 w-3.5" />
              View Public Website
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {/* Dark overlay backdrop for mobile sidebar toggle */}
        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-20 md:hidden"
          />
        )}

        {/* Right Main Content Scroll Area */}
        <main className="flex-1 overflow-y-auto px-6 md:px-8 py-6 space-y-6 max-w-6xl mx-auto w-full">

          {/* ==================== MY ACCOUNT ==================== */}
          {activeTab === "account" && (
            <AccountManager currentUser={currentUser} onUpdated={setCurrentUser} />
          )}

          {/* ==================== HOME MANAGER ==================== */}
          {activeTab === "home" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Home Page Content Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Customize branding, about sections, facts, titles, background images, quick accesses, and counters on the home screen.
                </p>
              </div>

              {/* 1. Logo Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Website Branding Logos</h3>
                <div className="grid gap-6 sm:grid-cols-2">
                  {/* Navbar Left Corner Photo & Title */}
                  <div className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3 sm:col-span-2">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Navbar Left Corner (Photo &amp; Title)</span>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Navbar Left Corner (Photo &amp; Title)</span>
>>>>>>> Stashed changes
                    <div className="grid gap-4 sm:grid-cols-2 items-start">
                      <AssetUploadInput
                        label="Navbar Left Corner Photo"
                        value={settings.navCornerLogo || ""}
                        type="image"
                        onChange={(val) => saveSettings({ ...settings, navCornerLogo: val })}
                        category="branding"
                      />
                      <div className="space-y-3">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-4xs font-bold text-black uppercase">Navbar Left Corner Title</span>
=======
                          <span className="text-4xs font-bold text-text-muted uppercase">Navbar Left Corner Title</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={settings.navCornerTitle || ""}
                            onChange={(e) => saveSettings({ ...settings, navCornerTitle: e.target.value })}
                            placeholder="e.g., NITTTR"
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-4xs font-bold text-black uppercase">Navbar Left Corner Sub-Text</span>
=======
                          <span className="text-4xs font-bold text-text-muted uppercase">Navbar Left Corner Sub-Text</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={settings.navCornerSubtitle || ""}
                            onChange={(e) => saveSettings({ ...settings, navCornerSubtitle: e.target.value })}
                            placeholder="e.g., Aazhi Research Lab"
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* Left Logo (NITTTR) */}
                  <div className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Left Logo (NITTTR Logo)</span>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Left Logo (NITTTR Logo)</span>
>>>>>>> Stashed changes
                    <AssetUploadInput
                      label="Left Logo File"
                      value={settings.institutionLogo || ""}
                      type="image"
                      onChange={(val) => saveSettings({ ...settings, institutionLogo: val })}
                      category="branding"
                    />
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Left Logo Alt Text</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Left Logo Alt Text</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.institutionLogoAlt || ""}
                        onChange={(e) => saveSettings({ ...settings, institutionLogoAlt: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        placeholder="e.g. NITTTR Chennai Logo"
                      />
                    </label>
                  </div>

                  {/* Right Logo (Website / ARL) */}
                  <div className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Right Logo (Website / ARL Logo)</span>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Right Logo (Website / ARL Logo)</span>
>>>>>>> Stashed changes
                    <AssetUploadInput
                      label="Right Logo File"
                      value={settings.websiteLogo || ""}
                      type="image"
                      onChange={(val) => saveSettings({ ...settings, websiteLogo: val })}
                      category="branding"
                    />
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Right Logo Alt Text</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Right Logo Alt Text</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.websiteLogoAlt || ""}
                        onChange={(e) => saveSettings({ ...settings, websiteLogoAlt: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        placeholder="e.g. ARL Website Logo"
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* 2. Hero Section Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Hero Section Settings</h3>
                <div className="space-y-4">
                  {/* Name / Designation / Department / Institution */}
                  <div className="p-4 rounded-xl border border-border bg-secondary/10 space-y-3">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Title Settings</span>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="text-[9px] font-bold text-black uppercase">Name</span>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-wider block">Hero Title Settings</span>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="text-[9px] font-bold text-text-muted uppercase">Name</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={
                            settings.heroName
                            || (typeof settings.heroTitle === "object" ? settings.heroTitle.en || "" : settings.heroTitle || "")
                          }
                          onChange={(e) => saveSettings({ ...settings, heroName: e.target.value })}
                          placeholder="e.g. Dr. S. Sakthivel Murugan"
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[9px] font-bold text-black uppercase">Designation</span>
=======
                        <span className="text-[9px] font-bold text-text-muted uppercase">Designation</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={settings.heroDesignation || ""}
                          onChange={(e) => saveSettings({ ...settings, heroDesignation: e.target.value })}
                          placeholder="e.g. Professor"
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[9px] font-bold text-black uppercase">Department</span>
=======
                        <span className="text-[9px] font-bold text-text-muted uppercase">Department</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={settings.heroDepartment || ""}
                          onChange={(e) => saveSettings({ ...settings, heroDepartment: e.target.value })}
                          placeholder="e.g. Department of Electronics and Communication Engineering"
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[9px] font-bold text-black uppercase">Institution</span>
=======
                        <span className="text-[9px] font-bold text-text-muted uppercase">Institution</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={settings.heroInstitution || ""}
                          onChange={(e) => saveSettings({ ...settings, heroInstitution: e.target.value })}
                          placeholder="e.g. NITTTR Chennai"
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                    </div>
                  </div>

<<<<<<< Updated upstream
                  {/* Description Settings */}
                  <div className="p-4 rounded-xl border border-border bg-secondary/10 space-y-3">
                    <span className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Description Settings</span>
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="text-[9px] font-bold text-black uppercase">Hero Description</span>
=======
                  {/* Subtitle & Description Settings */}
                  <div className="p-4 rounded-xl border border-border bg-secondary/10 space-y-3">
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-wider block">Hero Subtitle & Description Settings</span>
                    <div className="space-y-3">
                      <label className="block space-y-1">
                        <span className="text-[9px] font-bold text-text-muted uppercase">Hero Subtitle</span>
                        <ResizingTextarea
                          value={settings.heroSubtitle || ""}
                          onChange={(val) => {
                            saveSettings({ ...settings, heroSubtitle: val });
                          }}
                          maxLength={1000}
                          placeholder="Line 1: Aazhi Research Laboratory...\nLine 2: A Pioneering Center..."
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[9px] font-bold text-text-muted uppercase">Hero Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={typeof settings.heroDescription === "string" ? settings.heroDescription : (settings.heroDescription?.en || "")}
                          onChange={(val) => {
                            saveSettings({ ...settings, heroDescription: val });
                          }}
                          maxLength={1000}
                          placeholder="The Aazhi Research Laboratory (ARL) at NITTTR Chennai..."
                        />
                      </label>
                    </div>
                  </div>

                  {/* Hero Profile Photo */}
                  <div className="p-4 rounded-xl border border-border bg-secondary/10 space-y-3">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase tracking-wider block">Hero Profile Photo</span>
                    <p className="text-[9px] text-black">Optional photo shown below the hero description on the homepage.</p>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-wider block">Hero Profile Photo</span>
                    <p className="text-[9px] text-text-muted">Optional photo shown below the hero description on the homepage.</p>
>>>>>>> Stashed changes
                    <AssetUploadInput
                      label="Profile Photo File"
                      value={settings.heroPhoto || ""}
                      type="image"
                      onChange={(val) => saveSettings({ ...settings, heroPhoto: val })}
                      category="hero"
                    />
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[9px] font-bold text-black uppercase">Photo Alt Text</span>
=======
                      <span className="text-[9px] font-bold text-text-muted uppercase">Photo Alt Text</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.heroPhotoAlt || ""}
                        onChange={(e) => saveSettings({ ...settings, heroPhotoAlt: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        placeholder="e.g. Dr. S. Sakthivel Murugan"
                      />
                    </label>
                  </div>

                  {/* Hero Background Media Manager */}
                  <div className="p-4 rounded-xl border border-border bg-secondary/10 space-y-3">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase tracking-wider block">Media Background Type</span>
=======
                    <span className="text-[10px] font-bold text-teal-500 uppercase tracking-wider block">Media Background Type</span>
>>>>>>> Stashed changes
                    <div className="flex gap-6 mt-1">
                      {(["image", "video", "none"] as const).map((type) => (
                        <label key={type} className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer text-foreground">
                          <input
                            type="radio"
                            name="heroMediaType"
                            checked={(settings.heroMediaType || "none") === type}
                            onChange={() => saveSettings({ ...settings, heroMediaType: type })}
<<<<<<< Updated upstream
                            className="text-black focus:ring-teal-500"
=======
                            className="text-teal-500 focus:ring-teal-500"
>>>>>>> Stashed changes
                          />
                          <span className="capitalize">{type === "none" ? "No Media (Placeholder)" : type}</span>
                        </label>
                      ))}
                    </div>
                    {settings.heroMediaType === "image" && (
                      <AssetUploadInput
                        label="Hero Background Image"
                        value={settings.heroBgImage || ""}
                        type="image"
                        onChange={(val) => saveSettings({ ...settings, heroBgImage: val })}
                        category="home"
                      />
                    )}
                    {settings.heroMediaType === "video" && (
                      <AssetUploadInput
                        label="Hero Background Video"
                        value={settings.heroBgVideo || ""}
                        type="video"
                        onChange={(val) => saveSettings({ ...settings, heroBgVideo: val })}
                        category="home"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Hero Buttons Settings Card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Hero Buttons Settings</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Primary Button Label</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Primary Button Label</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.heroPrimaryBtnText || ""}
                      onChange={(e) => saveSettings({ ...settings, heroPrimaryBtnText: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Primary Button Link Path</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Primary Button Link Path</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.heroPrimaryBtnLink || ""}
                      onChange={(e) => saveSettings({ ...settings, heroPrimaryBtnLink: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Secondary Button Label</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Secondary Button Label</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.heroSecondaryBtnText || ""}
                      onChange={(e) => saveSettings({ ...settings, heroSecondaryBtnText: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Secondary Button Link Path</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Secondary Button Link Path</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.heroSecondaryBtnLink || ""}
                      onChange={(e) => saveSettings({ ...settings, heroSecondaryBtnLink: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                    />
                  </label>
                </div>
              </div>

              {/* 4. Vision & Mission Settings Card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Vision & Mission</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Vision Statement</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Vision Statement</span>
>>>>>>> Stashed changes
                    <ResizingTextarea
                      value={settings.visionText || ""}
                      onChange={(val) => saveSettings({ ...settings, visionText: val })}
                      maxLength={500}
                      placeholder="Laboratory vision..."
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Mission Statement</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Mission Statement</span>
>>>>>>> Stashed changes
                    <ResizingTextarea
                      value={settings.missionText || ""}
                      onChange={(val) => saveSettings({ ...settings, missionText: val })}
                      maxLength={1000}
                      placeholder="Laboratory mission (newlines supported)..."
                    />
                  </label>
                </div>
              </div>

              {/* 6. Research Focus Card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Research Focus Areas</h3>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Focus Card Title / Description</th>
                        <th className="px-4 py-2">Icon</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {focusCards.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>

<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-mono">
                              {item.code || "—"}
                            </td>

                            <td className="px-4 py-3 text-black">{item.organization}</td>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-black">{item.icon}</td>
=======
                            <td className="px-4 py-3 text-text-muted font-mono">
                              {item.code || "—"}
                            </td>

                            <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-teal-500">{item.icon}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={focusCards.length}
                              onMoveUp={() => handleMoveItem("home-research-focus", focusCards, idx, "up")}
                              onMoveDown={() => handleMoveItem("home-research-focus", focusCards, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setEditingItem({ key: "home-research-focus", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                              className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                              className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 7. Homepage Statistic Counters */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Homepage Statistic Counters</h3>
                  <button
                    onClick={() => setEditingItem({ key: "homepageStats", isNew: true, data: { label: "", value: "", description: "", icon: "FileText" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Counter
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Metric Label</th>
                        <th className="px-4 py-2 font-mono">Value</th>
                        <th className="px-4 py-2">Icon</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {(settings.homepageStats || []).map((item, idx) => (
                        <tr key={idx} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold block">{item.label}</span>
<<<<<<< Updated upstream
                            <span className="text-4xs text-black">{item.description}</span>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-black">{item.value}</td>
                          <td className="px-4 py-3 font-mono text-black">{item.icon}</td>
=======
                            <span className="text-4xs text-text-muted">{item.description}</span>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-teal-500">{item.value}</td>
                          <td className="px-4 py-3 font-mono text-text-secondary">{item.icon}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <div className="flex gap-1 justify-center">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  const list = [...(settings.homepageStats || [])];
                                  const temp = list[idx];
                                  list[idx] = list[idx - 1];
                                  list[idx - 1] = temp;
                                  saveSettings({ ...settings, homepageStats: list.map((item, index) => ({ ...item, displayOrder: index + 1 })) });
                                }}
                                className="p-1 rounded bg-secondary/60 disabled:opacity-30 border border-border/50"
                              >
                                <ChevronUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === (settings.homepageStats || []).length - 1}
                                onClick={() => {
                                  const list = [...(settings.homepageStats || [])];
                                  const temp = list[idx];
                                  list[idx] = list[idx + 1];
                                  list[idx + 1] = temp;
                                  saveSettings({ ...settings, homepageStats: list.map((item, index) => ({ ...item, displayOrder: index + 1 })) });
                                }}
                                className="p-1 rounded bg-secondary/60 disabled:opacity-30 border border-border/50"
                              >
                                <ChevronDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "homepageStats", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this stat counter?")) {
                                    const filtered = (settings.homepageStats || []).filter((_, i) => i !== idx);
                                    saveSettings({ ...settings, homepageStats: filtered });
                                    toast.success("Counter removed successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 8. Quick Access Links */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Quick Access Navigation Cards</h3>
                  <button
                    onClick={() => setEditingItem({
                      key: "home-quick-access",
                      isNew: true,
                      data: { label: "", to: "", icon: "Compass", color: "sky", description: "" }
                    })}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#561C24] hover:bg-[#43151B] text-white text-[10px] font-bold uppercase transition select-none cursor-pointer"
                  >
                    <Plus className="h-3 w-3" /> Add Card
<<<<<<< Updated upstream
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Card Label</th>
                        <th className="px-4 py-2">To Path</th>
                        <th className="px-4 py-2">Icon</th>
                        <th className="px-4 py-2">Color</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-24 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {quickAccess.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold">{item.label || item.title}</td>
                          <td className="px-4 py-3 font-mono text-black">{item.to}</td>
                          <td className="px-4 py-3 font-mono text-black">{item.icon}</td>
                          <td className="px-4 py-3 font-semibold text-black">{item.color}</td>
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={quickAccess.length}
                              onMoveUp={() => handleMoveItem("home-quick-access", quickAccess, idx, "up")}
                              onMoveDown={() => handleMoveItem("home-quick-access", quickAccess, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "home-quick-access", isNew: false, index: idx, data: item })}
                                className="p-1 rounded text-black hover:bg-teal-500/10"
                                title="Edit Card"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete the quick access card "${item.label || item.title}"?`)) {
                                    const updated = quickAccess.filter(qa => qa.id !== item.id);
                                    saveDatasetRecords("home-quick-access", updated);
                                    toast.success("Quick Access card deleted successfully.");
                                  }
                                }}
                                className="p-1 rounded text-black hover:bg-red-500/10"
                                title="Delete Card"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dossier Section Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-2">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Dossier Section Settings</h3>
                    <p className="text-[11px] text-black mt-0.5">Manage the Dossier table rows, descriptions, and redirecting links shown on the Home page.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const currentRows: DossierRow[] = settings.dossierRows?.length ? [...settings.dossierRows] : [...DEFAULT_DOSSIER_ROWS];
                      currentRows.push({
                        id: `dossier_${Date.now()}`,
                        heading: "",
                        description: "",
                        links: [],
                      });
                      saveSettings({ ...settings, dossierRows: currentRows });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#561C24] hover:bg-[#3D1218] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Dossier Row
                  </button>
                </div>

                <label className="block space-y-1 max-w-md">
                  <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Dossier Section Heading</span>
                  <input
                    type="text"
                    value={settings.dossierTitle ?? "Dossier"}
                    onChange={(e) => saveSettings({ ...settings, dossierTitle: e.target.value })}
                    placeholder="Dossier"
                    className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                  />
                </label>

                <div className="space-y-4">
                  {(settings.dossierRows?.length ? settings.dossierRows : DEFAULT_DOSSIER_ROWS).map((row, rIdx, allRows) => {
                    const updateRow = (patch: Partial<DossierRow>) => {
                      const next = allRows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const moveRow = (dir: -1 | 1) => {
                      const target = rIdx + dir;
                      if (target < 0 || target >= allRows.length) return;
                      const next = [...allRows];
                      [next[rIdx], next[target]] = [next[target], next[rIdx]];
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const deleteRow = () => {
                      const next = allRows.filter((_, i) => i !== rIdx);
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    return (
                      <div key={row.id || rIdx} className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest font-mono">
                            Row #{rIdx + 1} {row.heading ? `— ${row.heading}` : ""}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={rIdx === 0}
                              onClick={() => moveRow(-1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={rIdx === allRows.length - 1}
                              onClick={() => moveRow(1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={deleteRow}
                              className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-4xs font-bold text-black uppercase">Row Heading (Profile Section)</span>
                            <input
                              type="text"
                              value={row.heading}
                              onChange={(e) => updateRow({ heading: e.target.value })}
                              placeholder="e.g., Full Name"
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                          <label className="block space-y-1 sm:col-span-2">
                            <span className="text-4xs font-bold text-black uppercase">Description (Detailed Information)</span>
                            <textarea
                              rows={2}
                              value={row.description}
                              onChange={(e) => updateRow({ description: e.target.value })}
                              placeholder="Enter detailed information..."
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-4xs font-bold text-black uppercase">Redirecting Links</span>
                            <button
                              type="button"
                              onClick={() => updateRow({ links: [...(row.links || []), { label: "", url: "" }] })}
                              className="inline-flex items-center gap-1 rounded border border-[#561C24] px-2 py-0.5 text-[10px] font-bold text-[#561C24] hover:bg-[#561C24] hover:text-white transition cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add Link
                            </button>
                          </div>
                          {(row.links || []).map((lnk, lIdx) => (
                            <div key={lIdx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center">
                              <input
                                type="text"
                                value={lnk.label}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, label: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Link Label (e.g., Official Website)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <input
                                type="text"
                                value={lnk.url}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, url: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Redirect URL (e.g., /research or https://...)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const nextLinks = row.links.filter((_, i) => i !== lIdx);
                                  updateRow({ links: nextLinks });
                                }}
                                className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                title="Remove Link"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

=======
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Card Label</th>
                        <th className="px-4 py-2">To Path</th>
                        <th className="px-4 py-2">Icon</th>
                        <th className="px-4 py-2">Color</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-24 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {quickAccess.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold">{item.label || item.title}</td>
                          <td className="px-4 py-3 font-mono text-text-muted">{item.to}</td>
                          <td className="px-4 py-3 font-mono text-text-secondary">{item.icon}</td>
                          <td className="px-4 py-3 font-semibold text-teal-500">{item.color}</td>
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={quickAccess.length}
                              onMoveUp={() => handleMoveItem("home-quick-access", quickAccess, idx, "up")}
                              onMoveDown={() => handleMoveItem("home-quick-access", quickAccess, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "home-quick-access", isNew: false, index: idx, data: item })}
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
                                title="Edit Card"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete the quick access card "${item.label || item.title}"?`)) {
                                    const updated = quickAccess.filter(qa => qa.id !== item.id);
                                    saveDatasetRecords("home-quick-access", updated);
                                    toast.success("Quick Access card deleted successfully.");
                                  }
                                }}
                                className="p-1 rounded text-red-500 hover:bg-red-500/10"
                                title="Delete Card"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

>>>>>>> Stashed changes
            </div>
          )}

          {/* ==================== RESEARCH PAGE MANAGER ==================== */}
          {activeTab === "research" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Research Content Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Manage UWARL platform equipment, funded projects accordions, student registries, timelines, and ocean validation field diaries.
                </p>
              </div>

              <PageHeroEditor settingsKey="researchHero" label="Research & Facilities" />

              {/* Facilities Image Carousel */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2 gap-3">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Facilities Image Carousel</h3>
<<<<<<< Updated upstream
                    <p className="text-4xs text-black mt-1">Images shown in the banner carousel below the Research &amp; Facilities hero. If empty, existing facility/equipment images are used.</p>
=======
                    <p className="text-4xs text-text-muted mt-1">Images shown in the banner carousel below the Research &amp; Facilities hero. If empty, existing facility/equipment images are used.</p>
>>>>>>> Stashed changes
                  </div>
                  <button
                    onClick={() => setEditingItem({ key: "research-carousel", isNew: true, data: { image: "", caption: "", displayOrder: researchCarouselSorted.length + 1 } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Image
                  </button>
                </div>
                {researchCarouselSorted.length === 0 ? (
<<<<<<< Updated upstream
                  <p className="text-4xs text-black italic py-2">No carousel images yet. Click 'Add Image' to add one.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                  <p className="text-4xs text-text-muted italic py-2">No carousel images yet. Click 'Add Image' to add one.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                        <tr>
                          <th className="px-4 py-2 w-16">Preview</th>
                          <th className="px-4 py-2">Caption</th>
                          <th className="px-4 py-2 text-center w-28">Reorder</th>
                          <th className="px-4 py-2 w-20 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {researchCarouselSorted.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2">
                              <img src={resolveAssetUrl(item.image)} className="h-9 w-16 rounded object-cover border" alt={item.caption || ""} />
                            </td>
                            <td className="px-4 py-3 font-semibold leading-snug">
<<<<<<< Updated upstream
                              {item.caption || <span className="text-black italic">No caption</span>}
=======
                              {item.caption || <span className="text-text-muted/65 italic">No caption</span>}
>>>>>>> Stashed changes
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={researchCarouselSorted.length}
                                onMoveUp={() => {
                                  if (idx > 0) {
                                    const list = [...researchCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = t;
                                    saveDatasetRecords("research-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                                onMoveDown={() => {
                                  if (idx < researchCarouselSorted.length - 1) {
                                    const list = [...researchCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = t;
                                    saveDatasetRecords("research-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingItem({ key: "research-carousel", isNew: false, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10 cursor-pointer"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm("Remove this carousel image?")) {
                                      saveDatasetRecords("research-carousel", researchCarousel.filter((x) => x.id !== item.id));
                                      toast.success("Image removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black cursor-pointer"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive cursor-pointer"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* About Laboratory Card (shown on the Research & Facilities page) */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">About Laboratory</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">About Section Title</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">About Section Title</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.aboutLabTitle || ""}
                      onChange={(e) => saveSettings({ ...settings, aboutLabTitle: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                      placeholder="e.g. Advancing Deep-Ocean Exploration"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">About Section Description</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">About Section Description</span>
>>>>>>> Stashed changes
                    <ResizingTextarea
                      value={settings.aboutLabDesc || ""}
                      onChange={(val) => saveSettings({ ...settings, aboutLabDesc: val })}
                      maxLength={500}
                      placeholder="About description..."
                    />
                  </label>
                </div>
              </div>

              {/* Key Laboratory Facts Editor (shown on the Research & Facilities page) */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Key Laboratory Facts</h3>
                  <button
                    onClick={() => setEditingItem({ key: "home-facts", isNew: true, data: { title: "", value: "", displayOrder: homeFacts.length + 1, active: true } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Fact
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Fact Title</th>
                        <th className="px-4 py-2">Value</th>
                        <th className="px-4 py-2 text-center w-24">Status</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {sortedHomeFacts.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 font-mono font-bold text-black">{item.value}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-4xs font-bold uppercase ${item.active ? 'bg-teal-500/10 text-black' : 'bg-secondary text-black'}`}>
=======
                          <td className="px-4 py-3 font-mono font-bold text-teal-500">{item.value}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-4xs font-bold uppercase ${item.active ? 'bg-teal-500/10 text-teal-500' : 'bg-secondary text-text-muted'}`}>
>>>>>>> Stashed changes
                              {item.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={sortedHomeFacts.length}
                              onMoveUp={() => handleMoveItem("home-facts", sortedHomeFacts, idx, "up")}
                              onMoveDown={() => handleMoveItem("home-facts", sortedHomeFacts, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "home-facts", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this fact?")) {
                                    const filtered = homeFacts.filter(f => f.id !== item.id);
                                    saveDatasetRecords("home-facts", filtered);
                                    toast.success("Fact removed successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Funded Projects List */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Funded Research Projects</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-projects", isNew: true, data: { type: "external", title: "", fundingAgency: "", amount: "", duration: "", pi: "", copi: "", description: "", thumbnail: "", documents: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Funded Project
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Project Title</th>
                        <th className="px-4 py-2">Sponsor & Amount</th>
                        <th className="px-4 py-2">PI / Co-PI</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {projects.filter(p => p.type === "external" || p.type === "internal" || !p.type).map((item, idx, arr) => {
                        const absoluteIndex = projects.findIndex(p => p.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-3">
                              <span className="font-bold block leading-snug">{item.title}</span>
<<<<<<< Updated upstream
                              <span className="text-4xs text-black font-mono">{item.duration} ({item.type || "external"})</span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-black">
                              {item.fundingAgency}
                              <span className="text-4xs text-black block font-mono mt-0.5">{item.amount}</span>
                            </td>
                            <td className="px-4 py-3 text-black">
                              {item.pi}
                              {item.copi && <span className="block text-4xs text-black mt-0.5">Co-PI: {item.copi}</span>}
=======
                              <span className="text-4xs text-text-muted font-mono">{item.duration} ({item.type || "external"})</span>
                            </td>
                            <td className="px-4 py-3 font-semibold text-text-secondary">
                              {item.fundingAgency}
                              <span className="text-4xs text-text-muted block font-mono mt-0.5">{item.amount}</span>
                            </td>
                            <td className="px-4 py-3 text-text-muted">
                              {item.pi}
                              {item.copi && <span className="block text-4xs text-text-muted mt-0.5">Co-PI: {item.copi}</span>}
>>>>>>> Stashed changes
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveProject(item.id, "up", arr)}
                                onMoveDown={() => handleMoveProject(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => setEditingItem({ key: "research-projects", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this project record?")) {
                                      const filtered = projects.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("research-projects", filtered);
                                      toast.success("Project removed successfully.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PhD Research Registry */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">PhD Research Registry</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-projects", isNew: true, data: { type: "phd", scholar: "", guide: "", title: "", researchArea: "", status: "Active", publicationCount: 0, projectSummary: "", fullDescription: "", thumbnail: "", documents: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PhD Scholar
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Scholar / Title</th>
                        <th className="px-4 py-2">Research Domain</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {projects.filter(p => p.type === "phd").map((item, idx, arr) => {
                        const absoluteIndex = projects.findIndex(p => p.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                {item.thumbnail && (
                                  <img src={resolveAssetUrl(item.thumbnail)} className="h-8 w-8 rounded-full object-cover border" />
                                )}
                                <div>
                                  <span className="font-bold block leading-snug">{item.scholar || item.name}</span>
<<<<<<< Updated upstream
                                  <span className="text-4xs text-black line-clamp-1 mt-0.5">{item.title}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-black">
                              {item.researchArea}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-5xs font-bold uppercase tracking-wide border px-2 py-0.5 rounded-sm bg-emerald-500/10 text-black border-emerald-500/20 whitespace-nowrap">
=======
                                  <span className="text-4xs text-text-muted line-clamp-1 mt-0.5">{item.title}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-semibold text-text-secondary">
                              {item.researchArea}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-5xs font-bold uppercase tracking-wide border px-2 py-0.5 rounded-sm bg-emerald-500/10 text-emerald-500 border-emerald-500/20 whitespace-nowrap">
>>>>>>> Stashed changes
                                {item.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveProject(item.id, "up", arr)}
                                onMoveDown={() => handleMoveProject(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => setEditingItem({ key: "research-projects", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this PhD record?")) {
                                      const filtered = projects.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("research-projects", filtered);
                                      toast.success("Scholar record removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Student Projects Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Student Projects Manager</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-projects", isNew: true, data: { type: "student", title: "", fundingAgency: "", amount: "", duration: "", role: "", description: "", thumbnail: "", documents: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Student Project
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Project Title</th>
                        <th className="px-4 py-2">Funding Agency</th>
                        <th className="px-4 py-2 font-mono">Amount</th>
                        <th className="px-4 py-2">Role</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {projects.filter(p => p.type === "student").map((item, idx, arr) => {
                        const absoluteIndex = projects.findIndex(p => p.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-3 font-semibold">{item.title}</td>
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black">{item.fundingAgency}</td>
                            <td className="px-4 py-3 font-mono text-black">{item.amount}</td>
                            <td className="px-4 py-3 text-black">{item.role || "—"}</td>
=======
                            <td className="px-4 py-3 text-text-secondary">{item.fundingAgency}</td>
                            <td className="px-4 py-3 font-mono text-text-muted">{item.amount}</td>
                            <td className="px-4 py-3 text-text-secondary">{item.role || "—"}</td>
>>>>>>> Stashed changes
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveProject(item.id, "up", arr)}
                                onMoveDown={() => handleMoveProject(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  onClick={() => setEditingItem({ key: "research-projects", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this student project record?")) {
                                      const filtered = projects.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("research-projects", filtered);
                                      toast.success("Student project removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Facility Manager List */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Research Groups Manager</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-facilities", isNew: true, data: { name: "", description: "", fullDescription: "", thumbnail: "" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Research Group
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Image</th>
                        <th className="px-4 py-2">Group Name</th>
                        <th className="px-4 py-2">Description</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {facilities.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-2 w-14">
                            <img src={resolveAssetUrl(item.thumbnail)} className="h-8 w-12 rounded object-cover border" />
                          </td>
                          <td className="px-4 py-3 font-semibold">{item.name || item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.description}</td>
=======
                          <td className="px-4 py-3 text-text-secondary">{item.description}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={facilities.length}
                              onMoveUp={() => handleMoveItem("research-facilities", facilities, idx, "up")}
                              onMoveDown={() => handleMoveItem("research-facilities", facilities, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "research-facilities", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  setDeletingFacility(item);
                                  setTargetMoveCategory("");
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Equipment & Facilities List */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Equipment & Systems Manager</h3>                <button
                    onClick={() => setEditingItem({ key: "research-equipment", isNew: true, data: { name: "", category: facilities[0]?.id || "sensors-comm", specs: "", purpose: "", url: "", thumbnail: "", applications: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Equipment & Systems
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Image</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">Group / Category</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {equipment.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-2 w-14">
                            <img src={resolveAssetUrl(item.thumbnail)} className="h-8 w-12 rounded object-cover border" />
                          </td>
                          <td className="px-4 py-3 font-semibold">{item.name}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 font-mono font-bold text-black uppercase text-5xs">
=======
                          <td className="px-4 py-3 font-mono font-bold text-teal-500 uppercase text-5xs">
>>>>>>> Stashed changes
                            {facilities.find(f => f.id === item.category)?.name || item.category}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={equipment.length}
                              onMoveUp={() => handleMoveItem("research-equipment", equipment, idx, "up")}
                              onMoveDown={() => handleMoveItem("research-equipment", equipment, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "research-equipment", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this equipment record?")) {
                                    const filtered = equipment.filter((_, i) => i !== idx);
                                    saveDatasetRecords("research-equipment", filtered);
                                    toast.success("Equipment removed successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Field Activities Section */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Field Activities & Ocean Deployments</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-activities", isNew: true, data: { title: "", year: "", location: "", date: "", activityType: "Survey", equipmentTags: "", team: "", description: "", thumbnail: "", images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Expedition
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Expedition Title</th>
                        <th className="px-4 py-2">Location & Date</th>
                        <th className="px-4 py-2">Type</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {fieldActivities.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
                          <td className="px-4 py-3">
<<<<<<< Updated upstream
                            <span className="font-semibold text-black block">{item.location}</span>
                            <span className="text-4xs text-black font-mono block mt-0.5">{item.date} ({item.year})</span>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-black uppercase text-5xs">{item.activityType}</td>
=======
                            <span className="font-semibold text-text-secondary block">{item.location}</span>
                            <span className="text-4xs text-text-muted font-mono block mt-0.5">{item.date} ({item.year})</span>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-teal-500 uppercase text-5xs">{item.activityType}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={fieldActivities.length}
                              onMoveUp={() => handleMoveItem("research-activities", fieldActivities, idx, "up")}
                              onMoveDown={() => handleMoveItem("research-activities", fieldActivities, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "research-activities", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this expedition record?")) {
                                    const filtered = fieldActivities.filter((_, i) => i !== idx);
                                    saveDatasetRecords("research-activities", filtered);
                                    toast.success("Expedition removed successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

<<<<<<< Updated upstream
              {/* Dossier Section Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-2">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Dossier Section Settings</h3>
                    <p className="text-[11px] text-black mt-0.5">Manage the Dossier table rows, descriptions, and redirecting links shown on the Home page.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const currentRows: DossierRow[] = settings.dossierRows?.length ? [...settings.dossierRows] : [...DEFAULT_DOSSIER_ROWS];
                      currentRows.push({
                        id: `dossier_${Date.now()}`,
                        heading: "",
                        description: "",
                        links: [],
                      });
                      saveSettings({ ...settings, dossierRows: currentRows });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#561C24] hover:bg-[#3D1218] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Dossier Row
                  </button>
                </div>

                <label className="block space-y-1 max-w-md">
                  <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Dossier Section Heading</span>
                  <input
                    type="text"
                    value={settings.dossierTitle ?? "Dossier"}
                    onChange={(e) => saveSettings({ ...settings, dossierTitle: e.target.value })}
                    placeholder="Dossier"
                    className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                  />
                </label>

                <div className="space-y-4">
                  {(settings.dossierRows?.length ? settings.dossierRows : DEFAULT_DOSSIER_ROWS).map((row, rIdx, allRows) => {
                    const updateRow = (patch: Partial<DossierRow>) => {
                      const next = allRows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const moveRow = (dir: -1 | 1) => {
                      const target = rIdx + dir;
                      if (target < 0 || target >= allRows.length) return;
                      const next = [...allRows];
                      [next[rIdx], next[target]] = [next[target], next[rIdx]];
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const deleteRow = () => {
                      const next = allRows.filter((_, i) => i !== rIdx);
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    return (
                      <div key={row.id || rIdx} className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest font-mono">
                            Row #{rIdx + 1} {row.heading ? `— ${row.heading}` : ""}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={rIdx === 0}
                              onClick={() => moveRow(-1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={rIdx === allRows.length - 1}
                              onClick={() => moveRow(1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={deleteRow}
                              className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-4xs font-bold text-black uppercase">Row Heading (Profile Section)</span>
                            <input
                              type="text"
                              value={row.heading}
                              onChange={(e) => updateRow({ heading: e.target.value })}
                              placeholder="e.g., Full Name"
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                          <label className="block space-y-1 sm:col-span-2">
                            <span className="text-4xs font-bold text-black uppercase">Description (Detailed Information)</span>
                            <textarea
                              rows={2}
                              value={row.description}
                              onChange={(e) => updateRow({ description: e.target.value })}
                              placeholder="Enter detailed information..."
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-4xs font-bold text-black uppercase">Redirecting Links</span>
                            <button
                              type="button"
                              onClick={() => updateRow({ links: [...(row.links || []), { label: "", url: "" }] })}
                              className="inline-flex items-center gap-1 rounded border border-[#561C24] px-2 py-0.5 text-[10px] font-bold text-[#561C24] hover:bg-[#561C24] hover:text-white transition cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add Link
                            </button>
                          </div>
                          {(row.links || []).map((lnk, lIdx) => (
                            <div key={lIdx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center">
                              <input
                                type="text"
                                value={lnk.label}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, label: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Link Label (e.g., Official Website)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <input
                                type="text"
                                value={lnk.url}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, url: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Redirect URL (e.g., /research or https://...)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const nextLinks = row.links.filter((_, i) => i !== lIdx);
                                  updateRow({ links: nextLinks });
                                }}
                                className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                title="Remove Link"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

=======
>>>>>>> Stashed changes
            </div>
          )}

          {/* ==================== PEOPLE SECTION MANAGER ==================== */}
          {activeTab === "people" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">People Directory content Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Maintain faculty credentials, CV PDFs, scholar registry cards, project staff details, UG assistant profiles, and internships.
                </p>
              </div>

              <PageHeroEditor settingsKey="peopleHero" label="People" />

              {/* Faculty List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Faculty Members</h3>
                  <button
                    onClick={() => setEditingItem({ key: "faculty", isNew: true, data: { name: "", designation: "", department: "Department of ECE", institution: "SSNCE", specialization: "", orcid: "", googleScholar: "", link: "", bio: "", imageUrl: "", cvId: "", status: "active" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Faculty Profile
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Photo</th>
                        <th className="px-4 py-2">Faculty Name / Designation</th>
                        <th className="px-4 py-2">Specialization</th>
                        <th className="px-4 py-2">Professional Identifiers</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "faculty").map((item, idx) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2 w-14">
                              <img src={resolveAssetUrl(item.imageUrl || item.thumbnail)} className="h-8 w-8 rounded-full object-cover border" />
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-bold flex items-center gap-1.5">
                                {item.name || item.title}
                                <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                    ? "bg-amber-500/10 text-black border-amber-500/20"
                                    : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                    ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                    : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                  }`}>
                                  {item.status === "past-contributor" ? "Past" : "Active"}
                                </span>
                              </span>
<<<<<<< Updated upstream
                              <span className="text-4xs text-black">{item.designation}</span>
                            </td>
                            <td className="px-4 py-3 text-black font-medium">{item.specialization || "—"}</td>
                            <td className="px-4 py-3">
                              <div className="space-y-0.5 text-4xs font-mono text-black">
                                {item.orcid && <span className="block">ORCID: {item.orcid}</span>}
                                {item.googleScholar && <span className="block truncate max-w-37.5">Scholar Profile Linked</span>}
                                {item.cvId && <span className="block text-black font-bold">CV PDF Uploaded</span>}
=======
                              <span className="text-4xs text-text-muted">{item.designation}</span>
                            </td>
                            <td className="px-4 py-3 text-text-secondary font-medium">{item.specialization || "—"}</td>
                            <td className="px-4 py-3">
                              <div className="space-y-0.5 text-4xs font-mono text-text-muted">
                                {item.orcid && <span className="block">ORCID: {item.orcid}</span>}
                                {item.googleScholar && <span className="block truncate max-w-37.5">Scholar Profile Linked</span>}
                                {item.cvId && <span className="block text-teal-500 font-bold">CV PDF Uploaded</span>}
>>>>>>> Stashed changes
                              </div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={members.filter(m => m.role === "faculty").length}
                                onMoveUp={() => handleMoveMember(item.id, "up", members.filter(m => m.role === "faculty"))}
                                onMoveDown={() => handleMoveMember(item.id, "down", members.filter(m => m.role === "faculty"))}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "faculty", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this faculty profile?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Profile removed successfully.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Scholars List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Research Scholars</h3>
                  <button
                    onClick={() => setEditingItem({ key: "scholars", isNew: true, data: { name: "", mode: "Full Time", academicStatus: "Active", status: "active", associatedProject: "", link: "", imageUrl: "" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Scholar Card
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Photo</th>
                        <th className="px-4 py-2">Scholar Name</th>
                        <th className="px-4 py-2">Study Mode</th>
                        <th className="px-4 py-2">Status</th>
                        <th className="px-4 py-2">Project Affiliation</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "scholar").map((item, idx, filteredArray) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2 w-14">
                              <img src={resolveAssetUrl(item.imageUrl || item.thumbnail)} className="h-8 w-8 rounded-full object-cover border" />
                            </td>
                            <td className="px-4 py-3 font-semibold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </td>
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-semibold">{item.mode || "—"}</td>
                            <td className="px-4 py-3 font-mono font-bold text-black uppercase text-5xs whitespace-nowrap">{item.academicStatus || item.status || "—"}</td>
                            <td className="px-4 py-3 text-black font-medium">{item.associatedProject || "—"}</td>
=======
                            <td className="px-4 py-3 text-text-muted font-semibold">{item.mode || "—"}</td>
                            <td className="px-4 py-3 font-mono font-bold text-teal-500 uppercase text-5xs whitespace-nowrap">{item.academicStatus || item.status || "—"}</td>
                            <td className="px-4 py-3 text-text-secondary font-medium">{item.associatedProject || "—"}</td>
>>>>>>> Stashed changes
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={filteredArray.length}
                                onMoveUp={() => handleMoveMember(item.id, "up", filteredArray)}
                                onMoveDown={() => handleMoveMember(item.id, "down", filteredArray)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "scholars", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this scholar profile?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Scholar profile removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Project Staff List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Project Staff</h3>
                  <button
                    onClick={() => setEditingItem({ key: "staff", isNew: true, data: { name: "", designation: "Project Associate-I", associatedProject: "", link: "", imageUrl: "", status: "active" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Staff Profile
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Photo</th>
                        <th className="px-4 py-2">Staff Name</th>
                        <th className="px-4 py-2">Designation / Role</th>
                        <th className="px-4 py-2">Project Affiliation</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "staff").map((item, idx, arr) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2 w-14">
                              <img src={resolveAssetUrl(item.imageUrl || item.thumbnail)} className="h-8 w-8 rounded-full object-cover border" />
                            </td>
                            <td className="px-4 py-3 font-semibold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </td>
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-semibold">{item.designation || item.role_in_project || "—"}</td>
                            <td className="px-4 py-3 text-black font-medium">{item.associatedProject || "—"}</td>
=======
                            <td className="px-4 py-3 text-text-muted font-semibold">{item.designation || item.role_in_project || "—"}</td>
                            <td className="px-4 py-3 text-text-secondary font-medium">{item.associatedProject || "—"}</td>
>>>>>>> Stashed changes
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveMember(item.id, "up", arr)}
                                onMoveDown={() => handleMoveMember(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "staff", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this staff profile?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Staff profile removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PhD Graduates List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">PhD Graduates</h3>
                  <button
                    onClick={() => setEditingItem({ key: "phd-graduates", isNew: true, data: { name: "", role: "phd", researchArea: "", graduationDate: "", link: "", imageUrl: "", status: "active" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PhD Graduate
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Photo</th>
                        <th className="px-4 py-2">Graduate Name</th>
                        <th className="px-4 py-2">Research Domain</th>
                        <th className="px-4 py-2">Graduation Date</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "phd").map((item, idx, arr) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2 w-14">
                              <img src={resolveAssetUrl(item.imageUrl || item.thumbnail)} className="h-8 w-8 rounded-full object-cover border" />
                            </td>
                            <td className="px-4 py-3 font-semibold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </td>
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black">{item.researchArea || "—"}</td>
                            <td className="px-4 py-3 text-black font-mono">{item.graduationDate || "—"}</td>
=======
                            <td className="px-4 py-3 text-text-secondary">{item.researchArea || "—"}</td>
                            <td className="px-4 py-3 text-text-muted font-mono">{item.graduationDate || "—"}</td>
>>>>>>> Stashed changes
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveMember(item.id, "up", arr)}
                                onMoveDown={() => handleMoveMember(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "phd-graduates", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this PhD graduate?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Profile removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* UG Alumni List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">UG Alumni</h3>
                  <button
                    onClick={() => setEditingItem({ key: "ug-alumni", isNew: true, data: { name: "", role: "alumni", link: "", imageUrl: "", status: "active", institution: "", duration: "", topic: "" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add UG Alumnus
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Alumnus Name</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "alumni" && !m.programme).map((item, idx, arr) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-3 font-semibold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveMember(item.id, "up", arr)}
                                onMoveDown={() => handleMoveMember(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "ug-alumni", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this alumnus?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Profile removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* PG Alumni List Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">PG Alumni</h3>
                  <button
                    onClick={() => setEditingItem({ key: "pg-alumni", isNew: true, data: { name: "", role: "alumni", programme: "M.E Applied Electronics", link: "", imageUrl: "", status: "active", institution: "", duration: "", topic: "" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PG Alumnus
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Alumnus Name</th>
                        <th className="px-4 py-2">Programme</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.filter(m => m.role === "alumni" && m.programme).map((item, idx, arr) => {
                        const absoluteIndex = members.findIndex(m => m.id === item.id);
                        return (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-3 font-semibold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </td>
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black">{item.programme}</td>
=======
                            <td className="px-4 py-3 text-text-secondary">{item.programme}</td>
>>>>>>> Stashed changes
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={arr.length}
                                onMoveUp={() => handleMoveMember(item.id, "up", arr)}
                                onMoveDown={() => handleMoveMember(item.id, "down", arr)}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex items-center gap-1.5 justify-end">
                                {item.status === "past-contributor" ? (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "active")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-black hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-emerald-500/30 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Restore Active
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => toggleMemberStatus(item.id, "past-contributor")}
<<<<<<< Updated upstream
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-black hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
=======
                                    className="px-2 py-1 rounded-md text-[10px] font-bold border border-amber-500/30 bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 transition cursor-pointer whitespace-nowrap"
>>>>>>> Stashed changes
                                  >
                                    Move to Past
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingItem({ key: "pg-alumni", isNew: false, index: absoluteIndex, data: item })}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm("Remove this alumnus?")) {
                                      const itemToDelete = members[absoluteIndex];
                                      if (itemToDelete) trackDeletedId("people-members", itemToDelete.id);
                                      const filtered = members.filter((_, i) => i !== absoluteIndex);
                                      saveDatasetRecords("people-members", filtered);
                                      toast.success("Profile removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Technical Discussions Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Technical Discussions & Scientific Colloquia</h3>
                  <button
                    onClick={() => setEditingItem({ key: "research-discussions", isNew: true, data: { title: "", date: "", participants: "", summary: "", thumbnail: "", imageUrl: "", images: [], documents: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Discussion
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Session Title</th>
                        <th className="px-4 py-2">Date Reference</th>
                        <th className="px-4 py-2">Participants</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {discussions.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold block leading-snug">{item.title || item.name}</span>
<<<<<<< Updated upstream
                            {item.summary && <span className="text-4xs text-black leading-relaxed max-w-sm block mt-0.5">{item.summary}</span>}
                          </td>
                          <td className="px-4 py-3 font-semibold text-black font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-black">{item.participants || "—"}</td>
=======
                            {item.summary && <span className="text-4xs text-text-muted leading-relaxed max-w-sm block mt-0.5">{item.summary}</span>}
                          </td>
                          <td className="px-4 py-3 font-semibold text-text-secondary font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-text-muted">{item.participants || "—"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={discussions.length}
                              onMoveUp={() => handleMoveItem("research-discussions", discussions, idx, "up")}
                              onMoveDown={() => handleMoveItem("research-discussions", discussions, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "research-discussions", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this technical discussion record?")) {
                                    const filtered = discussions.filter((_, i) => i !== idx);
                                    saveDatasetRecords("research-discussions", filtered);
                                    toast.success("Technical discussion removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

<<<<<<< Updated upstream
              {/* Dossier Section Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-2">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Dossier Section Settings</h3>
                    <p className="text-[11px] text-black mt-0.5">Manage the Dossier table rows, descriptions, and redirecting links shown on the Home page.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const currentRows: DossierRow[] = settings.dossierRows?.length ? [...settings.dossierRows] : [...DEFAULT_DOSSIER_ROWS];
                      currentRows.push({
                        id: `dossier_${Date.now()}`,
                        heading: "",
                        description: "",
                        links: [],
                      });
                      saveSettings({ ...settings, dossierRows: currentRows });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#561C24] hover:bg-[#3D1218] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Dossier Row
                  </button>
                </div>

                <label className="block space-y-1 max-w-md">
                  <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Dossier Section Heading</span>
                  <input
                    type="text"
                    value={settings.dossierTitle ?? "Dossier"}
                    onChange={(e) => saveSettings({ ...settings, dossierTitle: e.target.value })}
                    placeholder="Dossier"
                    className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                  />
                </label>

                <div className="space-y-4">
                  {(settings.dossierRows?.length ? settings.dossierRows : DEFAULT_DOSSIER_ROWS).map((row, rIdx, allRows) => {
                    const updateRow = (patch: Partial<DossierRow>) => {
                      const next = allRows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const moveRow = (dir: -1 | 1) => {
                      const target = rIdx + dir;
                      if (target < 0 || target >= allRows.length) return;
                      const next = [...allRows];
                      [next[rIdx], next[target]] = [next[target], next[rIdx]];
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const deleteRow = () => {
                      const next = allRows.filter((_, i) => i !== rIdx);
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    return (
                      <div key={row.id || rIdx} className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest font-mono">
                            Row #{rIdx + 1} {row.heading ? `— ${row.heading}` : ""}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={rIdx === 0}
                              onClick={() => moveRow(-1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={rIdx === allRows.length - 1}
                              onClick={() => moveRow(1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={deleteRow}
                              className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-4xs font-bold text-black uppercase">Row Heading (Profile Section)</span>
                            <input
                              type="text"
                              value={row.heading}
                              onChange={(e) => updateRow({ heading: e.target.value })}
                              placeholder="e.g., Full Name"
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                          <label className="block space-y-1 sm:col-span-2">
                            <span className="text-4xs font-bold text-black uppercase">Description (Detailed Information)</span>
                            <textarea
                              rows={2}
                              value={row.description}
                              onChange={(e) => updateRow({ description: e.target.value })}
                              placeholder="Enter detailed information..."
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-4xs font-bold text-black uppercase">Redirecting Links</span>
                            <button
                              type="button"
                              onClick={() => updateRow({ links: [...(row.links || []), { label: "", url: "" }] })}
                              className="inline-flex items-center gap-1 rounded border border-[#561C24] px-2 py-0.5 text-[10px] font-bold text-[#561C24] hover:bg-[#561C24] hover:text-white transition cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add Link
                            </button>
                          </div>
                          {(row.links || []).map((lnk, lIdx) => (
                            <div key={lIdx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center">
                              <input
                                type="text"
                                value={lnk.label}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, label: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Link Label (e.g., Official Website)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <input
                                type="text"
                                value={lnk.url}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, url: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Redirect URL (e.g., /research or https://...)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const nextLinks = row.links.filter((_, i) => i !== lIdx);
                                  updateRow({ links: nextLinks });
                                }}
                                className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                title="Remove Link"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

=======
>>>>>>> Stashed changes
            </div>
          )}

          {/* ==================== COLLABORATIONS MANAGER ==================== */}
          {activeTab === "collaborations" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Collaborations & Consultancy Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Edit memorandum of understandings (MoUs), partner logos, and industrial consultancy trial logs.
                </p>
              </div>

              <PageHeroEditor settingsKey="collaborationsHero" label="Collaborations & Consultancy" />

              {/* MoUs List */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Institutional MoUs & Agreements</h3>
                  <button
                    onClick={() => setEditingItem({ key: "collaborations-mous", isNew: true, data: { title: "", date: "", researchFocus: "", notes: "", thumbnail: "", documents: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add MoU
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Organization</th>
                        <th className="px-4 py-2">Signing Date</th>
                        <th className="px-4 py-2">Research Focus</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {mous.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold block">{item.title || item.name}</span>
<<<<<<< Updated upstream
                            <span className="text-4xs text-black leading-relaxed max-w-sm block">{item.notes}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-black font-mono">{item.date}</td>
                          <td className="px-4 py-3 font-medium text-black">{item.researchFocus}</td>
=======
                            <span className="text-4xs text-text-muted leading-relaxed max-w-sm block">{item.notes}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-text-secondary font-mono">{item.date}</td>
                          <td className="px-4 py-3 font-medium text-text-muted">{item.researchFocus}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={mous.length}
                              onMoveUp={() => handleMoveItem("collaborations-mous", mous, idx, "up")}
                              onMoveDown={() => handleMoveItem("collaborations-mous", mous, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "collaborations-mous", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this MoU record?")) {
                                    const filtered = mous.filter((_, i) => i !== idx);
                                    saveDatasetRecords("collaborations-mous", filtered);
                                    toast.success("MoU agreement removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Consultancy Activities */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Consultancy Activities & Validation logs</h3>
                  <button
                    onClick={() => setEditingItem({ key: "collaborations-activities", isNew: true, data: { title: "", date: "", participants: "", purpose: "", equipment: "", thumbnail: "", documents: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Log
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Contracting Institution</th>
                        <th className="px-4 py-2">Date Reference</th>
                        <th className="px-4 py-2">Experts & Purpose</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {consultancy.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold block">{item.title || item.name}</span>
<<<<<<< Updated upstream
                            <span className="text-4xs text-black block mt-0.5">Gear: {item.equipment}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-black font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-black">
=======
                            <span className="text-4xs text-text-muted block mt-0.5">Gear: {item.equipment}</span>
                          </td>
                          <td className="px-4 py-3 font-semibold text-text-secondary font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-text-muted">
>>>>>>> Stashed changes
                            <span className="font-bold block text-foreground leading-snug">{item.participants}</span>
                            <span className="text-4xs leading-normal block mt-0.5">{item.purpose}</span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={consultancy.length}
                              onMoveUp={() => handleMoveItem("collaborations-activities", consultancy, idx, "up")}
                              onMoveDown={() => handleMoveItem("collaborations-activities", consultancy, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "collaborations-activities", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this consultancy activity record?")) {
                                    const filtered = consultancy.filter((_, i) => i !== idx);
                                    saveDatasetRecords("collaborations-activities", filtered);
                                    toast.success("Consultancy record removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Partner Institutions */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Partner Institutions</h3>
                  <button
                    onClick={() => setEditingItem({ key: "collaborations-institutions", isNew: true, data: { name: "", location: "", collaborationArea: "", notes: "", thumbnail: "", documents: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Partner
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Institution Name</th>
                        <th className="px-4 py-2">Location</th>
                        <th className="px-4 py-2">Collaboration Focus</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {partners.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold block">{item.name || item.title}</span>
<<<<<<< Updated upstream
                            {item.notes && <span className="text-4xs text-black leading-relaxed max-w-sm block">{item.notes}</span>}
                          </td>
                          <td className="px-4 py-3 text-black">{item.location}</td>
                          <td className="px-4 py-3 font-medium text-black">{item.collaborationArea || "—"}</td>
=======
                            {item.notes && <span className="text-4xs text-text-muted leading-relaxed max-w-sm block">{item.notes}</span>}
                          </td>
                          <td className="px-4 py-3 text-text-secondary">{item.location}</td>
                          <td className="px-4 py-3 font-medium text-text-muted">{item.collaborationArea || "—"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={partners.length}
                              onMoveUp={() => handleMoveItem("collaborations-institutions", partners, idx, "up")}
                              onMoveDown={() => handleMoveItem("collaborations-institutions", partners, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "collaborations-institutions", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this partner institution record?")) {
                                    const filtered = partners.filter((_, i) => i !== idx);
                                    saveDatasetRecords("collaborations-institutions", filtered);
                                    toast.success("Partner institution removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

<<<<<<< Updated upstream
              {/* Dossier Section Settings */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-2">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Dossier Section Settings</h3>
                    <p className="text-[11px] text-black mt-0.5">Manage the Dossier table rows, descriptions, and redirecting links shown on the Home page.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const currentRows: DossierRow[] = settings.dossierRows?.length ? [...settings.dossierRows] : [...DEFAULT_DOSSIER_ROWS];
                      currentRows.push({
                        id: `dossier_${Date.now()}`,
                        heading: "",
                        description: "",
                        links: [],
                      });
                      saveSettings({ ...settings, dossierRows: currentRows });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#561C24] hover:bg-[#3D1218] text-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Dossier Row
                  </button>
                </div>

                <label className="block space-y-1 max-w-md">
                  <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Dossier Section Heading</span>
                  <input
                    type="text"
                    value={settings.dossierTitle ?? "Dossier"}
                    onChange={(e) => saveSettings({ ...settings, dossierTitle: e.target.value })}
                    placeholder="Dossier"
                    className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                  />
                </label>

                <div className="space-y-4">
                  {(settings.dossierRows?.length ? settings.dossierRows : DEFAULT_DOSSIER_ROWS).map((row, rIdx, allRows) => {
                    const updateRow = (patch: Partial<DossierRow>) => {
                      const next = allRows.map((r, i) => (i === rIdx ? { ...r, ...patch } : r));
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const moveRow = (dir: -1 | 1) => {
                      const target = rIdx + dir;
                      if (target < 0 || target >= allRows.length) return;
                      const next = [...allRows];
                      [next[rIdx], next[target]] = [next[target], next[rIdx]];
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    const deleteRow = () => {
                      const next = allRows.filter((_, i) => i !== rIdx);
                      saveSettings({ ...settings, dossierRows: next });
                    };
                    return (
                      <div key={row.id || rIdx} className="p-4 rounded-lg border border-border bg-secondary/10 space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest font-mono">
                            Row #{rIdx + 1} {row.heading ? `— ${row.heading}` : ""}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={rIdx === 0}
                              onClick={() => moveRow(-1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Up"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={rIdx === allRows.length - 1}
                              onClick={() => moveRow(1)}
                              className="px-2 py-1 rounded border border-border bg-background text-[10px] font-bold text-black disabled:opacity-40 cursor-pointer"
                              title="Move Down"
                            >
                              ↓
                            </button>
                            <button
                              type="button"
                              onClick={deleteRow}
                              className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <label className="block space-y-1">
                            <span className="text-4xs font-bold text-black uppercase">Row Heading (Profile Section)</span>
                            <input
                              type="text"
                              value={row.heading}
                              onChange={(e) => updateRow({ heading: e.target.value })}
                              placeholder="e.g., Full Name"
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                          <label className="block space-y-1 sm:col-span-2">
                            <span className="text-4xs font-bold text-black uppercase">Description (Detailed Information)</span>
                            <textarea
                              rows={2}
                              value={row.description}
                              onChange={(e) => updateRow({ description: e.target.value })}
                              placeholder="Enter detailed information..."
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                            />
                          </label>
                        </div>

                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between">
                            <span className="text-4xs font-bold text-black uppercase">Redirecting Links</span>
                            <button
                              type="button"
                              onClick={() => updateRow({ links: [...(row.links || []), { label: "", url: "" }] })}
                              className="inline-flex items-center gap-1 rounded border border-[#561C24] px-2 py-0.5 text-[10px] font-bold text-[#561C24] hover:bg-[#561C24] hover:text-white transition cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add Link
                            </button>
                          </div>
                          {(row.links || []).map((lnk, lIdx) => (
                            <div key={lIdx} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-center">
                              <input
                                type="text"
                                value={lnk.label}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, label: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Link Label (e.g., Official Website)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <input
                                type="text"
                                value={lnk.url}
                                onChange={(e) => {
                                  const nextLinks = row.links.map((item, i) => (i === lIdx ? { ...item, url: e.target.value } : item));
                                  updateRow({ links: nextLinks });
                                }}
                                placeholder="Redirect URL (e.g., /research or https://...)"
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-[#561C24]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const nextLinks = row.links.filter((_, i) => i !== lIdx);
                                  updateRow({ links: nextLinks });
                                }}
                                className="p-1.5 rounded border border-border bg-background text-black hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                title="Remove Link"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

=======
>>>>>>> Stashed changes
            </div>
          )}

          {/* ==================== PHOTO GALLERY MANAGER ==================== */}
          {activeTab === "gallery" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Photo Gallery Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Upload image assets, categorize items, manage dynamic gallery sections, and arrange layouts on the public gallery page.
                </p>
              </div>

              <PageHeroEditor settingsKey="galleryHero" label="Photo Gallery" />

              {/* Gallery Sections Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Gallery Sections & Categories</h3>
                  <button
                    onClick={() => setEditingItem({ key: "gallery-sections", isNew: true, data: { name: "", displayOrder: gallerySections.length + 1 } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Section
                  </button>
                </div>

                <div className="orl-table-container">
                  <table className="orl-table">
                    <thead>
                      <tr>
                        <th className="w-16 text-center">Order</th>
                        <th>Section Name</th>
                        <th>Images Count</th>
                        <th className="text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {gallerySections
                        .slice()
                        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                        .map((sec, idx) => {
                          const count = gallery.filter(r => r.sectionId === sec.id).length;
                          return (
                            <tr key={sec.id}>
                              <td className="text-center font-mono">{sec.displayOrder}</td>
                              <td className="font-bold text-foreground">{sec.name}</td>
<<<<<<< Updated upstream
                              <td className="text-black font-mono">{count} images</td>
=======
                              <td className="text-text-secondary font-mono">{count} images</td>
>>>>>>> Stashed changes
                              <td className="text-right">
                                <div className="inline-flex items-center gap-1.5 justify-end">
                                  <OrderControls
                                    index={idx}
                                    total={gallerySections.length}
                                    onMoveUp={() => handleMoveItem("gallery-sections", gallerySections, idx, "up")}
                                    onMoveDown={() => handleMoveItem("gallery-sections", gallerySections, idx, "down")}
                                  />
                                  <button
                                    onClick={() => setEditingItem({ key: "gallery-sections", isNew: false, index: idx, data: sec })}
<<<<<<< Updated upstream
                                    className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                    className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </button>
                                  <button
                                    disabled={sec.id === "imported-gallery"} // protect Imported Gallery
                                    onClick={() => {
                                      const count = gallery.filter(r => r.sectionId === sec.id).length;
                                      if (count > 0) {
                                        setDeletingSection(sec);
                                      } else {
                                        if (confirm(`Delete section "${sec.name}"?`)) {
                                          const filtered = gallerySections.filter(s => s.id !== sec.id);
                                          saveDatasetRecords("gallery-sections", filtered);
                                          toast.success("Section deleted successfully.");
                                        }
                                      }
                                    }}
<<<<<<< Updated upstream
                                    className="p-1 rounded text-black hover:text-black disabled:opacity-40"
=======
                                    className="p-1 rounded text-text-muted hover:text-destructive disabled:opacity-40"
>>>>>>> Stashed changes
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Photos Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 border-b border-border/40 pb-3">
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Uploaded Photo Showcase Cards</h3>
                    <div className="flex items-center gap-2">
<<<<<<< Updated upstream
                      <span className="text-[10px] text-black font-bold uppercase">Section:</span>
=======
                      <span className="text-[10px] text-text-muted font-bold uppercase">Section:</span>
>>>>>>> Stashed changes
                      <select
                        value={selectedAdminSection}
                        onChange={(e) => setSelectedAdminSection(e.target.value)}
                        className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs outline-none focus:border-teal-500 font-semibold w-48"
                      >
                        {gallerySections.map((sec: any) => (
                          <option key={sec.id} value={sec.id}>{sec.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingItem({ key: "gallery-records", isNew: true, data: { title: "", category: "research", sectionId: selectedAdminSection, date: "", tags: "", description: "", thumbnail: "", images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans self-start sm:self-auto"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Gallery Photo
                  </button>
                </div>

                <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
                  {(() => {
                    const currentSec = gallerySections.find(s => s.id === selectedAdminSection);
                    const currentSecName = currentSec ? currentSec.name : "";
                    const filtered = gallery
                      .filter((item) => item.sectionId === selectedAdminSection)
                      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

                    if (filtered.length === 0) {
                      return (
<<<<<<< Updated upstream
                        <div className="col-span-full text-center py-8 text-black">
=======
                        <div className="col-span-full text-center py-8 text-text-muted">
>>>>>>> Stashed changes
                          No images uploaded in this section yet.
                        </div>
                      );
                    }

                    return filtered.map((item) => {
                      const globalIdx = gallery.findIndex((x) => x.id === item.id);
                      const sectionIdx = filtered.findIndex((x) => x.id === item.id);
                      return (
                        <div key={item.id} className="rounded-xl border border-border bg-card overflow-hidden flex flex-col justify-between shadow-xs hover:border-teal-500/25 transition">
                          <div>
                            <div className="aspect-video bg-muted relative overflow-hidden">
                              {item.thumbnail ? (
                                <img src={resolveAssetUrl(item.thumbnail)} className="h-full w-full object-cover" />
                              ) : (
<<<<<<< Updated upstream
                                <div className="w-full h-full bg-linear-to-br from-teal-950/40 via-secondary to-teal-950/40 flex items-center justify-center font-bold text-black text-black">
=======
                                <div className="w-full h-full bg-linear-to-br from-teal-950/40 via-secondary to-teal-950/40 flex items-center justify-center font-bold text-teal-500 text-3xs">
>>>>>>> Stashed changes
                                  Placeholder
                                </div>
                              )}
                            </div>
                            <div className="p-4 space-y-1">
                              <h4 className="font-bold text-xs text-foreground leading-snug">
                                {cleanCaptionOrText(item.title, currentSecName, selectedAdminSection)}
                              </h4>
<<<<<<< Updated upstream
                              <p className="text-4xs text-black leading-relaxed line-clamp-2">
=======
                              <p className="text-4xs text-text-muted leading-relaxed line-clamp-2">
>>>>>>> Stashed changes
                                {cleanCaptionOrText(item.description, currentSecName, selectedAdminSection)}
                              </p>
                            </div>
                          </div>

                          <div className="p-3 bg-secondary/20 border-t border-border/60 flex items-center justify-between gap-1.5">
                            <OrderControls
                              index={sectionIdx}
                              total={filtered.length}
                              onMoveUp={() => handleMoveGalleryRecord(item.id, "up", selectedAdminSection)}
                              onMoveDown={() => handleMoveGalleryRecord(item.id, "down", selectedAdminSection)}
                            />
                            <div className="flex gap-1">
                              <button
                                onClick={() => setEditingItem({ key: "gallery-records", isNew: false, index: globalIdx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Delete this gallery image?")) {
                                    const updated = gallery.filter((x) => x.id !== item.id);
                                    saveDatasetRecords("gallery-records", updated);
                                    toast.success("Gallery record deleted successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

            </div>
          )}

          {/* ==================== PUBLICATIONS MANAGER ==================== */}
          {activeTab === "publications" && (() => {
            const allPublications = repoRecords.filter((r) => r.type === "publication");
            const query = pubSearch.trim().toLowerCase();
            const filteredPublications = allPublications
              .filter((item) => {
                const subtypeVal = (item.subtype || "").toLowerCase();
                const matchesSubtype =
                  pubSubtypeFilter === "All" ||
                  (pubSubtypeFilter === "Book"
                    ? subtypeVal.includes("book")
                    : subtypeVal === pubSubtypeFilter.toLowerCase());
                const matchesQuery =
                  !query ||
                  (item.title || "").toLowerCase().includes(query) ||
                  (item.authors || "").toLowerCase().includes(query) ||
                  (item.organization || "").toLowerCase().includes(query) ||
                  (item.doi || "").toLowerCase().includes(query);
                return matchesSubtype && matchesQuery;
              })
              .sort((a, b) => {
                const da = a.date || "";
                const db = b.date || "";
                return pubSortOrder === "newest" ? db.localeCompare(da) : da.localeCompare(db);
              });

            const pageSize = 15;
            const totalPages = Math.max(1, Math.ceil(filteredPublications.length / pageSize));
            const currentPage = Math.min(pubPage, totalPages);
            const pagedPublications = filteredPublications.slice(
              (currentPage - 1) * pageSize,
              currentPage * pageSize
            );

            return (
              <div className="space-y-6">
                <div>
                  <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Publications Manager</h1>
<<<<<<< Updated upstream
                  <p className="text-xs text-black mt-1">
=======
                  <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                    Maintain academic journal papers, books, and conferences, and manage showcase carousels.
                  </p>
                </div>

                {/* Sub-tabs Navigation */}
                <div className="flex flex-wrap border-b border-border/80">
                  <button
                    type="button"
                    onClick={() => setActiveSubTabPub("catalog")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeSubTabPub === "catalog"
<<<<<<< Updated upstream
                        ? "border-teal-500 text-black font-extrabold"
                        : "border-transparent text-black hover:text-foreground"
=======
                        ? "border-teal-500 text-teal-500 font-extrabold"
                        : "border-transparent text-text-muted hover:text-foreground"
>>>>>>> Stashed changes
                      }`}
                  >
                    Publications Catalog ({allPublications.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTabPub("groups")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeSubTabPub === "groups"
<<<<<<< Updated upstream
                        ? "border-teal-500 text-black font-extrabold"
                        : "border-transparent text-black hover:text-foreground"
=======
                        ? "border-teal-500 text-teal-500 font-extrabold"
                        : "border-transparent text-text-muted hover:text-foreground"
>>>>>>> Stashed changes
                      }`}
                  >
                    Carousel Groups
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTabPub("items")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeSubTabPub === "items"
<<<<<<< Updated upstream
                        ? "border-teal-500 text-black font-extrabold"
                        : "border-transparent text-black hover:text-foreground"
=======
                        ? "border-teal-500 text-teal-500 font-extrabold"
                        : "border-transparent text-text-muted hover:text-foreground"
>>>>>>> Stashed changes
                      }`}
                  >
                    Carousel Items
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSubTabPub("hero")}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeSubTabPub === "hero"
<<<<<<< Updated upstream
                        ? "border-teal-500 text-black font-extrabold"
                        : "border-transparent text-black hover:text-foreground"
=======
                        ? "border-teal-500 text-teal-500 font-extrabold"
                        : "border-transparent text-text-muted hover:text-foreground"
>>>>>>> Stashed changes
                      }`}
                  >
                    Page Header
                  </button>
                </div>

                {activeSubTabPub === "hero" && (
                  <PageHeroEditor settingsKey="publicationsHero" label="Publications" />
                )}

                {activeSubTabPub === "catalog" && (
                  <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                    <div className="flex flex-wrap justify-between items-center gap-3 border-b border-border/40 pb-3">
                      <h3 className="font-extrabold text-sm text-foreground uppercase">Publications Catalog</h3>
                      <button
                        onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "publication", subtype: "Journal", title: "", organization: "", authors: "", doi: "", date: "", summary: "", attachments: [] } })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Publication
                      </button>
                    </div>

                    {/* Search, Filter & Sort Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <input
                        type="text"
                        value={pubSearch}
                        onChange={(e) => {
                          setPubSearch(e.target.value);
                          setPubPage(1);
                        }}
                        placeholder="Search by title, author, venue, or DOI..."
                        className="w-full sm:w-72 rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
<<<<<<< Updated upstream
                        {(["All", "Journal", "Conference", "Book", "Internship"] as const).map((subtype) => (
=======
                        {(["All", "Journal", "Conference", "Book"] as const).map((subtype) => (
>>>>>>> Stashed changes
                          <button
                            key={subtype}
                            type="button"
                            onClick={() => {
                              setPubSubtypeFilter(subtype);
                              setPubPage(1);
                            }}
                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer ${pubSubtypeFilter === subtype
                                ? "bg-[#561C24] text-white"
<<<<<<< Updated upstream
                                : "bg-secondary/60 text-black hover:text-foreground"
                            }`}
                          >
                            {subtype === "Internship" ? "Publications Through Internship" : subtype}
=======
                                : "bg-secondary/60 text-text-secondary hover:text-foreground"
                              }`}
                          >
                            {subtype}
>>>>>>> Stashed changes
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setPubSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))}
<<<<<<< Updated upstream
                          className="px-2.5 py-1 rounded-md border border-border bg-background text-xs font-semibold text-black hover:text-foreground cursor-pointer"
=======
                          className="px-2.5 py-1 rounded-md border border-border bg-background text-xs font-semibold text-text-secondary hover:text-foreground cursor-pointer"
>>>>>>> Stashed changes
                        >
                          {pubSortOrder === "newest" ? "Newest ↓" : "Oldest ↑"}
                        </button>
                      </div>
                    </div>

                    {pagedPublications.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-border p-8 text-center space-y-2">
                        <p className="text-sm font-semibold text-foreground">No publications found</p>
<<<<<<< Updated upstream
                        <p className="text-xs text-black">
=======
                        <p className="text-xs text-text-muted">
>>>>>>> Stashed changes
                          {query || pubSubtypeFilter !== "All"
                            ? "Try clearing your search or filter."
                            : "Add your first publication to get started."}
                        </p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                          <thead className="bg-secondary/40 text-[11px] font-bold uppercase tracking-wider text-black border-b border-border">
=======
                          <thead className="bg-secondary/40 text-[11px] font-bold uppercase tracking-wider text-text-muted border-b border-border">
>>>>>>> Stashed changes
                            <tr>
                              <th className="px-4 py-2.5">Paper Title & Authors</th>
                              <th className="px-4 py-2.5">Venue / Publisher</th>
                              <th className="px-4 py-2.5 whitespace-nowrap">Date</th>
                              <th className="px-4 py-2.5">Type</th>
                              <th className="px-4 py-2.5 w-20 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {pagedPublications.map((item) => (
                              <tr key={item.id} className="hover:bg-secondary/10">
                                <td className="px-4 py-3 max-w-md">
                                  <span className="text-sm font-semibold text-foreground block leading-snug">{item.title}</span>
                                  {item.authors && (
<<<<<<< Updated upstream
                                    <span className="text-xs text-black block mt-0.5">{item.authors}</span>
                                  )}
                                  {item.doi && (
                                    <span className="text-xs text-black font-mono block mt-1">DOI: {item.doi}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 font-medium text-black">{item.organization || "—"}</td>
                                <td className="px-4 py-3 font-mono text-black whitespace-nowrap">{item.date || "—"}</td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex px-2 py-0.5 rounded-full bg-teal-500/10 text-black font-semibold text-xs">
=======
                                    <span className="text-xs text-text-muted block mt-0.5">{item.authors}</span>
                                  )}
                                  {item.doi && (
                                    <span className="text-xs text-teal-500 font-mono block mt-1">DOI: {item.doi}</span>
                                  )}
                                </td>
                                <td className="px-4 py-3 font-medium text-text-secondary">{item.organization || "—"}</td>
                                <td className="px-4 py-3 font-mono text-text-muted whitespace-nowrap">{item.date || "—"}</td>
                                <td className="px-4 py-3">
                                  <span className="inline-flex px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-500 font-semibold text-xs">
>>>>>>> Stashed changes
                                    {item.subtype || "Publication"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex gap-1.5 justify-end">
                                    <button
                                      onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                      className="p-1.5 rounded text-black hover:bg-teal-500/10 cursor-pointer"
=======
                                      className="p-1.5 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
>>>>>>> Stashed changes
                                      title="Edit publication"
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => setPubToDelete({ id: item.id, title: item.title })}
<<<<<<< Updated upstream
                                      className="p-1.5 rounded text-black hover:text-black cursor-pointer"
=======
                                      className="p-1.5 rounded text-text-muted hover:text-destructive cursor-pointer"
>>>>>>> Stashed changes
                                      title="Delete publication"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {filteredPublications.length > pageSize && (
<<<<<<< Updated upstream
                      <div className="flex items-center justify-between pt-2 text-xs text-black">
=======
                      <div className="flex items-center justify-between pt-2 text-xs text-text-muted">
>>>>>>> Stashed changes
                        <span>
                          Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredPublications.length)} of {filteredPublications.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={currentPage <= 1}
                            onClick={() => setPubPage((p) => Math.max(1, p - 1))}
                            className="px-2.5 py-1 rounded border border-border bg-background disabled:opacity-40 cursor-pointer"
                          >
                            Prev
                          </button>
                          <span className="px-2 font-mono">
                            {currentPage} / {totalPages}
                          </span>
                          <button
                            type="button"
                            disabled={currentPage >= totalPages}
                            onClick={() => setPubPage((p) => Math.min(totalPages, p + 1))}
                            className="px-2.5 py-1 rounded border border-border bg-background disabled:opacity-40 cursor-pointer"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* In-app Delete Confirmation Modal */}
                {pubToDelete && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
                    <div className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-xl space-y-4">
                      <h4 className="text-sm font-bold text-foreground">Delete Publication?</h4>
<<<<<<< Updated upstream
                      <p className="text-xs text-black leading-relaxed">
=======
                      <p className="text-xs text-text-secondary leading-relaxed">
>>>>>>> Stashed changes
                        Are you sure you want to remove <span className="font-semibold text-foreground">"{pubToDelete.title}"</span>? This action cannot be undone.
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setPubToDelete(null)}
                          className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteRecord(pubToDelete.id);
                            toast.success("Publication record removed.");
                            setPubToDelete(null);
                          }}
<<<<<<< Updated upstream
                          className="px-3 py-1.5 rounded-lg bg-destructive text-black text-xs font-semibold hover:opacity-90 cursor-pointer"
=======
                          className="px-3 py-1.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-semibold hover:opacity-90 cursor-pointer"
>>>>>>> Stashed changes
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeSubTabPub === "groups" && (
                  <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                    <div className="flex justify-between items-center border-b border-border/40 pb-2">
                      <h3 className="font-extrabold text-xs text-foreground uppercase">Publications Carousel Groups</h3>
                      <button
                        type="button"
                        onClick={() => setEditingItem({ key: "publication-carousel-groups", isNew: true, data: { name: "", description: "", displayOrder: carouselGroups.length + 1, visible: true } })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Carousel Group
                      </button>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-border">
                      <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                        <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                        <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                          <tr>
                            <th className="px-4 py-2">Group Name</th>
                            <th className="px-4 py-2">Description</th>
                            <th className="px-4 py-2 text-center w-24">Images Count</th>
                            <th className="px-4 py-2 text-center w-24">Visible</th>
                            <th className="px-4 py-2 text-center w-28">Reorder</th>
                            <th className="px-4 py-2 w-20 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {carouselGroups.map((group, idx) => {
                            const count = carouselItems.filter(item => item.groupId === group.id).length;
                            return (
                              <tr key={group.id} className="hover:bg-secondary/10">
                                <td className="px-4 py-3 font-semibold">{group.name || group.title}</td>
<<<<<<< Updated upstream
                                <td className="px-4 py-3 text-black">{group.description}</td>
                                <td className="px-4 py-3 text-center font-mono font-bold text-black">({count} Images)</td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${group.visible !== false ? "bg-teal-500/10 text-black border border-teal-500/20" : "bg-destructive/10 text-black border border-destructive/20"}`}>
=======
                                <td className="px-4 py-3 text-text-secondary">{group.description}</td>
                                <td className="px-4 py-3 text-center font-mono font-bold text-teal-500">({count} Images)</td>
                                <td className="px-4 py-3 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${group.visible !== false ? "bg-teal-500/10 text-teal-500 border border-teal-500/20" : "bg-destructive/10 text-destructive border border-destructive/20"}`}>
>>>>>>> Stashed changes
                                    {group.visible !== false ? "Visible" : "Hidden"}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-center">
                                  <OrderControls
                                    index={idx}
                                    total={carouselGroups.length}
                                    onMoveUp={() => handleMoveItem("publication-carousel-groups", carouselGroups, idx, "up")}
                                    onMoveDown={() => handleMoveItem("publication-carousel-groups", carouselGroups, idx, "down")}
                                  />
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex gap-1.5 justify-end">
                                    <button
                                      type="button"
                                      onClick={() => setEditingItem({ key: "publication-carousel-groups", isNew: false, index: idx, data: group })}
<<<<<<< Updated upstream
                                      className="p-1 rounded text-black hover:bg-teal-500/10 cursor-pointer"
=======
                                      className="p-1 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
>>>>>>> Stashed changes
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm("Are you sure you want to delete this carousel group? It will orphan its associated slides.")) {
                                          const updated = carouselGroups.filter(g => g.id !== group.id);
                                          saveDatasetRecords("publication-carousel-groups", updated);
                                          toast.success("Carousel group deleted.");
                                        }
                                      }}
<<<<<<< Updated upstream
                                      className="p-1 rounded text-black hover:text-black cursor-pointer"
=======
                                      className="p-1 rounded text-text-muted hover:text-destructive cursor-pointer"
>>>>>>> Stashed changes
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {activeSubTabPub === "items" && (
                  <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-border/40 pb-3">
                      <div className="flex items-center gap-2">
<<<<<<< Updated upstream
                        <span className="text-xs font-bold text-black uppercase">Select Carousel Group:</span>
=======
                        <span className="text-xs font-bold text-text-muted uppercase">Select Carousel Group:</span>
>>>>>>> Stashed changes
                        <select
                          value={selectedPubGroup}
                          onChange={(e) => setSelectedPubGroup(e.target.value)}
                          className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500 font-semibold cursor-pointer"
                        >
                          {carouselGroups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name || g.title}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button
                        type="button"
                        disabled={carouselGroups.length === 0}
                        onClick={() => setEditingItem({
                          key: "publication-carousel-items",
                          isNew: true,
                          data: {
                            groupId: selectedPubGroup || carouselGroups[0]?.id || "",
                            image: "",
                            caption: "",
                            description: "",
                            altText: "",
                            displayOrder: carouselItems.filter(item => item.groupId === selectedPubGroup).length + 1
                          }
                        })}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] disabled:opacity-50 text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add Slide Image
                      </button>
                    </div>

                    {carouselGroups.length === 0 ? (
                      <div className="p-8 text-center border border-dashed border-border rounded-xl">
<<<<<<< Updated upstream
                        <p className="text-sm text-black italic">Create a Carousel Group first before adding items.</p>
=======
                        <p className="text-sm text-text-muted italic">Create a Carousel Group first before adding items.</p>
>>>>>>> Stashed changes
                      </div>
                    ) : (
                      <div className="overflow-x-auto rounded-lg border border-border">
                        <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                          <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                          <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                            <tr>
                              <th className="px-4 py-2 w-16">Preview</th>
                              <th className="px-4 py-2">Caption / Description</th>
                              <th className="px-4 py-2">Alt Text</th>
                              <th className="px-4 py-2 text-center w-28">Reorder</th>
                              <th className="px-4 py-2 w-20 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border">
                            {(() => {
                              const filteredItems = carouselItems
                                .filter(item => item.groupId === selectedPubGroup)
                                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

                              if (filteredItems.length === 0) {
                                return (
                                  <tr>
<<<<<<< Updated upstream
                                    <td colSpan={5} className="px-4 py-8 text-center text-black italic">
=======
                                    <td colSpan={5} className="px-4 py-8 text-center text-text-muted italic">
>>>>>>> Stashed changes
                                      No slide images inside this group. Click 'Add Slide Image' to populate.
                                    </td>
                                  </tr>
                                );
                              }

                              return filteredItems.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-secondary/10">
                                  <td className="px-4 py-2">
                                    <img src={resolveAssetUrl(item.image)} className="h-9 w-16 rounded object-cover border" alt={item.altText} />
                                  </td>
                                  <td className="px-4 py-3">
                                    <span className="font-bold block leading-snug">{item.caption || item.title}</span>
<<<<<<< Updated upstream
                                    <span className="text-4xs text-black block mt-0.5">{item.description}</span>
                                  </td>
                                  <td className="px-4 py-3 text-black max-w-50 truncate">{item.altText || <span className="text-black italic">None</span>}</td>
=======
                                    <span className="text-4xs text-text-muted block mt-0.5">{item.description}</span>
                                  </td>
                                  <td className="px-4 py-3 text-text-secondary max-w-50 truncate">{item.altText || <span className="text-text-muted/65 italic">None</span>}</td>
>>>>>>> Stashed changes
                                  <td className="px-4 py-3 text-center">
                                    <OrderControls
                                      index={idx}
                                      total={filteredItems.length}
                                      onMoveUp={() => {
                                        const groupItems = [...carouselItems].filter(x => x.groupId === selectedPubGroup).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
                                        if (idx > 0) {
                                          const temp = groupItems[idx];
                                          groupItems[idx] = groupItems[idx - 1];
                                          groupItems[idx - 1] = temp;
                                          const mappedGroup = groupItems.map((x, i) => ({ ...x, displayOrder: i + 1 }));
                                          const mergedList = carouselItems.map(original => {
                                            const found = mappedGroup.find(m => m.id === original.id);
                                            return found ? found : original;
                                          });
                                          saveDatasetRecords("publication-carousel-items", mergedList);
                                          toast.success("Slide order updated.");
                                        }
                                      }}
                                      onMoveDown={() => {
                                        const groupItems = [...carouselItems].filter(x => x.groupId === selectedPubGroup).sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
                                        if (idx < groupItems.length - 1) {
                                          const temp = groupItems[idx];
                                          groupItems[idx] = groupItems[idx + 1];
                                          groupItems[idx + 1] = temp;
                                          const mappedGroup = groupItems.map((x, i) => ({ ...x, displayOrder: i + 1 }));
                                          const mergedList = carouselItems.map(original => {
                                            const found = mappedGroup.find(m => m.id === original.id);
                                            return found ? found : original;
                                          });
                                          saveDatasetRecords("publication-carousel-items", mergedList);
                                          toast.success("Slide order updated.");
                                        }
                                      }}
                                    />
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="flex gap-1.5 justify-end">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const rawIdx = carouselItems.findIndex(x => x.id === item.id);
                                          setEditingItem({ key: "publication-carousel-items", isNew: false, index: rawIdx, data: item });
                                        }}
<<<<<<< Updated upstream
                                        className="p-1 rounded text-black hover:bg-teal-500/10 cursor-pointer"
=======
                                        className="p-1 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
>>>>>>> Stashed changes
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm("Remove this slide image from group?")) {
                                            const updated = carouselItems.filter(x => x.id !== item.id);
                                            saveDatasetRecords("publication-carousel-items", updated);
                                            toast.success("Slide image deleted.");
                                          }
                                        }}
<<<<<<< Updated upstream
                                        className="p-1 rounded text-black hover:text-black cursor-pointer"
=======
                                        className="p-1 rounded text-text-muted hover:text-destructive cursor-pointer"
>>>>>>> Stashed changes
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ));
                            })()}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

              </div>
            );
          })()}

          {/* ==================== AWARDS MANAGER ==================== */}
          {activeTab === "awards" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Awards & Honors Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Customize structural honors lists and design beautiful showcase carousel banners with live mockups.
                </p>
              </div>

              <PageHeroEditor settingsKey="awardsHero" label="Awards & Recognition" />


              {/* General Awards Table List */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Honors & Recognition Register</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "award", title: "", organization: "", date: "", summary: "", recipient: "", attachments: [], showInGallery: false, showcaseImage: "", showcaseCategory: "faculty", showcasePriority: 1 } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Award
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Honor Title</th>
                        <th className="px-4 py-2">Awarding Body</th>
                        <th className="px-4 py-2 font-mono">Date</th>
                        <th className="px-4 py-2">Recipient</th>
                        <th className="px-4 py-2">Gallery Showcase?</th>
                        <th className="px-4 py-2">Showcase Category</th>
                        <th className="px-4 py-2 font-mono">Priority</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "award").map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 font-mono text-black">{item.date}</td>
                          <td className="px-4 py-3 font-semibold text-black">{item.recipient || "—"}</td>
=======
                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 font-mono text-text-muted">{item.date}</td>
                          <td className="px-4 py-3 font-semibold text-text-secondary">{item.recipient || "—"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3">{item.showInGallery ? "Yes ✅" : "No ❌"}</td>
                          <td className="px-4 py-3 capitalize">{item.showcaseCategory || "—"}</td>
                          <td className="px-4 py-3 font-mono">{item.showcasePriority ?? "—"}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this award record?")) {
                                    deleteRecord(item.id);
                                    toast.success("Award removed successfully.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>          </div>
          )}

          {/* ==================== TECHNICAL TRAINING MANAGER ==================== */}
          {activeTab === "training" && (
            <div className="space-y-8">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Technical Training Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Administer training sessions, course codes, syllabus documents, and coordinate PDP schedules.
                </p>
              </div>

              <PageHeroEditor settingsKey="trainingHero" label="Technical Training" />

              {/* Event Image Showcases (Presentations / Participated) */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-6">
                <div>
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Event Image Showcases</h3>
<<<<<<< Updated upstream
                  <p className="text-4xs text-black mt-1">
=======
                  <p className="text-4xs text-text-muted mt-1">
>>>>>>> Stashed changes
                    Image carousels shown at the top of the public Technical Training page. Add photos with captions for each category.
                  </p>
                </div>
                {[
                  { key: "training-img-coord", label: "PDP as Coordinator", items: trainingImgCoord },
                  { key: "training-img-pdp", label: "PDP as Resource Person", items: trainingImgPdp },
                  { key: "training-img-itec", label: "ITEC", items: trainingImgItec },
                  { key: "training-img-host", label: "HOST Programmes", items: trainingImgHost },
                  { key: "training-img-internship", label: "Internship", items: trainingImgInternship },
                ].map((section) => {
                  const sorted = [...section.items].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
                  return (
                    <div key={section.key} className="space-y-3">
                      <div className="flex justify-between items-center border-b border-border/40 pb-2">
                        <h4 className="font-bold text-4xs text-foreground uppercase tracking-wider">{section.label}</h4>
                        <button
                          onClick={() => setEditingItem({ key: section.key, isNew: true, data: { image: "", caption: "", displayOrder: sorted.length + 1 } })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Image
                        </button>
                      </div>
                      {sorted.length === 0 ? (
<<<<<<< Updated upstream
                        <p className="text-4xs text-black italic py-2">No images yet. Click 'Add Image' to add one.</p>
                      ) : (
                        <div className="overflow-x-auto rounded-lg border border-border">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                        <p className="text-4xs text-text-muted italic py-2">No images yet. Click 'Add Image' to add one.</p>
                      ) : (
                        <div className="overflow-x-auto rounded-lg border border-border">
                          <table className="w-full text-xs text-left">
                            <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                              <tr>
                                <th className="px-4 py-2 w-16">Preview</th>
                                <th className="px-4 py-2">Caption</th>
                                <th className="px-4 py-2 text-center w-28">Reorder</th>
                                <th className="px-4 py-2 w-20 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                              {sorted.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-secondary/10">
                                  <td className="px-4 py-2">
                                    <img src={resolveAssetUrl(item.image)} className="h-9 w-16 rounded object-cover border" alt={item.caption || ""} />
                                  </td>
                                  <td className="px-4 py-3 font-semibold leading-snug">
<<<<<<< Updated upstream
                                    {item.caption || <span className="text-black italic">No caption</span>}
=======
                                    {item.caption || <span className="text-text-muted/65 italic">No caption</span>}
>>>>>>> Stashed changes
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <OrderControls
                                      index={idx}
                                      total={sorted.length}
                                      onMoveUp={() => {
                                        if (idx > 0) {
                                          const list = [...sorted];
                                          const t = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = t;
                                          saveDatasetRecords(section.key, list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                          toast.success("Order updated.");
                                        }
                                      }}
                                      onMoveDown={() => {
                                        if (idx < sorted.length - 1) {
                                          const list = [...sorted];
                                          const t = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = t;
                                          saveDatasetRecords(section.key, list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                          toast.success("Order updated.");
                                        }
                                      }}
                                    />
                                  </td>
                                  <td className="px-4 py-3 text-right">
                                    <div className="flex gap-1.5 justify-end">
                                      <button
                                        type="button"
                                        onClick={() => setEditingItem({ key: section.key, isNew: false, data: item })}
<<<<<<< Updated upstream
                                        className="p-1 rounded text-black hover:bg-teal-500/10 cursor-pointer"
=======
                                        className="p-1 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
>>>>>>> Stashed changes
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (confirm("Remove this image?")) {
                                            saveDatasetRecords(section.key, section.items.filter((x) => x.id !== item.id));
                                            toast.success("Image removed.");
                                          }
                                        }}
<<<<<<< Updated upstream
                                        className="p-1 rounded text-black hover:text-black cursor-pointer"
=======
                                        className="p-1 rounded text-text-muted hover:text-destructive cursor-pointer"
>>>>>>> Stashed changes
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Student Internships Manager (also shown on the public Technical Training page) */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Student Internships Manager</h3>
                  <button
                    onClick={() => setEditingItem({ key: "people-internships", isNew: true, data: { name: "", institution: "", topic: "", duration: "", imageUrl: "", cvId: "", status: "active" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Intern Record
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Intern Name / Institution</th>
                        <th className="px-4 py-2">Duration</th>
                        <th className="px-4 py-2 w-28 text-center">Reorder</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {internships.map((item, idx) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3">
                            <span className="font-bold flex items-center gap-1.5">
                              {item.name || item.title}
                              <span className={`inline-flex items-center px-1.5 py-px rounded text-[8px] font-bold uppercase tracking-wider border ${item.status === "past-contributor"
<<<<<<< Updated upstream
                                  ? "bg-amber-500/10 text-black border-amber-500/20"
                                  : "bg-emerald-500/10 text-black border-emerald-500/20"
=======
                                  ? "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                  : "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
>>>>>>> Stashed changes
                                }`}>
                                {item.status === "past-contributor" ? "Past" : "Active"}
                              </span>
                            </span>
<<<<<<< Updated upstream
                            <span className="text-4xs text-black">{item.institution}</span>
                          </td>
                          <td className="px-4 py-3 text-black font-semibold">{item.duration}</td>
=======
                            <span className="text-4xs text-text-muted">{item.institution}</span>
                          </td>
                          <td className="px-4 py-3 text-text-secondary font-semibold">{item.duration}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-center">
                            <OrderControls
                              index={idx}
                              total={internships.length}
                              onMoveUp={() => handleMoveItem("people-internships", internships, idx, "up")}
                              onMoveDown={() => handleMoveItem("people-internships", internships, idx, "down")}
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "people-internships", isNew: false, index: idx, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this intern record?")) {
                                    const itemToDelete = internships[idx];
                                    if (itemToDelete) trackDeletedId("people-internships", itemToDelete.id);
                                    const filtered = internships.filter((_, i) => i !== idx);
                                    saveDatasetRecords("people-internships", filtered);
                                    toast.success("Internship record removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 1. PDP as Resource Person Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">
                    PDP as Resource Person
                  </h3>

                  <button
                    onClick={() =>
                      setEditingItem({
                        key: "repo-records",
                        isNew: true,
                        data: {
                          type: "pdp",
                          title: "",
                          organization: "",
                          code: "",
                          duration: "",
                          mode: "Contact",
                          date: "",
                          attachments: [],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PDP Resource Listing
                  </button>
                </div>

                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Programme Title</th>
                        <th className="px-4 py-2">Code</th>
                        <th className="px-4 py-2">Organizing Institution</th>
                        <th className="px-4 py-2 font-mono">Date / Duration</th>
                        <th className="px-4 py-2">Mode</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-border">
                      {repoRecords
                        .filter((r) => r.type === "pdp")
                        .map((item) => (
                          <tr key={item.id} className="hover:bg-secondary/10">

                            {/* Programme Title */}
                            <td className="px-4 py-3 font-semibold leading-snug">
                              {item.title}
                            </td>

                            {/* Code */}
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-mono">
=======
                            <td className="px-4 py-3 text-text-secondary font-mono">
>>>>>>> Stashed changes
                              {item.code || "—"}
                            </td>

                            {/* Organizing Institution */}
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black">
=======
                            <td className="px-4 py-3 text-text-secondary">
>>>>>>> Stashed changes
                              {item.organization}
                            </td>

                            {/* Date / Duration */}
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-mono">
=======
                            <td className="px-4 py-3 text-text-muted font-mono">
>>>>>>> Stashed changes
                              {item.date} {item.duration && `(${item.duration})`}
                            </td>

                            {/* Mode */}
<<<<<<< Updated upstream
                            <td className="px-4 py-3 text-black font-mono">
=======
                            <td className="px-4 py-3 text-text-secondary font-mono">
>>>>>>> Stashed changes
                              {item.mode || "Contact"}
                            </td>

                            {/* Actions */}
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">

                                <button
                                  onClick={() =>
                                    setEditingItem({
                                      key: "repo-records",
                                      isNew: false,
                                      data: item,
                                    })
                                  }
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>

                                <button
                                  onClick={() => {
                                    if (confirm("Remove this PDP Resource listing?")) {
                                      deleteRecord(item.id);
                                      toast.success("PDP Resource listing removed.");
                                    }
                                  }}
<<<<<<< Updated upstream
                                  className="p-1 rounded text-black hover:text-black"
=======
                                  className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>

                              </div>
                            </td>
                          </tr>
                        ))}

                      {repoRecords.filter((r) => r.type === "pdp").length === 0 && (
                        <tr>
                          <td
                            colSpan={6}
<<<<<<< Updated upstream
                            className="px-4 py-6 text-center text-black"
=======
                            className="px-4 py-6 text-center text-text-muted"
>>>>>>> Stashed changes
                          >
                            No records available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. PDP as Coordinator Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">PDP as Coordinator</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "coord", title: "", organization: "NITTTR Chennai", duration: "", code: "", mode: "Contact", date: "", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PDP Coordinator Listing
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Programme Title</th>
                        <th className="px-4 py-2">Code</th>
                        <th className="px-4 py-2">Organizing Institution</th>
                        <th className="px-4 py-2 font-mono">Duration of Class Handled</th>
                        <th className="px-4 py-2">Mode</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "coord").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>

<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black font-mono">
                            {item.code || "—"}
                          </td>

                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-black">{item.mode || "—"}</td>
=======
                          <td className="px-4 py-3 text-text-muted font-mono">
                            {item.code || "—"}
                          </td>

                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.mode || "—"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this PDP Coordinator listing?")) {
                                    deleteRecord(item.id);
                                    toast.success("PDP Coordinator listing removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "coord").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={6} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={6} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. ITEC Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">ITEC Programmes</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "itec", title: "", place: "", date: "", duration: "", code: "", summary: "", attachments: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add ITEC Programme
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Programme Title</th>
                        <th className="px-4 py-2">Country / Venue</th>
                        <th className="px-4 py-2 font-mono">Date / Duration</th>
                        <th className="px-4 py-2">Participants</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "itec").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.place}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.code || "—"}</td>
=======
                          <td className="px-4 py-3 text-text-secondary">{item.place}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-text-secondary font-mono">{item.code || "—"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this ITEC programme?")) {
                                    deleteRecord(item.id);
                                    toast.success("ITEC programme removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "itec").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. ITP Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">ITP Programmes</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "itp", title: "", place: "", date: "", duration: "", summary: "", attachments: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add ITP Programme
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Programme Title</th>
                        <th className="px-4 py-2">Country / Venue</th>
                        <th className="px-4 py-2 font-mono">Date / Duration</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "itp").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.place}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
=======
                          <td className="px-4 py-3 text-text-secondary">{item.place}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this ITP programme?")) {
                                    deleteRecord(item.id);
                                    toast.success("ITP programme removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "itp").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={4} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={4} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 5. Host Institution Engagement Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Host Institution Engagement</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "host", title: "", organization: "", date: "", duration: "", role: "Visiting Faculty", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Host Engagement
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Programme Title</th>
                        <th className="px-4 py-2">Host Institution</th>
                        <th className="px-4 py-2 font-mono">Date / Duration</th>
                        <th className="px-4 py-2">Role</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "host").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 font-semibold text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-black">{item.role || "Visiting Faculty"}</td>
=======
                          <td className="px-4 py-3 font-semibold text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date} {item.duration && `(${item.duration})`}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.role || "Visiting Faculty"}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this host engagement?")) {
                                    deleteRecord(item.id);
                                    toast.success("Host engagement removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "host").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 6. PG Courses Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">PG Courses</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "pg", title: "", code: "", organization: "M.Tech VLSI & Embedded Systems", duration: "Semester I", mode: "", date: "", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add PG Course
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Subject Name & Code</th>
                        <th className="px-4 py-2">Department / Programme</th>
                        <th className="px-4 py-2">Semester Term</th>
                        <th className="px-4 py-2">No. of Students</th>
                        <th className="px-4 py-2 font-mono">Academic Year</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "pg").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">
                            <span className="font-bold block leading-snug">{item.title}</span>
<<<<<<< Updated upstream
                            {item.code && <span className="text-4xs font-mono text-black block mt-0.5">Code: {item.code}</span>}
                          </td>
                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.duration}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.mode || "—"}</td>
                          <td className="px-4 py-3 font-mono text-black">{item.date}</td>
=======
                            {item.code && <span className="text-4xs font-mono text-teal-500 block mt-0.5">Code: {item.code}</span>}
                          </td>
                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.duration}</td>
                          <td className="px-4 py-3 text-text-secondary font-mono">{item.mode || "—"}</td>
                          <td className="px-4 py-3 font-mono text-text-muted">{item.date}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this PG course?")) {
                                    deleteRecord(item.id);
                                    toast.success("PG course removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "pg").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={6} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={6} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ==================== ACADEMIC ACTIVITIES ==================== */}
          {activeTab === "activities" && (
            <div className="space-y-8">
              <div>
<<<<<<< Updated upstream
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Academic Roles & Activities Manager</h1>
                <p className="text-xs text-black mt-1">
=======
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Academic Activities Manager</h1>
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Maintain timelines of research meetings, keynote talk invitations, workshops, and Board of Studies (BoS) listings.
                </p>
              </div>

<<<<<<< Updated upstream
              <PageHeroEditor settingsKey="academicHero" label="Academic Roles & Activities" />

              {/* Academic Responsibilities Manager */}
              <div className="rounded-xl border border-border bg-card p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">Academic Responsibilities</h3>
                    <p className="text-4xs text-text-muted mt-0.5">Manage the timeline items shown in the Responsibilities card on the Academics page.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingItem({ key: "academic-responsibilities", isNew: true, data: { year: "", title: "", organization: "", period: "", description: "" } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500 text-teal-950 hover:bg-teal-600 text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer shrink-0 self-start sm:self-auto"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Responsibility
                  </button>
                </div>
                {academicResponsibilities.length === 0 ? (
                  <p className="text-4xs text-text-muted italic py-2">Using default responsibilities. Click &apos;Add Responsibility&apos; to add custom entries.</p>
=======
              <PageHeroEditor settingsKey="academicHero" label="Academic Activities" />

              {/* Academic Activities Image Carousel */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2 gap-3">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Image Carousel</h3>
                    <p className="text-4xs text-text-muted mt-1">16:9 image carousel shown at the top of the public Academic Activities page. If empty, images from the academic records are used.</p>
                  </div>
                  <button
                    onClick={() => setEditingItem({ key: "academic-carousel", isNew: true, data: { image: "", caption: "", displayOrder: academicCarouselSorted.length + 1 } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Image
                  </button>
                </div>
                {academicCarouselSorted.length === 0 ? (
                  <p className="text-4xs text-text-muted italic py-2">No carousel images yet. Click 'Add Image' to add one.</p>
>>>>>>> Stashed changes
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
                        <tr>
<<<<<<< Updated upstream
                          <th className="px-4 py-2 w-20">Year</th>
                          <th className="px-4 py-2">Title</th>
                          <th className="px-4 py-2">Organization / Period</th>
=======
                          <th className="px-4 py-2 w-16">Preview</th>
                          <th className="px-4 py-2">Caption</th>
                          <th className="px-4 py-2 text-center w-28">Reorder</th>
>>>>>>> Stashed changes
                          <th className="px-4 py-2 w-20 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
<<<<<<< Updated upstream
                        {academicResponsibilities.map((item) => (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2.5 font-mono font-bold">{item.year || "—"}</td>
                            <td className="px-4 py-2.5 font-semibold">{item.title}</td>
                            <td className="px-4 py-2.5 text-text-secondary">{[item.organization, item.period].filter(Boolean).join(" · ") || "—"}</td>
                            <td className="px-4 py-2.5 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingItem({ key: "academic-responsibilities", isNew: false, data: item })}
=======
                        {academicCarouselSorted.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2">
                              <img src={resolveAssetUrl(item.image)} className="h-9 w-16 rounded object-cover border" alt={item.caption || ""} />
                            </td>
                            <td className="px-4 py-3 font-semibold leading-snug">
                              {item.caption || <span className="text-text-muted/65 italic">No caption</span>}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={academicCarouselSorted.length}
                                onMoveUp={() => {
                                  if (idx > 0) {
                                    const list = [...academicCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = t;
                                    saveDatasetRecords("academic-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                                onMoveDown={() => {
                                  if (idx < academicCarouselSorted.length - 1) {
                                    const list = [...academicCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = t;
                                    saveDatasetRecords("academic-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingItem({ key: "academic-carousel", isNew: false, data: item })}
>>>>>>> Stashed changes
                                  className="p-1 rounded text-teal-500 hover:bg-teal-500/10 cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
<<<<<<< Updated upstream
                                    if (confirm("Remove this responsibility?")) {
                                      saveDatasetRecords("academic-responsibilities", academicResponsibilities.filter((x) => x.id !== item.id));
                                      toast.success("Responsibility removed.");
=======
                                    if (confirm("Remove this carousel image?")) {
                                      saveDatasetRecords("academic-carousel", academicCarousel.filter((x) => x.id !== item.id));
                                      toast.success("Image removed.");
>>>>>>> Stashed changes
                                    }
                                  }}
                                  className="p-1 rounded text-text-muted hover:text-destructive cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

<<<<<<< Updated upstream
              {/* Academic Roles & Activities Image Carousel */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2 gap-3">
                  <div>
                    <h3 className="font-extrabold text-xs text-foreground uppercase">Image Carousel</h3>
                    <p className="text-4xs text-black mt-1">16:9 image carousel shown at the top of the public Academic Roles & Activities page. If empty, images from the academic records are used.</p>
                  </div>
                </div>
              </div>

=======
>>>>>>> Stashed changes
              {/* 1. Research Meeting Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Research Meetings</h3>
                  <button
<<<<<<< Updated upstream
                    onClick={() => setEditingItem({ key: "academic-carousel", isNew: true, data: { image: "", caption: "", displayOrder: academicCarouselSorted.length + 1 } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Image
                  </button>
                </div>
                {academicCarouselSorted.length === 0 ? (
                  <p className="text-4xs text-black italic py-2">No carousel images yet. Click 'Add Image' to add one.</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-border">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                        <tr>
                          <th className="px-4 py-2 w-16">Preview</th>
                          <th className="px-4 py-2">Caption</th>
                          <th className="px-4 py-2 text-center w-28">Reorder</th>
                          <th className="px-4 py-2 w-20 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {academicCarouselSorted.map((item, idx) => (
                          <tr key={item.id} className="hover:bg-secondary/10">
                            <td className="px-4 py-2">
                              <img src={resolveAssetUrl(item.image)} className="h-9 w-16 rounded object-cover border" alt={item.caption || ""} />
                            </td>
                            <td className="px-4 py-3 font-semibold leading-snug">
                              {item.caption || <span className="text-black italic">No caption</span>}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <OrderControls
                                index={idx}
                                total={academicCarouselSorted.length}
                                onMoveUp={() => {
                                  if (idx > 0) {
                                    const list = [...academicCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx - 1]; list[idx - 1] = t;
                                    saveDatasetRecords("academic-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                                onMoveDown={() => {
                                  if (idx < academicCarouselSorted.length - 1) {
                                    const list = [...academicCarouselSorted];
                                    const t = list[idx]; list[idx] = list[idx + 1]; list[idx + 1] = t;
                                    saveDatasetRecords("academic-carousel", list.map((x, i) => ({ ...x, displayOrder: i + 1 })));
                                    toast.success("Order updated.");
                                  }
                                }}
                              />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setEditingItem({ key: "academic-carousel", isNew: false, data: item })}
                                  className="p-1 rounded text-black hover:bg-teal-500/10 cursor-pointer"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm("Remove this carousel image?")) {
                                      saveDatasetRecords("academic-carousel", academicCarousel.filter((x) => x.id !== item.id));
                                      toast.success("Image removed.");
                                    }
                                  }}
                                  className="p-1 rounded text-black hover:text-black cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* 1. Research Meeting Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Research Meetings</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "dc", title: "", subtitle: "", organization: "", date: "", summary: "", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Research Meeting Listing
=======
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "dc", title: "", subtitle: "", organization: "", date: "", summary: "", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Research Meeting Listing
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Research Scholar</th>
                        <th className="px-4 py-2">Affiliated University / Institution</th>
                        <th className="px-4 py-2 font-mono">Date / Year</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "dc").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this research meeting listing?")) {
                                    deleteRecord(item.id);
                                    toast.success("Research meeting listing removed.");
                                  }
                                }}
                                className="p-1 rounded text-text-muted hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "dc").length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. Invited Talks Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Invited Talks</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "talk", title: "", recipient: "", subtitle: "", organization: "", place: "", date: "", summary: "", attachments: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Invited Talk
>>>>>>> Stashed changes
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Research Scholar</th>
                        <th className="px-4 py-2">Affiliated University / Institution</th>
                        <th className="px-4 py-2 font-mono">Date / Year</th>
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Talk Title</th>
                        <th className="px-4 py-2">Speaker</th>
                        <th className="px-4 py-2">Host Institution / Venue</th>
                        <th className="px-4 py-2 font-mono">Date</th>
>>>>>>> Stashed changes
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
<<<<<<< Updated upstream
                      {repoRecords.filter(r => r.type === "dc").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
                          <td className="px-4 py-3 text-black">{item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date}</td>
=======
                      {repoRecords.filter(r => r.type === "talk").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.recipient || item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.organization} {item.place && `, ${item.place}`}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
<<<<<<< Updated upstream
                                  if (confirm("Remove this research meeting listing?")) {
                                    deleteRecord(item.id);
                                    toast.success("Research meeting listing removed.");
                                  }
                                }}
                                className="p-1 rounded text-black hover:text-black"
=======
                                  if (confirm("Remove this invited talk?")) {
                                    deleteRecord(item.id);
                                    toast.success("Invited talk removed.");
                                  }
                                }}
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
<<<<<<< Updated upstream
                      {repoRecords.filter(r => r.type === "dc").length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                      {repoRecords.filter(r => r.type === "talk").length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

<<<<<<< Updated upstream
              {/* 2. Invited Talks Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Invited Talks</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "talk", title: "", recipient: "", subtitle: "", organization: "", place: "", date: "", summary: "", attachments: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Invited Talk
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
                      <tr>
                        <th className="px-4 py-2">Talk Title</th>
                        <th className="px-4 py-2">Speaker</th>
                        <th className="px-4 py-2">Host Institution / Venue</th>
                        <th className="px-4 py-2 font-mono">Date</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "talk").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
                          <td className="px-4 py-3 text-black">{item.recipient || item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-black">{item.organization} {item.place && `, ${item.place}`}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
                                className="p-1 rounded text-black hover:bg-teal-500/10"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this invited talk?")) {
                                    deleteRecord(item.id);
                                    toast.success("Invited talk removed.");
                                  }
                                }}
                                className="p-1 rounded text-black hover:text-black"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "talk").length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

=======
>>>>>>> Stashed changes
              {/* 3. Workshops Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Workshops</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "workshop", title: "", organization: "", duration: "", code: "", date: "", summary: "", attachments: [], images: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Workshop
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Workshop Title</th>
                        <th className="px-4 py-2">Host / Organizing Body</th>
                        <th className="px-4 py-2 font-mono">Date</th>
                        <th className="px-4 py-2">Duration & Participants</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "workshop").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-black">
                            {item.duration}
                            {item.code && <span className="block text-4xs font-mono text-black mt-0.5">Participants: {item.code}</span>}
=======
                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date}</td>
                          <td className="px-4 py-3 text-text-muted">
                            {item.duration}
                            {item.code && <span className="block text-4xs font-mono text-teal-500 mt-0.5">Participants: {item.code}</span>}
>>>>>>> Stashed changes
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this workshop?")) {
                                    deleteRecord(item.id);
                                    toast.success("Workshop removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "workshop").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 4. Board of Studies Manager */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Board of Studies (BoS)</h3>
                  <button
                    onClick={() => setEditingItem({ key: "repo-records", isNew: true, data: { type: "bos", title: "", organization: "", subtitle: "", date: "", summary: "", attachments: [] } })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add BoS Membership
                  </button>
                </div>
                <div className="overflow-x-auto rounded-lg border border-border">
                  <table className="w-full text-xs text-left">
<<<<<<< Updated upstream
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-black font-mono border-b border-border">
=======
                    <thead className="bg-secondary/40 text-[10px] font-bold uppercase tracking-wider text-text-muted font-mono border-b border-border">
>>>>>>> Stashed changes
                      <tr>
                        <th className="px-4 py-2">Role & Academic Body</th>
                        <th className="px-4 py-2">University / Institution</th>
                        <th className="px-4 py-2">Department / Panel</th>
                        <th className="px-4 py-2 font-mono">Date / Tenure</th>
                        <th className="px-4 py-2 w-20 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {repoRecords.filter(r => r.type === "bos").map((item) => (
                        <tr key={item.id} className="hover:bg-secondary/10">
                          <td className="px-4 py-3 font-semibold leading-snug">{item.title}</td>
<<<<<<< Updated upstream
                          <td className="px-4 py-3 text-black">{item.organization}</td>
                          <td className="px-4 py-3 text-black">{item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-black font-mono">{item.date}</td>
=======
                          <td className="px-4 py-3 text-text-secondary">{item.organization}</td>
                          <td className="px-4 py-3 text-text-secondary">{item.subtitle || "—"}</td>
                          <td className="px-4 py-3 text-text-muted font-mono">{item.date}</td>
>>>>>>> Stashed changes
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-1.5 justify-end">
                              <button
                                onClick={() => setEditingItem({ key: "repo-records", isNew: false, data: item })}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:bg-teal-500/10"
=======
                                className="p-1 rounded text-teal-500 hover:bg-teal-500/10"
>>>>>>> Stashed changes
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm("Remove this Board of Studies membership?")) {
                                    deleteRecord(item.id);
                                    toast.success("Board of Studies membership removed.");
                                  }
                                }}
<<<<<<< Updated upstream
                                className="p-1 rounded text-black hover:text-black"
=======
                                className="p-1 rounded text-text-muted hover:text-destructive"
>>>>>>> Stashed changes
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {repoRecords.filter(r => r.type === "bos").length === 0 && (
                        <tr>
<<<<<<< Updated upstream
                          <td colSpan={5} className="px-4 py-6 text-center text-black">No records available.</td>
=======
                          <td colSpan={5} className="px-4 py-6 text-center text-text-muted">No records available.</td>
>>>>>>> Stashed changes
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* ==================== CONTACT DETAILS MANAGER ==================== */}
          {activeTab === "contact" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Contact details content Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Edit office phone numbers, email addresses, working timings, map locations, and direct coordinators list.
                </p>
              </div>

              <PageHeroEditor settingsKey="contactHero" label="Contact Details" />

              <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">

                {/* General Contact Info card */}
                <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                  <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Office General Info</h3>
                  <div className="space-y-3">
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Office Contact Email</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Office Contact Email</span>
>>>>>>> Stashed changes
                      <input
                        type="email"
                        value={settings.contactEmail || ""}
                        onChange={(e) => saveSettings({ ...settings, contactEmail: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                      />
                    </label>
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Google Scholar URL</span>
                      <input
                        type="url"
                        placeholder="https://scholar.google.com/..."
                        value={settings.googleScholarUrl || ""}
                        onChange={(e) => saveSettings({ ...settings, googleScholarUrl: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold text-black uppercase">Vidwan Profile URL</span>
                      <input
                        type="url"
                        placeholder="https://vidwan.inflibnet.ac.in/profile/..."
                        value={settings.vidwanUrl || ""}
                        onChange={(e) => saveSettings({ ...settings, vidwanUrl: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[10px] font-bold text-black uppercase">Office Telephone Phone</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Office Telephone Phone</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.contactPhone || ""}
                        onChange={(e) => saveSettings({ ...settings, contactPhone: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                      />
                    </label>
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Working / Office Hours</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Working / Office Hours</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.workingHours || ""}
                        onChange={(e) => saveSettings({ ...settings, workingHours: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                      />
                    </label>
                    <div>
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase block mb-1">Postal Address</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Postal Address</span>
>>>>>>> Stashed changes
                      <ResizingTextarea
                        value={settings.address || ""}
                        onChange={(val) => saveSettings({ ...settings, address: val })}
                        maxLength={1000}
                      />
                    </div>
                    <div>
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase block mb-1">Additional Address</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Additional Address</span>
>>>>>>> Stashed changes
                      <ResizingTextarea
                        value={settings.additionalAddress || ""}
                        onChange={(val) => saveSettings({ ...settings, additionalAddress: val })}
                        maxLength={1000}
                      />
<<<<<<< Updated upstream
                      <span className="text-[10px] text-black leading-relaxed block mt-1">
=======
                      <span className="text-[10px] text-text-muted leading-relaxed block mt-1">
>>>>>>> Stashed changes
                        Shown as the second address card on the Contact page. Leave blank to mirror the Postal Address.
                      </span>
                    </div>
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Join Us Button Link (Internship Application URL)</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Join Us Button Link (Internship Application URL)</span>
>>>>>>> Stashed changes
                      <input
                        type="url"
                        placeholder="https://forms.google.com/..."
                        value={settings.joinUsLink || ""}
                        onChange={(e) => saveSettings({ ...settings, joinUsLink: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                      />
<<<<<<< Updated upstream
                      <span className="text-[10px] text-black leading-relaxed block mt-1">
=======
                      <span className="text-[10px] text-text-muted leading-relaxed block mt-1">
>>>>>>> Stashed changes
                        Redirecting link for the &quot;JOIN US&quot; button on the Contact page (e.g. internship application form). Leave blank to link to Collaborations &amp; Consultancy.
                      </span>
                    </label>
                  </div>
                </div>

                {/* Map Location Settings card */}
                <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                  <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Map Location Settings</h3>
                  <div className="space-y-3">
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Google Maps Embed URL</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Google Maps Embed URL</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.googleMapsEmbedUrl || ""}
                        onChange={(e) => saveSettings({ ...settings, googleMapsEmbedUrl: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        placeholder="https://www.google.com/maps/embed?pb=..."
                      />
<<<<<<< Updated upstream
                      <span className="text-[10px] text-black leading-relaxed block mt-1">
=======
                      <span className="text-[10px] text-text-muted leading-relaxed block mt-1">
>>>>>>> Stashed changes
                        The iframe source URL (embed link) from Google Maps.
                      </span>
                    </label>
                    <label className="block space-y-1">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-black uppercase">Google Maps Direct Link URL</span>
=======
                      <span className="text-[10px] font-bold text-text-muted uppercase">Google Maps Direct Link URL</span>
>>>>>>> Stashed changes
                      <input
                        type="text"
                        value={settings.googleMapsUrl || ""}
                        onChange={(e) => saveSettings({ ...settings, googleMapsUrl: e.target.value })}
                        className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        placeholder="https://maps.google.com/?q=..."
                      />
<<<<<<< Updated upstream
                      <span className="text-[10px] text-black leading-relaxed block mt-1">
=======
                      <span className="text-[10px] text-text-muted leading-relaxed block mt-1">
>>>>>>> Stashed changes
                        Direct Google Maps link for the "Open in Google Maps" button.
                      </span>
                    </label>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== FOOTER SETTINGS MANAGER ==================== */}
          {activeTab === "footer" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Footer Settings Manager</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Customize global footer sections, quick links, social links, contact info, and copyright notices.
                </p>
              </div>

              {/* 1. Organization Section */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">1. Organization Details</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Organization Name</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Organization Name</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerOrgName || ""}
                      onChange={(e) => saveSettings({ ...settings, footerOrgName: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </label>
                  <div className="sm:col-span-2">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase block mb-1">Organization Description</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Organization Description</span>
>>>>>>> Stashed changes
                    <ResizingTextarea
                      value={settings.footerOrgDesc || ""}
                      onChange={(val) => saveSettings({ ...settings, footerOrgDesc: val })}
                      maxLength={300}
                    />
                  </div>
                </div>
              </div>

              {/* 2. Contact Section */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">2. Contact Information</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Contact Title</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Contact Title</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerContactTitle || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContactTitle: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Email Address</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Email Address</span>
>>>>>>> Stashed changes
                    <input
                      type="email"
                      value={settings.footerContactEmail || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContactEmail: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Phone Number</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Phone Number</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerContactPhone || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContactPhone: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                    />
                  </label>
                  <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Office Address</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Office Address</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerContactAddress || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContactAddress: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-sans"
                    />
                  </label>
                </div>
              </div>

              {/* 3. Navigation Links (Quick Links) */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">3. Navigation / Quick Links</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const links = [...(settings.footerLinks || [])];
                      links.push({ label: "New Link", url: "/" });
                      saveSettings({ ...settings, footerLinks: links });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Link
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Navigation Title</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Navigation Title</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerLinksTitle || ""}
                      onChange={(e) => saveSettings({ ...settings, footerLinksTitle: e.target.value })}
                      className="w-full max-w-md rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>

                  <div className="space-y-2.5 font-sans">
                    {(settings.footerLinks || []).map((link, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/10">
                        <div className="grid grid-cols-2 gap-3 flex-1">
                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-bold text-black uppercase">Link Label</span>
=======
                            <span className="text-[9px] font-bold text-text-muted uppercase">Link Label</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={link.label || ""}
                              onChange={(e) => {
                                const links = [...(settings.footerLinks || [])];
                                links[idx] = { ...link, label: e.target.value };
                                saveSettings({ ...settings, footerLinks: links });
                              }}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500"
                            />
                          </label>
                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-bold text-black uppercase">Link URL / Path</span>
=======
                            <span className="text-[9px] font-bold text-text-muted uppercase">Link URL / Path</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={link.url || ""}
                              onChange={(e) => {
                                const links = [...(settings.footerLinks || [])];
                                links[idx] = { ...link, url: e.target.value };
                                saveSettings({ ...settings, footerLinks: links });
                              }}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500 font-mono"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const links = (settings.footerLinks || []).filter((_, i) => i !== idx);
                            saveSettings({ ...settings, footerLinks: links });
                            toast.success("Link row removed.");
                          }}
<<<<<<< Updated upstream
                          className="p-2 rounded border border-border bg-card hover:bg-secondary text-black hover:text-black shrink-0 mt-4 cursor-pointer"
=======
                          className="p-2 rounded border border-border bg-card hover:bg-secondary text-text-muted hover:text-destructive shrink-0 mt-4 cursor-pointer"
>>>>>>> Stashed changes
                          aria-label="Remove link row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {(settings.footerLinks || []).length === 0 && (
<<<<<<< Updated upstream
                      <p className="text-xs text-black italic py-2">No navigation links added yet.</p>
=======
                      <p className="text-xs text-text-muted italic py-2">No navigation links added yet.</p>
>>>>>>> Stashed changes
                    )}
                  </div>
                </div>
              </div>

              {/* 4. Social Links */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex justify-between items-center border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">4. Social Links</h3>
                  <button
                    type="button"
                    onClick={() => {
                      const socials = [...(settings.footerSocials || [])];
                      socials.push({ label: "LinkedIn", url: "https://linkedin.com" });
                      saveSettings({ ...settings, footerSocials: socials });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] text-4xs font-bold uppercase tracking-wider font-sans cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Link
                  </button>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Social Section Title</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Social Section Title</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerSocialTitle || ""}
                      onChange={(e) => saveSettings({ ...settings, footerSocialTitle: e.target.value })}
                      className="w-full max-w-md rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>

                  <div className="space-y-2.5 font-sans">
                    {(settings.footerSocials || []).map((social, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 rounded-lg border border-border bg-secondary/10">
                        <div className="grid grid-cols-2 gap-3 flex-1">
                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-bold text-black uppercase">Platform / Label</span>
=======
                            <span className="text-[9px] font-bold text-text-muted uppercase">Platform / Label</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={social.label || ""}
                              onChange={(e) => {
                                const socials = [...(settings.footerSocials || [])];
                                socials[idx] = { ...social, label: e.target.value };
                                saveSettings({ ...settings, footerSocials: socials });
                              }}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500 font-sans"
                            />
                          </label>
                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-bold text-black uppercase">Profile URL</span>
=======
                            <span className="text-[9px] font-bold text-text-muted uppercase">Profile URL</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={social.url || ""}
                              onChange={(e) => {
                                const socials = [...(settings.footerSocials || [])];
                                socials[idx] = { ...social, url: e.target.value };
                                saveSettings({ ...settings, footerSocials: socials });
                              }}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-xs outline-none focus:border-teal-500 font-mono"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const socials = (settings.footerSocials || []).filter((_, i) => i !== idx);
                            saveSettings({ ...settings, footerSocials: socials });
                            toast.success("Social link row removed.");
                          }}
<<<<<<< Updated upstream
                          className="p-2 rounded border border-border bg-card hover:bg-secondary text-black hover:text-black shrink-0 mt-4 cursor-pointer"
=======
                          className="p-2 rounded border border-border bg-card hover:bg-secondary text-text-muted hover:text-destructive shrink-0 mt-4 cursor-pointer"
>>>>>>> Stashed changes
                          aria-label="Remove social link row"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                    {(settings.footerSocials || []).length === 0 && (
<<<<<<< Updated upstream
                      <p className="text-xs text-black italic py-2">No social links added yet.</p>
=======
                      <p className="text-xs text-text-muted italic py-2">No social links added yet.</p>
>>>>>>> Stashed changes
                    )}
                  </div>
                </div>
              </div>

              {/* 5. Footer Bottom */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">5. Footer Copyright & Bottom</h3>
                <div className="space-y-3">
                  <label className="block space-y-1">
<<<<<<< Updated upstream
                    <span className="text-[10px] font-bold text-black uppercase">Copyright Text Notice</span>
=======
                    <span className="text-[10px] font-bold text-text-muted uppercase">Copyright Text Notice</span>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={settings.footerCopyright || ""}
                      onChange={(e) => saveSettings({ ...settings, footerCopyright: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-sans"
                    />
                  </label>
                </div>
              </div>

            </div>
          )}

          {/* ==================== SETTINGS & BACKUP ==================== */}
          {activeTab === "backup" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Settings & Global Website Backup</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Maintain system health, export current datasets, restore configurations, or reset variables back to default seed data.
                </p>
              </div>

              {/* Warning Header */}
              <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 flex items-start gap-3">
<<<<<<< Updated upstream
                <Award className="h-4.5 w-4.5 text-black shrink-0 mt-0.5" />
                <div className="text-xs text-black space-y-1">
=======
                <Award className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs text-text-secondary space-y-1">
>>>>>>> Stashed changes
                  <span className="font-bold text-foreground block uppercase font-mono tracking-wider">Accidental Deletion Protection active</span>
                  <p>
                    Export a local backup before making extensive database additions. If you make a mistake, importing a previously exported JSON backup restores the full site structure.
                  </p>
                </div>
<<<<<<< Updated upstream
              </div>

              <SmartDocImport />

            {/* Backup Actions Card */}
              <div className="p-6 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Website Backup Control Panel</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">

                  {/* Export Word Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export Website to PDF</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Download the entire live website (all existing &amp; newly added data) in a uniformly structured PDF file.
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const data = exportSiteBackup();
                        await exportWebsiteToWord(data, "aazhi_website_content", repoRecords as unknown as Record<string, unknown>[]);
                        toast.success("Website exported to PDF successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-black font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <FileText className="h-3.5 w-3.5" /> Export Website (.pdf)
                    </button>
                  </div>

                  {/* Export CV / Resume Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export CV / Resume</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Download a clean personal Academic CV / Resume (.doc) with projects, awards, publications, and activities.
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const data = exportSiteBackup();
                        await exportProfileCvToWord(data, "sakthivel_murugan_cv", repoRecords as unknown as Record<string, unknown>[]);
                        toast.success("Academic CV / Resume (.pdf) exported successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-black font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <FileText className="h-3.5 w-3.5" /> Export CV (.pdf)
                    </button>
                  </div>

                  {/* Export Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export Website Data</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Download a single JSON file containing all settings, custom assets, profiles, and record databases.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const data = exportSiteBackup();
                        const blob = new Blob([data], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `uwarl_website_backup_${new Date().toISOString().split("T")[0]}.json`;
                        a.click();
                        toast.success("JSON backup file exported and downloaded successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-black font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <Download className="h-3.5 w-3.5" /> Export Backup
                    </button>
                  </div>

                  {/* Import Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Import Website Data</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Upload a previously exported JSON backup to completely restore settings and all records.
                      </p>
                    </div>
                    <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-secondary text-foreground text-black font-bold uppercase tracking-wider transition cursor-pointer select-none">
                      <Upload className="h-3.5 w-3.5 text-black" /> Upload Backup JSON
                      <input
                        type="file"
                        className="hidden"
                        accept="application/json"
                        onChange={handleImportFileChange}
                      />
                    </label>
                  </div>

                  {/* Reset Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Reset to Default Data</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Clear all custom edits and reset the site back to the original static seed records.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm("WARNING: This will wipe ALL your edits, custom images, uploaded PDFs, and settings! Are you sure you want to reset to defaults?")) {
                          resetSiteToDefaults();
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-white text-black font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Reset Site
                    </button>
                  </div>

                  {/* Publish to Backend Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Publish all to Supabase</span>
                      <p className="text-[10px] text-black mt-1 leading-relaxed">
                        Push current local settings, datasets, records, carousels, and page text to the backend database.
                      </p>
                    </div>
                    <button
                      onClick={handlePublishAllToBackend}
                      disabled={publishingToBackend}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-black text-black font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-60"
                    >
                      <Upload className="h-3.5 w-3.5" /> {publishingToBackend ? "Publishing..." : "Publish Now"}
                    </button>
                  </div>

                </div>
              </div>

              {/* Forensic Browser Storage Card */}
              <div className="p-6 rounded-xl border border-border bg-card space-y-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Forensic Browser Storage Audit</h3>
                  <button
                    onClick={() => refreshForensicMetrics()}
                    className="px-2 py-1 bg-secondary text-foreground rounded text-[10px] uppercase font-bold hover:bg-secondary/80 transition"
                  >
                    Refresh metrics
                  </button>
                </div>

                {forensicMetrics && (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs font-mono">
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-black uppercase block">localStorage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.localStorageSize} KB</span>
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-black uppercase block">sessionStorage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.sessionStorageSize} KB</span>
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-black uppercase block">IndexedDB</span>
                      <span className="font-bold text-foreground">{forensicMetrics.indexedDbSize} KB</span>
                      {forensicMetrics.indexedDbNames?.length > 0 && (
                        <span className="text-[9px] text-black block truncate" title={forensicMetrics.indexedDbNames.join(', ')}>
                          ({forensicMetrics.indexedDbNames.length} DBs)
                        </span>
                      )}
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-black uppercase block">Cache Storage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.cacheStorageSize} KB</span>
                      {forensicMetrics.cacheNames?.length > 0 && (
                        <span className="text-[9px] text-black block truncate" title={forensicMetrics.cacheNames.join(', ')}>
                          ({forensicMetrics.cacheNames.length} caches)
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {forensicMetrics && (
                  <div className="p-4 bg-secondary/20 rounded-lg border border-border/60 text-xs space-y-2">
                    <span className="font-bold text-foreground block uppercase font-mono tracking-wider">Browser Storage Estimate (navigator.storage.estimate)</span>
                    <div className="grid grid-cols-3 gap-2 font-mono">
                      <div>
                        <span className="text-[9px] text-black uppercase block">Quota</span>
                        <span className="font-bold text-foreground">{(forensicMetrics.quota / (1024 * 1024 * 1024)).toFixed(2)} GB</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-black uppercase block">Usage</span>
                        <span className="font-bold text-foreground">{(forensicMetrics.usage / 1024).toFixed(3)} KB</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-black uppercase block">Percentage</span>
                        <span className="font-bold text-foreground">{forensicMetrics.percentageUsed}%</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-secondary/20 rounded-lg border border-border/60 text-xs space-y-3">
                  <div>
                    <span className="font-bold text-foreground block uppercase font-mono tracking-wider">QuotaExceededError Simulation</span>
                    <p className="text-[10px] text-black mt-1 leading-relaxed">
                      This runs an automated simulation that temporarily fills localStorage to the browser's 5MB limit, triggers a write event that raises a QuotaExceededError, captures forensic metrics at the exact moment of failure, and cleans up the temporary storage.
                    </p>
                  </div>

                  <button
                    id="btn-run-simulation"
                    disabled={simulationRunning}
                    onClick={async () => {
                      setSimulationRunning(true);
                      setSimulationResults(null);
                      try {
                        if (typeof window !== "undefined" && (window as any).__runQuotaExceededSimulation) {
                          const res = await (window as any).__runQuotaExceededSimulation();
                          setSimulationResults(res);
                          refreshForensicMetrics();
                          toast.success("QuotaExceededError simulation finished successfully!");
                        } else {
                          toast.error("Simulation script not loaded on window.");
                        }
                      } catch (err: any) {
                        toast.error(`Simulation failed: ${err.message || err}`);
                      } finally {
                        setSimulationRunning(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-black font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-50"
                  >
                    {simulationRunning ? "Running Simulation..." : "Run Quota Simulation"}
                  </button>

                  <button
                    id="btn-run-normal-upload"
                    disabled={simulationRunning}
                    onClick={async () => {
                      setSimulationRunning(true);
                      try {
                        const dummyContent = new Uint8Array(150 * 1024);
                        const dummyFile = new File([dummyContent], `normal_upload_${Date.now()}.png`, { type: "image/png" });
                        const assetId = await registerAsset(dummyFile, "image", "Simulation", "Simulated normal upload");
                        await refreshForensicMetrics();
                        toast.success(`Normal upload simulated successfully! Asset ID: ${assetId}`);
                      } catch (err: any) {
                        toast.error(`Normal upload simulation failed: ${err.message || err}`);
                      } finally {
                        setSimulationRunning(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-500/20 text-black hover:bg-teal-500/30 border border-teal-500/30 text-black font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-50 ml-2"
                  >
                    Simulate Normal Upload
                  </button>

                  {simulationResults && (
                    <div className="mt-4 p-4 rounded-lg bg-black/35 border border-border/80 text-black font-mono space-y-3">
                      <span className="font-bold text-black block uppercase font-sans tracking-widest text-[9px]">Simulation Audit Output</span>

                      <div className="space-y-1">
                        <span className="font-bold text-foreground block">1. Baseline Storage (Before Simulation)</span>
                        <pre className="text-black overflow-x-auto p-2 bg-secondary/30 rounded border border-border/40">
                          {JSON.stringify(simulationResults.before, null, 2)}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="font-bold block text-black">2. Storage at Moment of QuotaExceededError Failure</span>
                        <pre className="text-black overflow-x-auto p-2 bg-amber-500/5 rounded border border-amber-500/20 text-wrap break-all">
                          {JSON.stringify(simulationResults.failure, null, 2)}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="font-bold text-foreground block">3. Restored Storage (After Cleanup)</span>
                        <pre className="text-black overflow-x-auto p-2 bg-secondary/30 rounded border border-border/40">
                          {JSON.stringify(simulationResults.after, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* General Site Footer Settings card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Global Metadata & Footer Settings</h3>
                <div className="space-y-4">
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-black uppercase">Public Website Brand Name</span>
                    <input
                      type="text"
                      value={settings.siteName || ""}
                      onChange={(e) => saveSettings({ ...settings, siteName: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-black uppercase">Public Header tag Description</span>
                    <input
                      type="text"
                      value={settings.siteDescription || ""}
                      onChange={(e) => saveSettings({ ...settings, siteDescription: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-black uppercase">Footer Content / Copyright</span>
                    <input
                      type="text"
                      value={settings.footerContent || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContent: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                </div>
              </div>

            </div>
          )}

          {/* ==================== MODAL DIALOG EDITOR FOR ALL SECTIONS ==================== */}
          {editingItem && (
            <div
              className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 overflow-y-auto backdrop-blur-xs font-sans"
              onClick={() => setEditingItem(null)}
            >
              <div
                className="my-8 w-full max-w-2xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-border px-5 py-3 shrink-0">
                  <h2 className="text-xs font-black text-foreground uppercase tracking-widest">
                    {editingItem.isNew ? "Add New" : "Edit"} Record
                  </h2>
                  <button
                    onClick={() => setEditingItem(null)}
                    className="p-1 rounded hover:bg-secondary text-black hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Modal Content Scroll */}
                <div className="px-5 py-4 max-h-[65vh] overflow-y-auto space-y-4">

                  {/* 0. EDITOR: KEY LABORATORY FACTS */}
                  {editingItem.key === "home-facts" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Fact Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Established"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Fact Value</span>
                        <input
                          type="text"
                          value={editingItem.data.value || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, value: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. 2015"
                        />
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer mt-2 text-xs font-semibold text-foreground">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.active}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, active: e.target.checked } })}
                          className="rounded border-border text-black focus:ring-teal-500"
                        />
                        <span>Active (Show on Home Page)</span>
                      </label>
                    </div>
                  )}

                  {/* 1. EDITOR: RESEARCH FOCUS CARD */}
                  {editingItem.key === "home-research-focus" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Focus Area Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
=======
              </div>

              {/* Backup Actions Card */}
              <div className="p-6 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Website Backup Control Panel</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">

                  {/* Export Word Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export Website to PDF</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Download the entire live website (all existing &amp; newly added data) in a uniformly structured PDF file.
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const data = exportSiteBackup();
                        await exportWebsiteToWord(data, "aazhi_website_content", repoRecords as unknown as Record<string, unknown>[]);
                        toast.success("Website exported to PDF successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <FileText className="h-3.5 w-3.5" /> Export Website (.pdf)
                    </button>
                  </div>

                  {/* Export CV / Resume Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export CV / Resume</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Download a clean personal Academic CV / Resume (.doc) with projects, awards, publications, and activities.
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const data = exportSiteBackup();
                        await exportProfileCvToWord(data, "sakthivel_murugan_cv", repoRecords as unknown as Record<string, unknown>[]);
                        toast.success("Academic CV / Resume (.pdf) exported successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <FileText className="h-3.5 w-3.5" /> Export CV (.pdf)
                    </button>
                  </div>

                  {/* Export Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Export Website Data</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Download a single JSON file containing all settings, custom assets, profiles, and record databases.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        const data = exportSiteBackup();
                        const blob = new Blob([data], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `uwarl_website_backup_${new Date().toISOString().split("T")[0]}.json`;
                        a.click();
                        toast.success("JSON backup file exported and downloaded successfully!");
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <Download className="h-3.5 w-3.5" /> Export Backup
                    </button>
                  </div>

                  {/* Import Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Import Website Data</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Upload a previously exported JSON backup to completely restore settings and all records.
                      </p>
                    </div>
                    <label className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-border bg-card hover:bg-secondary text-foreground text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none">
                      <Upload className="h-3.5 w-3.5 text-teal-500" /> Upload Backup JSON
                      <input
                        type="file"
                        className="hidden"
                        accept="application/json"
                        onChange={handleImportFileChange}
                      />
                    </label>
                  </div>

                  {/* Reset Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Reset to Default Data</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Clear all custom edits and reset the site back to the original static seed records.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm("WARNING: This will wipe ALL your edits, custom images, uploaded PDFs, and settings! Are you sure you want to reset to defaults?")) {
                          resetSiteToDefaults();
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-white text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none"
                    >
                      <RefreshCw className="h-3.5 w-3.5" /> Reset Site
                    </button>
                  </div>

                  {/* Publish to Backend Card */}
                  <div className="p-4 rounded-lg bg-secondary/20 border border-border flex flex-col justify-between gap-3 text-center">
                    <div>
                      <span className="font-bold text-foreground block text-xs">Publish all to Supabase</span>
                      <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                        Push current local settings, datasets, records, carousels, and page text to the backend database.
                      </p>
                    </div>
                    <button
                      onClick={handlePublishAllToBackend}
                      disabled={publishingToBackend}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-sky-950 text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-60"
                    >
                      <Upload className="h-3.5 w-3.5" /> {publishingToBackend ? "Publishing..." : "Publish Now"}
                    </button>
                  </div>

                </div>
              </div>

              {/* Forensic Browser Storage Card */}
              <div className="p-6 rounded-xl border border-border bg-card space-y-4">
                <div className="flex items-center justify-between border-b border-border/40 pb-2">
                  <h3 className="font-extrabold text-xs text-foreground uppercase">Forensic Browser Storage Audit</h3>
                  <button
                    onClick={() => refreshForensicMetrics()}
                    className="px-2 py-1 bg-secondary text-foreground rounded text-[10px] uppercase font-bold hover:bg-secondary/80 transition"
                  >
                    Refresh metrics
                  </button>
                </div>

                {forensicMetrics && (
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-xs font-mono">
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-text-muted uppercase block">localStorage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.localStorageSize} KB</span>
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-text-muted uppercase block">sessionStorage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.sessionStorageSize} KB</span>
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-text-muted uppercase block">IndexedDB</span>
                      <span className="font-bold text-foreground">{forensicMetrics.indexedDbSize} KB</span>
                      {forensicMetrics.indexedDbNames?.length > 0 && (
                        <span className="text-[9px] text-text-muted block truncate" title={forensicMetrics.indexedDbNames.join(', ')}>
                          ({forensicMetrics.indexedDbNames.length} DBs)
                        </span>
                      )}
                    </div>
                    <div className="p-3 bg-secondary/10 rounded-lg border border-border/40">
                      <span className="text-[10px] text-text-muted uppercase block">Cache Storage</span>
                      <span className="font-bold text-foreground">{forensicMetrics.cacheStorageSize} KB</span>
                      {forensicMetrics.cacheNames?.length > 0 && (
                        <span className="text-[9px] text-text-muted block truncate" title={forensicMetrics.cacheNames.join(', ')}>
                          ({forensicMetrics.cacheNames.length} caches)
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {forensicMetrics && (
                  <div className="p-4 bg-secondary/20 rounded-lg border border-border/60 text-xs space-y-2">
                    <span className="font-bold text-foreground block uppercase font-mono tracking-wider">Browser Storage Estimate (navigator.storage.estimate)</span>
                    <div className="grid grid-cols-3 gap-2 font-mono">
                      <div>
                        <span className="text-[9px] text-text-muted uppercase block">Quota</span>
                        <span className="font-bold text-foreground">{(forensicMetrics.quota / (1024 * 1024 * 1024)).toFixed(2)} GB</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-text-muted uppercase block">Usage</span>
                        <span className="font-bold text-foreground">{(forensicMetrics.usage / 1024).toFixed(3)} KB</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-text-muted uppercase block">Percentage</span>
                        <span className="font-bold text-foreground">{forensicMetrics.percentageUsed}%</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="p-4 bg-secondary/20 rounded-lg border border-border/60 text-xs space-y-3">
                  <div>
                    <span className="font-bold text-foreground block uppercase font-mono tracking-wider">QuotaExceededError Simulation</span>
                    <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                      This runs an automated simulation that temporarily fills localStorage to the browser's 5MB limit, triggers a write event that raises a QuotaExceededError, captures forensic metrics at the exact moment of failure, and cleans up the temporary storage.
                    </p>
                  </div>

                  <button
                    id="btn-run-simulation"
                    disabled={simulationRunning}
                    onClick={async () => {
                      setSimulationRunning(true);
                      setSimulationResults(null);
                      try {
                        if (typeof window !== "undefined" && (window as any).__runQuotaExceededSimulation) {
                          const res = await (window as any).__runQuotaExceededSimulation();
                          setSimulationResults(res);
                          refreshForensicMetrics();
                          toast.success("QuotaExceededError simulation finished successfully!");
                        } else {
                          toast.error("Simulation script not loaded on window.");
                        }
                      } catch (err: any) {
                        toast.error(`Simulation failed: ${err.message || err}`);
                      } finally {
                        setSimulationRunning(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#561C24] text-white text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-50"
                  >
                    {simulationRunning ? "Running Simulation..." : "Run Quota Simulation"}
                  </button>

                  <button
                    id="btn-run-normal-upload"
                    disabled={simulationRunning}
                    onClick={async () => {
                      setSimulationRunning(true);
                      try {
                        const dummyContent = new Uint8Array(150 * 1024);
                        const dummyFile = new File([dummyContent], `normal_upload_${Date.now()}.png`, { type: "image/png" });
                        const assetId = await registerAsset(dummyFile, "image", "Simulation", "Simulated normal upload");
                        await refreshForensicMetrics();
                        toast.success(`Normal upload simulated successfully! Asset ID: ${assetId}`);
                      } catch (err: any) {
                        toast.error(`Normal upload simulation failed: ${err.message || err}`);
                      } finally {
                        setSimulationRunning(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-500/20 text-teal-400 hover:bg-teal-500/30 border border-teal-500/30 text-3xs font-bold uppercase tracking-wider transition cursor-pointer select-none disabled:opacity-50 ml-2"
                  >
                    Simulate Normal Upload
                  </button>

                  {simulationResults && (
                    <div className="mt-4 p-4 rounded-lg bg-black/35 border border-border/80 text-3xs font-mono space-y-3">
                      <span className="font-bold text-teal-400 block uppercase font-sans tracking-widest text-[9px]">Simulation Audit Output</span>

                      <div className="space-y-1">
                        <span className="font-bold text-foreground block">1. Baseline Storage (Before Simulation)</span>
                        <pre className="text-text-secondary overflow-x-auto p-2 bg-secondary/30 rounded border border-border/40">
                          {JSON.stringify(simulationResults.before, null, 2)}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="font-bold block text-amber-400">2. Storage at Moment of QuotaExceededError Failure</span>
                        <pre className="text-amber-400 overflow-x-auto p-2 bg-amber-500/5 rounded border border-amber-500/20 text-wrap break-all">
                          {JSON.stringify(simulationResults.failure, null, 2)}
                        </pre>
                      </div>

                      <div className="space-y-1">
                        <span className="font-bold text-foreground block">3. Restored Storage (After Cleanup)</span>
                        <pre className="text-text-secondary overflow-x-auto p-2 bg-secondary/30 rounded border border-border/40">
                          {JSON.stringify(simulationResults.after, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* General Site Footer Settings card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Global Metadata & Footer Settings</h3>
                <div className="space-y-4">
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Public Website Brand Name</span>
                    <input
                      type="text"
                      value={settings.siteName || ""}
                      onChange={(e) => saveSettings({ ...settings, siteName: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Public Header tag Description</span>
                    <input
                      type="text"
                      value={settings.siteDescription || ""}
                      onChange={(e) => saveSettings({ ...settings, siteDescription: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[10px] font-bold text-text-muted uppercase">Footer Content / Copyright</span>
                    <input
                      type="text"
                      value={settings.footerContent || ""}
                      onChange={(e) => saveSettings({ ...settings, footerContent: e.target.value })}
                      className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                    />
                  </label>
                </div>
              </div>

            </div>
          )}

          {/* ==================== MODAL DIALOG EDITOR FOR ALL SECTIONS ==================== */}
          {editingItem && (
            <div
              className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 overflow-y-auto backdrop-blur-xs font-sans"
              onClick={() => setEditingItem(null)}
            >
              <div
                className="my-8 w-full max-w-2xl rounded-xl border border-border bg-background shadow-2xl overflow-hidden text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-border px-5 py-3 shrink-0">
                  <h2 className="text-xs font-black text-foreground uppercase tracking-widest">
                    {editingItem.isNew ? "Add New" : "Edit"} Record
                  </h2>
                  <button
                    onClick={() => setEditingItem(null)}
                    className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Modal Content Scroll */}
                <div className="px-5 py-4 max-h-[65vh] overflow-y-auto space-y-4">

                  {/* 0. EDITOR: KEY LABORATORY FACTS */}
                  {editingItem.key === "home-facts" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Fact Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Established"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Fact Value</span>
                        <input
                          type="text"
                          value={editingItem.data.value || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, value: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. 2015"
                        />
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer mt-2 text-xs font-semibold text-foreground">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.active}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, active: e.target.checked } })}
                          className="rounded border-border text-teal-500 focus:ring-teal-500"
                        />
                        <span>Active (Show on Home Page)</span>
                      </label>
                    </div>
                  )}

                  {/* 1. EDITOR: RESEARCH FOCUS CARD */}
                  {editingItem.key === "home-research-focus" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Focus Area Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Lucide Icon Name</span>
                        <input
                          type="text"
                          value={editingItem.data.icon || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, icon: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          placeholder="e.g. Compass, Bot, Cpu, Globe"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Focus Description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={180}
                        />
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Focus Tags (Comma Separated)</span>
                        <input
                          type="text"
                          value={Array.isArray(editingItem.data.tags) ? editingItem.data.tags.join(", ") : editingItem.data.tags || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, tags: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Sonar, MIMO, Telemetry"
                        />
                      </label>
                    </div>
                  )}

                  {/* 2. EDITOR: METRIC COUNTER */}
                  {editingItem.key === "homepageStats" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Counter Title Label</span>
                        <input
                          type="text"
                          value={editingItem.data.label || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, label: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Counter Numeric Value</span>
                        <input
                          type="text"
                          value={editingItem.data.value || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, value: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          placeholder="e.g. 169, 15+, 26"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Lucide Icon Name</span>
                        <input
                          type="text"
                          value={editingItem.data.icon || "FileText"}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, icon: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Details description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={120}
                        />
                      </div>
                    </div>
                  )}

                  {/* 3. EDITOR: LABORATORY HIGHLIGHT */}
                  {editingItem.key === "home-highlights" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Highlight Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Visual Tag Category</span>
                        <input
                          type="text"
                          value={editingItem.data.tag || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, tag: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. ROV Platform, Acoustic Testing"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Scope Description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={220}
                        />
                      </div>
                      {/* Highlight Specifications */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Specification 1 Label</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[0]?.label || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[0]) currentSpecs[0] = { label: "", value: "" };
                              currentSpecs[0].label = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Capacity"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Specification 1 Value</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[0]?.value || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[0]) currentSpecs[0] = { label: "", value: "" };
                              currentSpecs[0].value = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 10,874 Litres"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Specification 2 Label</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[1]?.label || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[1]) currentSpecs[1] = { label: "", value: "" };
                              currentSpecs[1].label = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Equipment"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Specification 2 Value</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[1]?.value || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[1]) currentSpecs[1] = { label: "", value: "" };
                              currentSpecs[1].value = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Modular Thrusters"
                          />
                        </label>
                      </div>

                      <AssetUploadInput
                        label="Highlight Banner Image"
                        value={editingItem.data.image || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, image: val } })}
                        category="highlights"
                      />
                    </div>
                  )}


                  {/* 5. EDITOR: FUNDED PROJECT RECORD */}
                  {editingItem.key === "research-projects" && (
                    <div className="space-y-4">
                      {editingItem.data.type === "phd" ? (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Scholar Name</span>
                            <input
                              type="text"
                              value={editingItem.data.scholar || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, scholar: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Research Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Research Area</span>
                            <input
                              type="text"
                              value={editingItem.data.researchArea || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              placeholder="e.g. Underground Communication"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Publication Count</span>
                              <input
                                type="number"
                                value={editingItem.data.publicationCount || 0}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, publicationCount: parseInt(e.target.value) || 0 } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Status</span>
                              <select
                                value={editingItem.data.status || "Active"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="Active">Active</option>
                                <option value="Coursework Completed">Coursework Completed</option>
                                <option value="Thesis Submitted">Thesis Submitted</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </label>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Project One-Line Summary</span>
                            <ResizingTextarea
                              value={editingItem.data.projectSummary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, projectSummary: val } })}
                              maxLength={300}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Full Detailed Description</span>
                            <ResizingTextarea
                              value={editingItem.data.fullDescription || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fullDescription: val } })}
                              maxLength={1000}
                            />
                          </div>
                          <AssetUploadInput
                            label="Scholar Portrait Photo"
                            value={editingItem.data.thumbnail || ""}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                            category="projects"
                          />
                        </>
                      ) : editingItem.data.type === "student" ? (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Project Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Sponsoring Agency</span>
                              <input
                                type="text"
                                value={editingItem.data.fundingAgency || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fundingAgency: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Sponsorship Amount</span>
                              <input
                                type="text"
                                value={editingItem.data.amount || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, amount: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration Term</span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Role</span>
                              <input
                                type="text"
                                value={editingItem.data.role || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, role: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                          </div>
                        </>
                      ) : (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Project Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Project Category</span>
                              <select
                                value={editingItem.data.type || "external"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, type: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="external">External Funded</option>
                                <option value="internal">Internal Funded</option>
                              </select>
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Sponsoring Agency</span>
                              <input
                                type="text"
                                value={editingItem.data.fundingAgency || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fundingAgency: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Sponsorship Amount</span>
                              <input
                                type="text"
                                value={editingItem.data.amount || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, amount: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration Term</span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Principal Investigator</span>
                              <input
                                type="text"
                                value={editingItem.data.pi || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, pi: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Co-Investigator(s)</span>
                              <input
                                type="text"
                                value={editingItem.data.copi || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, copi: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Team Members (Comma Separated)</span>
                              <input
                                type="text"
                                value={editingItem.data.team || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, team: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Publications Count</span>
                              <input
                                type="number"
                                value={editingItem.data.publicationCount || 0}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, publicationCount: parseInt(e.target.value) || 0 } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Project Status</span>
                              <select
                                value={editingItem.data.status || "Ongoing"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="Ongoing">Ongoing</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </label>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Detailed Project Scope</span>
                            <ResizingTextarea
                              value={editingItem.data.description || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                              maxLength={500}
                            />
                          </div>

                          <AssetUploadInput
                            label="Attach Research Report PDF"
                            value={Array.isArray(editingItem.data.documents) ? editingItem.data.documents[0] || "" : editingItem.data.documents || ""}
                            type="document"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val ? [val] : [] } })}
                            category="reports"
                          />
                        </>
                      )}
                    </div>
                  )}

                  {/* 6. EDITOR: FACILITIES / EQUIPMENT */}
                  {editingItem.key === "research-facilities" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Facility Name</span>
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Short Summary (One-line)</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={250}
                          placeholder="Brief summary of this facility category"
                        />
                      </div>
                    </div>
                  )}

                  {editingItem.key === "research-equipment" && (
                    <div className="space-y-4 text-xs font-sans">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Equipment Name</span>
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Facility Category</span>
                        <select
                          value={editingItem.data.category || (facilities[0]?.id || "")}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, category: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        >
                          <option value="">-- Uncategorized / Select Category --</option>
                          {facilities.map((fac) => (
                            <option key={fac.id} value={fac.id}>
                              {fac.name || fac.title}
                            </option>
                          ))}
                        </select>
                      </label>



                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Short Description</span>
                        <ResizingTextarea
                          value={editingItem.data.purpose || editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, purpose: val, description: val } })}
                          maxLength={250}
                          placeholder="Brief summary of the equipment (max 250 chars)"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Full Description</span>
                        <ResizingTextarea
                          value={editingItem.data.fullDescription || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fullDescription: val } })}
                          maxLength={1000}
                          placeholder="Detailed technical overview and features (max 1000 chars)"
                        />
                      </div>

                      {/* Key-Value Specifications Editor */}
                      <div className="space-y-2 border border-border/60 rounded-xl p-3 bg-secondary/10">
                        <div className="flex justify-between items-center border-b border-border/30 pb-1.5">
                          <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider font-mono">
                            Technical Specifications
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const currentSpecs = editingItem.data.specs ? (Array.isArray(editingItem.data.specs) ? editingItem.data.specs : JSON.parse(editingItem.data.specs)) : [];
                              const updated = [...currentSpecs, { label: "", value: "" }];
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                            }}
                            className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-teal-500 rounded border border-teal-500/25 text-5xs uppercase font-bold tracking-wider"
                          >
                            + Add Specification
                          </button>
                        </div>

                        {(() => {
                          const rawSpecs = editingItem.data.specs;
                          let list: { label: string; value: string }[] = [];
                          if (rawSpecs) {
                            if (Array.isArray(rawSpecs)) list = rawSpecs;
                            else {
                              try {
                                const parsed = JSON.parse(rawSpecs);
                                if (Array.isArray(parsed)) list = parsed;
                              } catch { }
                            }
                          }

                          return list.length === 0 ? (
                            <p className="text-[10px] text-text-muted italic">No specifications added.</p>
                          ) : (
                            <div className="space-y-2">
                              {list.map((spec, sIdx) => (
                                <div key={sIdx} className="flex gap-2 items-center">
                                  <input
                                    type="text"
                                    placeholder="Spec Key (e.g. Weight)"
                                    value={spec.label || ""}
                                    onChange={(e) => {
                                      const updated = [...list];
                                      updated[sIdx] = { ...updated[sIdx], label: e.target.value };
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-3xs outline-none focus:border-teal-500"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Spec Value (e.g. 15 kg)"
                                    value={spec.value || ""}
                                    onChange={(e) => {
                                      const updated = [...list];
                                      updated[sIdx] = { ...updated[sIdx], value: e.target.value };
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-3xs outline-none focus:border-teal-500"
                                  />
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (sIdx === 0) return;
                                        const updated = [...list];
                                        const temp = updated[sIdx];
                                        updated[sIdx] = updated[sIdx - 1];
                                        updated[sIdx - 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      disabled={sIdx === 0}
                                      className="p-1 rounded hover:bg-secondary text-text-muted disabled:opacity-40"
                                      title="Move Up"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (sIdx === list.length - 1) return;
                                        const updated = [...list];
                                        const temp = updated[sIdx];
                                        updated[sIdx] = updated[sIdx + 1];
                                        updated[sIdx + 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      disabled={sIdx === list.length - 1}
                                      className="p-1 rounded hover:bg-secondary text-text-muted disabled:opacity-40"
                                      title="Move Down"
                                    >
                                      ▼
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = list.filter((_, i) => i !== sIdx);
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      className="p-1 rounded hover:bg-destructive/10 text-destructive text-3xs font-bold"
                                      title="Delete"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Dynamic Applications Array Editor */}
                      <div className="space-y-2 border border-border/60 rounded-xl p-3 bg-secondary/10">
                        <div className="flex justify-between items-center border-b border-border/30 pb-1.5">
                          <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider font-mono">
                            Applications
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const currentApps = Array.isArray(editingItem.data.applications) ? editingItem.data.applications : [];
                              const updated = [...currentApps, ""];
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                            }}
                            className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-teal-500 rounded border border-teal-500/25 text-5xs uppercase font-bold tracking-wider"
                          >
                            + Add Application
                          </button>
                        </div>

                        {(() => {
                          const appsList = Array.isArray(editingItem.data.applications) ? editingItem.data.applications : [];

                          return appsList.length === 0 ? (
                            <p className="text-[10px] text-text-muted italic">No applications added.</p>
                          ) : (
                            <div className="space-y-2">
                              {appsList.map((app: any, aIdx: number) => (
                                <div key={aIdx} className="flex gap-2 items-center">
                                  <input
                                    type="text"
                                    placeholder="e.g. Sonar Calibration"
                                    value={app || ""}
                                    onChange={(e) => {
                                      const updated = [...appsList];
                                      updated[aIdx] = e.target.value;
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-3xs outline-none focus:border-teal-500 font-semibold"
                                  />
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (aIdx === 0) return;
                                        const updated = [...appsList];
                                        const temp = updated[aIdx];
                                        updated[aIdx] = updated[aIdx - 1];
                                        updated[aIdx - 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      disabled={aIdx === 0}
                                      className="p-1 rounded hover:bg-secondary text-text-muted disabled:opacity-40"
                                      title="Move Up"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (aIdx === appsList.length - 1) return;
                                        const updated = [...appsList];
                                        const temp = updated[aIdx];
                                        updated[aIdx] = updated[aIdx + 1];
                                        updated[aIdx + 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      disabled={aIdx === appsList.length - 1}
                                      className="p-1 rounded hover:bg-secondary text-text-muted disabled:opacity-40"
                                      title="Move Down"
                                    >
                                      ▼
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = appsList.filter((_: any, i: number) => i !== aIdx);
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      className="p-1 rounded hover:bg-destructive/10 text-destructive text-3xs font-bold"
                                      title="Delete"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Notes / Additional Remarks</span>
                        <ResizingTextarea
                          value={editingItem.data.notes || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, notes: val } })}
                          maxLength={500}
                          placeholder="Additional remarks or notes about this equipment"
                        />
                      </div>

                      <AssetUploadInput
                        label="Equipment Calibration Photo (Primary / Single Image Fallback)"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="equipment"
                      />

                      <MultiAssetUploadInput
                        label="Equipment Photos Gallery (Multiple Images)"
                        values={editingItem.data.images || []}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                        category="equipment"
                      />
                    </div>
                  )}

                  {/* 7. EDITOR: FACULTY PROFILE ENHANCEMENT */}
                  {editingItem.key === "faculty" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Faculty Full Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || editingItem.data.title || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value, title: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Academic Designation</span>
                          <input
                            type="text"
                            value={editingItem.data.designation || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, designation: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Affiliated Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Department</span>
                          <input
                            type="text"
                            value={editingItem.data.department || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, department: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Department of ECE"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Qualification</span>
                          <input
                            type="text"
                            value={editingItem.data.qualification || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, qualification: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Ph.D., M.E."
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Specialization / Core domain</span>
                          <input
                            type="text"
                            value={editingItem.data.specialization || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, specialization: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Underwater Acoustics / Deep Learning"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Research Area</span>
                          <input
                            type="text"
                            value={editingItem.data.researchArea || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Under Water Acoustics"
                          />
                        </label>
                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Research Interests (Comma Separated)</span>
                          <input
                            type="text"
                            value={editingItem.data.researchInterests || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchInterests: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Ambient Noise, Sonar Telemetry"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Faculty Email</span>
                          <input
                            type="email"
                            value={editingItem.data.email || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, email: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Faculty Phone</span>
                          <input
                            type="text"
                            value={editingItem.data.phone || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, phone: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">ORCID Identifier Code</span>
                          <input
                            type="text"
                            value={editingItem.data.orcid || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, orcid: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 0000-0002-1825-0097"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Google Scholar Link</span>
                          <input
                            type="text"
                            value={editingItem.data.googleScholar || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, googleScholar: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Official Profile Link</span>
                          <input
                            type="text"
                            value={editingItem.data.link || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Brief Biography</span>
                        <ResizingTextarea
                          value={editingItem.data.bio || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, bio: val } })}
                          maxLength={500}
                        />
                      </div>

                      <AssetUploadInput
                        label="Faculty Photo Image"
                        value={editingItem.data.imageUrl || editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val, thumbnail: val } })}
                        category="faculty"
                      />

                      {/* PDF Storage Separation compliance */}
                      <AssetUploadInput
                        label="Curriculum Vitae (CV) PDF Document"
                        value={editingItem.data.cvId || ""}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, cvId: val } })}
                        category="cv"
                      />
                    </div>
                  )}

                  {/* 8. EDITOR: RESEARCH SCHOLAR */}
                  {editingItem.key === "scholars" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Scholar Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Mode of Study</span>
                          <select
                            value={editingItem.data.mode || "Full Time"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, mode: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none"
                          >
                            <option value="Full Time">Full Time</option>
                            <option value="Part Time">Part Time</option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Current Academic Status</span>
                          <select
                            value={editingItem.data.academicStatus || "Active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, academicStatus: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none"
                          >
                            <option value="Active">Active / Coursework Ongoing</option>
                            <option value="Coursework Completed">Coursework Completed</option>
                            <option value="Thesis Submitted">Thesis Submitted</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Associated Project</span>
                        <input
                          type="text"
                          value={editingItem.data.associatedProject || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, associatedProject: e.target.value } })}
>>>>>>> Stashed changes
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Lucide Icon Name</span>
                        <input
                          type="text"
                          value={editingItem.data.icon || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, icon: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          placeholder="e.g. Compass, Bot, Cpu, Globe"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Focus Description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={180}
                        />
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Focus Tags (Comma Separated)</span>
                        <input
                          type="text"
                          value={Array.isArray(editingItem.data.tags) ? editingItem.data.tags.join(", ") : editingItem.data.tags || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, tags: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Sonar, MIMO, Telemetry"
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">ResearchGate / Personal Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>

                      <AssetUploadInput
                        label="Scholar Profile Picture"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="scholars"
                      />
                    </div>
                  )}

                  {/* 9. EDITOR: PROJECT STAFF */}
                  {editingItem.key === "staff" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Staff Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Designation / Role</span>
                        <input
                          type="text"
                          value={editingItem.data.designation || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, designation: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Project Associate-I"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Consortium Project Affiliation</span>
                        <input
                          type="text"
                          value={editingItem.data.associatedProject || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, associatedProject: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>

                      <AssetUploadInput
                        label="Staff Profile Picture"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="staff"
                      />
                    </div>
                  )}

                  {/* 10. EDITOR: INTERNSHIP WITH TOPIC IN ADMIN AND CV CERTIFICATE */}
                  {editingItem.key === "people-internships" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Intern Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Sponsoring Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Deployment Duration</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. June - July 2024"
                          />
                        </label>
                      </div>

                      <AssetUploadInput
                        label="Intern Photograph"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="internships"
                      />

                    </div>
                  )}

                  {/* 10a. EDITOR: PHD GRADUATES */}
                  {editingItem.key === "phd-graduates" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Graduate Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Research Area / Domain</span>
                          <input
                            type="text"
                            value={editingItem.data.researchArea || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Graduation Year / Date</span>
                          <input
                            type="text"
                            value={editingItem.data.graduationDate || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, graduationDate: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. Month Year or Year"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                      <AssetUploadInput
                        label="Graduate Photograph"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="phd"
                      />
                    </div>
                  )}


                  {/* 10c. EDITOR: UG ALUMNI */}
                  {editingItem.key === "ug-alumni" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Alumnus Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. SSN College of Engineering"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Duration / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 2020 - 2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Area / Topic</span>
                          <input
                            type="text"
                            value={editingItem.data.topic || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, topic: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Underwater Robotics"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
>>>>>>> Stashed changes
                        />
                      </label>
                    </div>
                  )}

<<<<<<< Updated upstream
                  {/* 2. EDITOR: METRIC COUNTER */}
                  {editingItem.key === "homepageStats" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Counter Title Label</span>
                        <input
                          type="text"
                          value={editingItem.data.label || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, label: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Counter Numeric Value</span>
                        <input
                          type="text"
                          value={editingItem.data.value || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, value: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          placeholder="e.g. 169, 15+, 26"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Lucide Icon Name</span>
                        <input
                          type="text"
                          value={editingItem.data.icon || "FileText"}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, icon: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Details description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={120}
                        />
                      </div>
                    </div>
                  )}

                  {/* 3. EDITOR: LABORATORY HIGHLIGHT */}
                  {editingItem.key === "home-highlights" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Highlight Title</span>
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Visual Tag Category</span>
                        <input
                          type="text"
                          value={editingItem.data.tag || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, tag: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. ROV Platform, Acoustic Testing"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Scope Description</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={220}
                        />
                      </div>
                      {/* Highlight Specifications */}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Specification 1 Label</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[0]?.label || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[0]) currentSpecs[0] = { label: "", value: "" };
                              currentSpecs[0].label = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Capacity"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Specification 1 Value</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[0]?.value || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[0]) currentSpecs[0] = { label: "", value: "" };
                              currentSpecs[0].value = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 10,874 Litres"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Specification 2 Label</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[1]?.label || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[1]) currentSpecs[1] = { label: "", value: "" };
                              currentSpecs[1].label = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Equipment"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Specification 2 Value</span>
                          <input
                            type="text"
                            value={editingItem.data.specs?.[1]?.value || ""}
                            onChange={(e) => {
                              const currentSpecs = [...(editingItem.data.specs || [])];
                              if (!currentSpecs[1]) currentSpecs[1] = { label: "", value: "" };
                              currentSpecs[1].value = e.target.value;
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: currentSpecs } });
                            }}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Modular Thrusters"
=======
                  {/* 10d. EDITOR: PG ALUMNI */}
                  {editingItem.key === "pg-alumni" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Alumnus Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">M.E. Programme Name</span>
                        <input
                          type="text"
                          value={editingItem.data.programme || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, programme: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          placeholder="e.g. M.E. Applied Electronics"
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. SSN College of Engineering"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Duration / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 2020 - 2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Area / Topic</span>
                          <input
                            type="text"
                            value={editingItem.data.topic || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, topic: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Underwater Robotics"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                    </div>
                  )}

                  {/* 11. EDITOR: AWARDS CAROUSEL BANNER */}
                  {editingItem.key === "award-banner" && (
                    <div className="space-y-4">
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">
                        Carousel Banner Editor
                      </span>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Recipient Name</span>
                          <input
                            type="text"
                            value={editingItem.data.recipient || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, recipient: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Award / Honor Title</span>
                          <input
                            type="text"
                            value={editingItem.data.title || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Awarding Body / Organization</span>
                          <input
                            type="text"
                            value={editingItem.data.organization || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Year / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 2023–2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Category Group</span>
                          <select
                            value={editingItem.data.category || "faculty"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, category: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          >
                            <option value="faculty">Faculty Award Carousel</option>
                            <option value="student">Student Award Carousel</option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Slide Duration (seconds)</span>
                          <input
                            type="number"
                            value={editingItem.data.duration || 5}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: Number(e.target.value) } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
>>>>>>> Stashed changes
                          />
                        </label>
                      </div>

                      <AssetUploadInput
<<<<<<< Updated upstream
                        label="Highlight Banner Image"
                        value={editingItem.data.image || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, image: val } })}
                        category="highlights"
=======
                        label="Banner Photograph"
                        value={editingItem.data.url || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, url: val } })}
                        category="awards"
>>>>>>> Stashed changes
                      />
                    </div>
                  )}

<<<<<<< Updated upstream

                  {/* 5. EDITOR: FUNDED PROJECT RECORD */}
                  {editingItem.key === "research-projects" && (
                    <div className="space-y-4">
                      {editingItem.data.type === "phd" ? (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Scholar Name</span>
                            <input
                              type="text"
                              value={editingItem.data.scholar || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, scholar: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Research Title</span>
=======
                  {/* 12. EDITOR: GENERAL REPOSITORY ACADEMIC RECORD */}
                  {editingItem.key === "repo-records" && (
                    <div className="space-y-4 font-sans text-xs">
                      {/* Publication */}
                      {editingItem.data.type === "publication" && (
                        <div className="space-y-4">
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Publication Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Publication Subtype</span>
                            <select
                              value={editingItem.data.subtype || "Journal"}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, subtype: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            >
                              <option value="Journal">Journal</option>
                              <option value="Conference">Conference</option>
                              <option value="Book">Book</option>
                              <option value="Book Chapter">Book Chapter</option>
                              <option value="Patent">Patent</option>
                            </select>
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Publication Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase">Research Area</span>
                            <input
                              type="text"
                              value={editingItem.data.researchArea || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              placeholder="e.g. Underground Communication"
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase">Author List</span>
                            <input
                              type="text"
                              value={editingItem.data.authors || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, authors: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              placeholder="e.g. A. Sen, B. Mitra"
>>>>>>> Stashed changes
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Publication Count</span>
                              <input
                                type="number"
                                value={editingItem.data.publicationCount || 0}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, publicationCount: parseInt(e.target.value) || 0 } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Status</span>
                              <select
                                value={editingItem.data.status || "Active"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="Active">Active</option>
                                <option value="Coursework Completed">Coursework Completed</option>
                                <option value="Thesis Submitted">Thesis Submitted</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </label>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Project One-Line Summary</span>
                            <ResizingTextarea
                              value={editingItem.data.projectSummary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, projectSummary: val } })}
                              maxLength={300}
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Full Detailed Description</span>
                            <ResizingTextarea
                              value={editingItem.data.fullDescription || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fullDescription: val } })}
                              maxLength={1000}
                            />
                          </div>
                          <AssetUploadInput
                            label="Scholar Portrait Photo"
                            value={editingItem.data.thumbnail || ""}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                            category="projects"
                          />
                        </>
                      ) : editingItem.data.type === "student" ? (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Project Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Sponsoring Agency</span>
                              <input
                                type="text"
                                value={editingItem.data.fundingAgency || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fundingAgency: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Sponsorship Amount</span>
                              <input
                                type="text"
                                value={editingItem.data.amount || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, amount: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Duration Term</span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Role</span>
                              <input
                                type="text"
                                value={editingItem.data.role || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, role: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                          </div>
                        </>
                      ) : (
                        <>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Project Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Project Category</span>
                              <select
                                value={editingItem.data.type || "external"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, type: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="external">External Funded</option>
                                <option value="internal">Internal Funded</option>
                              </select>
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Sponsoring Agency</span>
                              <input
                                type="text"
                                value={editingItem.data.fundingAgency || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fundingAgency: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Sponsorship Amount</span>
                              <input
                                type="text"
                                value={editingItem.data.amount || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, amount: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Duration Term</span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Principal Investigator</span>
                              <input
                                type="text"
                                value={editingItem.data.pi || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, pi: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Co-Investigator(s)</span>
                              <input
                                type="text"
                                value={editingItem.data.copi || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, copi: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Team Members (Comma Separated)</span>
                              <input
                                type="text"
                                value={editingItem.data.team || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, team: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Publications Count</span>
                              <input
                                type="number"
                                value={editingItem.data.publicationCount || 0}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, publicationCount: parseInt(e.target.value) || 0 } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Project Status</span>
                              <select
                                value={editingItem.data.status || "Ongoing"}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              >
                                <option value="Ongoing">Ongoing</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </label>
                          </div>

                          <div>
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Detailed Project Scope</span>
                            <ResizingTextarea
                              value={editingItem.data.description || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                              maxLength={500}
                            />
                          </div>

                          <AssetUploadInput
                            label="Attach Research Report PDF"
                            value={Array.isArray(editingItem.data.documents) ? editingItem.data.documents[0] || "" : editingItem.data.documents || ""}
                            type="document"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val ? [val] : [] } })}
                            category="reports"
                          />
                        </>
                      )}
                    </div>
                  )}

                  {/* 6. EDITOR: FACILITIES / EQUIPMENT */}
                  {editingItem.key === "research-facilities" && (
                    <div className="space-y-4">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Facility Name</span>
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Short Summary (One-line)</span>
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={250}
                          placeholder="Brief summary of this facility category"
                        />
                      </div>
                    </div>
                  )}

                  {editingItem.key === "research-equipment" && (
                    <div className="space-y-4 text-xs font-sans">
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Equipment Name</span>
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>

                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Facility Category</span>
                        <select
                          value={editingItem.data.category || (facilities[0]?.id || "")}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, category: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        >
                          <option value="">-- Uncategorized / Select Category --</option>
                          {facilities.map((fac) => (
                            <option key={fac.id} value={fac.id}>
                              {fac.name || fac.title}
                            </option>
                          ))}
                        </select>
                      </label>



                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Short Description</span>
                        <ResizingTextarea
                          value={editingItem.data.purpose || editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, purpose: val, description: val } })}
                          maxLength={250}
                          placeholder="Brief summary of the equipment (max 250 chars)"
                        />
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Full Description</span>
                        <ResizingTextarea
                          value={editingItem.data.fullDescription || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, fullDescription: val } })}
                          maxLength={1000}
                          placeholder="Detailed technical overview and features (max 1000 chars)"
                        />
                      </div>

                      {/* Key-Value Specifications Editor */}
                      <div className="space-y-2 border border-border/60 rounded-xl p-3 bg-secondary/10">
                        <div className="flex justify-between items-center border-b border-border/30 pb-1.5">
                          <span className="text-[10px] font-bold text-black uppercase tracking-wider font-mono">
                            Technical Specifications
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const currentSpecs = editingItem.data.specs ? (Array.isArray(editingItem.data.specs) ? editingItem.data.specs : JSON.parse(editingItem.data.specs)) : [];
                              const updated = [...currentSpecs, { label: "", value: "" }];
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                            }}
                            className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-black rounded border border-teal-500/25 text-5xs uppercase font-bold tracking-wider"
                          >
                            + Add Specification
                          </button>
                        </div>

                        {(() => {
                          const rawSpecs = editingItem.data.specs;
                          let list: { label: string; value: string }[] = [];
                          if (rawSpecs) {
                            if (Array.isArray(rawSpecs)) list = rawSpecs;
                            else {
                              try {
                                const parsed = JSON.parse(rawSpecs);
                                if (Array.isArray(parsed)) list = parsed;
                              } catch { }
                            }
                          }

                          return list.length === 0 ? (
                            <p className="text-[10px] text-black italic">No specifications added.</p>
                          ) : (
                            <div className="space-y-2">
                              {list.map((spec, sIdx) => (
                                <div key={sIdx} className="flex gap-2 items-center">
                                  <input
                                    type="text"
                                    placeholder="Spec Key (e.g. Weight)"
                                    value={spec.label || ""}
                                    onChange={(e) => {
                                      const updated = [...list];
                                      updated[sIdx] = { ...updated[sIdx], label: e.target.value };
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-black outline-none focus:border-teal-500"
                                  />
                                  <input
                                    type="text"
                                    placeholder="Spec Value (e.g. 15 kg)"
                                    value={spec.value || ""}
                                    onChange={(e) => {
                                      const updated = [...list];
                                      updated[sIdx] = { ...updated[sIdx], value: e.target.value };
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-black outline-none focus:border-teal-500"
                                  />
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (sIdx === 0) return;
                                        const updated = [...list];
                                        const temp = updated[sIdx];
                                        updated[sIdx] = updated[sIdx - 1];
                                        updated[sIdx - 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      disabled={sIdx === 0}
                                      className="p-1 rounded hover:bg-secondary text-black disabled:opacity-40"
                                      title="Move Up"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (sIdx === list.length - 1) return;
                                        const updated = [...list];
                                        const temp = updated[sIdx];
                                        updated[sIdx] = updated[sIdx + 1];
                                        updated[sIdx + 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      disabled={sIdx === list.length - 1}
                                      className="p-1 rounded hover:bg-secondary text-black disabled:opacity-40"
                                      title="Move Down"
                                    >
                                      ▼
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = list.filter((_, i) => i !== sIdx);
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, specs: JSON.stringify(updated) } });
                                      }}
                                      className="p-1 rounded hover:bg-destructive/10 text-black text-black font-bold"
                                      title="Delete"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      {/* Dynamic Applications Array Editor */}
                      <div className="space-y-2 border border-border/60 rounded-xl p-3 bg-secondary/10">
                        <div className="flex justify-between items-center border-b border-border/30 pb-1.5">
                          <span className="text-[10px] font-bold text-black uppercase tracking-wider font-mono">
                            Applications
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const currentApps = Array.isArray(editingItem.data.applications) ? editingItem.data.applications : [];
                              const updated = [...currentApps, ""];
                              setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                            }}
                            className="px-2 py-1 bg-teal-500/10 hover:bg-teal-500/20 text-black rounded border border-teal-500/25 text-5xs uppercase font-bold tracking-wider"
                          >
                            + Add Application
                          </button>
                        </div>

                        {(() => {
                          const appsList = Array.isArray(editingItem.data.applications) ? editingItem.data.applications : [];

                          return appsList.length === 0 ? (
                            <p className="text-[10px] text-black italic">No applications added.</p>
                          ) : (
                            <div className="space-y-2">
                              {appsList.map((app: any, aIdx: number) => (
                                <div key={aIdx} className="flex gap-2 items-center">
                                  <input
                                    type="text"
                                    placeholder="e.g. Sonar Calibration"
                                    value={app || ""}
                                    onChange={(e) => {
                                      const updated = [...appsList];
                                      updated[aIdx] = e.target.value;
                                      setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                    }}
                                    className="flex-1 rounded border border-border bg-background px-2 py-1 text-black outline-none focus:border-teal-500 font-semibold"
                                  />
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (aIdx === 0) return;
                                        const updated = [...appsList];
                                        const temp = updated[aIdx];
                                        updated[aIdx] = updated[aIdx - 1];
                                        updated[aIdx - 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      disabled={aIdx === 0}
                                      className="p-1 rounded hover:bg-secondary text-black disabled:opacity-40"
                                      title="Move Up"
                                    >
                                      ▲
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (aIdx === appsList.length - 1) return;
                                        const updated = [...appsList];
                                        const temp = updated[aIdx];
                                        updated[aIdx] = updated[aIdx + 1];
                                        updated[aIdx + 1] = temp;
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      disabled={aIdx === appsList.length - 1}
                                      className="p-1 rounded hover:bg-secondary text-black disabled:opacity-40"
                                      title="Move Down"
                                    >
                                      ▼
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const updated = appsList.filter((_: any, i: number) => i !== aIdx);
                                        setEditingItem({ ...editingItem, data: { ...editingItem.data, applications: updated } });
                                      }}
                                      className="p-1 rounded hover:bg-destructive/10 text-black text-black font-bold"
                                      title="Delete"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Notes / Additional Remarks</span>
                        <ResizingTextarea
                          value={editingItem.data.notes || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, notes: val } })}
                          maxLength={500}
                          placeholder="Additional remarks or notes about this equipment"
                        />
                      </div>

                      <AssetUploadInput
                        label="Equipment Calibration Photo (Primary / Single Image Fallback)"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="equipment"
                      />

                      <MultiAssetUploadInput
                        label="Equipment Photos Gallery (Multiple Images)"
                        values={editingItem.data.images || []}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                        category="equipment"
                      />
                    </div>
                  )}

                  {/* 7. EDITOR: FACULTY PROFILE ENHANCEMENT */}
                  {editingItem.key === "faculty" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Faculty Full Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || editingItem.data.title || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value, title: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Academic Designation</span>
                          <input
                            type="text"
                            value={editingItem.data.designation || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, designation: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Affiliated Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Department</span>
                          <input
                            type="text"
                            value={editingItem.data.department || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, department: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Department of ECE"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Qualification</span>
                          <input
                            type="text"
                            value={editingItem.data.qualification || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, qualification: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Ph.D., M.E."
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Specialization / Core domain</span>
                          <input
                            type="text"
                            value={editingItem.data.specialization || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, specialization: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Underwater Acoustics / Deep Learning"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Research Area</span>
                          <input
                            type="text"
                            value={editingItem.data.researchArea || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Under Water Acoustics"
                          />
                        </label>
                        <label className="block space-y-1 sm:col-span-2">
                          <span className="text-[10px] font-bold text-black uppercase">Research Interests (Comma Separated)</span>
                          <input
                            type="text"
                            value={editingItem.data.researchInterests || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchInterests: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g., Ambient Noise, Sonar Telemetry"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Faculty Email</span>
                          <input
                            type="email"
                            value={editingItem.data.email || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, email: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Faculty Phone</span>
                          <input
                            type="text"
                            value={editingItem.data.phone || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, phone: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">ORCID Identifier Code</span>
                          <input
                            type="text"
                            value={editingItem.data.orcid || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, orcid: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 0000-0002-1825-0097"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Google Scholar Link</span>
                          <input
                            type="text"
                            value={editingItem.data.googleScholar || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, googleScholar: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Official Profile Link</span>
                          <input
                            type="text"
                            value={editingItem.data.link || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Brief Biography</span>
                        <ResizingTextarea
                          value={editingItem.data.bio || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, bio: val } })}
                          maxLength={500}
                        />
                      </div>

                      <AssetUploadInput
                        label="Faculty Photo Image"
                        value={editingItem.data.imageUrl || editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val, thumbnail: val } })}
                        category="faculty"
                      />

                      {/* PDF Storage Separation compliance */}
                      <AssetUploadInput
                        label="Curriculum Vitae (CV) PDF Document"
                        value={editingItem.data.cvId || ""}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, cvId: val } })}
                        category="cv"
                      />
                    </div>
                  )}

                  {/* 8. EDITOR: RESEARCH SCHOLAR */}
                  {editingItem.key === "scholars" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Scholar Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Mode of Study</span>
                          <select
                            value={editingItem.data.mode || "Full Time"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, mode: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none"
                          >
                            <option value="Full Time">Full Time</option>
                            <option value="Part Time">Part Time</option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Current Academic Status</span>
                          <select
                            value={editingItem.data.academicStatus || "Active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, academicStatus: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none"
                          >
                            <option value="Active">Active / Coursework Ongoing</option>
                            <option value="Coursework Completed">Coursework Completed</option>
                            <option value="Thesis Submitted">Thesis Submitted</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Associated Project</span>
                        <input
                          type="text"
                          value={editingItem.data.associatedProject || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, associatedProject: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">ResearchGate / Personal Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>

                      <AssetUploadInput
                        label="Scholar Profile Picture"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="scholars"
                      />
                    </div>
                  )}

                  {/* 9. EDITOR: PROJECT STAFF */}
                  {editingItem.key === "staff" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Staff Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Designation / Role</span>
                        <input
                          type="text"
                          value={editingItem.data.designation || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, designation: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          placeholder="e.g. Project Associate-I"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Consortium Project Affiliation</span>
                        <input
                          type="text"
                          value={editingItem.data.associatedProject || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, associatedProject: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                        />
                      </label>

                      <AssetUploadInput
                        label="Staff Profile Picture"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="staff"
                      />
                    </div>
                  )}

                  {/* 10. EDITOR: INTERNSHIP WITH TOPIC IN ADMIN AND CV CERTIFICATE */}
                  {editingItem.key === "people-internships" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Intern Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Sponsoring Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Deployment Duration</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. June - July 2024"
                          />
                        </label>
                      </div>

                      <AssetUploadInput
                        label="Intern Photograph"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="internships"
                      />

                    </div>
                  )}

                  {/* 10a. EDITOR: PHD GRADUATES */}
                  {editingItem.key === "phd-graduates" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Graduate Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Research Area / Domain</span>
                          <input
                            type="text"
                            value={editingItem.data.researchArea || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchArea: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Graduation Year / Date</span>
                          <input
                            type="text"
                            value={editingItem.data.graduationDate || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, graduationDate: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. Month Year or Year"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                      <AssetUploadInput
                        label="Graduate Photograph"
                        value={editingItem.data.imageUrl || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, imageUrl: val } })}
                        category="phd"
                      />
                    </div>
                  )}


                  {/* 10c. EDITOR: UG ALUMNI */}
                  {editingItem.key === "ug-alumni" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Alumnus Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. SSN College of Engineering"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Duration / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 2020 - 2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Area / Topic</span>
                          <input
                            type="text"
                            value={editingItem.data.topic || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, topic: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Underwater Robotics"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                    </div>
                  )}

                  {/* 10d. EDITOR: PG ALUMNI */}
                  {editingItem.key === "pg-alumni" && (
                    <div className="space-y-4 font-sans text-xs">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Alumnus Name</span>
                          <input
                            type="text"
                            value={editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Classification Status</span>
                          <select
                            value={editingItem.data.status || "active"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, status: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="active">Active</option>
                            <option value="past-contributor">Past Contributor</option>
                          </select>
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">M.E. Programme Name</span>
                        <input
                          type="text"
                          value={editingItem.data.programme || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, programme: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          placeholder="e.g. M.E. Applied Electronics"
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Institution</span>
                          <input
                            type="text"
                            value={editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. SSN College of Engineering"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Duration / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.duration || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. 2020 - 2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Area / Topic</span>
                          <input
                            type="text"
                            value={editingItem.data.topic || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, topic: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            placeholder="e.g. Underwater Robotics"
                          />
                        </label>
                      </div>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Academic Profile Link</span>
                        <input
                          type="text"
                          value={editingItem.data.link || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, link: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                    </div>
                  )}

                  {/* 11. EDITOR: AWARDS CAROUSEL BANNER */}
                  {editingItem.key === "award-banner" && (
                    <div className="space-y-4">
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">
                        Carousel Banner Editor
                      </span>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Recipient Name</span>
                          <input
                            type="text"
                            value={editingItem.data.recipient || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, recipient: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Award / Honor Title</span>
                          <input
                            type="text"
                            value={editingItem.data.title || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Awarding Body / Organization</span>
                          <input
                            type="text"
                            value={editingItem.data.organization || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Year / Period</span>
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 2023–2024"
                          />
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Category Group</span>
                          <select
                            value={editingItem.data.category || "faculty"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, category: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          >
                            <option value="faculty">Faculty Award Carousel</option>
                            <option value="student">Student Award Carousel</option>
                          </select>
                        </label>
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Slide Duration (seconds)</span>
                          <input
                            type="number"
                            value={editingItem.data.duration || 5}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: Number(e.target.value) } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                      </div>

                      <AssetUploadInput
                        label="Banner Photograph"
                        value={editingItem.data.url || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, url: val } })}
                        category="awards"
                      />
                    </div>
                  )}

                  {/* 12. EDITOR: GENERAL REPOSITORY ACADEMIC RECORD */}
                  {editingItem.key === "repo-records" && (
                    <div className="space-y-4 font-sans text-xs">
                      {/* Publication */}
                      {editingItem.data.type === "publication" && (
                        <div className="space-y-4">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Publication Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Publication Subtype</span>
                            <select
                              value={editingItem.data.subtype || "Journal"}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, subtype: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            >
                              <option value="Journal">Journal</option>
                              <option value="Conference">Conference</option>
                              <option value="Book">Book</option>
                              <option value="Book Chapter">Book Chapter</option>
                              <option value="Internship">Publications Through Internship</option>
                              <option value="Patent">Patent</option>
                            </select>
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Publication Title</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Author List</span>
                            <input
                              type="text"
                              value={editingItem.data.authors || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, authors: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              placeholder="e.g. A. Sen, B. Mitra"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Journal / Venue / Publisher</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Journal / Venue / Publisher</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">DOI Reference URL/Code</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">DOI Reference URL/Code</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.doi || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, doi: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Publication Date</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Publication Date</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="YYYY-MM-DD or YYYY"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Abstract / Summary</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Abstract / Summary</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={800}
                            />
                          </div>
                          <AttachmentsManager
                            label="PDF Reprints / Associated Documents"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="publications"
                          />
                        </div>
                      )}

                      {editingItem.data.type === "award" && (
                        <div className="space-y-6">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Award / Honor Record Editor</span>

                          {/* Group 1: General Info */}
                          <div className="p-4 rounded-xl border border-border/50 bg-secondary/10 space-y-4">
                            <span className="text-[9px] font-extrabold text-black uppercase tracking-wider block">1. General Information</span>

                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-black uppercase">Award Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Award / Honor Record Editor</span>

                          {/* Group 1: General Info */}
                          <div className="p-4 rounded-xl border border-border/50 bg-secondary/10 space-y-4">
                            <span className="text-[9px] font-extrabold text-teal-500/80 uppercase tracking-wider block">1. General Information</span>

                            <label className="block space-y-1">
                              <span className="text-[10px] font-bold text-text-muted uppercase">Award Title</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.title || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                              />
                            </label>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="block space-y-1">
<<<<<<< Updated upstream
                                <span className="text-[10px] font-bold text-black uppercase">Award Recipient</span>
=======
                                <span className="text-[10px] font-bold text-text-muted uppercase">Award Recipient</span>
>>>>>>> Stashed changes
                                <input
                                  type="text"
                                  value={editingItem.data.recipient || ""}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, recipient: e.target.value } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                                />
                              </label>

                              <label className="block space-y-1">
<<<<<<< Updated upstream
                                <span className="text-[10px] font-bold text-black uppercase">Awarding Organization</span>
=======
                                <span className="text-[10px] font-bold text-text-muted uppercase">Awarding Organization</span>
>>>>>>> Stashed changes
                                <input
                                  type="text"
                                  value={editingItem.data.organization || ""}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                                />
                              </label>

                              <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                                <span className="text-[10px] font-bold text-black uppercase">Award Date</span>
=======
                                <span className="text-[10px] font-bold text-text-muted uppercase">Award Date</span>
>>>>>>> Stashed changes
                                <input
                                  type="text"
                                  value={editingItem.data.date || ""}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                  placeholder="e.g. 2024-05-12 or 2024"
                                />
                              </label>
                            </div>

                            <div>
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase block mb-1">Award Citation / Description</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Award Citation / Description</span>
>>>>>>> Stashed changes
                              <ResizingTextarea
                                value={editingItem.data.summary || ""}
                                onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                                maxLength={500}
                              />
                            </div>
                          </div>

                          {/* Group 2: Audience & Carousel Categorization */}
                          <div className="p-4 rounded-xl border border-border/50 bg-secondary/10 space-y-4">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-extrabold text-black uppercase tracking-wider block">2. Category & Audience Settings</span>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold text-black uppercase">Award Audience</span>
=======
                            <span className="text-[9px] font-extrabold text-teal-500/80 uppercase tracking-wider block">2. Category & Audience Settings</span>

                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="block space-y-1">
                                <span className="text-[10px] font-bold text-text-muted uppercase">Award Audience</span>
>>>>>>> Stashed changes
                                <select
                                  value={editingItem.data.awardAudience || "faculty"}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, awardAudience: e.target.value } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                                >
                                  <option value="faculty">Faculty</option>
                                  <option value="student">Student</option>
                                  <option value="faculty-student">Faculty & Student</option>
                                </select>
                              </label>

                              <label className="block space-y-1">
<<<<<<< Updated upstream
                                <span className="text-[10px] font-bold text-black uppercase">Award Category</span>
=======
                                <span className="text-[10px] font-bold text-text-muted uppercase">Award Category</span>
>>>>>>> Stashed changes
                                <select
                                  value={editingItem.data.showcaseCategory || "faculty"}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, showcaseCategory: e.target.value } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                                >
                                  <option value="faculty">Faculty Award</option>
                                  <option value="student">Student Award</option>
                                </select>
                              </label>

                              <label className="block space-y-1">
<<<<<<< Updated upstream
                                <span className="text-[10px] font-bold text-black uppercase">Priority (Showcase Order)</span>
=======
                                <span className="text-[10px] font-bold text-text-muted uppercase">Priority (Showcase Order)</span>
>>>>>>> Stashed changes
                                <input
                                  type="number"
                                  value={editingItem.data.showcasePriority || 1}
                                  onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, showcasePriority: Number(e.target.value) } })}
                                  className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                />
                              </label>

                              <div className="flex items-center pt-5">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                  <input
                                    type="checkbox"
                                    checked={!!editingItem.data.showInGallery}
                                    onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, showInGallery: e.target.checked, featured: e.target.checked } })}
<<<<<<< Updated upstream
                                    className="rounded border-border bg-background focus:ring-teal-500 text-black"
                                  />
                                  <span className="text-[10px] font-bold text-black uppercase font-sans">Featured Flag (Show in Carousel)</span>
=======
                                    className="rounded border-border bg-background focus:ring-teal-500 text-teal-500"
                                  />
                                  <span className="text-[10px] font-bold text-text-muted uppercase font-sans">Featured Flag (Show in Carousel)</span>
>>>>>>> Stashed changes
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* Group 3: Showcase Media & Attachments */}
                          <div className="p-4 rounded-xl border border-border/50 bg-secondary/10 space-y-4">
<<<<<<< Updated upstream
                            <span className="text-[9px] font-extrabold text-black uppercase tracking-wider block">3. Media & Supporting Documents</span>
=======
                            <span className="text-[9px] font-extrabold text-teal-500/80 uppercase tracking-wider block">3. Media & Supporting Documents</span>
>>>>>>> Stashed changes

                            <AssetUploadInput
                              label="Award Showcase Image"
                              value={editingItem.data.showcaseImage || ""}
                              type="image"
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, showcaseImage: val } })}
                              category="awards"
                            />

                            <AttachmentsManager
                              label="Proof PDF / Certificate Documents (Optional)"
                              attachments={editingItem.data.attachments || []}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                              category="awards"
                            />
                          </div>
                        </div>
                      )}

                      {/* Host Institution */}
                      {editingItem.data.type === "host" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Host Programme Engagement</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Program Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Host Programme Engagement</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Program Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Sponsoring Institution</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Sponsoring Institution</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Duration (e.g. 5 Days, 1 Week)</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration (e.g. 5 Days, 1 Week)</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Venue / Place</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Venue / Place</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.place || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, place: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Participants Count</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Participants Count</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, code: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Dates / Period</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Dates / Period</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="e.g. 2024"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Description / Topic Scope</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Description / Topic Scope</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={500}
                            />
                          </div>
                          <AttachmentsManager
                            label="Program Brochure (PDF)"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="brochures"
                          />
                          <MultiAssetUploadInput
                            label="Gallery / Showcase Photos"
                            values={editingItem.data.images || []}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                            category="host"
                          />
                        </div>
                      )}

                      {/* ITEC */}
                      {editingItem.data.type === "itec" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">ITEC Programme Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">ITEC Program Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">ITEC Programme Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">ITEC Program Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Delegates Country</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Delegates Country</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.place || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, place: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Duration</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Participants Count</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Participants Count</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, code: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Dates</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Dates</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="e.g. 2024"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Program Description</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Program Description</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={600}
                            />
                          </div>
                          <AttachmentsManager
                            label="Program PDF Brochure"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="itec"
                          />
                          <MultiAssetUploadInput
                            label="ITEC Program Gallery / Photos"
                            values={editingItem.data.images || []}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                            category="itec"
                          />
                        </div>
                      )}

                      {/* ITP */}
                      {editingItem.data.type === "itp" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">ITP Programme Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Programme Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">ITP Programme Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Programme Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Country / Venue</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Country / Venue</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.place || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, place: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Duration</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Dates</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Dates</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Program Description</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Program Description</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={500}
                            />
                          </div>
                          <AttachmentsManager
                            label="Program PDF Brochure"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="itp"
                          />
                          <MultiAssetUploadInput
                            label="ITP Gallery Images"
                            values={editingItem.data.images || []}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                            category="itp"
                          />
                        </div>
                      )}

                      {/* PDP */}

                      {editingItem.data.type === "pdp" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">
>>>>>>> Stashed changes
                            PDP as Resource Person
                          </span>

                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase">
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                              Programme Name
                            </span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) =>
                                setEditingItem({
                                  ...editingItem,
                                  data: { ...editingItem.data, title: e.target.value },
                                })
                              }
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Organizing Institution
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, organization: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Code
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, code: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="Enter programme code"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Duration
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, duration: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Role
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.role || "Resource Person"}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, role: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Mode (e.g. Online, Contact)
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.mode || "Contact"}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, mode: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Date
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, date: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>

                          <AttachmentsManager
                            label="Certificate / Reference PDF"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) =>
                              setEditingItem({
                                ...editingItem,
                                data: { ...editingItem.data, attachments: val },
                              })
                            }
                            category="pdp"
                          />
                        </div>
                      )}

                      {/* Coordinator */}

                      {editingItem.data.type === "coord" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">
>>>>>>> Stashed changes
                            PDP as Coordinator
                          </span>

                          <label className="block space-y-1">
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase">
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                              Programme Name
                            </span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) =>
                                setEditingItem({
                                  ...editingItem,
                                  data: { ...editingItem.data, title: e.target.value },
                                })
                              }
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>

                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Organizing Institution
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, organization: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>

                            {/* NEW: Code */}
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Code
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, code: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="Enter programme code"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Duration
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, duration: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Mode
                              </span>
                              <select
                                value={editingItem.data.mode || "Contact"}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, mode: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              >
                                <option value="Online">Online</option>
                                <option value="Contact">Contact</option>
                                <option value="Hybrid">Hybrid</option>
                              </select>
                            </label>

                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                                Date
                              </span>
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) =>
                                  setEditingItem({
                                    ...editingItem,
                                    data: { ...editingItem.data, date: e.target.value },
                                  })
                                }
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>

                          <AttachmentsManager
                            label="Program Report / Brochure PDF"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) =>
                              setEditingItem({
                                ...editingItem,
                                data: { ...editingItem.data, attachments: val },
                              })
                            }
                            category="coord"
                          />
                        </div>
                      )}

                      {/* PG Course */}
                      {editingItem.data.type === "pg" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">PG Course Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Subject Name</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">PG Course Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Subject Name</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Subject Code</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Subject Code</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, code: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Department / Programme</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Department / Programme</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Semester Term</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Semester Term</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Number of Students</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Number of Students</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.mode || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, mode: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Academic Year</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Academic Year</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                                placeholder="e.g. 2024"
                              />
                            </label>
                          </div>
                          <AttachmentsManager
                            label="Syllabus / Curriculum PDF Documents"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="pg-syllabus"
                          />
                        </div>
                      )}

                      {/* Research Meeting */}
                      {editingItem.data.type === "dc" && (
                        <div className="space-y-4">
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Research Meeting</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Scholar Name</span>
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Affiliated University / Institution</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Affiliated University / Institution</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Date / Year</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Date / Year</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Scholar Progress Summary</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Scholar Progress Summary</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={500}
                            />
                          </div>
                          <AttachmentsManager
                            label="Minutes / Thesis Synopsis (PDFs)"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="dc-minutes"
                          />
                        </div>
                      )}

                      {/* Talk */}
                      {editingItem.data.type === "talk" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Invited Talk Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Title of the Talk</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Invited Talk Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Title of the Talk</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Speaker Name</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Speaker Name</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.recipient || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, recipient: e.target.value, subtitle: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Host Institution / Venue</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Host Institution / Venue</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Place / Location</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Place / Location</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.place || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, place: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Date</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Date</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Talk Abstract</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Talk Abstract</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={600}
                            />
                          </div>
                          <AttachmentsManager
                            label="Speaker Certificate PDF"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="talks"
                          />
                          <MultiAssetUploadInput
                            label="Lecture Photos / Gallery"
                            values={editingItem.data.images || []}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                            category="talks"
                          />
                        </div>
                      )}

                      {/* Workshop */}
                      {editingItem.data.type === "workshop" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Workshop / Seminar Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Workshop Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Workshop / Seminar Record</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Workshop Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Host / Organizing Body</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Host / Organizing Body</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Duration</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Duration</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.duration || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, duration: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Participants Count</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Participants Count</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.code || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, code: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Date</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Date</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Abstract / Summary Scope</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Abstract / Summary Scope</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={500}
                            />
                          </div>
                          <AttachmentsManager
                            label="Program Brochure (PDF)"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="workshops"
                          />
                          <MultiAssetUploadInput
                            label="Workshop Photos / Gallery"
                            values={editingItem.data.images || []}
                            type="image"
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                            category="workshops"
                          />
                        </div>
                      )}

                      {/* BoS */}
                      {editingItem.data.type === "bos" && (
                        <div className="space-y-4">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Board of Studies Membership</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-black uppercase">Role & Academic Body Title</span>
=======
                          <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Board of Studies Membership</span>
                          <label className="block space-y-1">
                            <span className="text-[10px] font-bold text-text-muted uppercase">Role & Academic Body Title</span>
>>>>>>> Stashed changes
                            <input
                              type="text"
                              value={editingItem.data.title || ""}
                              onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                              className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                            />
                          </label>
                          <div className="grid gap-3 sm:grid-cols-2">
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">University / Institution</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">University / Institution</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.organization || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, organization: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Department / Panel</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Department / Panel</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.subtitle || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, subtitle: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                              />
                            </label>
                            <label className="block space-y-1 sm:col-span-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase">Date / Tenure Period</span>
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase">Date / Tenure Period</span>
>>>>>>> Stashed changes
                              <input
                                type="text"
                                value={editingItem.data.date || ""}
                                onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                                className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                              />
                            </label>
                          </div>
                          <div>
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block mb-1">Details Summary</span>
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Details Summary</span>
>>>>>>> Stashed changes
                            <ResizingTextarea
                              value={editingItem.data.summary || ""}
                              onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val } })}
                              maxLength={400}
                            />
                          </div>
                          <AttachmentsManager
                            label="Governance Documents / Reference PDFs"
                            attachments={editingItem.data.attachments || []}
                            onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, attachments: val } })}
                            category="bos"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* 13. EDITOR: PHOTO GALLERY RECORDS */}
                  {editingItem.key === "gallery-records" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Photo Gallery Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Gallery Item Title</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Photo Gallery Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Gallery Item Title</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Gallery Section</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Gallery Section</span>
>>>>>>> Stashed changes
                          <select
                            value={editingItem.data.sectionId || "imported-gallery"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, sectionId: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          >
                            {gallerySections.map((sec: any) => (
                              <option key={sec.id} value={sec.id}>{sec.name}</option>
                            ))}
                          </select>
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Event Date</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Event Date</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 2024-05-12"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Detailed Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Detailed Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={500}
                        />
                      </div>
                      <label className="flex items-center gap-2 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.featured}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, featured: e.target.checked } })}
<<<<<<< Updated upstream
                          className="rounded border-border bg-background text-black focus:ring-teal-500"
                        />
                        <span className="text-[10px] font-bold text-black uppercase">Featured on Homepage Grid</span>
=======
                          className="rounded border-border bg-background text-teal-500 focus:ring-teal-500"
                        />
                        <span className="text-[10px] font-bold text-text-secondary uppercase">Featured on Homepage Grid</span>
>>>>>>> Stashed changes
                      </label>
                      <AssetUploadInput
                        label="Cover Image (Thumbnail)"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="gallery"
                      />
                      <MultiAssetUploadInput
                        label="Gallery Showcase Images"
                        values={editingItem.data.images || []}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val } })}
                        category="gallery"
                      />
                      <MultiAssetUploadInput
                        label="Associated PDF Reports / Documents"
                        values={editingItem.data.documents || []}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val } })}
                        category="gallery"
                      />
                    </div>
                  )}

                  {/* 13B. EDITOR: PHOTO GALLERY SECTIONS */}
                  {editingItem.key === "gallery-sections" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Gallery Section Editor</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Section Name</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Gallery Section Editor</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Section Name</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Display Order</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">Display Order</span>
>>>>>>> Stashed changes
                        <input
                          type="number"
                          value={editingItem.data.displayOrder || 1}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, displayOrder: Number(e.target.value) } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                    </div>
                  )}

                  {/* EDITOR: PUBLICATIONS CAROUSEL GROUPS */}
                  {editingItem.key === "publication-carousel-groups" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Publications Carousel Group Editor</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Group Name</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Publications Carousel Group Editor</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Group Name</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          placeholder="e.g. Subsea Robotics & Vehicles"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={250}
                          placeholder="Brief summary of this highlight category..."
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Display Order</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Display Order</span>
>>>>>>> Stashed changes
                          <input
                            type="number"
                            value={editingItem.data.displayOrder || 1}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, displayOrder: Number(e.target.value) } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Visibility Status</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Visibility Status</span>
>>>>>>> Stashed changes
                          <select
                            value={editingItem.data.visible !== false ? "true" : "false"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, visible: e.target.value === "true" } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          >
                            <option value="true">Visible / Show Publicly</option>
                            <option value="false">Hidden / Draft</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  )}

                  {/* EDITOR: PUBLICATIONS CAROUSEL ITEMS */}
                  {editingItem.key === "publication-carousel-items" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Publications Carousel Image Slide Editor</span>

                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Target Group</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Publications Carousel Image Slide Editor</span>

                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Target Group</span>
>>>>>>> Stashed changes
                        <select
                          value={editingItem.data.groupId || (carouselGroups[0]?.id || "")}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, groupId: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        >
                          {carouselGroups.map((g) => (
                            <option key={g.id} value={g.id}>
                              {g.name || g.title}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Slide Caption (Title)</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">Slide Caption (Title)</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.caption || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, caption: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          placeholder="e.g. ORCA Buoyancy Trial"
                        />
                      </label>

                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Slide Description (Subtitle)</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">Slide Description (Subtitle)</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={250}
                          placeholder="Detail of the slide image..."
                        />
                      </label>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Image Alt Text (Accessibility description)</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Image Alt Text (Accessibility description)</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.altText || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, altText: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. A robotic arm balancing subsea..."
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Display Order</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Display Order</span>
>>>>>>> Stashed changes
                          <input
                            type="number"
                            value={editingItem.data.displayOrder || 1}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, displayOrder: Number(e.target.value) } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                      </div>

                      <AssetUploadInput
                        label="Slide Image (Enforces 16:9 Aspect Ratio on Public Page)"
                        value={editingItem.data.image || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, image: val } })}
                        category="publications-carousel"
                      />
                    </div>
                  )}

                  {/* EDITOR: TECHNICAL TRAINING EVENT SHOWCASE IMAGE */}
                  {(editingItem.key === "training-presentations" || editingItem.key === "training-participated" || editingItem.key.startsWith("training-img-") || editingItem.key === "research-carousel" || editingItem.key === "academic-carousel") && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Event Showcase Image</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Caption</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Event Showcase Image</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Caption</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.caption || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, caption: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          placeholder="e.g. @ Oceanography-2016, Australia."
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Display Order</span>
                        <input
                          type="number"
                          value={editingItem.data.displayOrder || 1}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, displayOrder: Number(e.target.value) } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                        />
                      </label>
                      <AssetUploadInput
                        label="Event Image (16:9 recommended)"
                        value={editingItem.data.image || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, image: val } })}
                        category="technical-training"
                      />
                    </div>
                  )}

                  {/* 14. EDITOR: HOME QUICK ACCESS CARDS */}
                  {editingItem.key === "home-quick-access" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Quick Access Navigation Card</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Card Label</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Quick Access Navigation Card</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Card Label</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.label || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, label: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <label className="block space-y-1">
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase">Destination Route Link</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase">Destination Route Link</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.to || ""}
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Lucide Icon Name</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Lucide Icon Name</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.icon || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, icon: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. BookOpen, FolderGit2, Map"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Theme Color</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Theme Color</span>
>>>>>>> Stashed changes
                          <select
                            value={editingItem.data.color || "teal"}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, color: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          >
                            <option value="sky">Sky Blue</option>
                            <option value="indigo">Indigo Purple</option>
                            <option value="teal">Teal Green</option>
                            <option value="emerald">Emerald Green</option>
                            <option value="amber">Amber Gold</option>
                            <option value="violet">Violet Purple</option>
                            <option value="cyan">Cyan Blue</option>
                          </select>
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Card Brief Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Card Brief Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={150}
                        />
                      </div>
                    </div>
                  )}

                  {/* 15. EDITOR: RESEARCH ACTIVITIES (FIELD DIARY) */}
                  {editingItem.key === "research-activities" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Field Activity / Timeline Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Activity Title</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Field Activity / Timeline Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Activity Title</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.title || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Location</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Location</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.location || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, location: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Bay of Bengal"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Coordinates</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Coordinates</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.coordinates || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, coordinates: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 13.0827 N, 80.2707 E"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Team Members</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Team Members</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.team || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, team: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Equipment Used</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Equipment Used</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.equipmentTags || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, equipmentTags: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Activity Date</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Activity Date</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Year</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Year</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.year || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, year: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Scope Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Scope Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={600}
                        />
                      </div>
                      <MultiAssetUploadInput
                        label="Field Activity Photos"
                        values={editingItem.data.images || (editingItem.data.thumbnail ? [editingItem.data.thumbnail] : (editingItem.data.image ? [editingItem.data.image] : []))}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val, thumbnail: val[0] || "", image: val[0] || "" } })}
                        category="field-activities"
                      />
                      <MultiAssetUploadInput
                        label="Associated PDF Reports / Documents"
                        values={editingItem.data.documents || []}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val } })}
                        category="field-activities"
                      />
                    </div>
                  )}

                  {editingItem.key === "collaborations-mous" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Institutional MoU / Agreement Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Institution Name</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Institutional MoU / Agreement Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Institution Name</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.title || editingItem.data.name || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value, name: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Signing Date</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Signing Date</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 21 July 2017"
                          />
                        </label>
                        <label className="block space-y-1 col-span-2">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Research Focus</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Research Focus</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.researchFocus || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, researchFocus: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Animal Bio-acoustics Research"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Agreement Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Agreement Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={500}
                        />
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">MoU Details / Notes</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">MoU Details / Notes</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.notes || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, notes: val } })}
                          maxLength={500}
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-foreground">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.featured}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, featured: e.target.checked } })}
<<<<<<< Updated upstream
                          className="rounded text-black focus:ring-teal-500"
=======
                          className="rounded text-teal-500 focus:ring-teal-500"
>>>>>>> Stashed changes
                        />
                        <span>Featured MoU</span>
                      </label>
                      <AssetUploadInput
                        label="Partner Logo / Institution Thumbnail"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="collaborations"
                      />
                      <MultiAssetUploadInput
                        label="MoU Document References (PDF)"
                        values={editingItem.data.documents || []}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val } })}
                        category="collaborations"
                      />
                    </div>
                  )}

                  {editingItem.key === "collaborations-activities" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Consultancy / Validation Log Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Contracting Institution</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Consultancy / Validation Log Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Contracting Institution</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.title || editingItem.data.name || editingItem.data.institution || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value, name: e.target.value, institution: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Date Reference</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Date Reference</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. 13 March 2024"
                          />
                        </label>
                        <label className="block space-y-1 col-span-2">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Experts & Participants</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Experts & Participants</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.participants || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, participants: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                        <label className="block space-y-1 col-span-2">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Equipment / Facilities Used</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Equipment / Facilities Used</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.equipment || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, equipment: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                            placeholder="e.g. Hydrophone Arrays, Test Tanks"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Consultancy Purpose</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Consultancy Purpose</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.purpose || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, purpose: val } })}
                          maxLength={500}
                        />
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Description</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Description</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val } })}
                          maxLength={500}
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-foreground">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.featured}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, featured: e.target.checked } })}
<<<<<<< Updated upstream
                          className="rounded text-black focus:ring-teal-500"
=======
                          className="rounded text-teal-500 focus:ring-teal-500"
>>>>>>> Stashed changes
                        />
                        <span>Featured Activity</span>
                      </label>
                      <AssetUploadInput
                        label="Consultancy Image / Thumbnail"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="consultancy"
                      />
                      <MultiAssetUploadInput
                        label="Consultancy Documents (PDF)"
                        values={editingItem.data.documents || []}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val } })}
                        category="consultancy"
                      />
                    </div>
                  )}

                  {editingItem.key === "collaborations-institutions" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Partner Institution Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-black uppercase">Institution Name</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Partner Institution Record</span>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
                          <span className="text-[10px] font-bold text-text-muted uppercase">Institution Name</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.name || editingItem.data.title || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, name: e.target.value, title: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Location</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Location</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.location || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, location: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. Chennai, India"
                          />
                        </label>
                        <label className="block space-y-1 col-span-2">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Collaboration Area</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Collaboration Area</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.collaborationArea || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, collaborationArea: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Description / Notes</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Description / Notes</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.description || editingItem.data.notes || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, description: val, notes: val } })}
                          maxLength={500}
                        />
                      </div>
                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-foreground">
                        <input
                          type="checkbox"
                          checked={!!editingItem.data.featured}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, featured: e.target.checked } })}
<<<<<<< Updated upstream
                          className="rounded text-black focus:ring-teal-500"
=======
                          className="rounded text-teal-500 focus:ring-teal-500"
>>>>>>> Stashed changes
                        />
                        <span>Featured Institution</span>
                      </label>
                      <AssetUploadInput
                        label="Logo / Thumbnail"
                        value={editingItem.data.thumbnail || ""}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, thumbnail: val } })}
                        category="partners"
                      />
                      <MultiAssetUploadInput
                        label="Associated Documents (PDF)"
                        values={editingItem.data.documents || []}
                        type="document"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, documents: val } })}
                        category="partners"
                      />
                    </div>
                  )}

                  {editingItem.key === "research-discussions" && (
                    <div className="space-y-4 font-sans text-xs">
<<<<<<< Updated upstream
                      <span className="text-[10px] font-bold text-[#561C24] uppercase tracking-widest block font-mono">Technical Discussion Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-black uppercase">Discussion Title</span>
=======
                      <span className="text-[10px] font-bold text-teal-500 uppercase tracking-widest block font-mono">Technical Discussion Record</span>
                      <label className="block space-y-1">
                        <span className="text-[10px] font-bold text-text-muted uppercase">Discussion Title</span>
>>>>>>> Stashed changes
                        <input
                          type="text"
                          value={editingItem.data.title || editingItem.data.name || ""}
                          onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, title: e.target.value, name: e.target.value } })}
                          className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-semibold"
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Date Reference</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Date Reference</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.date || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, date: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500 font-mono"
                            placeholder="e.g. October 2019"
                          />
                        </label>
                        <label className="block space-y-1">
<<<<<<< Updated upstream
                          <span className="text-[10px] font-bold text-black uppercase">Participants / Cohorts</span>
=======
                          <span className="text-[10px] font-bold text-text-muted uppercase">Participants / Cohorts</span>
>>>>>>> Stashed changes
                          <input
                            type="text"
                            value={editingItem.data.participants || ""}
                            onChange={(e) => setEditingItem({ ...editingItem, data: { ...editingItem.data, participants: e.target.value } })}
                            className="w-full rounded-lg border border-border bg-background px-3 py-1.75 text-xs outline-none focus:border-teal-500"
                          />
                        </label>
                      </div>
                      <div>
<<<<<<< Updated upstream
                        <span className="text-[10px] font-bold text-black uppercase block mb-1">Session Summary</span>
=======
                        <span className="text-[10px] font-bold text-text-muted uppercase block mb-1">Session Summary</span>
>>>>>>> Stashed changes
                        <ResizingTextarea
                          value={editingItem.data.summary || editingItem.data.description || ""}
                          onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, summary: val, description: val } })}
                          maxLength={500}
                        />
                      </div>
                      <MultiAssetUploadInput
                        label="Discussion Images"
                        values={editingItem.data.images || (editingItem.data.imageUrl ? [editingItem.data.imageUrl] : (editingItem.data.thumbnail ? [editingItem.data.thumbnail] : []))}
                        type="image"
                        onChange={(val) => setEditingItem({ ...editingItem, data: { ...editingItem.data, images: val, imageUrl: val[0] || "", thumbnail: val[0] || "" } })}
                        category="discussions"
                      />
                    </div>
                  )}

                </div>

                {/* Modal Action buttons */}
<<<<<<< Updated upstream
                <div className="flex items-center justify-end gap-2 border-t border-border bg-secondary/40 px-5 py-3 text-black font-bold uppercase tracking-widest shrink-0">
=======
                <div className="flex items-center justify-end gap-2 border-t border-border bg-secondary/40 px-5 py-3 text-2xs font-bold uppercase tracking-widest shrink-0">
>>>>>>> Stashed changes
                  <button
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2.5 rounded-lg border border-border hover:bg-secondary transition select-none cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    onClick={() => {
                      const { key, isNew, index, data } = editingItem;

                      // 1. Save general settings hooks keys
                      if (key === "homepageStats") {
                        const list = [...(settings[key] || [])];
                        if (isNew) {
                          list.push({ ...data, displayOrder: list.length + 1 });
                        } else if (index !== undefined) {
                          list[index] = data;
                        }
                        saveSettings({ ...settings, [key]: list });
                        toast.success("Settings list updated successfully.");
                      }

                      // 2. Save dynamic JSON datasets
                      else if (
                        key === "home-research-focus" ||
                        key === "home-facts" ||
                        key === "home-highlights" ||
                        key === "home-quick-access" ||
                        key === "research-projects" ||
                        key === "research-equipment" ||
                        key === "research-activities" ||
                        key === "research-facilities" ||
                        key === "research-discussions" ||
                        key === "people-internships" ||
                        key === "collaborations-mous" ||
                        key === "collaborations-institutions" ||
                        key === "collaborations-activities" ||
                        key === "gallery-records" ||
                        key === "gallery-sections" ||
                        key === "publication-carousel-groups" ||
                        key === "publication-carousel-items" ||
                        key === "training-presentations" ||
                        key === "training-participated" ||
                        key.startsWith("training-img-") ||
                        key === "research-carousel" ||
                        key === "academic-carousel"
                      ) {
                        const dataset = getDatasetRecords(key, DATA_SEEDS[key as keyof typeof DATA_SEEDS] || []);
                        const finalData = { ...data };
                        if (key === "publication-carousel-groups") {
                          finalData.title = finalData.name;
                        } else if (key === "publication-carousel-items") {
                          finalData.title = finalData.caption;
                        }
                        if (isNew) {
                          const newId = `${key.slice(0, 3)}-${Date.now()}`;
                          if (key === "people-internships") {
                            // Newly added interns appear first; reindex displayOrder so the
                            // public Technical Training page (sorted by displayOrder) matches.
                            dataset.unshift({ ...finalData, id: newId });
                            dataset.forEach((it: any, i: number) => { it.displayOrder = i + 1; });
                          } else {
                            dataset.push({ ...finalData, id: newId, displayOrder: dataset.length + 1 });
                          }
                        } else {
                          const idxInRaw = dataset.findIndex(item => item.id === finalData.id);
                          if (idxInRaw !== -1) {
                            dataset[idxInRaw] = finalData;
                          } else if (index !== undefined) {
                            dataset[index] = finalData;
                          }
                        }
                        saveDatasetRecords(key, dataset);
                        toast.success("Dataset records saved successfully.");
                      }

                      // 3. Save people members list
                      else if (
                        key === "faculty" ||
                        key === "scholars" ||
                        key === "staff" ||
                        key === "phd-graduates" ||
                        key === "ug-alumni" ||
                        key === "pg-alumni"
                      ) {
                        const dataset = [...members];
                        const roleMap: Record<string, string> = {
                          faculty: "faculty",
                          scholars: "scholar",
                          staff: "staff",
                          "phd-graduates": "phd",
                          "ug-alumni": "alumni",
                          "pg-alumni": "alumni"
                        };
                        const formatted = { ...data, role: roleMap[key] || data.role };

                        if (isNew) {
                          const newId = `peop-${Date.now()}`;
                          dataset.push({ ...formatted, id: newId, displayOrder: dataset.length + 1 });
                        } else if (index !== undefined) {
                          dataset[index] = formatted;
                        }
                        saveDatasetRecords("people-members", dataset);
                        toast.success("Member profile saved successfully.");
                      }

                      // 4. Save awards carousel banners config
                      else if (key === "award-banner") {
                        const caption = `${data.recipient}\n${data.title}\n${data.organization}\n${data.date}`;
                        const list = [...(carouselConfig["award"] || [])];
                        const slideItem: CarouselImage = {
                          id: data.id || `award-${Date.now()}`,
                          url: data.url,
                          duration: data.duration,
                          order: data.order,
                          caption,
                          category: data.category
                        };

                        if (isNew) {
                          list.push({ ...slideItem, order: list.length + 1 });
                        } else if (index !== undefined) {
                          list[index] = slideItem;
                        }
                        const updated = { ...carouselConfig, award: list };
                        setCarouselConfigState(updated);
                        saveCarouselConfig(updated);
                        toast.success("Award showcase banner configuration saved.");
                      }

                      // 5. Save academic repository records
                      else if (key === "repo-records") {
                        if (isNew) {
                          createRecord(data);
                          toast.success("Record created successfully.");
                        } else {
                          updateRecord(data.id, data);
                          toast.success("Record updated successfully.");
                        }
                      }

                      setEditingItem(null);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#561C24] text-white hover:bg-[#43151B] transition select-none cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ==================== SAFETY DELETION DIALOG FOR FACILITIES ==================== */}
          {deletingFacility && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs font-sans"
              onClick={() => setDeletingFacility(null)}
            >
              <div
                className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-sm font-extrabold uppercase text-foreground border-b border-border/40 pb-2">
                  Delete Facility Category
                </h3>

                {(() => {
                  const affectedCount = equipment.filter(eq => eq.category === deletingFacility.id).length;
                  return (
                    <div className="mt-4 space-y-4 text-xs">
                      <p className="leading-relaxed">
<<<<<<< Updated upstream
                        You are about to delete the facility <span className="font-bold text-black">"{deletingFacility.name || deletingFacility.title}"</span>.
                      </p>
                      {affectedCount > 0 && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-black">
=======
                        You are about to delete the facility <span className="font-bold text-teal-500">"{deletingFacility.name || deletingFacility.title}"</span>.
                      </p>
                      {affectedCount > 0 && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
>>>>>>> Stashed changes
                          <span className="font-bold">Warning:</span> This facility contains <span className="font-extrabold">{affectedCount} equipment items</span>. Please choose what to do with them to prevent accidental orphaning:
                        </div>
                      )}

                      {affectedCount > 0 && (
                        <div className="space-y-3 pt-2">
                          <div className="space-y-1">
<<<<<<< Updated upstream
                            <label className="block text-[10px] font-bold text-black uppercase">
=======
                            <label className="block text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                              Option 1: Move equipment to another facility
                            </label>
                            <div className="flex gap-2">
                              <select
                                value={targetMoveCategory}
                                onChange={(e) => setTargetMoveCategory(e.target.value)}
<<<<<<< Updated upstream
                                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-black outline-none focus:border-teal-500"
=======
                                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-2xs outline-none focus:border-teal-500"
>>>>>>> Stashed changes
                              >
                                <option value="">-- Select Destination Facility --</option>
                                {facilities
                                  .filter(fac => fac.id !== deletingFacility.id)
                                  .map(fac => (
                                    <option key={fac.id} value={fac.id}>
                                      {fac.name || fac.title}
                                    </option>
                                  ))
                                }
                              </select>
                              <button
                                disabled={!targetMoveCategory}
                                onClick={() => {
                                  // Move equipment to targetMoveCategory
                                  const updatedEquip = equipment.map(eq => {
                                    if (eq.category === deletingFacility.id) {
                                      return { ...eq, category: targetMoveCategory };
                                    }
                                    return eq;
                                  });
                                  saveDatasetRecords("research-equipment", updatedEquip);

                                  // Delete facility
                                  const filteredFac = facilities.filter(f => f.id !== deletingFacility.id);
                                  saveDatasetRecords("research-facilities", filteredFac);

                                  setDeletingFacility(null);
                                  setTargetMoveCategory("");
                                  toast.success(`Moved equipment and removed facility category successfully.`);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#561C24] hover:bg-[#43151B] text-white font-bold uppercase tracking-wider text-5xs disabled:opacity-40"
                              >
                                Move & Delete
                              </button>
                            </div>
                          </div>

                          <div className="border-t border-border/20 pt-3 flex flex-col gap-2">
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block">
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block">
>>>>>>> Stashed changes
                              Option 2: Delete facility only (mark items uncategorized)
                            </span>
                            <button
                              onClick={() => {
                                // Set category of associated equipment to ""
                                const updatedEquip = equipment.map(eq => {
                                  if (eq.category === deletingFacility.id) {
                                    return { ...eq, category: "" };
                                  }
                                  return eq;
                                });
                                saveDatasetRecords("research-equipment", updatedEquip);

                                // Delete facility
                                const filteredFac = facilities.filter(f => f.id !== deletingFacility.id);
                                saveDatasetRecords("research-facilities", filteredFac);

                                setDeletingFacility(null);
                                toast.success("Removed facility category. Associated equipment is now uncategorized.");
                              }}
                              className="w-full text-center py-2 rounded-lg border border-border/80 hover:bg-secondary text-foreground text-4xs font-bold uppercase tracking-wider transition"
                            >
                              Mark Equipment Uncategorized & Delete Facility
                            </button>
                          </div>
                        </div>
                      )}

                      {affectedCount === 0 && (
                        <div className="pt-2 flex justify-end gap-2">
                          <button
                            onClick={() => setDeletingFacility(null)}
                            className="px-3 py-2 rounded-lg border border-border hover:bg-secondary font-bold uppercase tracking-wider text-4xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              const filteredFac = facilities.filter(f => f.id !== deletingFacility.id);
                              saveDatasetRecords("research-facilities", filteredFac);
                              setDeletingFacility(null);
                              toast.success("Facility category removed successfully.");
                            }}
                            className="px-3 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-white font-bold uppercase tracking-wider text-4xs"
                          >
                            Delete Facility
                          </button>
                        </div>
                      )}

                      {affectedCount > 0 && (
                        <div className="border-t border-border/20 pt-3 flex justify-end">
                          <button
                            onClick={() => {
                              setDeletingFacility(null);
                              setTargetMoveCategory("");
                            }}
<<<<<<< Updated upstream
                            className="px-4 py-2 rounded-lg border border-border hover:bg-secondary text-black hover:text-foreground font-bold uppercase tracking-wider text-4xs"
=======
                            className="px-4 py-2 rounded-lg border border-border hover:bg-secondary text-text-secondary hover:text-foreground font-bold uppercase tracking-wider text-4xs"
>>>>>>> Stashed changes
                          >
                            Cancel / Keep Facility
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ==================== SAFETY DELETION DIALOG FOR GALLERY SECTIONS ==================== */}
          {deletingSection && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs font-sans"
              onClick={() => setDeletingSection(null)}
            >
              <div
                className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-2xl text-foreground"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-sm font-extrabold uppercase text-foreground border-b border-border/40 pb-2">
                  Delete Gallery Section
                </h3>

                {(() => {
                  const affectedImages = gallery.filter(r => r.sectionId === deletingSection.id);
                  const affectedCount = affectedImages.length;
                  return (
                    <div className="mt-4 space-y-4 text-xs">
                      <p className="leading-relaxed">
<<<<<<< Updated upstream
                        You are about to delete the section <span className="font-bold text-black">"{deletingSection.name}"</span>.
                      </p>
                      {affectedCount > 0 && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-black">
=======
                        You are about to delete the section <span className="font-bold text-teal-500">"{deletingSection.name}"</span>.
                      </p>
                      {affectedCount > 0 && (
                        <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
>>>>>>> Stashed changes
                          <span className="font-bold">Warning:</span> This section contains <span className="font-extrabold">{affectedCount} image records</span>. Please select an action to prevent accidental orphaning:
                        </div>
                      )}

                      {affectedCount > 0 && (
                        <div className="space-y-4 pt-2">
                          {/* Option 1: Move to another section */}
                          <div className="space-y-1">
<<<<<<< Updated upstream
                            <label className="block text-[10px] font-bold text-black uppercase">
=======
                            <label className="block text-[10px] font-bold text-text-muted uppercase">
>>>>>>> Stashed changes
                              Option 1: Move images to another section
                            </label>
                            <div className="flex gap-2">
                              <select
                                value={targetMoveCategory}
                                onChange={(e) => setTargetMoveCategory(e.target.value)}
<<<<<<< Updated upstream
                                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-black outline-none focus:border-teal-500"
=======
                                className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-2xs outline-none focus:border-teal-500"
>>>>>>> Stashed changes
                              >
                                <option value="">-- Select Destination Section --</option>
                                {gallerySections
                                  .filter(s => s.id !== deletingSection.id)
                                  .map(s => (
                                    <option key={s.id} value={s.id}>
                                      {s.name}
                                    </option>
                                  ))
                                }
                              </select>
                              <button
                                disabled={!targetMoveCategory}
                                onClick={() => {
                                  const updatedGallery = gallery.map(item => {
                                    if (item.sectionId === deletingSection.id) {
                                      return { ...item, sectionId: targetMoveCategory };
                                    }
                                    return item;
                                  });
                                  saveDatasetRecords("gallery-records", updatedGallery);

                                  const filteredSecs = gallerySections.filter(s => s.id !== deletingSection.id);
                                  saveDatasetRecords("gallery-sections", filteredSecs);

                                  setDeletingSection(null);
                                  setTargetMoveCategory("");
                                  toast.success(`Moved images to section and removed "${deletingSection.name}" section successfully.`);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#561C24] hover:bg-[#43151B] text-white font-bold uppercase tracking-wider text-5xs disabled:opacity-40"
                              >
                                Move & Delete
                              </button>
                            </div>
                          </div>

                          {/* Option 2: Move to Imported Gallery */}
                          {deletingSection.id !== "imported-gallery" && gallerySections.some(s => s.id === "imported-gallery") && (
                            <div className="border-t border-border/20 pt-3 flex flex-col gap-2">
<<<<<<< Updated upstream
                              <span className="text-[10px] font-bold text-black uppercase block">
=======
                              <span className="text-[10px] font-bold text-text-muted uppercase block">
>>>>>>> Stashed changes
                                Option 2: Move images to Imported Gallery
                              </span>
                              <button
                                onClick={() => {
                                  const updatedGallery = gallery.map(item => {
                                    if (item.sectionId === deletingSection.id) {
                                      return { ...item, sectionId: "imported-gallery" };
                                    }
                                    return item;
                                  });
                                  saveDatasetRecords("gallery-records", updatedGallery);

                                  const filteredSecs = gallerySections.filter(s => s.id !== deletingSection.id);
                                  saveDatasetRecords("gallery-sections", filteredSecs);

                                  setDeletingSection(null);
                                  toast.success(`Moved images to Imported Gallery and deleted "${deletingSection.name}" section successfully.`);
                                }}
                                className="w-full text-center py-2 rounded-lg border border-border/80 hover:bg-secondary text-foreground text-4xs font-bold uppercase tracking-wider transition"
                              >
                                Move Images to Imported Gallery & Delete Section
                              </button>
                            </div>
                          )}

                          {/* Option 3: Delete images also */}
                          <div className="border-t border-border/20 pt-3 flex flex-col gap-2">
<<<<<<< Updated upstream
                            <span className="text-[10px] font-bold text-black uppercase block">
=======
                            <span className="text-[10px] font-bold text-text-muted uppercase block">
>>>>>>> Stashed changes
                              Option 3: Delete all images in this section too
                            </span>
                            <button
                              onClick={() => {
                                if (confirm(`Are you absolutely sure you want to delete all ${affectedCount} images?`)) {
                                  const updatedGallery = gallery.filter(item => item.sectionId !== deletingSection.id);
                                  saveDatasetRecords("gallery-records", updatedGallery);

                                  const filteredSecs = gallerySections.filter(s => s.id !== deletingSection.id);
                                  saveDatasetRecords("gallery-sections", filteredSecs);

                                  setDeletingSection(null);
                                  toast.success("Section and all associated images deleted successfully.");
                                }
                              }}
                              className="w-full text-center py-2 rounded-lg bg-destructive hover:bg-destructive/95 text-white text-4xs font-bold uppercase tracking-wider transition"
                            >
                              Delete Section and All Associated Images
                            </button>
                          </div>
                        </div>
                      )}

                      {affectedCount === 0 && (
                        <div className="pt-2 flex justify-end gap-2">
                          <button
                            onClick={() => setDeletingSection(null)}
                            className="px-3 py-2 rounded-lg border border-border hover:bg-secondary font-bold uppercase tracking-wider text-4xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => {
                              const filteredSecs = gallerySections.filter(s => s.id !== deletingSection.id);
                              saveDatasetRecords("gallery-sections", filteredSecs);
                              setDeletingSection(null);
                              toast.success("Section removed successfully.");
                            }}
                            className="px-3 py-2 rounded-lg bg-destructive hover:bg-destructive/90 text-white font-bold uppercase tracking-wider text-4xs"
                          >
                            Delete Section
                          </button>
                        </div>
                      )}

                      {affectedCount > 0 && (
                        <div className="border-t border-border/20 pt-3 flex justify-end">
                          <button
                            onClick={() => {
                              setDeletingSection(null);
                              setTargetMoveCategory("");
                            }}
<<<<<<< Updated upstream
                            className="px-4 py-2 rounded-lg border border-border hover:bg-secondary text-black hover:text-foreground font-bold uppercase tracking-wider text-4xs"
=======
                            className="px-4 py-2 rounded-lg border border-border hover:bg-secondary text-text-secondary hover:text-foreground font-bold uppercase tracking-wider text-4xs"
>>>>>>> Stashed changes
                          >
                            Cancel / Keep Section
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </div>
          )}

          {/* ==================== USER MANAGEMENT ==================== */}
          {activeTab === "users" && currentUser?.role === "super_admin" && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl font-black tracking-tight text-foreground uppercase">User Management</h1>
<<<<<<< Updated upstream
                <p className="text-xs text-black mt-1">
=======
                <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                  Authorize, invite, and manage CMS access permissions for laboratory personnel.
                </p>
              </div>

              {/* Add User Form Card */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2 flex items-center gap-2">
<<<<<<< Updated upstream
                  <PlusCircle className="h-4.5 w-4.5 text-black" /> Add Approved User / Invite Personnel
=======
                  <PlusCircle className="h-4.5 w-4.5 text-teal-500" /> Add Approved User / Invite Personnel
>>>>>>> Stashed changes
                </h3>

                <form onSubmit={async (e) => {
                  e.preventDefault();

                  const email = userEmailInput.trim().toLowerCase();
                  const fullName = userNameInput.trim();

                  if (!email || !fullName) {
                    toast.error("Please enter both full name and email.");
                    return;
                  }

                  if (userList.some(u => u.email === email)) {
                    toast.error("User with this email is already authorized.");
                    return;
                  }

                  setAddingUser(true);
                  try {
                    const { data, error } = await apiFetch("/api/users", {
                      method: "POST",
                      body: JSON.stringify({
                        email,
                        full_name: fullName,
                        role: userRoleInput,
                        status: userStatusInput,
                      }),
                    });

                    if (error) throw new Error(error);

                    toast.success(`User '${fullName}' added successfully!`);
                    writeAuditLog("Create User", "authorized_users", email, `Added user: ${fullName} (${email}), role: ${userRoleInput}, status: ${userStatusInput}`);

                    setUserNameInput("");
                    setUserEmailInput("");
                    setUserRoleInput("editor");
                    setUserStatusInput("active");
<<<<<<< Updated upstream

                    fetchUsersAndLogs("super_admin");

                  } catch (err: any) {
                    toast.error(err.message || "Failed to add user.");
                  } finally {
                    setAddingUser(false);
                  }
                }} className="grid gap-4 sm:grid-cols-4 items-end text-xs">
=======

                    fetchUsersAndLogs("super_admin");

                  } catch (err: any) {
                    toast.error(err.message || "Failed to add user.");
                  } finally {
                    setAddingUser(false);
                  }
                }} className="grid gap-4 sm:grid-cols-4 items-end text-xs">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
                    <input
                      type="text"
                      value={userNameInput}
                      onChange={(e) => setUserNameInput(e.target.value)}
                      placeholder="Enter full name..."
                      required
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address</label>
                    <input
                      type="email"
                      value={userEmailInput}
                      onChange={(e) => setUserEmailInput(e.target.value)}
                      placeholder="name@domain.com"
                      required
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>

>>>>>>> Stashed changes
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Full Name</label>
                    <input
                      type="text"
                      value={userNameInput}
                      onChange={(e) => setUserNameInput(e.target.value)}
                      placeholder="Enter full name..."
                      required
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Email Address</label>
                    <input
                      type="email"
                      value={userEmailInput}
                      onChange={(e) => setUserEmailInput(e.target.value)}
                      placeholder="name@domain.com"
                      required
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Role</label>
                    <select
                      value={userRoleInput}
                      onChange={(e: any) => setUserRoleInput(e.target.value)}
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-bold"
                    >
                      <option value="super_admin">Admin</option>
                      <option value="editor">Editor</option>
                      <option value="viewer">Viewer (Read-Only)</option>
                    </select>
                  </div>

                  <div className="flex gap-3">
                    <div className="space-y-1 flex-1">
<<<<<<< Updated upstream
                      <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Status</label>
=======
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
>>>>>>> Stashed changes
                      <select
                        value={userStatusInput}
                        onChange={(e: any) => setUserStatusInput(e.target.value)}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-bold"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={addingUser}
                      className="px-4 py-2 rounded-lg bg-[#561C24] hover:bg-[#43151B] text-white text-xs font-bold uppercase tracking-wider h-9 transition cursor-pointer disabled:opacity-60"
                    >
                      {addingUser ? "Adding..." : "Add User"}
                    </button>
                  </div>
                </form>
              </div>

              {/* Users List Table */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <h3 className="font-extrabold text-xs text-foreground uppercase border-b border-border/40 pb-2">Approved Access Directory</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs font-sans">
                    <thead>
<<<<<<< Updated upstream
                      <tr className="border-b border-border/60 text-[10px] font-bold text-black uppercase tracking-wider">
=======
                      <tr className="border-b border-border/60 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
>>>>>>> Stashed changes
                        <th className="py-3 px-4">Name</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4">Created Date</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {userList.map((user) => (
                        <tr key={user.id} className="hover:bg-secondary/10 transition">
                          <td className="py-3.5 px-4 font-bold text-foreground">{user.full_name}</td>
<<<<<<< Updated upstream
                          <td className="py-3.5 px-4 text-black">{user.email}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${user.role === 'super_admin' ? 'bg-purple-500/10 text-black' : user.role === 'editor' ? 'bg-blue-500/10 text-black' : 'bg-slate-500/10 text-black'
=======
                          <td className="py-3.5 px-4 text-slate-400">{user.email}</td>
                          <td className="py-3.5 px-4">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${user.role === 'super_admin' ? 'bg-purple-500/10 text-purple-400' : user.role === 'editor' ? 'bg-blue-500/10 text-blue-400' : 'bg-slate-500/10 text-slate-400'
>>>>>>> Stashed changes
                              }`}>
                              {user.role === 'super_admin' ? 'Admin' : user.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
<<<<<<< Updated upstream
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${user.status === 'active' ? 'bg-emerald-500/10 text-black' : 'bg-red-500/10 text-black'
=======
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${user.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
>>>>>>> Stashed changes
                              }`}>
                              {user.status}
                            </span>
                          </td>
<<<<<<< Updated upstream
                          <td className="py-3.5 px-4 text-black font-mono text-[10px]">{new Date(user.created_at).toLocaleDateString()}</td>
=======
                          <td className="py-3.5 px-4 text-slate-400 font-mono text-[10px]">{new Date(user.created_at).toLocaleDateString()}</td>
>>>>>>> Stashed changes
                          <td className="py-3.5 px-4 text-right flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                // Setup editing
                                setEditingUserItem(user);
                                setUserNameInput(user.full_name);
                                setUserEmailInput(user.email);
                                setUserRoleInput(user.role);
                                setUserStatusInput(user.status);
                                setIsUserModalOpen(true);
                              }}
<<<<<<< Updated upstream
                              className="p-1 rounded border border-border bg-slate-900 text-black hover:text-white transition"
=======
                              className="p-1 rounded border border-border bg-slate-900 text-slate-400 hover:text-white transition"
>>>>>>> Stashed changes
                              title="Edit User"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              onClick={async () => {
                                // Toggle status (Disable/Enable)
                                if (user.email === currentUser.email) {
                                  toast.error("Operation denied: You cannot disable your own account.");
                                  return;
                                }

                                const activeSuperAdmins = userList.filter(u => u.role === "super_admin" && u.status === "active");
                                if (user.role === "super_admin" && user.status === "active" && activeSuperAdmins.length === 1) {
                                  toast.error("Operation denied: You cannot disable the last remaining active Super Admin.");
                                  return;
                                }

                                const nextStatus = user.status === "active" ? "inactive" : "active";
                                try {
                                  const { error } = await apiFetch(`/api/users/${user.id}`, {
                                    method: "PUT",
                                    body: JSON.stringify({ status: nextStatus }),
                                  });
                                  if (error) throw new Error(error);
                                  toast.success(`User status updated to ${nextStatus}!`);
                                  writeAuditLog(
                                    nextStatus === "inactive" ? "Disable User" : "Enable User",
                                    "authorized_users",
                                    user.email,
                                    `Changed user '${user.full_name}' status to ${nextStatus}`
                                  );
                                  fetchUsersAndLogs("super_admin");
                                } catch (err: any) {
                                  toast.error(err.message || "Failed to update status.");
                                }
                              }}
<<<<<<< Updated upstream
                              className={`p-1 rounded border border-border bg-slate-900 transition ${user.status === 'active' ? 'text-black hover:text-black' : 'text-black hover:text-black'
=======
                              className={`p-1 rounded border border-border bg-slate-900 transition ${user.status === 'active' ? 'text-amber-500 hover:text-amber-400' : 'text-emerald-500 hover:text-emerald-400'
>>>>>>> Stashed changes
                                }`}
                              title={user.status === 'active' ? "Disable User" : "Enable User"}
                            >
                              {user.status === 'active' ? <UserX className="h-3.5 w-3.5" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                            </button>

                            <button
                              onClick={async () => {
                                // Delete User
                                if (user.email === currentUser.email) {
                                  toast.error("Operation denied: You cannot delete your own account.");
                                  return;
                                }

                                const activeSuperAdmins = userList.filter(u => u.role === "super_admin" && u.status === "active");
                                if (user.role === "super_admin" && user.status === "active" && activeSuperAdmins.length === 1) {
                                  toast.error("Operation denied: You cannot delete the last remaining active Super Admin.");
                                  return;
                                }

                                if (!window.confirm(`Are you sure you want to permanently delete user '${user.full_name}'?`)) {
                                  return;
                                }

                                try {
                                  const { error } = await apiFetch(`/api/users/${user.id}`, { method: "DELETE" });
                                  if (error) throw new Error(error);

                                  toast.success("User deleted successfully!");
                                  writeAuditLog("Delete User", "authorized_users", user.email, `Deleted user access record for: ${user.full_name} (${user.email})`);
                                  fetchUsersAndLogs("super_admin");
                                } catch (err: any) {
                                  toast.error(err.message || "Failed to delete user.");
                                }
                              }}
<<<<<<< Updated upstream
                              className="p-1 rounded border border-border bg-slate-900 text-black hover:text-black transition"
=======
                              className="p-1 rounded border border-border bg-slate-900 text-red-500 hover:text-red-400 transition"
>>>>>>> Stashed changes
                              title="Delete User"
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* User Edit Modal */}
          {isUserModalOpen && editingUser && (
            <div className="fixed inset-0 flex items-center justify-center bg-black/75 z-50 p-4 font-sans select-none">
              <div className="max-w-md w-full bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800/40">
                  <h3 className="font-extrabold text-xs uppercase tracking-wider text-white">Edit User Access</h3>
<<<<<<< Updated upstream
                  <button onClick={() => { setIsUserModalOpen(false); setEditingUserItem(null); }} className="text-black hover:text-white">
=======
                  <button onClick={() => { setIsUserModalOpen(false); setEditingUserItem(null); }} className="text-slate-400 hover:text-white">
>>>>>>> Stashed changes
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                <form onSubmit={async (e) => {
                  e.preventDefault();

                  if (editingUser.email === currentUser.email && userRoleInput !== "super_admin") {
                    toast.error("Operation denied: You cannot remove your own Super Admin role.");
                    return;
                  }

                  if (editingUser.email === currentUser.email && userStatusInput !== "active") {
                    toast.error("Operation denied: You cannot disable your own account.");
                    return;
                  }

                  const activeSuperAdmins = userList.filter(u => u.role === "super_admin" && u.status === "active");
                  const isTargetActiveSuperAdmin = editingUser.role === "super_admin" && editingUser.status === "active";

                  if (isTargetActiveSuperAdmin && activeSuperAdmins.length === 1) {
                    if (userRoleInput !== "super_admin" || userStatusInput !== "active") {
                      toast.error("Operation denied: You cannot demote or disable the last remaining active Super Admin.");
                      return;
                    }
                  }

                  try {
                    const { error } = await apiFetch(`/api/users/${editingUser.id}`, {
                      method: "PUT",
                      body: JSON.stringify({
                        full_name: userNameInput,
                        role: userRoleInput,
                        status: userStatusInput
                      }),
                    });

                    if (error) throw new Error(error);

                    toast.success("User updated successfully!");
                    writeAuditLog(
                      "Edit User",
                      "authorized_users",
                      editingUser.email,
                      `Modified user '${editingUser.full_name}' -> Role: ${userRoleInput}, Status: ${userStatusInput}`
                    );

                    setIsUserModalOpen(false);
                    setEditingUserItem(null);
                    fetchUsersAndLogs("super_admin");
                  } catch (err: any) {
                    toast.error(err.message || "Failed to update user.");
                  }
                }} className="space-y-4">
                  <div className="space-y-1">
<<<<<<< Updated upstream
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Full Name</label>
=======
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Full Name</label>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={userNameInput}
                      onChange={(e) => setUserNameInput(e.target.value)}
                      required
                      className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
<<<<<<< Updated upstream
                    <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Email Address (Read-Only)</label>
=======
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Email Address (Read-Only)</label>
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={userEmailInput}
                      disabled
<<<<<<< Updated upstream
                      className="w-full rounded-lg border border-border bg-slate-900/50 text-black px-3 py-2 text-xs outline-none cursor-not-allowed font-semibold"
=======
                      className="w-full rounded-lg border border-border bg-slate-900/50 text-slate-500 px-3 py-2 text-xs outline-none cursor-not-allowed font-semibold"
>>>>>>> Stashed changes
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
<<<<<<< Updated upstream
                      <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Role</label>
=======
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Role</label>
>>>>>>> Stashed changes
                      <select
                        value={userRoleInput}
                        onChange={(e: any) => setUserRoleInput(e.target.value)}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-bold"
                      >
                        <option value="super_admin">Admin</option>
                        <option value="editor">Editor</option>
                        <option value="viewer">Viewer (Read-Only)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
<<<<<<< Updated upstream
                      <label className="text-[10px] font-bold text-black uppercase tracking-wider block">Status</label>
=======
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
>>>>>>> Stashed changes
                      <select
                        value={userStatusInput}
                        onChange={(e: any) => setUserStatusInput(e.target.value)}
                        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-bold"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#561C24] hover:bg-[#43151B] text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    Save Changes
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ==================== AUDIT LOGS ==================== */}
          {activeTab === "logs" && currentUser?.role === "super_admin" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-xl font-black tracking-tight text-foreground uppercase">Administrative Audit Logs</h1>
<<<<<<< Updated upstream
                  <p className="text-xs text-black mt-1">
=======
                  <p className="text-xs text-text-secondary mt-1">
>>>>>>> Stashed changes
                    Track developer access, logins, logouts, credential adjustments, and dataset edits.
                  </p>
                </div>

                {/* Log cleaning Purge tools */}
                <button
                  onClick={async () => {
                    if (!window.confirm("Are you sure you want to clean up logs older than 12 months? This operation cannot be undone.")) {
                      return;
                    }
                    try {
                      const cutoff = new Date();
                      cutoff.setMonth(cutoff.getMonth() - 12);
                      const { error } = await apiFetch("/api/audit-logs/purge", {
                        method: "POST",
                        body: JSON.stringify({ before: cutoff.toISOString() }),
                      });
                      if (error) throw new Error(error);
                      toast.success("Successfully purged logs older than 12 months!");
                      fetchUsersAndLogs("super_admin");
                    } catch (err: any) {
                      toast.error(err.message || "Failed to purge logs.");
                    }
                  }}
<<<<<<< Updated upstream
                  className="px-3.5 py-1.75 rounded-lg border border-border hover:bg-secondary text-black hover:text-foreground font-bold uppercase tracking-wider text-4xs transition shrink-0"
=======
                  className="px-3.5 py-1.75 rounded-lg border border-border hover:bg-secondary text-text-secondary hover:text-foreground font-bold uppercase tracking-wider text-4xs transition shrink-0"
>>>>>>> Stashed changes
                >
                  Purge &gt;12 Month Logs
                </button>
              </div>

              {/* Filter Logs Panel */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-4">
                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <div className="relative flex-1 w-full text-xs">
<<<<<<< Updated upstream
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-black h-4 w-4" />
=======
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 h-4 w-4" />
>>>>>>> Stashed changes
                    <input
                      type="text"
                      value={searchLogQuery}
                      onChange={(e) => setSearchLogQuery(e.target.value)}
                      placeholder="Search logs by email, action, type, or key..."
                      className="w-full rounded-xl border border-border bg-background px-3 py-2 pl-9 outline-none focus:border-teal-500 font-semibold"
                    />
                  </div>
                  <select
                    value={sortLogOrder}
                    onChange={(e: any) => setSortLogOrder(e.target.value)}
                    className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none focus:border-teal-500 font-bold w-full sm:w-auto cursor-pointer"
                  >
                    <option value="desc">Sort: Newest First</option>
                    <option value="asc">Sort: Oldest First</option>
                  </select>
                </div>

                {/* Logs directory table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs font-sans">
                    <thead>
<<<<<<< Updated upstream
                      <tr className="border-b border-border/60 text-[10px] font-bold text-black uppercase tracking-wider">
=======
                      <tr className="border-b border-border/60 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
>>>>>>> Stashed changes
                        <th className="py-3 px-4">Timestamp</th>
                        <th className="py-3 px-4">Operator Email</th>
                        <th className="py-3 px-4">Action</th>
                        <th className="py-3 px-4">Entity Type</th>
                        <th className="py-3 px-4">Entity Name / ID</th>
                        <th className="py-3 px-4">Log Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40 font-mono text-[11px] leading-relaxed">
                      {auditLogs
                        .filter(log => {
                          const hay = [log.user_email, log.action, log.entity_type, log.entity_id, log.details].join(' ').toLowerCase();
                          return hay.includes(searchLogQuery.toLowerCase());
                        })
                        .sort((a, b) => {
                          const timeA = new Date(a.created_at).getTime();
                          const timeB = new Date(b.created_at).getTime();
                          return sortLogOrder === "desc" ? timeB - timeA : timeA - timeB;
                        })
                        .map((log) => (
                          <tr key={log.id} className="hover:bg-secondary/10 transition">
<<<<<<< Updated upstream
                            <td className="py-3 px-4 text-black text-[10px] whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                            <td className="py-3 px-4 font-bold text-foreground whitespace-nowrap">{log.user_email}</td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-teal-500/10 text-black border border-teal-500/20">
                                {log.action}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-black whitespace-nowrap">{log.entity_type || "N/A"}</td>
                            <td className="py-3 px-4 text-black">{log.entity_id || "N/A"}</td>
                            <td className="py-3 px-4 text-black normal-case font-sans text-xs min-w-50">{log.details || "N/A"}</td>
=======
                            <td className="py-3 px-4 text-slate-400 text-[10px] whitespace-nowrap">{new Date(log.created_at).toLocaleString()}</td>
                            <td className="py-3 px-4 font-bold text-foreground whitespace-nowrap">{log.user_email}</td>
                            <td className="py-3 px-4">
                              <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide bg-teal-500/10 text-teal-400 border border-teal-500/20">
                                {log.action}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{log.entity_type || "N/A"}</td>
                            <td className="py-3 px-4 text-slate-400">{log.entity_id || "N/A"}</td>
                            <td className="py-3 px-4 text-slate-300 normal-case font-sans text-xs min-w-50">{log.details || "N/A"}</td>
>>>>>>> Stashed changes
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
