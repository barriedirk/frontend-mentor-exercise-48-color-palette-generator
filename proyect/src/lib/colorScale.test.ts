import { describe, expect, it } from "vitest";
import { normalizeHex } from "./color";
import {
  formatScaleCssVariables,
  formatScaleTailwindTheme,
  oklchFor,
  SCALE_STEPS,
  scaleFor,
  scalesFor,
} from "./colorScale";
import type { ScaleStep } from "./colorScale";

const COLORS = ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45", "#25D63F", "#5F44B5"];
const HEX = /^#[0-9A-F]{6}$/;

describe("scaleFor", () => {
  it("returns the eleven steps, all as valid uppercase hex", () => {
    const scale = scaleFor("#B6363F");
    expect(Object.keys(scale).map(Number).sort((a, b) => a - b)).toEqual([...SCALE_STEPS]);
    for (const step of SCALE_STEPS) expect(scale[step]).toMatch(HEX);
  });

  it("keeps the source exactly at 500", () => {
    for (const color of COLORS) {
      expect(scaleFor(color)[500]).toBe(normalizeHex(color));
    }
  });

  it("is monotone in perceptual lightness, lightest first", () => {
    for (const color of COLORS) {
      const scale = scaleFor(color);
      let previous = Infinity;
      for (const step of SCALE_STEPS) {
        const { l } = oklchFor(scale[step]);
        expect(l).toBeLessThanOrEqual(previous + 1e-9);
        previous = l;
      }
    }
  });

  it("preserves the hue through the middle of the ramp", () => {
    const sourceHue = oklchFor("#B6363F").h;
    const scale = scaleFor("#B6363F");
    for (const step of [200, 300, 400, 500, 600, 700, 800] as ScaleStep[]) {
      const { h } = oklchFor(scale[step]);
      const distance = Math.min(Math.abs(h - sourceHue), 360 - Math.abs(h - sourceHue));
      expect(distance).toBeLessThan(2);
    }
  });

  it("turns a grey into greys", () => {
    const scale = scaleFor("#808080");
    for (const step of SCALE_STEPS) {
      const { c } = oklchFor(scale[step]);
      expect(c).toBeLessThan(0.002);
    }
  });

  it("handles the extremes without leaving sRGB", () => {
    for (const color of ["#FFFFFF", "#000000", "#FFFF00", "#00FFFF"]) {
      for (const step of SCALE_STEPS) {
        expect(scaleFor(color)[step]).toMatch(HEX);
      }
    }
  });

  it("is deterministic", () => {
    expect(scaleFor("#87294D")).toEqual(scaleFor("#87294D"));
  });

  it("keeps 50 clearly lighter and 950 clearly darker than the source", () => {
    const scale = scaleFor("#B6363F");
    expect(oklchFor(scale[50]).l).toBeGreaterThan(0.9);
    expect(oklchFor(scale[950]).l).toBeLessThan(0.3);
  });
});

describe("formatScaleCssVariables", () => {
  it("writes 55 declarations, colour by colour and step by step", () => {
    const scales = scalesFor(COLORS.slice(0, 5));
    const css = formatScaleCssVariables(scales);
    const lines = css.split("\n");

    expect(lines[0]).toBe(":root {");
    expect(lines).toHaveLength(57); // ":root {", 55 declarations, "}"
    expect(lines[1]).toBe(`  --color-1-50: ${scales[0]![50]};`);
    expect(lines[55]).toBe(`  --color-5-950: ${scales[4]![950]};`);
    expect(css.match(/--color-\d-\d+:/g)).toHaveLength(55);
  });

  it("keeps the source exact at 500", () => {
    const colors = COLORS.slice(0, 5);
    const css = formatScaleCssVariables(scalesFor(colors));
    colors.forEach((color, index) => {
      expect(css).toContain(`--color-${index + 1}-500: ${normalizeHex(color)};`);
    });
  });

  it("is deterministic", () => {
    const scales = scalesFor(COLORS.slice(0, 5));
    expect(formatScaleCssVariables(scales)).toBe(formatScaleCssVariables(scales));
  });
});

describe("formatScaleTailwindTheme", () => {
  it("wraps the same 55 declarations in a static @theme", () => {
    const scales = scalesFor(COLORS.slice(0, 5));
    const theme = formatScaleTailwindTheme(scales);
    const css = formatScaleCssVariables(scales);
    const lines = theme.split("\n");

    expect(lines[0]).toBe("@theme static {");
    expect(lines).toHaveLength(57);
    expect(lines.at(-1)).toBe("}");
    expect(theme.match(/--color-\d-\d+:/g)).toHaveLength(55);

    // The only difference from the plain CSS export is the wrapper.
    const declarations = lines.slice(1, -1);
    expect(declarations).toEqual(css.split("\n").slice(1, -1));
  });

  it("is deterministic", () => {
    const scales = scalesFor(COLORS.slice(0, 5));
    expect(formatScaleTailwindTheme(scales)).toBe(
      formatScaleTailwindTheme(scales),
    );
  });
});
