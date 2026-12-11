import { clamp, hexToHsl, hslToHex } from "./color";
import type { Hsl } from "./color";

export const PALETTE_SIZE = 5;

import type { PaletteModeId } from "./paletteModes";

export type PaletteMode = PaletteModeId;

export interface Palette {
  mode: PaletteMode;
  colors: [string, string, string, string, string];
}

export const DEFAULT_PALETTE: Palette = {
  mode: "analogous",
  colors: ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"],
};

const HUE_RANGES: Record<PaletteMode, (base: number) => number> = {
  random: () => Math.random() * 360,
  monochrome: (base) => jitter(base, 4),
  analogous: (base) => jitter(base, 18),
  complementary: (base) => jitter(base + (Math.random() < 0.5 ? 0 : 180), 14),
  triadic: (base) => {
    const offsets = [0, 120, 240];
    return jitter(base + (offsets[Math.floor(Math.random() * offsets.length)] ?? 0), 14);
  },
};

function jitter(value: number, amount: number): number {
  return value + (Math.random() * 2 - 1) * amount;
}

function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function randomHsl(mode: PaletteMode, baseHue: number): Hsl {
  const h = wrapHue(HUE_RANGES[mode](baseHue));
  const s = clamp(35 + Math.random() * 55, 20, 95);
  const l = clamp(20 + Math.random() * 65, 12, 92);
  return { h, s, l };
}

function randomColor(mode: PaletteMode, baseHue: number): string {
  return hslToHex(randomHsl(mode, baseHue));
}

/** Generate a full palette for a mode. */
export function generatePalette(mode: PaletteMode, seed?: readonly string[]): Palette {
  const baseHue = seed && seed[0] ? hexToHsl(seed[0]).h : Math.random() * 360;
  const colors = Array.from({ length: PALETTE_SIZE }, () => randomColor(mode, baseHue)) as Palette["colors"];
  return { mode, colors };
}

/** Regenerate only unlocked slots. */
export function regeneratePalette(
  current: Palette,
  locks: readonly boolean[],
  mode: PaletteMode = current.mode,
): Palette {
  const baseHue = hexToHsl(current.colors.find((_, i) => !locks[i]) ?? current.colors[0]).h;
  const colors = current.colors.map((color, i) =>
    locks[i] ? color : randomColor(mode, baseHue),
  ) as Palette["colors"];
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

export function formatCssVariables(colors: readonly string[]): string {
  const lines = colors.map((color, i) => `  --color-${i + 1}: ${color};`);
  return [":root {", ...lines, "}"].join("\n");
}

export function formatHexList(colors: readonly string[]): string {
  return colors.join(", ");
}

export function formatShareLink(colors: readonly string[], mode: PaletteMode, origin = window.location.origin): string {
  const url = new URL(origin);
  url.searchParams.set("mode", mode);
  url.searchParams.set("colors", colors.map((c) => c.replace("#", "")).join("-"));
  return url.toString();
}
