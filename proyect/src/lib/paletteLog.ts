import type { PaletteFileEntry } from "./paletteFile";

const KEY = "paintbox:palette-log:v1";
const MAX = 200;

function colorsKey(colors: readonly string[]): string {
  return colors.map((c) => c.toUpperCase()).join(",");
}

export function loadPaletteLog(): PaletteFileEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isEntry).slice(-MAX);
  } catch {
    return [];
  }
}

export function savePaletteLog(entries: readonly PaletteFileEntry[]): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(-MAX)));
  } catch {
    // Storage full or unavailable; the app still works, just without the log.
  }
}

/** Append an entry, skipping it when it's identical to the latest (undo noise). */
export function appendPaletteLog(
  entries: readonly PaletteFileEntry[],
  entry: PaletteFileEntry,
  max = MAX,
): PaletteFileEntry[] {
  const last = entries[entries.length - 1];
  if (last && colorsKey(last.colors) === colorsKey(entry.colors) && last.mode === entry.mode) {
    return entries.slice(-max);
  }
  return [...entries, entry].slice(-max);
}

/** Merge imported entries, deduping consecutive duplicates. */
export function mergePaletteLog(
  existing: readonly PaletteFileEntry[],
  incoming: readonly PaletteFileEntry[],
  max = MAX,
): PaletteFileEntry[] {
  let next = existing.slice();
  for (const entry of incoming) {
    next = appendPaletteLog(next, entry, max);
  }
  return next.slice(-max);
}

function isEntry(value: unknown): value is PaletteFileEntry {
  if (!value || typeof value !== "object") return false;
  const r = value as Record<string, unknown>;
  return (
    Array.isArray(r.colors) &&
    r.colors.length === 5 &&
    r.colors.every((c) => typeof c === "string") &&
    typeof r.mode === "string" &&
    typeof r.createdAt === "string"
  );
}
