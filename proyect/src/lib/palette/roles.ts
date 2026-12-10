/** The five display roles the sample page and the role labels use. */
export interface PaletteRoles {
  /** Lightest: page background (inverted to darkest in dark preview). */
  page: string;
  /** Card / surface. */
  cards: string;
  /** Primary action. */
  buttons: string;
  /** Footer / deep accent. */
  footer: string;
  /** Darkest: text (inverted to lightest in dark preview). */
  text: string;
}

/**
 * Map a palette to display roles.
 *
 * The design assigns roles by lightness: lightest → page, darkest → text,
 * the rest in order for cards/buttons/footer. Dark preview inverts page and
 * text only (confirmed against the Figma "Dark preview" frame: cards/buttons/
 * footer keep their swatches).
 *
 * `palette` is five colors in the strip order. When the palette is not
 * lightness-ordered this still produces a stable mapping by sorting a copy.
 */
export function rolesFor(palette: readonly string[], dark = false): PaletteRoles {
  const sorted = [...palette].sort((a, b) => lightness(a) - lightness(b));
  // Fallback to mid grays if the palette is short (defensive; app always gives 5).
  const s = (i: number, fb: string): string => sorted[i] ?? fb;
  const page = s(0, "#f7f8f6");
  const cards = s(1, "#d8a38c");
  const buttons = s(2, "#b6363f");
  const footer = s(3, "#87294d");
  const text = s(4, "#1b1f24");
  return dark
    ? { page: text, cards, buttons, footer, text: page }
    : { page, cards, buttons, footer, text };
}

/** Relative luminance-ish lightness from a #rrggbb hex, 0..1. */
export function lightness(hex: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const hex6 = m?.[1];
  if (!hex6) return 0.5;
  const n = parseInt(hex6, 16);
  const r = ((n >> 16) & 0xff) / 255;
  const g = ((n >> 8) & 0xff) / 255;
  const b = (n & 0xff) / 255;
  // sRGB luminance coefficients; good enough for ordering.
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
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
  const parts = ROLE_LABELS.map((label, i) => `${roleValues(roles)[i]} for the ${label.toLowerCase()}`);
  const base = `A sample web page in your colours: ${parts.join(", ")}.`;
  return dark ? `${base.slice(0, -1)}, set dark.` : base;
}
