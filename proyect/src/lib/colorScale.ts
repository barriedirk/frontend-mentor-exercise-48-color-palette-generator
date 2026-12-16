import { clamp, hexToRgb, rgbToHex, type Rgb } from "./color";

/** The eleven steps of the scale, lightest first. */
export const SCALE_STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

export type ScaleStep = (typeof SCALE_STEPS)[number];

/** A full scale, keyed by step. Every step is an uppercase #RRGGBB. */
export type ColorScale = Record<ScaleStep, string>;

export interface Oklch {
  /** Perceptual lightness, 0–1. */
  l: number;
  /** Chroma. sRGB can hold roughly 0–0.37 depending on lightness and hue. */
  c: number;
  /** Hue in degrees, 0–360. */
  h: number;
}

/** Lightness the lightest and darkest steps approach. */
const TOP_LIGHTNESS = 0.99;
const BOTTOM_LIGHTNESS = 0.14;

/**
 * How far each step sits from the source (500) toward its end of the ramp:
 * 0 at 500, 1 at 50 or 950. Equal spacing is what makes the steps read as a
 * familiar Tailwind-style ladder when the source is a mid-tone.
 */
type LightStep = 50 | 100 | 200 | 300 | 400;
type DarkStep = 600 | 700 | 800 | 900 | 950;

const LIGHT_T: Record<LightStep, number> = {
  50: 1,
  100: 0.8,
  200: 0.6,
  300: 0.4,
  400: 0.2,
};

const DARK_T: Record<DarkStep, number> = {
  600: 0.2,
  700: 0.4,
  800: 0.6,
  900: 0.8,
  950: 1,
};

/**
 * Chroma relative to the source. Near-white sRGB cannot hold the source's
 * chroma without turning into a different colour, and a step 50 that is as
 * saturated as 500 stops reading as a tint. The dark end keeps more chroma;
 * gamut mapping trims whatever cannot be shown.
 */
const CHROMA_FACTOR: Record<ScaleStep, number> = {
  50: 0.1,
  100: 0.2,
  200: 0.38,
  300: 0.6,
  400: 0.8,
  500: 1,
  600: 0.98,
  700: 0.92,
  800: 0.82,
  900: 0.7,
  950: 0.55,
};

/** Linear sRGB (0–1) → OKLab. Ottosson's matrices, as published. */
function linearToOklab(r: number, g: number, b: number): [number, number, number] {
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b;
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b;
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  return [
    0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  ];
}

/** OKLab → linear sRGB (0–1, may fall outside the gamut). */
function oklabToLinear(L: number, a: number, b: number): [number, number, number] {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const m = m_ ** 3;
  const s = s_ ** 3;

  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(channel: number): number {
  const c = channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
  return c * 255;
}

/** The source colour as OKLCH, with hue in degrees. */
export function oklchFor(hex: string): Oklch {
  const { r, g, b } = hexToRgb(hex);
  const [l, a, bb] = linearToOklab(srgbToLinear(r), srgbToLinear(g), srgbToLinear(b));
  const c = Math.hypot(a, bb);
  let h = (Math.atan2(bb, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { l, c, h };
}

const IN_GAMUT_EPSILON = 1e-4;

function isInGamut([r, g, b]: [number, number, number]): boolean {
  return (
    r >= -IN_GAMUT_EPSILON &&
    r <= 1 + IN_GAMUT_EPSILON &&
    g >= -IN_GAMUT_EPSILON &&
    g <= 1 + IN_GAMUT_EPSILON &&
    b >= -IN_GAMUT_EPSILON &&
    b <= 1 + IN_GAMUT_EPSILON
  );
}

/**
 * OKLCH → hex, reducing chroma until the colour fits sRGB. Hue and lightness
 * are kept; only saturation gives way, which is the perceptual equivalent of
 * walking toward grey rather than clipping a channel and shifting the hue.
 */
function oklchToHex({ l, c, h }: Oklch): string {
  const L = clamp(l, 0, 1);
  const hue = (h * Math.PI) / 180;
  const a = Math.cos(hue);
  const b = Math.sin(hue);
  const at = (chroma: number) => oklabToLinear(L, a * chroma, b * chroma);

  let rgb = at(c);
  if (!isInGamut(rgb)) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 24; i += 1) {
      const mid = (low + high) / 2;
      if (isInGamut(at(mid))) low = mid;
      else high = mid;
    }
    rgb = at(low);
  }

  const out: Rgb = {
    r: linearToSrgb(clamp(rgb[0], 0, 1)),
    g: linearToSrgb(clamp(rgb[1], 0, 1)),
    b: linearToSrgb(clamp(rgb[2], 0, 1)),
  };
  return rgbToHex(out);
}

function lightnessFor(step: ScaleStep, source: number): number {
  if (step === 500) return source;
  const top = Math.max(TOP_LIGHTNESS, source);
  const bottom = Math.min(BOTTOM_LIGHTNESS, source);
  if (step < 500) return source + (top - source) * LIGHT_T[step as LightStep];
  return source + (bottom - source) * DARK_T[step as DarkStep];
}

/** Derive a scale for each colour, in palette order. */
export function scalesFor(colors: readonly string[]): ColorScale[] {
  return colors.map((color) => scaleFor(color));
}

/**
 * The 55 declarations shared by every scale export:
 * `--color-1-50` … `--color-5-950`. The naming follows the palette's existing
 * `--color-1` contract, with the step as a second suffix.
 */
function scaleDeclarations(scales: readonly ColorScale[]): string[] {
  const lines: string[] = [];
  scales.forEach((scale, index) => {
    for (const step of SCALE_STEPS) {
      lines.push(`  --color-${index + 1}-${step}: ${scale[step]};`);
    }
  });
  return lines;
}

/** The scales as plain CSS custom properties in one `:root` block. */
export function formatScaleCssVariables(scales: readonly ColorScale[]): string {
  return [":root {", ...scaleDeclarations(scales), "}"].join("\n");
}

/**
 * The same declarations as a Tailwind v4 CSS-first theme. `static` emits all
 * 55 variables even when no utility uses them, so the exported token set is
 * complete. Tailwind v3's JS config is a different format and is not covered.
 */
export function formatScaleTailwindTheme(scales: readonly ColorScale[]): string {
  return ["@theme static {", ...scaleDeclarations(scales), "}"].join("\n");
}

/**
 * Expand one colour into the eleven-step 50–950 scale.
 *
 * The source keeps its exact value at 500: the other steps interpolate between
 * it and near-white (50) or near-black (950), so the ladder is always monotone
 * in lightness and the colour the user picked stays recognisable. Light and
 * dark halves are symmetric in step spacing around the source, which is what
 * produces the familiar Tailwind-style ramp for a mid-tone and compresses the
 * light half for a colour that is already very light.
 *
 * Pure function: no state, no storage. The UI derives scales on demand.
 */
export function scaleFor(hex: string): ColorScale {
  const source = oklchFor(hex);
  const scale = {} as ColorScale;

  for (const step of SCALE_STEPS) {
    scale[step] = oklchToHex({
      l: lightnessFor(step, source.l),
      c: source.c * CHROMA_FACTOR[step],
      h: source.h,
    });
  }

  return scale;
}
