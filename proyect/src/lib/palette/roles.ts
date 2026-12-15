/** The five display roles the sample page and the role labels use. */
export interface PaletteRoles {
  /** Lightest: page background (inverted to darkest in dark preview). */
  page: string;
  /** Card / surface: lightest of the three middle colors. */
  cards: string;
  /** Primary action: most colorful of the three middle colors. */
  buttons: string;
  /** Footer / deep accent: the remaining middle color. */
  footer: string;
  /** Darkest: text (inverted to lightest in dark preview). */
  text: string;
}

export interface OnRoles {
  /** Text/icon color to use on the cards fill. */
  onCards: string;
  /** Text/icon color to use on the buttons fill. */
  onButtons: string;
  /** Text/icon color to use on the footer fill. */
  onFooter: string;
}

/**
 * Map a palette to display roles.
 *
 * Rules (README / interaction spec):
 * - lightest -> page, darkest -> text.
 * - of the three middle colors: lightest -> cards, most colorful -> buttons
 *   (max(r,g,b) - min(r,g,b); tie falls back to the lighter), remaining -> footer.
 * - dark preview inverts page and text only; cards/buttons/footer keep their swatches.
 *
 * `palette` is five colors in the strip order.
 */
export function rolesFor(palette: readonly string[], dark = false): PaletteRoles {
  // Ascending by lightness: [darkest ... lightest].
  const sorted = [...palette].sort((a, b) => lightness(a) - lightness(b));
  const s = (i: number, fb: string): string => sorted[i] ?? fb;
  const lightest = s(4, "#f7f8f6");
  const darkest = s(0, "#1b1f24");
  const middle = [s(1, "#d8a38c"), s(2, "#b6363f"), s(3, "#87294d")];

  // Most colorful (chroma = max(r,g,b) - min(r,g,b)). Tie: prefer the lighter.
  const byChroma = [...middle].sort(
    (a, b) => chroma(b) - chroma(a) || lightness(b) - lightness(a),
  );
  const buttons = byChroma[0] ?? middle[1] ?? "#b6363f";
  const rest = middle.filter((c) => c !== buttons);
  // Of the remaining two, the lighter is cards and the other is footer.
  const restByLight = [...rest].sort((a, b) => lightness(a) - lightness(b));
  const footer = restByLight[0] ?? middle[0] ?? "#87294d";
  const cards = restByLight[1] ?? middle[2] ?? "#d8a38c";

  return dark
    ? { page: darkest, cards, buttons, footer, text: lightest }
    : { page: lightest, cards, buttons, footer, text: darkest };
}

/**
 * Colors for the five luminosity positions (lightest -> darkest), regardless of
 * dark preview. The sample illustrations use these so they keep their structure
 * when the page/text roles invert.
 */
export function luminosityStops(palette: readonly string[]): [string, string, string, string, string] {
  const sorted = [...palette].sort((a, b) => lightness(a) - lightness(b));
  const s = (i: number, fb: string): string => sorted[i] ?? fb;
  return [s(0, "#eee8df"), s(1, "#d8a38c"), s(2, "#b6363f"), s(3, "#87294d"), s(4, "#551b45")];
}

/**
 * Text/icon color for a role fill (spec "Preview jobs"):
 * use the page or the text role color, whichever contrasts more; if neither
 * reaches 4.5:1, fall back to black or white.
 */
export function onColor(bg: string, page: string, text: string): string {
  const bgLum = lightness(bg);
  const cPage = contrast(bgLum, lightness(page));
  const cText = contrast(bgLum, lightness(text));
  const best = cPage >= cText ? page : text;
  const bestContrast = Math.max(cPage, cText);
  if (bestContrast >= 4.5) return best;
  // Neither role color reaches 4.5:1 — use black or white.
  return bgLum > 0.179 ? "#000000" : "#ffffff";
}

export function onRoles(roles: PaletteRoles): OnRoles {
  return {
    onCards: onColor(roles.cards, roles.page, roles.text),
    onButtons: onColor(roles.buttons, roles.page, roles.text),
    onFooter: onColor(roles.footer, roles.page, roles.text),
  };
}

/** Relative luminance from a #rrggbb hex, 0..1. */
export function lightness(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const hex6 = m?.[1];
  if (!hex6) return 0.5;
  const n = parseInt(hex6, 16);
  const r = ((n >> 16) & 0xff) / 255;
  const g = ((n >> 8) & 0xff) / 255;
  const b = (n & 0xff) / 255;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** Chroma proxy (max-min channel), 0..1. */
export function chroma(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const hex6 = m?.[1];
  if (!hex6) return 0;
  const n = parseInt(hex6, 16);
  const r = ((n >> 16) & 0xff) / 255;
  const g = ((n >> 8) & 0xff) / 255;
  const b = (n & 0xff) / 255;
  return Math.max(r, g, b) - Math.min(r, g, b);
}

function contrast(l1: number, l2: number): number {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function toLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** The five role names. */
export const ROLE_LABELS = ["Page", "Cards", "Buttons", "Footer", "Text"] as const;
export type RoleName = (typeof ROLE_LABELS)[number];

/** Role values in the same order as ROLE_LABELS, for the aria sentence. */
export function roleValues(roles: PaletteRoles): string[] {
  return [roles.page, roles.cards, roles.buttons, roles.footer, roles.text];
}

function normHex(hex: string): string {
  return hex.trim().toLowerCase();
}

/**
 * The role name for each color in strip order.
 *
 * Roles are assigned by brightness (not position), so the label under a swatch
 * depends on which role that actual color received. In dark preview page/text
 * invert, so the lightest/darkest swatches swap those two labels.
 */
export function roleLabelsForStrip(palette: readonly string[], dark = false): RoleName[] {
  const roles = rolesFor(palette, dark);
  const entries: [RoleName, string][] = [
    ["Page", roles.page],
    ["Cards", roles.cards],
    ["Buttons", roles.buttons],
    ["Footer", roles.footer],
    ["Text", roles.text],
  ];
  const used = new Set<number>();
  return palette.map((color) => {
    const n = normHex(color);
    const idx = entries.findIndex(([_, v], i) => !used.has(i) && normHex(v) === n);
    if (idx >= 0) {
      used.add(idx);
      return entries[idx]![0];
    }
    return "Page";
  });
}

/** Accessible sentence for the sample page, per interaction spec. */
export function samplePageLabel(roles: PaletteRoles, dark = false): string {
  const parts = [
    `${roles.page} for the page`,
    `${roles.text} for the text`,
    `${roles.cards} for the cards`,
    `${roles.buttons} for the buttons`,
    `${roles.footer} for the footer`,
  ];
  const base = `A sample web page in your colours: ${parts.join(", ")}.`;
  return dark ? `${base.slice(0, -1)}, set dark.` : base;
}
