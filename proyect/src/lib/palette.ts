import { clamp, contrastRatio, hexToHsl, hslToHex } from "./color";
import data from "../data.json";
import type { PaletteModeId } from "./paletteModes";

export const PALETTE_SIZE = 5;

export type PaletteMode = PaletteModeId;

export interface Palette {
  mode: PaletteMode;
  colors: [string, string, string, string, string];
}

/**
 * Lightness/saturation bands, lightest → darkest (README "Lightness").
 * Slot 1 (index 0) is the lightest, slot 5 (index 4) the darkest.
 */
const BANDS: readonly { l: [number, number]; s: [number, number] }[] = [
  { l: [85, 91], s: [22, 50] },
  { l: [68, 76], s: [34, 70] },
  { l: [46, 54], s: [42, 72] },
  { l: [32, 40], s: [42, 80] },
  { l: [17, 25], s: [30, 66] },
];

/**
 * Neighbors below this contrast ratio read as "almost identical" (README:
 * "throw the palette away and make another one"; contrast ratio is the suggested
 * signal). 1.15 is just above "identical" while still catching near-matches.
 */
const MIN_NEIGHBOR_CONTRAST = 1.15;
/** Random hues must be spread out so no two are close (README "Random"). */
const MIN_RANDOM_HUE_GAP = 30;
const MAX_ATTEMPTS = 80;



function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs(wrapHue(a) - wrapHue(b)) % 360;
  return Math.min(d, 360 - d);
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randomBandColor(h: number, bandIndex: number): string {
  const band = BANDS[bandIndex] ?? BANDS[2]!;
  // Pick inside the band, then snap back after hex round-trip (quantization can
  // nudge H/S/L by a few tenths). The bands are the README's contract.
  for (let attempt = 0; attempt < 10; attempt++) {
    const picked = {
      h: wrapHue(h),
      s: clamp(rand(band.s[0], band.s[1]), 0, 100),
      l: clamp(rand(band.l[0], band.l[1]), 0, 100),
    };
    const hex = hslToHex(picked);
    const roundTrip = hexToHsl(hex);
    if (
      roundTrip.l >= band.l[0] - 0.05 &&
      roundTrip.l <= band.l[1] + 0.05 &&
      roundTrip.s >= band.s[0] - 0.05 &&
      roundTrip.s <= band.s[1] + 0.05
    ) {
      return hex;
    }
  }
  // Fallback: clamp the round-tripped value into the band and emit it.
  const clamped = {
    h: wrapHue(h),
    s: clamp(rand(band.s[0], band.s[1]), band.s[0], band.s[1]),
    l: clamp(rand(band.l[0], band.l[1]), band.l[0], band.l[1]),
  };
  return hslToHex(clamped);
}

function firstLockedIndex(locks: readonly boolean[]): number {
  for (let i = 0; i < locks.length; i++) if (locks[i]) return i;
  return -1;
}

/**
 * Which band a lightness is closest to. Used so "a locked color keeps the band
 * closest to its lightness, and the unlocked colors share the rest".
 */
function closestBandIndex(lightness: number): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < BANDS.length; i++) {
    const band = BANDS[i]!;
    const mid = (band.l[0] + band.l[1]) / 2;
    const dist = Math.abs(lightness - mid);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }
  return best;
}

/**
 * Assign a band to each slot. Locked slots keep the band closest to their
 * actual lightness; remaining bands go to unlocked slots in left-to-right order
 * (so the palette still reads lightest → darkest across the free slots).
 */
