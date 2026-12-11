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
  const sorted = [...palette].sort((a, b) => lightness(a) - lightness(b));
  const s = (i: number, fb: string): string => sorted[i] ?? fb;
  const page = s(0, "#f7f8f6");
  const text = s(4, "#1b1f24");
  const middle = [s(1, "#d8a38c"), s(2, "#b6363f"), s(3, "#87294d")];
  // Most colorful (chroma = max-min). On a tie, prefer the lighter one for cards
  // stability by picking the max chroma then higher lightness as tiebreaker.
  const byChroma = [...middle].sort(
    (a, b) => chroma(b) - chroma(a) || lightness(b) - lightness(a),
  );
  const buttons = byChroma[0] ?? middle[1] ?? "#b6363f";
  const rest = middle.filter((c) => c !== buttons);
  const restByLight = [...rest].sort((a, b) => lightness(a) - lightness(b));
  const cards = restByLight[0] ?? middle[0] ?? "#d8a38c";
  const footer = restByLight[1] ?? middle[2] ?? "#87294d";
  return dark
    ? { page: text, cards, buttons, footer, text: page }
    : { page, cards, buttons, footer, text };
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

/** Pick a readable text color for `bg` from the two page/text role colors. */
export function onColor(bg: string, page: string, text: string): string {
  const bgLum = lightness(bg);
  const cPage = contrast(bgLum, lightness(page));
  const cText = contrast(bgLum, lightness(text));
  if (cPage >= cText && cPage >= 3) return page;
  if (cText >= 3) return text;
  // Fallback to black/white when the palette is extreme.
  return bgLum > 0.179 ? "#000000" : "#ffffff";
}

export function onRoles(roles: PaletteRoles): OnRoles {
  return {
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

/** The five role labels in display order (matches the strip/roles row). */
export const ROLE_LABELS = ["Page", "Cards", "Buttons", "Footer", "Text"] as const;
export type RoleName = (typeof ROLE_LABELS)[number];

/** Role values in the same order as ROLE_LABELS, for the strip/aria sentence. */
export function roleValues(roles: PaletteRoles): string[] {
  return [roles.page, roles.cards, roles.buttons, roles.footer, roles.text];
}

/** Accessible sentence for the sample page, per interaction spec. */
export function samplePageLabel(roles: PaletteRoles, dark = false): string {
  const parts = ROLE_LABELS.map(
    (label, i) => `${roleValues(roles)[i]} for the ${label.toLowerCase()}`,
  );
  const base = `A sample web page in your colours: ${parts.join(", ")}.`;
  return dark ? `${base.slice(0, -1)}, set dark.` : base;
}
