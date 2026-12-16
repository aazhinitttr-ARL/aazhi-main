import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import { resolveAssetUrl } from "./storage-service";

export interface ExportField {
  label: string;
  key: string;
}

/**
 * Exports data array to a styled Excel sheet (.xlsx)
 */
export function exportToExcel(
  data: any[],
  fields: ExportField[],
  filename: string
) {
  const headers = fields.map(f => f.label);
  const keys = fields.map(f => f.key);

  const sheetData = [
    headers,
    ...data.map(item => keys.map(key => {
      const val = item[key];
      if (Array.isArray(val)) {
        return val.map((a: any) => a.name || a.title || "").join(", ");
      }
      return val === undefined || val === null ? "" : String(val);
    }))
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Records");

  // Adjust column widths dynamically
  const maxColWidths = sheetData[0].map((_, colIdx) => {
    return Math.max(...sheetData.map(row => String(row[colIdx] || "").length));
  });
  worksheet["!cols"] = maxColWidths.map(w => ({ wch: Math.min(Math.max(w + 3, 12), 60) }));

  XLSX.writeFile(workbook, `${filename}.xlsx`);
}

/**
 * Exports data array to a clean, readable PDF document (.pdf)
 */
export function exportToPdf(
  pageTitle: string,
  records: any[],
  fields: ExportField[],
  filename: string,
  filterText?: string
) {
  const doc = new jsPDF();
  let y = 20;

  // Header Style
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 118, 110); // Teal-600
  doc.text(pageTitle, 20, y);
  y += 10;

  // Metadata block
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 20, y);
  y += 5;
  if (filterText) {
    doc.text(`Search Filters: "${filterText}"`, 20, y);
    y += 5;
  }
  doc.text(`Total Records: ${records.length}`, 20, y);
  y += 8;

  // Horizontal separator line
  doc.setDrawColor(229, 231, 235); // border gray-200
  doc.line(20, y, 190, y);
  y += 10;

  // Reset colors for records
  doc.setTextColor(31, 41, 55); // text gray-800

  records.forEach((rec, idx) => {
    // Check page overflow
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    const titleText = `${idx + 1}. ${rec.title || rec.recipient || "Untitled Record"}`;
    const splitTitle = doc.splitTextToSize(titleText, 170);
    doc.text(splitTitle, 20, y);
    y += splitTitle.length * 5;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(75, 85, 99); // text gray-600

    fields.forEach(field => {
      const val = rec[field.key];
      if (val !== undefined && val !== null && val !== "") {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }

        let displayVal = "";
        if (Array.isArray(val)) {
          displayVal = val.map((a: any) => a.name || a.title || "").filter(Boolean).join(", ");
        } else {
          displayVal = String(val);
        }

        if (displayVal.trim()) {
          const lineText = `${field.label}: ${displayVal}`;
          const splitLines = doc.splitTextToSize(lineText, 160);
          doc.text(splitLines, 25, y);
          y += splitLines.length * 4.5;
        }
      }
    });

    y += 5; // spacing between cards
    doc.setTextColor(31, 41, 55); // Reset record title color
  });

  doc.save(`${filename}.pdf`);
}

