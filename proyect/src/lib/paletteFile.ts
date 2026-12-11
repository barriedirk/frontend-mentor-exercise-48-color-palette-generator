/** A single palette entry in an exported/imported file. */
export interface PaletteFileEntry {
  colors: [string, string, string, string, string];
  mode: string;
  createdAt: string;
}

export interface PaletteFile {
  v: 1;
  exportedAt: string;
  palettes: PaletteFileEntry[];
}

export interface ParsePaletteFileResult {
  entries: PaletteFileEntry[];
  skipped: number;
  error?: string;
}

const HEX = /^#([0-9a-f]{6})$/i;
const MAX_ENTRIES = 1000;
const MAX_BYTES = 1_000_000;

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX.test(value.trim());
}

export function normalizeHex(value: string): string {
  return `#${value.trim().slice(1).toUpperCase()}`;
}

function isMode(value: unknown): value is string {
  return (
    typeof value === "string" &&
    ["analogous", "complementary", "monochrome", "triadic", "random"].includes(value)
  );
}

function normalizeEntry(value: unknown): PaletteFileEntry | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const colors = record.colors;
  if (!Array.isArray(colors) || colors.length !== 5) return null;
  if (!colors.every(isHexColor)) return null;
  const normalized = colors.map((c) => normalizeHex(c as string)) as [
    string,
    string,
    string,
    string,
    string,
  ];
  const mode = isMode(record.mode) ? record.mode : "random";
  const createdAt =
    typeof record.createdAt === "string" && !Number.isNaN(Date.parse(record.createdAt))
      ? record.createdAt
      : new Date().toISOString();
  return { colors: normalized, mode, createdAt };
}

export function serializePaletteFile(entries: PaletteFileEntry[]): string {
  const file: PaletteFile = {
    v: 1,
    exportedAt: new Date().toISOString(),
    palettes: entries.slice(0, MAX_ENTRIES),
  };
  return JSON.stringify(file, null, 2);
}

export function parsePaletteFile(text: string): ParsePaletteFileResult {
  if (text.length > MAX_BYTES) {
    return { entries: [], skipped: 0, error: "The file is too large to import." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { entries: [], skipped: 0, error: "That file is not valid JSON." };
  }

  // Accept v1 shape, or a bare array for forgiveness.
  let raw: unknown[];
  if (Array.isArray(parsed)) {
    raw = parsed;
  } else if (parsed && typeof parsed === "object") {
    const record = parsed as Record<string, unknown>;
    if (record.v !== undefined && record.v !== 1) {
      return { entries: [], skipped: 0, error: "This palette file version is not supported." };
    }
    if (!Array.isArray(record.palettes)) {
      return { entries: [], skipped: 0, error: "This file does not contain palettes." };
    }
    raw = record.palettes;
  } else {
    return { entries: [], skipped: 0, error: "This file does not contain palettes." };
  }

  const limited = raw.slice(0, MAX_ENTRIES);
  const skippedOverLimit = Math.max(0, raw.length - limited.length);
  const entries: PaletteFileEntry[] = [];
  let skipped = skippedOverLimit;
  for (const item of limited) {
    const entry = normalizeEntry(item);
    if (entry) entries.push(entry);
    else skipped += 1;
  }

  if (entries.length === 0) {
    return { entries: [], skipped, error: "No valid palettes were found in this file." };
  }
  return { entries, skipped };
}
