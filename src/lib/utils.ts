export function parseDateSafe(dateStr: string | null | undefined): Date {
  if (!dateStr) return new Date(0);

  const str = String(dateStr).trim().toLowerCase();

  if (!str || str === "n/a" || str === "null" || str === "undefined") {
    return new Date(0);
  }

  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];

  const monthShort = [
    "jan",
    "feb",
    "mar",
    "apr",
    "may",
    "jun",
    "jul",
    "aug",
    "sep",
    "oct",
    "nov",
    "dec",
  ];

  function monthIndex(name: string): number {
    let idx = months.indexOf(name);

    if (idx !== -1) return idx;

    idx = monthShort.indexOf(name.slice(0, 3));

    return idx;
  }

  const rangeMatch = str.match(/^(.+?)\s+(?:to|-|–|—)\s+(.+)$/i);

  if (rangeMatch) {
    return parseDateSafe(rangeMatch[1].trim());
  }

  let m = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);

  if (m) {
    return new Date(
      parseInt(m[1]),
      parseInt(m[2]) - 1,
      parseInt(m[3]),
    );
  }

  m = str.match(/^(\d{4})-(\d{1,2})$/);

  if (m) {
    return new Date(
      parseInt(m[1]),
      parseInt(m[2]) - 1,
      1,
    );
  }

  m = str.match(/^(\d{4})$/);

  if (m) {
    return new Date(parseInt(m[1]), 0, 1);
  }

  m = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/);

  if (m) {
    const day = parseInt(m[1]);
    const month = parseInt(m[2]);

    let year = parseInt(m[3]);

    if (year < 100) {
      year += 2000;
    }

    return new Date(year, month - 1, day);
  }

  m = str.match(
    /^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})$/i,
  );

  if (m) {
    const day = parseInt(m[1]);
    const mi = monthIndex(m[2].toLowerCase());

    if (mi !== -1) {
      return new Date(parseInt(m[3]), mi, day);
    }
  }

  const yearMatchGen = str.match(/\b(19|20)\d{2}\b/);

  const year = yearMatchGen
    ? parseInt(yearMatchGen[0])
    : 1970;

  let month = 0;

  for (let i = 0; i < monthShort.length; i++) {
    if (str.includes(monthShort[i])) {
      month = i;
      break;
    }
  }

  let day = 1;

  const dayMatch = str
    .replace(year.toString(), "")
    .match(/\b([1-9]|[12]\d|3[01])\b/);

  if (dayMatch) {
    day = parseInt(dayMatch[0]);
  }

  return new Date(year, month, day);
}

export function formatDate(
  dateStr: string | null | undefined,
): string {
  if (!dateStr) return "";

  const value = String(dateStr).trim();

  if (
    !value ||
    value.toLowerCase() === "n/a" ||
    value.toLowerCase() === "null" ||
    value.toLowerCase() === "undefined"
  ) {
    return "";
  }

  if (/^\d{4}$/.test(value)) {
    return value;
  }

  const yearMonthMatch = value.match(
    /^(\d{4})-(\d{1,2})$/,
  );

  if (yearMonthMatch) {
    const year = parseInt(yearMonthMatch[1]);
    const month = parseInt(yearMonthMatch[2]);

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    if (month >= 1 && month <= 12) {
      return `${monthNames[month - 1]} ${year}`;
    }
  }

  const date = parseDateSafe(value);

  if (date.getTime() === 0 || isNaN(date.getTime())) {
    return value;
  }

  const day = date.getDate();
  const month = date.toLocaleString("en-US", {
    month: "long",
  });
  const year = date.getFullYear();

  let suffix = "th";

  if (day % 100 < 11 || day % 100 > 13) {
    switch (day % 10) {
      case 1:
        suffix = "st";
        break;
      case 2:
        suffix = "nd";
        break;
      case 3:
        suffix = "rd";
        break;
    }
  }

  return `${day}${suffix} ${month} ${year}`;
}

export function formatDateRange(
  dateRange: string | null | undefined,
): string {
  if (!dateRange) return "";

  const value = String(dateRange).trim();

  if (!value) return "";

  let match = value.match(
    /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})\s*[-–—]\s*(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/,
  );

  if (match) {
    const start = `${match[1]}-${match[2]}-${match[3]}`;
    const end = `${match[4]}-${match[5]}-${match[6]}`;

    return `${formatDate(start)} - ${formatDate(end)}`;
  }

  match = value.match(
    /^(.+?)\s*[-–—]\s*(.+)$/i,
  );

  if (match) {
    const startText = match[1].trim();
    const endText = match[2].trim();

    const startDate = parseDateSafe(startText);
    const endDate = parseDateSafe(endText);

    if (
      startDate.getTime() !== 0 &&
      endDate.getTime() !== 0
    ) {
      return `${formatDate(startText)} - ${formatDate(endText)}`;
    }
  }

  match = value.match(
    /^(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s*[-–—]\s*(\d{1,2})(?:st|nd|rd|th)?\s+([A-Za-z]+)\s+(\d{4})$/i,
  );

  if (match) {
    const startDay = parseInt(match[1]);
    const startMonth = match[2];
    const endDay = parseInt(match[3]);
    const endMonth = match[4];
    const year = parseInt(match[5]);

    const startText = `${startDay} ${startMonth} ${year}`;
    const endText = `${endDay} ${endMonth} ${year}`;

    return `${formatDate(startText)} - ${formatDate(endText)}`;
  }

  match = value.match(
    /^(.+?)\s+to\s+(.+)$/i,
  );

  if (match) {
    const startText = match[1].trim();
    const endText = match[2].trim();

    return `${formatDate(startText)} - ${formatDate(endText)}`;
  }

  return formatDate(value);
}

export function isValidImage(
  url: string | null | undefined,
): boolean {
  if (!url) return false;

  const trimmed = url.trim();

  if (
    trimmed === "" ||
    trimmed === "null" ||
    trimmed === "undefined" ||
    trimmed === "—" ||
    trimmed === "#"
  ) {
    return false;
  }

  const lower = trimmed.toLowerCase();

  if (
    lower.includes("placeholder") ||
    lower.includes("preview unavailable") ||
    lower.includes("avatar_fallback") ||
    lower.includes("fallback") ||
    lower.startsWith("<svg") ||
    lower.startsWith("data:image/svg+xml")
  ) {
    return false;
  }

  return true;
}

export function hasContent(val: any): boolean {
  if (val === null || val === undefined) return false;

  if (typeof val === "string") {
    const trimmed = val.trim();

    return (
      trimmed !== "" &&
      trimmed !== "null" &&
      trimmed !== "undefined" &&
      trimmed !== "—"
    );
  }

  if (Array.isArray(val)) {
    return val.length > 0;
  }

  return true;
}