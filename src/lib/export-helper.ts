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
  externalRecords?: object[]
) {
  const parsed = JSON.parse(backupJson) as {
    settings?: Record<string, unknown>;
    records?: Record<string, unknown>[];
    datasets?: Record<string, Record<string, unknown>[]>;
    exportedAt?: string;
  };

  const settings = parsed.settings || {};
  const records: Record<string, unknown>[] =
    Array.isArray(externalRecords) && externalRecords.length > 0
      ? (externalRecords as Record<string, unknown>[])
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

  const extractYear = (row: Record<string, unknown>): string => {
    const raw = String(row.date || row.year || "");
    const match = raw.match(/\b(19|20)\d{2}\b/);
    return match ? match[0] : "Other";
  };

  const renderPublicationsByYear = async (title: string, items: Record<string, unknown>[]): Promise<string> => {
    if (items.length === 0) return "";
    const years = Array.from(new Set(items.map(extractYear))).sort((a, b) => {
      if (a === "Other") return 1;
      if (b === "Other") return -1;
      return b.localeCompare(a);
    });
    const yearBlocks = await Promise.all(
      years.map(async (yr) => {
        const yearItems = sortByDateDesc(items.filter((r) => extractYear(r) === yr));
        const inner = await renderProfessionalSection(yr, yearItems);
        // Replace the <h2>Year</h2> with a clean bold year subheading without repeating the category header
        return inner.replace(
          `<div class="section">\n      <h2>${escapeHtml(yr)}</h2>`,
          `<div class="year-group">\n      <h3 style="font-size: 11.5pt; margin: 10pt 0 4pt 0; text-decoration: underline;">${escapeHtml(yr)}</h3>`
        );
      })
    );
    return `
      <div class="section">
        <h2>${escapeHtml(title)}</h2>
        ${yearBlocks.join("")}
      </div>
    `;
  };

  const orderedRecordTypes = ["research", "publication", "award", "academic", "collaboration", "training"];
  const discoveredTypes = Array.from(new Set(records.map((r) => String(r.type || "general"))));
  const recordTypes = [
    ...orderedRecordTypes.filter((t) => discoveredTypes.includes(t)),
    ...discoveredTypes.filter((t) => !orderedRecordTypes.includes(t)),
  ];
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
            renderPublicationsByYear("Publications — Journals", journals),
            renderPublicationsByYear("Publications — Conferences", conferences),
            renderPublicationsByYear("Publications — Books & Book Chapters", books),
            renderPublicationsByYear("Publications — Other", others),
          ]);
          return subSections.join("");
        }
        if (type === "training") {
          const isPdp = (r: Record<string, unknown>) =>
            String(r.subtype || "").toLowerCase().includes("pdp") ||
            String(r.title || "").toLowerCase().includes("pdp");
          const pdpItems = group.filter(isPdp);
          const otherTraining = group.filter((r) => !isPdp(r));
          const pdpCoordinator = pdpItems.filter((r) =>
            `${r.role || ""} ${r.subtype || ""} ${r.title || ""} ${r.summary || ""}`.toLowerCase().includes("coordinator")
          );
          const pdpResource = pdpItems.filter((r) =>
            `${r.role || ""} ${r.subtype || ""} ${r.title || ""} ${r.summary || ""}`.toLowerCase().includes("resource")
          );
          const pdpOther = pdpItems.filter((r) => !pdpCoordinator.includes(r) && !pdpResource.includes(r));
          const subSections = await Promise.all([
            pdpCoordinator.length ? renderProfessionalSection("PDP — As a Coordinator", pdpCoordinator) : "",
            pdpResource.length ? renderProfessionalSection("PDP — As a Resource Person", pdpResource) : "",
            pdpOther.length ? renderProfessionalSection("PDP — Other", pdpOther) : "",
            otherTraining.length ? renderProfessionalSection("Technical Training", otherTraining) : "",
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
    "people-members",
  ]);
  const researchDatasets = Object.entries(datasets).filter(
    ([key, rows]) => key.startsWith("research-") && Array.isArray(rows) && rows.length > 0
  );
  const collaborationDatasets = Object.entries(datasets).filter(
    ([key, rows]) => key.startsWith("collaborations-") && Array.isArray(rows) && rows.length > 0
  );
  const otherDatasets = Object.entries(datasets).filter(
    ([key, rows]) =>
      !skipDatasets.has(key) &&
      !key.startsWith("research-") &&
      !key.startsWith("collaborations-") &&
      Array.isArray(rows) &&
      rows.length > 0
  );

  const renderDatasetGroup = async (entries: [string, Record<string, unknown>[]][]) =>
    (
      await Promise.all(
        entries.map(([key, rows]) => {
          const label = key
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          return renderProfessionalSection(label, rows);
        })
      )
    ).join("");

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 42;
  const maxWidth = pageWidth - marginX * 2;
  let y = 46;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 42) {
      doc.addPage();
      y = 46;
    }
  };

  const addPdfHeading = (title: string) => {
    ensureSpace(26);
    y += 4;
    doc.setFont("times", "bold");
    doc.setFontSize(12);
    doc.text(title.toUpperCase(), marginX, y);
    doc.setLineWidth(0.75);
    doc.line(marginX, y + 3, pageWidth - marginX, y + 3);
    y += 14;
  };

  const addPdfEntries = (rows: Record<string, unknown>[], subHeading?: string) => {
    if (!rows || rows.length === 0) return;
    if (subHeading) {
      ensureSpace(20);
      doc.setFont("times", "bold");
      doc.setFontSize(10.5);
      doc.text(subHeading, marginX, y);
      y += 13;
    }
    const titleKeys = ["title", "name", "fullName", "heading", "label"];
    const bodyKeys = ["summary", "description", "bio", "abstract", "details"];
    const metaOrder = ["role", "designation", "authors", "organization", "institution", "place", "date", "year", "duration", "doi"];

    rows.forEach((row, idx) => {
      const headingKey = titleKeys.find((k) => row[k] && typeof row[k] === "string");
      const heading = headingKey ? String(row[headingKey]).trim() : `Entry ${idx + 1}`;
      const isPub = String(row.type || "") === "publication";
      const effectiveMetaOrder = isPub
        ? metaOrder
        : ["subtype", "type", ...metaOrder];
      const metaItems = effectiveMetaOrder
        .filter((k) => {
          if (k === "year" && row.date && String(row.date).trim() !== "") return false;
          return k !== headingKey && !INTERNAL_KEYS.has(k) && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "";
        })
        .map((k) => {
          const val = formatCellValue(row[k]);
          return k === "doi" ? `DOI: ${val}` : val;
        });
      const rawBody = bodyKeys
        .filter((k) => k !== headingKey && row[k] !== undefined && row[k] !== null && String(row[k]).trim() !== "")
        .map((k) => formatCellValue(row[k]))
        .join(" ");
      const bodyText = isPub && rawBody.trim().startsWith("Authors:") ? "" : rawBody;

      doc.setFont("times", "bold");
      doc.setFontSize(10);
      const titleLines = doc.splitTextToSize(`${idx + 1}. ${heading}`.replace(/₹/g, "Rs. "), maxWidth);
      ensureSpace(titleLines.length * 12 + 6);
      doc.text(titleLines, marginX, y);
      y += titleLines.length * 12 + 2;

      if (metaItems.length > 0) {
        doc.setFont("times", "italic");
        doc.setFontSize(9);
        const metaLines = doc.splitTextToSize(metaItems.join("  •  ").replace(/₹/g, "Rs. "), maxWidth - 10);
        ensureSpace(metaLines.length * 11 + 2);
        doc.text(metaLines, marginX + 10, y);
        y += metaLines.length * 11 + 2;
      }

      if (bodyText) {
        doc.setFont("times", "normal");
        doc.setFontSize(9.5);
        const bodyLines = doc.splitTextToSize(bodyText.replace(/₹/g, "Rs. "), maxWidth - 10);
        ensureSpace(bodyLines.length * 11.5 + 4);
        doc.text(bodyLines, marginX + 10, y);
        y += bodyLines.length * 11.5 + 4;
      }
      y += 3;
    });
  };

  // Header
  doc.setTextColor(0, 0, 0);
  doc.setFont("times", "bold");
  doc.setFontSize(16);
  doc.text(labName, pageWidth / 2, y, { align: "center" });
  y += 16;
  doc.setFont("times", "normal");
  doc.setFontSize(10.5);
  const subLines = doc.splitTextToSize(labSubtitle, maxWidth);
  doc.text(subLines, pageWidth / 2, y, { align: "center" });
  y += subLines.length * 13 + 2;
  doc.setFont("times", "italic");
  doc.setFontSize(9.5);
  doc.text(`(Last Updated: ${exportedAt})`, pageWidth / 2, y, { align: "center" });
  y += 16;

  // Overview & Contact
  if (overviewParts.length > 0) {
    addPdfHeading("Overview & Contact");
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    if (settings.vision) {
      const vLines = doc.splitTextToSize(`Vision: ${String(settings.vision)}`, maxWidth);
      ensureSpace(vLines.length * 11.5 + 4);
      doc.text(vLines, marginX, y);
      y += vLines.length * 11.5 + 4;
    }
    if (settings.mission) {
      const mLines = doc.splitTextToSize(`Mission: ${String(settings.mission)}`, maxWidth);
      ensureSpace(mLines.length * 11.5 + 4);
      doc.text(mLines, marginX, y);
      y += mLines.length * 11.5 + 4;
    }
    if (contactItems.length > 0) {
      const cLines = doc.splitTextToSize(`Contact: ${contactItems.join("  •  ")}`, maxWidth);
      ensureSpace(cLines.length * 11.5 + 6);
      doc.text(cLines, marginX, y);
      y += cLines.length * 11.5 + 6;
    }
  }

  // Research & Facilities datasets
  for (const [key, rows] of researchDatasets) {
    const label = key.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    addPdfHeading(label);
    addPdfEntries(rows);
  }

  // Ordered Record Types
  for (const type of recordTypes) {
    const group = sortByDateDesc(records.filter((r) => String(r.type || "general") === type));
    if (type === "publication") {
      const pubGroups: [string, Record<string, unknown>[]][] = [
        ["Publications — Journals", group.filter((r) => String(r.subtype || "").toLowerCase() === "journal")],
        ["Publications — Conferences", group.filter((r) => String(r.subtype || "").toLowerCase() === "conference")],
        ["Publications — Books & Book Chapters", group.filter((r) => String(r.subtype || "").toLowerCase().includes("book"))],
        ["Publications — Other", group.filter((r) => {
          const st = String(r.subtype || "").toLowerCase();
          return st !== "journal" && st !== "conference" && !st.includes("book");
        })],
      ];
      for (const [pubTitle, pubItems] of pubGroups) {
        if (pubItems.length === 0) continue;
        addPdfHeading(pubTitle);
        const years = Array.from(new Set(pubItems.map(extractYear))).sort((a, b) => (a === "Other" ? 1 : b === "Other" ? -1 : b.localeCompare(a)));
        for (const yr of years) {
          addPdfEntries(sortByDateDesc(pubItems.filter((r) => extractYear(r) === yr)), yr);
        }
      }
    } else if (type === "training") {
      const isPdp = (r: Record<string, unknown>) =>
        String(r.subtype || "").toLowerCase().includes("pdp") || String(r.title || "").toLowerCase().includes("pdp");
      const pdpItems = group.filter(isPdp);
      const otherTraining = group.filter((r) => !isPdp(r));
      const pdpCoord = pdpItems.filter((r) => `${r.role || ""} ${r.subtype || ""} ${r.title || ""} ${r.summary || ""}`.toLowerCase().includes("coordinator"));
      const pdpRes = pdpItems.filter((r) => `${r.role || ""} ${r.subtype || ""} ${r.title || ""} ${r.summary || ""}`.toLowerCase().includes("resource"));
      const pdpOther = pdpItems.filter((r) => !pdpCoord.includes(r) && !pdpRes.includes(r));
      if (pdpCoord.length) { addPdfHeading("PDP — As a Coordinator"); addPdfEntries(pdpCoord); }
      if (pdpRes.length) { addPdfHeading("PDP — As a Resource Person"); addPdfEntries(pdpRes); }
      if (pdpOther.length) { addPdfHeading("PDP — Other"); addPdfEntries(pdpOther); }
      if (otherTraining.length) { addPdfHeading("Technical Training"); addPdfEntries(otherTraining); }
    } else {
      const label = recordTypeLabels[type] || (type.charAt(0).toUpperCase() + type.slice(1));
      addPdfHeading(label);
      addPdfEntries(group);
    }
  }

  for (const [key, rows] of [...collaborationDatasets, ...otherDatasets]) {
    const label = key.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
    addPdfHeading(label);
    addPdfEntries(rows);
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("times", "normal");
    doc.setFontSize(9);
    doc.text(`${i}`, pageWidth / 2, pageHeight - 20, { align: "center" });
  }

  doc.save(`${filename}_${new Date().toISOString().split("T")[0]}.pdf`);
}