function escapeHtml(val: unknown): string {
  const str = val === undefined || val === null ? "" : String(val);
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatCellValue(val: unknown): string {
  if (val === undefined || val === null || val === "") return "—";
  if (Array.isArray(val)) {
    if (val.length === 0) return "—";
    return val
      .map((item) => {
        if (typeof item === "object" && item !== null) {
          const obj = item as Record<string, unknown>;
          return String(obj.title || obj.name || obj.label || obj.url || JSON.stringify(obj));
        }
        return String(item);
      })
      .join(", ");
  }
  if (typeof val === "object") {
    return Object.entries(val as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${String(v ?? "")}`)
      .join("; ");
  }
  return String(val);
}

const INTERNAL_KEYS = new Set([
  "id", "attachments", "showcaseImage", "image", "photo", "avatar",
  "visible", "displayOrder", "showInGallery", "featured", "icon",
  "color", "bgColor", "slug", "route", "order", "groupId",
]);

function resolveImageUrl(raw: unknown): string | null {
  if (!raw || typeof raw !== "string") return null;
  const val = raw.trim();
  if (!val) return null;
  if (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("data:image/")) {
    return val;
  }
  if (val.startsWith("/") && typeof window !== "undefined") {
    return `${window.location.origin}${val}`;
  }
  return null;
}

async function toDataUri(url: string): Promise<string | null> {
  try {
    if (url.startsWith("data:image/")) return url;
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    if (!blob.type.startsWith("image/")) return null;
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function getEntryImageDataUri(row: Record<string, unknown>): Promise<string | null> {
  for (const key of ["showcaseImage", "image", "photo", "avatar", "url", "src"]) {
    const raw = row[key];
    if (typeof raw === "string" && raw.trim()) {
      const resolved = raw.startsWith("asset_") ? resolveAssetUrl(raw, "image") : resolveImageUrl(raw);
      if (resolved) {
        const dataUri = await toDataUri(resolved);
        if (dataUri) return dataUri;
      }
    }
  }
  if (Array.isArray(row.attachments)) {
    for (const att of row.attachments) {
      if (att && typeof att === "object") {
        const obj = att as Record<string, unknown>;
        const isImg =
          String(obj.type || "").toLowerCase().includes("image") ||
          /\.(png|jpe?g|webp|gif)$/i.test(String(obj.url || obj.name || ""));
        if (isImg) {
          const raw = String(obj.url || obj.public_url || "");
          const resolved = raw.startsWith("asset_") ? resolveAssetUrl(raw, "image") : resolveImageUrl(raw);
          if (resolved) {
            const dataUri = await toDataUri(resolved);
            if (dataUri) return dataUri;
          }
        }
      }
    }
  }
  return null;
}

async function renderProfessionalSection(title: string, rows: Record<string, unknown>[]): Promise<string> {
  if (!rows || rows.length === 0) return "";

  const titleKeys = ["title", "name", "fullName", "heading", "label"];
  const bodyKeys = ["summary", "description", "bio", "abstract", "details"];
  const metaOrder = ["subtype", "type", "role", "designation", "authors", "organization", "institution", "place", "date", "year", "duration", "doi"];

  const blocks = await Promise.all(
    rows.map(async (row, idx) => {
      const headingKey = titleKeys.find((k) => row[k] && typeof row[k] === "string");
      const heading = headingKey ? String(row[headingKey]).trim() : `Entry ${idx + 1}`;

      const metaItems = metaOrder
        .filter((k) => k !== headingKey && !INTERNAL_KEYS.has(k) && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "")
        .map((k) => {
          const val = formatCellValue(row[k]);
          return k === "doi" ? `DOI: ${val}` : val;
        });

      const bodyText = bodyKeys
        .filter((k) => k !== headingKey && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "")
        .map((k) => formatCellValue(row[k]))
        .join(" ");

      const imageUrl = await getEntryImageDataUri(row);

      return `
        <div class="entry">
          <h3>${idx + 1}. ${escapeHtml(heading)}</h3>
          ${metaItems.length > 0 ? `<p class="entry-meta">${escapeHtml(metaItems.join("  •  "))}</p>` : ""}
          ${imageUrl ? `<img src="${imageUrl}" alt="${escapeHtml(heading)}" style="max-width: 240pt; max-height: 160pt; margin: 6pt 0; display: block;" />` : ""}
          ${bodyText ? `<p class="entry-body">${escapeHtml(bodyText)}</p>` : ""}
        </div>
      `;
    })
  );

  return `
    <div class="section">
      <h2>${escapeHtml(title)}</h2>
      ${blocks.join("")}
    </div>
  `;
}

/**
 * Exports the entire live website (settings, records, and datasets)
 * into a professionally formatted Microsoft Word (.doc) document.
 */
export async function exportWebsiteToWord(
  backupJson: string,
  filename = "aazhi_website_content",
  externalRecords?: Record<string, unknown>[]
) {
  const parsed = JSON.parse(backupJson) as {
    settings?: Record<string, unknown>;
    records?: Record<string, unknown>[];
    datasets?: Record<string, Record<string, unknown>[]>;
    exportedAt?: string;
  };

  const settings = parsed.settings || {};
  const records = Array.isArray(externalRecords) && externalRecords.length > 0
    ? externalRecords
    : Array.isArray(parsed.records)
      ? parsed.records
      : [];
  const datasets = parsed.datasets || {};
  const exportedAt = parsed.exportedAt ? new Date(parsed.exportedAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : new Date().toLocaleDateString();

  const labName = String(settings.siteTitle || "Aazhi Research Laboratory (ARL)");
  const labSubtitle = String(settings.heroSubtitle || "NITTTR Chennai — Underwater Acoustics & Ocean Engineering");

  const overviewParts: string[] = [];
  if (settings.vision) overviewParts.push(`<p class="entry-body"><strong>Vision:</strong> ${escapeHtml(String(settings.vision))}</p>`);
  if (settings.mission) overviewParts.push(`<p class="entry-body"><strong>Mission:</strong> ${escapeHtml(String(settings.mission))}</p>`);
  const contactItems = [settings.contactEmail, settings.contactPhone, settings.contactAddress]
    .filter((v) => v && String(v).trim() !== "")
    .map((v) => String(v));
  if (contactItems.length > 0) {
    overviewParts.push(`<p class="entry-meta"><strong>Contact:</strong> ${escapeHtml(contactItems.join("  •  "))}</p>`);
  }

  const recordTypeLabels: Record<string, string> = {
    publication: "Publications",
    award: "Awards & Achievements",
    research: "Research & Facilities",
    training: "Technical Training",
    academic: "Academic Activities",
    collaboration: "Collaborations & Consultancy",
  };

  const sortByDateDesc = (items: Record<string, unknown>[]) =>
    [...items].sort((a, b) => String(b.date || b.year || "").localeCompare(String(a.date || a.year || "")));

  const recordTypes = Array.from(new Set(records.map((r) => String(r.type || "general"))));
  const recordSections = (
    await Promise.all(
      recordTypes.map(async (type) => {
        const group = sortByDateDesc(records.filter((r) => String(r.type || "general") === type));
        if (type === "publication") {
          const journals = group.filter((r) => String(r.subtype || "").toLowerCase() === "journal");
          const conferences = group.filter((r) => String(r.subtype || "").toLowerCase() === "conference");
          const books = group.filter((r) => String(r.subtype || "").toLowerCase().includes("book"));
          const others = group.filter((r) => {
            const st = String(r.subtype || "").toLowerCase();
            return st !== "journal" && st !== "conference" && !st.includes("book");
          });
          const subSections = await Promise.all([
            journals.length ? renderProfessionalSection("Publications — Journals", journals) : "",
            conferences.length ? renderProfessionalSection("Publications — Conferences", conferences) : "",
            books.length ? renderProfessionalSection("Publications — Books & Book Chapters", books) : "",
            others.length ? renderProfessionalSection("Publications — Other", others) : "",
          ]);
          return subSections.join("");
        }
        const label = recordTypeLabels[type] || (type.charAt(0).toUpperCase() + type.slice(1));
        return renderProfessionalSection(label, group);
      })
    )
  ).join("");

  const skipDatasets = new Set([
    "publication-carousel-groups",
    "publication-carousel-items",
    "page-text",
    "home-highlights",
    "home-quick-links",
    "home-quick-access",
    "home-facts",
    "gallery-items",
    "gallery-categories",
    "gallery-records",
    "gallery-sections",
    "media-library",
  ]);
  const datasetSections = (
    await Promise.all(
      Object.entries(datasets)
        .filter(([key, rows]) => !skipDatasets.has(key) && Array.isArray(rows) && rows.length > 0)
        .map(([key, rows]) => {
          const label = key
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          return renderProfessionalSection(label, rows);
        })
    )
  ).join("");

  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8" />
      <title>${escapeHtml(labName)} — Curriculum Vitae</title>
      <style>
        body { font-family: "Times New Roman", Georgia, serif; color: #000000; font-size: 11pt; line-height: 1.45; margin: 42pt 48pt; }
        .doc-header { text-align: center; margin-bottom: 18pt; }
        h1 { color: #000000; font-weight: bold; font-size: 16pt; margin: 0 0 4pt 0; }
        .subtitle { color: #000000; font-size: 11pt; margin: 0 0 3pt 0; }
        .date { color: #000000; font-size: 9.5pt; font-style: italic; margin: 0; }
        .section { margin-top: 16pt; }
        h2 { color: #000000; font-weight: bold; font-size: 12.5pt; border-bottom: 0.75pt solid #000000; padding-bottom: 2pt; margin: 0 0 8pt 0; page-break-after: avoid; }
        .entry { margin-bottom: 8pt; page-break-inside: avoid; }
        h3 { color: #000000; font-weight: bold; font-size: 10.5pt; margin: 0 0 1.5pt 0; }
        .entry-meta { color: #000000; font-size: 10pt; font-style: italic; margin: 0 0 2pt 0; }
        .entry-body { color: #000000; font-size: 10.5pt; margin: 0; text-align: justify; }
      </style>
    </head>
    <body>
      <div class="doc-header">
        <h1>${escapeHtml(labName)}</h1>
        <p class="subtitle">${escapeHtml(labSubtitle)}</p>
        <p class="date">(Last Updated: ${escapeHtml(exportedAt)})</p>
      </div>
      ${overviewParts.length > 0 ? `<div class="section"><h2>Overview &amp; Contact</h2>${overviewParts.join("")}</div>` : ""}
      ${recordSections}
      ${datasetSections}
    </body>
    </html>
  `;

  const blob = new Blob(["\ufeff", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split("T")[0]}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}