function assignBands(
  colors: readonly string[],
  locks: readonly boolean[],
): number[] {
  const assigned = Array<number>(PALETTE_SIZE).fill(-1);
  const used = new Set<number>();

  // First pass: give each locked slot its closest band (prefer unused on ties
  // by walking outward; collisions are rare for real generated palettes).
  const lockedSlots: number[] = [];
  for (let i = 0; i < PALETTE_SIZE; i++) if (locks[i]) lockedSlots.push(i);

  for (const i of lockedSlots) {
    const l = hexToHsl(colors[i] ?? "#888888").l;
    const preferred = closestBandIndex(l);
    let pick = preferred;
    if (used.has(pick)) {
      // Find nearest unused band.
      let best = -1;
      let bestDist = Infinity;
      for (let b = 0; b < BANDS.length; b++) {
        if (used.has(b)) continue;
        const dist = Math.abs(b - preferred);
        if (dist < bestDist) {
          bestDist = dist;
          best = b;
        }
      }
      pick = best;
    }
    assigned[i] = pick;
    if (pick >= 0) used.add(pick);
  }

  // Second pass: give unlocked slots the remaining bands in order.
  const freeBands: number[] = [];
  for (let b = 0; b < BANDS.length; b++) if (!used.has(b)) freeBands.push(b);
  let f = 0;
  for (let i = 0; i < PALETTE_SIZE; i++) {
    if (assigned[i] === -1) assigned[i] = freeBands[f++] ?? i;
  }
  return assigned;
}

/**
 * Hue for a slot given the mode. The anchor is the first locked color's hue
 * (or a random starting hue when nothing is locked). "A locked color keeps its
 * place in the pattern, and the others are worked out around it."
 */
function patternHue(
  mode: Exclude<PaletteMode, "random">,
  slot: number,
  anchorIndex: number,
  anchorHue: number,
): number {
  const distanceFromAnchor = (slot - anchorIndex + PALETTE_SIZE) % PALETTE_SIZE;
  switch (mode) {
    case "monochrome":
      // All five use the starting hue.
      return anchorHue;
    case "analogous":
      // Neighbors on the wheel, 20 apart, worked out around the anchor slot.
      return anchorHue + (slot - anchorIndex) * 20;
    case "complementary":
      // Three on the starting hue and two on its opposite, 180° away.
      // Alternating by distance from the anchor yields 3 base + 2 opposite
      // for any anchor position while keeping the anchor on the base hue.
      return distanceFromAnchor % 2 === 0 ? anchorHue : anchorHue + 180;
    case "triadic": {
      // Three hues spaced evenly around the wheel, 120° apart, two used twice.
      const offsets = [0, 120, 240, 0, 120] as const;
      return anchorHue + (offsets[distanceFromAnchor] ?? 0);
    }
  }
}

function pickRandomHue(usedHues: readonly number[]): number {
  // "Any five hues, spread out so no two hues are close."
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const h = Math.random() * 360;
    if (usedHues.every((u) => hueDistance(h, u) >= MIN_RANDOM_HUE_GAP)) return h;
  }
  // Fallback: choose the candidate farthest from the closest existing hue.
  let best = Math.random() * 360;
  let bestScore = -1;
  for (let i = 0; i < 360; i++) {
    const h = i;
    const score = usedHues.reduce(
      (min, u) => Math.min(min, hueDistance(h, u)),
      Infinity,
    );
    if (score > bestScore) {
      bestScore = score;
      best = h;
    }
  }
  return best;
}

function hasAlmostIdenticalNeighbors(
  colors: readonly string[],
  locks: readonly boolean[],
): boolean {
  for (let i = 0; i < colors.length - 1; i++) {
    // Both locked: can't change either, so don't reject the whole palette.
    if (locks[i] && locks[i + 1]) continue;
    const a = colors[i];
    const b = colors[i + 1];
    if (!a || !b) continue;
    if (contrastRatio(a, b) < MIN_NEIGHBOR_CONTRAST) return true;
  }
  return false;
}