/**
 * Exports a comprehensive, long-form Academic CV (.pdf via print / .doc fallback)
 * for Dr. S. Sakthivel Murugan (Aazhi Research Laboratory, NITTTR Chennai).
 */
export async function exportProfileCvToWord(
  backupJson: string,
  _filename = "sakthivel_murugan_cv",
  externalRecords?: object[]
) {
  const parsed = JSON.parse(backupJson) as {
    settings?: Record<string, unknown>;
    records?: Record<string, unknown>[];
    datasets?: Record<string, Record<string, unknown>[]>;
    exportedAt?: string;
  };

  const settings = parsed.settings || {};
  const records: Record<string, unknown>[] =
    Array.isArray(externalRecords) && externalRecords.length > 0
      ? (externalRecords as Record<string, unknown>[])
      : Array.isArray(parsed.records)
        ? parsed.records
        : [];
  const datasets = parsed.datasets || {};
  const exportedAt = parsed.exportedAt
    ? new Date(parsed.exportedAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
    : new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  const sortByDateDesc = (items: Record<string, unknown>[]) =>
    [...items].sort((a, b) => String(b.date || b.year || "").localeCompare(String(a.date || a.year || "")));

  const rawHeroTitle = settings.heroTitle as unknown;
  let personName =
    typeof settings.heroName === "string" && settings.heroName.trim()
      ? settings.heroName.trim()
      : typeof rawHeroTitle === "string" && rawHeroTitle.trim()
        ? rawHeroTitle.trim()
        : rawHeroTitle && typeof rawHeroTitle === "object"
          ? String(
              (rawHeroTitle as Record<string, unknown>).name ||
                (rawHeroTitle as Record<string, unknown>).title ||
                (rawHeroTitle as Record<string, unknown>).text ||
                "Dr. S. Sakthivel Murugan"
            )
          : "Dr. S. Sakthivel Murugan";
  if (!personName || personName.includes("[object")) {
    personName = "Dr. S. Sakthivel Murugan";
  }
  const personRole = String(settings.heroSubtitle || "Professor, Department of Electronics and Communication Engineering, NITTTR Chennai");
  const address = String(settings.contactAddress || "Taramani, Chennai, Tamil Nadu – 600113, India");
  const email = String(settings.contactEmail || "orl@nitttrc.ac.in");
  const phone = String(settings.contactPhone || "+91 44 2254 5400");
  const bio = String(
    settings.aboutBio ||
      "Dr. S. Sakthivel Murugan is a Professor in the Department of Electronics and Communication Engineering at the National Institute of Technical Teachers Training and Research (NITTTR), Chennai, serving since September 2024. He has over 25 years of experience in teaching, research, and faculty development, having previously served 24 years at Sri Sivasubramaniya Nadar (SSN) College of Engineering, Chennai. He is the Head of the Aazhi Research Laboratory (ARL), established in 2015."
  );

  const researchInterests = Array.isArray(datasets["home-research-focus"])
    ? datasets["home-research-focus"].map((r) => String(r.title || r.name || "")).filter(Boolean)
    : ["Underwater Acoustics", "Ocean Engineering", "Marine Sensing Technologies", "Subsea Exploration Systems"];

  // 2. Sponsored Research Projects (3 Tiers)
  const allProjects = Array.isArray(datasets["research-projects"]) ? datasets["research-projects"] : [];
  const externalProjects = allProjects.filter((p) => String(p.category || p.type || "").toLowerCase().includes("external"));
  const internalProjects = allProjects.filter((p) => String(p.category || p.type || "").toLowerCase().includes("internal"));
  const studentProjects = allProjects.filter((p) => String(p.category || p.type || "").toLowerCase().includes("student"));

  // 3. Supervision & Lab Team
  const peopleMembers = Array.isArray(datasets["people-members"]) ? datasets["people-members"] : [];
  const internships = Array.isArray(datasets["people-internships"]) ? datasets["people-internships"] : [];

  // 4. Awards (26)
  const allAwards = sortByDateDesc(records.filter((r) => r.type === "award"));
  const mentoredAwards = allAwards.filter((a) => {
    const text = `${a.title || ""} ${a.recipient || ""} ${a.summary || ""}`.toLowerCase();
    return text.includes("kyogre") || text.includes("region 10") || text.includes("student") || text.includes("ug ");
  });
  const individualAwards = allAwards.filter((a) => !mentoredAwards.includes(a));

  // 5. Teaching & Technical Training (116)
  const allTraining = sortByDateDesc(records.filter((r) => r.type === "training"));
  const pgCourses = allTraining.filter((t) => String(t.subtype || "").toLowerCase().includes("pg") || String(t.code || "").startsWith("VE"));
  const pdpCoordinator = allTraining.filter(
    (t) =>
      String(t.subtype || "").toLowerCase().includes("pdp") &&
      `${t.role || ""} ${t.subtype || ""} ${t.title || ""}`.toLowerCase().includes("coordinator")
  );
  const pdpResource = allTraining.filter(
    (t) =>
      String(t.subtype || "").toLowerCase().includes("pdp") &&
      `${t.role || ""} ${t.subtype || ""} ${t.title || ""}`.toLowerCase().includes("resource")
  );
  const itecList = allTraining.filter((t) => String(t.subtype || "").toLowerCase().includes("itec"));
  const itpList = allTraining.filter((t) => String(t.subtype || "").toLowerCase().includes("itp") || String(t.title || "").toLowerCase().includes("industrial training"));
  const hostEngagement = allTraining.filter((t) => String(t.subtype || "").toLowerCase().includes("host"));

  const otherTraining = allTraining.filter(
    (t) =>
      !pgCourses.includes(t) &&
      !pdpCoordinator.includes(t) &&
      !pdpResource.includes(t) &&
      !itecList.includes(t) &&
      !itpList.includes(t) &&
      !hostEngagement.includes(t)
  );
  const trainingDatasets = Object.entries(datasets)
    .filter(([k, v]) => k.startsWith("training-") && Array.isArray(v) && v.length > 0)
    .flatMap(([, v]) => v);

  // 6. Academic Service, Collaborations & Consultancy
  const allAcademic = sortByDateDesc(records.filter((r) => r.type === "academic"));
  const invitedTalks = allAcademic.filter((a) => String(a.subtype || "").toLowerCase().includes("talk"));
  const workshops = allAcademic.filter((a) => String(a.subtype || "").toLowerCase().includes("workshop"));
  const dcMeetings = allAcademic.filter((a) => String(a.subtype || "").toLowerCase().includes("dc") || String(a.subtype || "").toLowerCase().includes("doctoral"));
  const bosList = allAcademic.filter((a) => String(a.subtype || "").toLowerCase().includes("bos") || String(a.title || "").toLowerCase().includes("board of studies"));
  const otherAcademic = allAcademic.filter(
    (a) =>
      !invitedTalks.includes(a) &&
      !workshops.includes(a) &&
      !dcMeetings.includes(a) &&
      !bosList.includes(a)
  );
  const mous = Array.isArray(datasets["collaborations-mous"]) ? datasets["collaborations-mous"] : [];
  const partners = Array.isArray(datasets["collaborations-institutions"]) ? datasets["collaborations-institutions"] : [];

  // 7. Field Expeditions & Lab Infrastructure
  const fieldActivities = Array.isArray(datasets["research-activities"]) ? datasets["research-activities"] : [];
  const equipmentList = Array.isArray(datasets["research-equipment"]) ? datasets["research-equipment"] : [];

  // 8. Publications (169) with Data Fixes
  const rawPubs = sortByDateDesc(records.filter((r) => r.type === "publication")).map((p) => {
    const copy = { ...p };
    if (typeof copy.doi === "string" && copy.doi.includes("2250025022500250")) {
      copy.doi = copy.doi.replace("2250025022500250", "22500250");
    }
    if (String(copy.title || "").includes("Fundamentals of Communication Systems") && !copy.authors) {
      copy.authors = "Sakthivel Murugan S";
    }
    if (String(copy.organization || "").includes("OSICON 2015") && String(copy.date || "") === "2013") {
      copy.date = "2015";
    }
    return copy;
  });

  const isMisplacedConf = (p: Record<string, unknown>) => {
    const text = `${p.organization || ""} ${p.title || ""}`.toLowerCase();
    return text.includes("indicon 2023") || text.includes("oceans 2022");
  };

  const booksAuthored = rawPubs.filter(
    (p) => String(p.subtype || "").toLowerCase().includes("book") && !String(p.subtype || "").toLowerCase().includes("review")
  );
  const booksReviewed = rawPubs.filter((p) => String(p.subtype || "").toLowerCase().includes("review"));
  const journalPubs = rawPubs.filter((p) => String(p.subtype || "").toLowerCase() === "journal" && !isMisplacedConf(p));
  const confPubs = rawPubs.filter((p) => String(p.subtype || "").toLowerCase() === "conference" || isMisplacedConf(p));

  const renderList = (title: string, items: Record<string, unknown>[], formatter: (r: Record<string, unknown>, i: number) => string) => {
    if (!items || items.length === 0) return "";
    return `
      <div class="subsection">
        <h3>${escapeHtml(title)} (${items.length})</h3>
        <ol class="cv-list">
          ${items.map((r, i) => `<li>${formatter(r, i)}</li>`).join("")}
        </ol>
      </div>
    `;
  };

  const formatSimple = (r: Record<string, unknown>) => {
    const t = escapeHtml(String(r.title || r.name || r.fullName || ""));
    const org = escapeHtml(String(r.organization || r.institution || r.place || ""));
    const date = escapeHtml(String(r.date || r.year || r.duration || ""));
    const grant = r.grantAmount || r.amount ? ` — Grant: ${escapeHtml(String(r.grantAmount || r.amount))}` : "";
    const role = r.role ? ` (${escapeHtml(String(r.role))})` : "";
    return `<strong>${t}</strong>${role}${org ? `, ${org}` : ""}${date ? ` (${date})` : ""}${grant}`;
  };

  const formatPub = (r: Record<string, unknown>) => {
    const authors = escapeHtml(String(r.authors || "Sakthivel Murugan S"));
    const title = escapeHtml(String(r.title || ""));
    const org = escapeHtml(String(r.organization || ""));
    const date = escapeHtml(String(r.date || r.year || ""));
    const doi = r.doi ? ` DOI: ${escapeHtml(String(r.doi))}` : "";
    return `${authors}, &ldquo;${title},&rdquo; <em>${org}</em>${date ? `, ${date}` : ""}.${doi}`;
  };

  // Optional Future-Ready Sections
  const eduList = Array.isArray(datasets["education-qualifications"]) ? datasets["education-qualifications"] : [];
  const patentsList = Array.isArray(datasets["patents-copyrights"]) ? datasets["patents-copyrights"] : [];

  const renderDocSection = (title: string, items: Record<string, unknown>[], formatter: (r: Record<string, unknown>) => string) => {
    if (!items || items.length === 0) return "";
    return `
      <h3>${escapeHtml(title)} (${items.length})</h3>
      <ol>
        ${items.map((r) => `<li>${formatter(r)}</li>`).join("")}
      </ol>
    `;
  };

  const fmtSimpleHtml = (r: Record<string, unknown>) => {
    const t = escapeHtml(String(r.title || r.name || r.fullName || ""));
    const org = escapeHtml(String(r.organization || r.institution || r.place || ""));
    const date = escapeHtml(String(r.date || r.year || r.duration || ""));
    const grant = r.grantAmount || r.amount ? ` — Grant: ${escapeHtml(String(r.grantAmount || r.amount))}` : "";
    const role = r.role ? ` (${escapeHtml(String(r.role))})` : "";
    return `<strong>${t}</strong>${role}${org ? `, ${org}` : ""}${date ? ` (${date})` : ""}${grant}`;
  };

  const fmtPubHtml = (r: Record<string, unknown>) => {
    const authors = escapeHtml(String(r.authors || "Sakthivel Murugan S"));
    const title = escapeHtml(String(r.title || ""));
    const org = escapeHtml(String(r.organization || ""));
    const date = escapeHtml(String(r.date || r.year || ""));
    const doi = r.doi ? ` DOI: ${escapeHtml(String(r.doi))}` : "";
    return `${authors}, &ldquo;${title},&rdquo; <em>${org}</em>${date ? `, ${date}` : ""}.${doi}`;
  };

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 42;
  const maxWidth = pageWidth - marginX * 2;
  let y = 46;
  let secNum = 2;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 42) {
      doc.addPage();
      y = 46;
    }
  };

  const addParagraph = (text: string, fontSize = 9.5, boldPrefix?: string) => {
    doc.setFont("times", "normal");
    doc.setFontSize(fontSize);
    const full = (boldPrefix ? `${boldPrefix} ${text}` : text).replace(/₹/g, "Rs. ");
    const lines = doc.splitTextToSize(full, maxWidth);
    ensureSpace(lines.length * (fontSize + 2.5) + 4);
    doc.text(lines, marginX, y);
    y += lines.length * (fontSize + 2.5) + 4;
  };

  const addSection = (title: string) => {
    ensureSpace(26);
    y += 4;
    doc.setFont("times", "bold");
    doc.setFontSize(11.5);
    doc.text(title.toUpperCase(), marginX, y);
    doc.setLineWidth(0.75);
    doc.line(marginX, y + 3, pageWidth - marginX, y + 3);
    y += 14;
  };

  const addSubList = (title: string, items: Record<string, unknown>[], formatter: (r: Record<string, unknown>, i: number) => string) => {
    if (!items || items.length === 0) return;
    ensureSpace(22);
    doc.setFont("times", "bold");
    doc.setFontSize(10.5);
    doc.text(`${title.replace(/₹/g, "Rs. ")} (${items.length})`, marginX, y);
    y += 13;
    doc.setFont("times", "normal");
    doc.setFontSize(9.5);
    items.forEach((r, i) => {
      const lineText = `${i + 1}. ${formatter(r, i)}`.replace(/₹/g, "Rs. ");
      const lines = doc.splitTextToSize(lineText, maxWidth - 10);
      ensureSpace(lines.length * 11.5 + 3);
      doc.text(lines, marginX + 10, y);
      y += lines.length * 11.5 + 3;
    });
    y += 4;
  };

  const fmtSimpleText = (r: Record<string, unknown>) => {
    const t = String(r.title || r.name || r.fullName || "");
    const org = String(r.organization || r.institution || r.place || "");
    const date = String(r.date || r.year || r.duration || "");
    const grant = r.grantAmount || r.amount ? ` — Grant: ${String(r.grantAmount || r.amount)}` : "";
    const role = r.role ? ` (${String(r.role)})` : "";
    return `${t}${role}${org ? `, ${org}` : ""}${date ? ` (${date})` : ""}${grant}`;
  };

  const fmtPubText = (r: Record<string, unknown>) => {
    const authors = String(r.authors || "Sakthivel Murugan S");
    const title = String(r.title || "");
    const org = String(r.organization || "");
    const date = String(r.date || r.year || "");
    const doi = r.doi ? ` DOI: ${String(r.doi)}` : "";
    return `${authors}, "${title}," ${org}${date ? `, ${date}` : ""}.${doi}`;
  };

  // 1. Header & Profile Metadata
  doc.setTextColor(0, 0, 0);
  doc.setFont("times", "bold");
  doc.setFontSize(16);
  doc.text(personName, pageWidth / 2, y, { align: "center" });
  y += 16;

  doc.setFont("times", "normal");
  doc.setFontSize(10.5);
  const roleLines = doc.splitTextToSize(personRole, maxWidth);
  doc.text(roleLines, pageWidth / 2, y, { align: "center" });
  y += roleLines.length * 13 + 2;

  doc.setFontSize(9.5);
  doc.text(`${address} | Email: ${email} | Phone: ${phone}`, pageWidth / 2, y, { align: "center" });
  y += 12;
  doc.setFont("times", "italic");
  doc.text(`Last Updated: ${exportedAt}`, pageWidth / 2, y, { align: "center" });
  y += 8;
  doc.setLineWidth(1.2);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 14;

  addParagraph(bio, 9.5, "Biography:");
  addParagraph(researchInterests.join(", "), 9.5, "Research Interests:");
  addParagraph(
    `Experience: 25+ Years | Funded Grants: Rs. 156.25 Lakhs | Publications: ${rawPubs.length || 169} | PhD Scholars: 9 | Awards: ${allAwards.length || 26} | Training: ${allTraining.length || 116} | Expeditions: ${fieldActivities.length || 15}`,
    9.5,
    "At a Glance:"
  );

  addSection("Sponsored Research Projects");
  addSubList("External Funded Projects (Rs. 127.50 Lakhs)", externalProjects, fmtSimpleText);
  addSubList("Internal Funded Projects — SSNCE (Rs. 28.75 Lakhs)", internalProjects, fmtSimpleText);

  addSection("Research Supervision, Mentorship & Lab Team");
  addParagraph("Completed (5), Thesis Submitted (3), Coursework Completed (1).", 9.5, "PhD Scholars (9 Total):");
  addParagraph(`5 Faculty, 4 Active Research Scholars, 2 Project Staff, 5 PhD Graduates, 27 UG Alumni, 5 PG Alumni (${peopleMembers.length} directory records).`, 9.5, "Lab Team & Alumni Directory:");
  addSubList("Student Projects Supervised (SSNCE)", studentProjects, fmtSimpleText);
  addParagraph(`${internships.length || 58} internships mentored.`, 9.5, "Internships Supervised:");

  addSection("Awards & Recognitions");
  addSubList("Individual & Co-Authored Awards", individualAwards, fmtSimpleText);
  addSubList("Mentored Student & Scholar Awards", mentoredAwards, fmtSimpleText);

  const hasTraining =
    pgCourses.length > 0 ||
    pdpCoordinator.length > 0 ||
    pdpResource.length > 0 ||
    itecList.length > 0 ||
    itpList.length > 0 ||
    hostEngagement.length > 0 ||
    otherTraining.length > 0 ||
    trainingDatasets.length > 0;

  if (hasTraining) {
    addSection("Teaching & Technical Training");
    addSubList("Postgraduate Courses Taught", pgCourses, fmtSimpleText);
    addSubList("Professional Development Programmes (PDP) — As Coordinator", pdpCoordinator, fmtSimpleText);
    addSubList("Professional Development Programmes (PDP) — As Resource Person", pdpResource, fmtSimpleText);
    addSubList("ITEC Programmes", itecList, fmtSimpleText);
    addSubList("Industrial Training Programmes (ITP)", itpList, fmtSimpleText);
    addSubList("Host Institution Engagement", hostEngagement, fmtSimpleText);
    addSubList("Other Training & Programmes", [...otherTraining, ...trainingDatasets], fmtSimpleText);
  }

  addSection("Academic Service, Collaborations & Consultancy");
  addSubList("Invited Talks", invitedTalks, fmtSimpleText);
  addSubList("Workshops Conducted / Attended", workshops, fmtSimpleText);
  addSubList("Research / Doctoral Committee Meetings", dcMeetings, fmtSimpleText);
  addSubList("Board of Studies (BoS) Membership", bosList, fmtSimpleText);
  addSubList("Other Academic Activities", otherAcademic, fmtSimpleText);
  addSubList("MoUs Initiated & Organized", mous, fmtSimpleText);
  addSubList("Partner Institutions & Consultancy", partners, fmtSimpleText);

  addSection("Field Expeditions & Laboratory Infrastructure");
  addSubList("Field Activities & Ocean Deployments", fieldActivities, fmtSimpleText);
  addSubList("Major Lab Equipment", equipmentList, fmtSimpleText);

  const otherPubs = rawPubs.filter(
    (p) =>
      !booksAuthored.includes(p) &&
      !booksReviewed.includes(p) &&
      !journalPubs.includes(p) &&
      !confPubs.includes(p)
  );

  if (booksAuthored.length + booksReviewed.length + journalPubs.length + confPubs.length + otherPubs.length > 0) {
    addSection("Publications");
    addSubList("Books Authored", booksAuthored, fmtPubText);
    addSubList("Textbooks Reviewed", booksReviewed, fmtPubText);
    addSubList("Refereed Journal Articles", journalPubs, fmtPubText);
    addSubList("Refereed Conference Papers", confPubs, fmtPubText);
    addSubList("Other Publications", otherPubs, fmtPubText);
  }

  if (eduList.length > 0) {
    addSection("Educational Qualifications");
    addSubList("Degrees", eduList, fmtSimpleText);
  }
  if (patentsList.length > 0) {
    addSection("Patents & Copyrights");
    addSubList("Patents", patentsList, fmtSimpleText);
  }

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont("times", "normal");
    doc.setFontSize(9);
    doc.text(`${i}`, pageWidth / 2, pageHeight - 20, { align: "center" });
  }

  doc.save(`${_filename}_${new Date().toISOString().split("T")[0]}.pdf`);
}
