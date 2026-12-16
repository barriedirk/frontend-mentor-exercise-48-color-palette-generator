import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contrastRatio, hexToHsl } from "./color";
import {
  DEFAULT_PALETTE,
  generatePalette,
  isPaletteMode,
  parsePaletteColors,
  regeneratePalette,
  type Palette,
  type PaletteMode,
} from "./palette";

const BANDS = [
  { l: [85, 91], s: [22, 50] },
  { l: [68, 76], s: [34, 70] },
  { l: [46, 54], s: [42, 72] },
  { l: [32, 40], s: [42, 80] },
  { l: [17, 25], s: [30, 66] },
] as const;

const MODES: PaletteMode[] = ["random", "monochrome", "analogous", "complementary", "triadic"];

/**
 * `Math.random` seeded per file, so the 40–60 samples per invariant are the
 * same on every run: a failure is reproducible instead of a 1-in-N flake.
 * mulberry32 is the usual tiny 32-bit PRNG, plenty for palette sampling.
 */
function mulberry32(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

beforeEach(() => {
  vi.spyOn(Math, "random").mockImplementation(mulberry32(0x9e3779b9));
});

afterEach(() => {
  vi.restoreAllMocks();
});


function wrapHue(h: number): number {
  return ((h % 360) + 360) % 360;
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs(wrapHue(a) - wrapHue(b)) % 360;
  return Math.min(d, 360 - d);
}

function expectHex(color: string) {
  expect(color).toMatch(/^#[0-9A-F]{6}$/);
}

function expectInBand(color: string, index: number) {
  const { l, s } = hexToHsl(color);
  const band = BANDS[index]!;
  // Small epsilon for hex round-trip quantization.
  expect(l).toBeGreaterThanOrEqual(band.l[0] - 0.1);
  expect(l).toBeLessThanOrEqual(band.l[1] + 0.1);
  expect(s).toBeGreaterThanOrEqual(band.s[0] - 0.1);
  expect(s).toBeLessThanOrEqual(band.s[1] + 0.1);
}

describe("palette generation (README invariants)", () => {
  it("exposes the starter default palette", () => {
    expect(DEFAULT_PALETTE.mode).toBe("analogous");
    expect(DEFAULT_PALETTE.colors).toEqual(["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"]);
  });

  it.each(MODES)("generates 5 valid colors in lightness bands (%s)", (mode) => {
    for (let i = 0; i < 40; i++) {
      const palette = generatePalette(mode);
      expect(palette.mode).toBe(mode);
      expect(palette.colors).toHaveLength(5);
      palette.colors.forEach((color, index) => {
        expectHex(color);
        expectInBand(color, index);
      });
    }
  });

  it.each(MODES)("avoids almost-identical neighbors (%s)", (mode) => {
    for (let i = 0; i < 60; i++) {
      const { colors } = generatePalette(mode);
      for (let k = 0; k < colors.length - 1; k++) {
        expect(contrastRatio(colors[k]!, colors[k + 1]!)).toBeGreaterThanOrEqual(1.15);
      }
    }
  });

  it("monochrome keeps all hues on the same starting hue", () => {
    for (let i = 0; i < 40; i++) {
      const { colors } = generatePalette("monochrome");
      const hues = colors.map((c) => hexToHsl(c).h);
      const maxSpread = Math.max(...hues.map((h) => hueDistance(h, hues[0]!)));
      // Monochrome sets the same hue for every slot, but RGB hex quantization can
      // shift the round-tripped hue by a few degrees (more at very dark/light L).
      expect(maxSpread).toBeLessThanOrEqual(8);
    }
  });

  it("analogous uses neighbors 20° apart around the anchor", () => {
    for (let i = 0; i < 40; i++) {
      const { colors } = generatePalette("analogous");
      const hues = colors.map((c) => hexToHsl(c).h);
      const anchor = hues[0]!;
      // No lock => anchor index 0, so slots should be 0,+20,+40,+60,+80 from anchor.
      const expected = [0, 20, 40, 60, 80].map((d) => wrapHue(anchor + d));
      hues.forEach((h, idx) => {
        // Same hex round-trip quantization tolerance.
        expect(hueDistance(h, expected[idx]!)).toBeLessThanOrEqual(8);
      });
    }
  });

  it("complementary uses 3 base hues and 2 opposite hues (180° apart)", () => {
    for (let i = 0; i < 40; i++) {
      const { colors } = generatePalette("complementary");
      const hues = colors.map((c) => hexToHsl(c).h);
      const base = hues[0]!;
      const opposite = wrapHue(base + 180);
      const nearBase = hues.filter((h) => hueDistance(h, base) <= 20).length;
      const nearOpp = hues.filter((h) => hueDistance(h, opposite) <= 20).length;
      expect(nearBase).toBe(3);
      expect(nearOpp).toBe(2);
    }
  });

  it("triadic uses three hues 120° apart (two used twice)", () => {
    for (let i = 0; i < 40; i++) {
      const { colors } = generatePalette("triadic");
      const hues = colors.map((c) => hexToHsl(c).h);
      const base = hues[0]!;
      const g1 = wrapHue(base + 120);
      const g2 = wrapHue(base + 240);
      const c0 = hues.filter((h) => hueDistance(h, base) <= 20).length;
      const c1 = hues.filter((h) => hueDistance(h, g1) <= 20).length;
      const c2 = hues.filter((h) => hueDistance(h, g2) <= 20).length;
      expect([c0, c1, c2].sort()).toEqual([1, 2, 2]);
    }
  });

  it("random spreads hues apart (no two close)", () => {
    for (let i = 0; i < 40; i++) {
      const { colors } = generatePalette("random");
      const hues = colors.map((c) => hexToHsl(c).h);
      for (let a = 0; a < hues.length; a++) {
        for (let b = a + 1; b < hues.length; b++) {
          // The generator keeps 30° in hue space; hsl -> hex -> hsl moves the
          // measured hue by up to ~4.5° (worst seen: 25.6° across 400k
          // palettes), so the assertion leaves room for that round trip.
          expect(hueDistance(hues[a]!, hues[b]!)).toBeGreaterThanOrEqual(24);
        }
      }
    }
  });
});

describe("regeneratePalette (locks / anchor)", () => {
  const base: Palette = {
    mode: "analogous",
    colors: ["#E8DCCF", "#C7A98A", "#8A5A3B", "#5A3A2A", "#2A1A14"],
  };

  it("keeps locked colors exactly in place", () => {
    const locks = [false, false, true, false, false] as const;
    for (const mode of MODES) {
      const next = regeneratePalette(base, locks, mode);
      expect(next.colors[2]).toBe(base.colors[2]);
    }
  });

  it("keeps all colors when every slot is locked", () => {
    const locks = [true, true, true, true, true] as const;
    const next = regeneratePalette(base, locks, "triadic");
    expect(next.colors).toEqual(base.colors);
  });

  it("uses the first locked color as the anchor for patterned modes", () => {
    const locks = [false, true, false, false, false] as const;
    const anchorHue = hexToHsl(base.colors[1]!).h;
    const next = regeneratePalette(base, locks, "monochrome");
    const hues = next.colors.map((c) => hexToHsl(c).h);
    // Unlocked colors should share the anchor hue; locked one stays as-is.
    expect(next.colors[1]).toBe(base.colors[1]);
    for (let i = 0; i < hues.length; i++) {
      if (i === 1) continue;
      expect(hueDistance(hues[i]!, anchorHue)).toBeLessThanOrEqual(2);
    }
  });

  it("does not steer random mode from a locked color", () => {
    const locks = [false, true, false, false, false] as const;
    const lockedHue = hexToHsl(base.colors[1]!).h;
    const hues: number[] = [];
    for (let i = 0; i < 30; i++) {
      const next = regeneratePalette(base, locks, "random");
      expect(next.colors[1]).toBe(base.colors[1]); // still preserved
      hues.push(hexToHsl(next.colors[0]!).h);
    }
    // Not all free colors collapsed around the locked hue.
    const nearLocked = hues.filter((h) => hueDistance(h, lockedHue) < 15).length;
    expect(nearLocked).toBeLessThan(20);
  });

  it("reassigns remaining bands in light-to-dark order for unlocked slots", () => {
    // Lock a very dark color in slot 0 (normally lightest band).
    const darkLocked: Palette = {
      mode: "analogous",
      colors: ["#2A1A14", "#D8A38C", "#B6363F", "#C9B3A8", "#F0E8E0"],
    };
    const locks = [true, false, false, false, false] as const;
    for (let i = 0; i < 20; i++) {
      const next = regeneratePalette(darkLocked, locks, "analogous");
      expect(next.colors[0]).toBe(darkLocked.colors[0]);
      // Unlocked slots 1-4 should fill remaining bands in order (light -> dark).
      const ls = next.colors.map((c) => hexToHsl(c).l);
      for (let k = 1; k < 4; k++) {
        expect(ls[k]!).toBeGreaterThan(ls[k + 1]!);
      }
    }
  });
});

describe("palette utils", () => {
  it("recognizes supported modes", () => {
    expect(isPaletteMode("analogous")).toBe(true);
    expect(isPaletteMode("nope")).toBe(false);
  });

  it("parses color lists", () => {
    expect(parsePaletteColors(["#aabbcc", "ddeeff", "112233", "445566", "778899"])).toEqual([
      "#AABBCC",
      "#DDEEFF",
      "#112233",
      "#445566",
      "#778899",
    ]);
    expect(parsePaletteColors(["#abc"])).toBeNull();
  });
});