function makeOnce(
  mode: PaletteMode,
  current: readonly string[],
  locks: readonly boolean[],
  bands: readonly number[],
): Palette["colors"] {
  const anchorIndex = firstLockedIndex(locks);
  // "The starting hue is the first locked color's hue. If nothing is locked,
  // pick one at random." Locks don't steer Random.
  const anchorHue =
    mode === "random"
      ? Math.random() * 360
      : anchorIndex >= 0
        ? hexToHsl(current[anchorIndex] ?? current[0] ?? "#888888").h
        : Math.random() * 360;

  const usedHues: number[] = [];
  // Locked colors keep their place; their hues count as "used" for Random.
  for (let i = 0; i < PALETTE_SIZE; i++) {
    if (locks[i]) usedHues.push(hexToHsl(current[i] ?? "#888888").h);
  }

  return Array.from({ length: PALETTE_SIZE }, (_, i) => {
    if (locks[i]) return current[i] ?? "#888888";
    const bandIndex = bands[i] ?? i;
    let h: number;
    if (mode === "random") {
      h = pickRandomHue(usedHues);
      usedHues.push(h);
    } else {
      h = patternHue(mode, i, anchorIndex >= 0 ? anchorIndex : 0, anchorHue);
    }
    return randomBandColor(h, bandIndex);
  }) as Palette["colors"];
}

function buildPalette(
  mode: PaletteMode,
  current: readonly string[] | undefined,
  locks: readonly boolean[],
): Palette["colors"] {
  const base = current ?? DEFAULT_PALETTE.colors;
  const bands = assignBands(base, locks);

  let best = makeOnce(mode, base, locks, bands);
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (!hasAlmostIdenticalNeighbors(best, locks)) return best;
    best = makeOnce(mode, base, locks, bands);
  }
  return best;
}

/** Generate a full palette for a mode (no locks). */
export function generatePalette(mode: PaletteMode, _seed?: readonly string[]): Palette {
  const locks = [false, false, false, false, false] as const;
  const colors = buildPalette(mode, undefined, locks);
  return { mode, colors };
}

/** Regenerate only unlocked slots, using the first locked color as the anchor. */
export function regeneratePalette(
  current: Palette,
  locks: readonly boolean[],
  mode: PaletteMode = current.mode,
): Palette {
  const colors = buildPalette(mode, current.colors, locks);
  return { mode, colors };
}

export function isPaletteMode(value: unknown): value is PaletteMode {
  return (
    value === "random" ||
    value === "monochrome" ||
    value === "analogous" ||
    value === "complementary" ||
    value === "triadic"
  );
}

export function parsePaletteColors(value: unknown): Palette["colors"] | null {
  if (!Array.isArray(value) || value.length !== PALETTE_SIZE) return null;
  const colors: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") return null;
    const m = /^#?([0-9a-f]{6})$/i.exec(item.trim());
    if (!m || !m[1]) return null;
    colors.push(`#${m[1].toUpperCase()}`);
  }
  return colors as Palette["colors"];
}

function normalizeDefaultPalette(): Palette {
  const fp = (data as { firstPalette?: { mode?: unknown; colors?: unknown } }).firstPalette;
  const mode: PaletteMode = isPaletteMode(fp?.mode) ? fp.mode : "analogous";
  const colors = parsePaletteColors(fp?.colors);
  return {
    mode,
    colors: colors ?? ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"],
  };
}

/** Default palette from the starter data (data.json -> firstPalette). */
export const DEFAULT_PALETTE: Palette = normalizeDefaultPalette();



export function formatCssVariables(colors: readonly string[]): string {
  const lines = colors.map((color, i) => `  --color-${i + 1}: ${color};`);
  return [":root {", ...lines, "}"].join("\n");
}

export function formatHexList(colors: readonly string[]): string {
  return colors.join(", ");
}

export function formatShareLink(
  colors: readonly string[],
  mode: PaletteMode,
  origin = window.location.origin,
): string {
  const url = new URL(origin);
  url.searchParams.set("mode", mode);
  url.searchParams.set("colors", colors.map((c) => c.replace("#", "")).join("-"));
  return url.toString();
}
