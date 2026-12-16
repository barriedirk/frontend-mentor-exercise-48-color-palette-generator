import { contrastRatio } from "./color";
import {
  formatScaleCssVariables,
  SCALE_STEPS,
  scalesFor,
  type ColorScale,
} from "./colorScale";
import {
  onRoles,
  roleLabelsForStrip,
  rolesFor,
  type OnRoles,
  type PaletteRoles,
} from "./palette/roles";

export interface DesignMarkdownOptions {
  /** The palette type's display name, e.g. "Analogous". */
  mode?: string;
  /** Precomputed scales, so the page derives them only once. */
  scales?: readonly ColorScale[];
  /** Only used for the generated-on line; tests pin it. */
  date?: Date;
}

interface ContrastPair {
  label: string;
  foreground: string;
  background: string;
}

const ROLE_USE: Record<keyof PaletteRoles, string> = {
  page: "Page background",
  cards: "Cards and surfaces",
  buttons: "Primary actions",
  footer: "Footer and deep accents",
  text: "Body text and icons",
};

function roleRows(roles: PaletteRoles): string[] {
  return (Object.keys(ROLE_USE) as (keyof PaletteRoles)[]).map(
    (role) => `| ${role[0]!.toUpperCase()}${role.slice(1)} | \`${roles[role]}\` | ${ROLE_USE[role]} |`,
  );
}

function contrastPairs(roles: PaletteRoles, on: OnRoles): ContrastPair[] {
  return [
    { label: "Body text on the page", foreground: roles.text, background: roles.page },
    { label: "Text on cards", foreground: on.onCards, background: roles.cards },
    { label: "Text on buttons", foreground: on.onButtons, background: roles.buttons },
    { label: "Text on the footer", foreground: on.onFooter, background: roles.footer },
  ];
}

function contrastRows(roles: PaletteRoles, on: OnRoles): string[] {
  return contrastPairs(roles, on).map((pair) => {
    const ratio = contrastRatio(pair.foreground, pair.background);
    const level = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : "Fail";
    return `| ${pair.label} | \`${pair.foreground}\` | \`${pair.background}\` | ${ratio.toFixed(2)}:1 | ${level} |`;
  });
}

function cssVariables(roles: PaletteRoles, on: OnRoles): string {
  return [
    `  --color-page: ${roles.page};`,
    `  --color-cards: ${roles.cards};`,
    `  --color-buttons: ${roles.buttons};`,
    `  --color-footer: ${roles.footer};`,
    `  --color-text: ${roles.text};`,
    `  --color-on-cards: ${on.onCards};`,
    `  --color-on-buttons: ${on.onButtons};`,
    `  --color-on-footer: ${on.onFooter};`,
  ].join("\n");
}

function scaleTable(scales: readonly ColorScale[]): string[] {
  const header = `| Step | ${scales.map((_, index) => `Colour ${index + 1}`).join(" | ")} |`;
  const divider = `|---|${scales.map(() => "---").join("|")}|`;
  const rows = SCALE_STEPS.map(
    (step) => `| ${step} | ${scales.map((scale) => `\`${scale[step]}\``).join(" | ")} |`,
  );
  return [header, divider, ...rows];
}

function dateLine(date: Date): string {
  const iso = date.toISOString().slice(0, 10);
  return `date: ${iso}`;
}

/**
 * Build a DESIGN.md a coding agent can follow: the five colours and their
 * roles, the light and dark-preview mappings, and every text pair with its
 * contrast ratio. It reuses the same role and contrast rules the app renders,
 * so the document cannot drift from the palette on screen.
 */
export function buildDesignMarkdown(
  colors: readonly string[],
  { mode, scales, date = new Date() }: DesignMarkdownOptions = {},
): string {
  const light = rolesFor(colors);
  const dark = rolesFor(colors, true);
  const lightOn = onRoles(light);
  const darkOn = onRoles(dark);
  const lightLabels = roleLabelsForStrip(colors);
  const darkLabels = roleLabelsForStrip(colors, true);
  const normalized = colors.map((color) => color.toUpperCase());
  const paletteScales = scales ?? scalesFor(colors);
  const modeLine = mode ? ` with the ${mode} palette type` : "";

  const lines = [
    "# Paintbox palette",
    "",
    `Five colours${modeLine}, generated on ${dateLine(date)}.`,
    "",
    "## Colours and roles",
    "",
    "| # | Hex | Light role | Dark preview role |",
    "|---|---|---|---|",
    ...normalized.map(
      (color, index) =>
        `| ${index + 1} | \`${color}\` | ${lightLabels[index] ?? "Page"} | ${darkLabels[index] ?? "Page"} |`,
    ),
    "",
    "## Light roles",
    "",
    "| Role | Hex | Use |",
    "|---|---|---|",
    ...roleRows(light),
    "",
    "## Dark preview roles",
    "",
    "Only the page and text swap. Cards, buttons and footer keep their swatch.",
    "",
    "| Role | Hex | Use |",
    "|---|---|---|",
    ...roleRows(dark),
    "",
    "## Text pairs",
    "",
    "All pairs below meet WCAG AA (4.5:1) for normal text; AAA is 7:1 or more.",
    "",
    "### Light",
    "",
    "| Pair | Foreground | Background | Ratio | Level |",
    "|---|---|---|---|---|",
    ...contrastRows(light, lightOn),
    "",
    "### Dark preview",
    "",
    "| Pair | Foreground | Background | Ratio | Level |",
    "|---|---|---|---|---|",
    ...contrastRows(dark, darkOn),
    "",
    "## Tints and shades",
    "",
    "Each colour expands to the same eleven steps. The original is step 500;",
    "the ramp keeps its hue and gives up chroma toward white and black.",
    "",
    ...scaleTable(paletteScales),
    "",
    "Tailwind v4 users can paste the same 55 declarations inside",
    "`@theme static { … }` to get `bg-color-1-500` and friends. Tailwind v3",
    "uses a JavaScript config and is not covered by this export.",
    "",
    "## CSS custom properties",
    "",
    "```css",
    ":root {",
    cssVariables(light, lightOn),
    "}",
    "",
    '[data-dark-preview="true"] {',
    cssVariables(dark, darkOn),
    "}",
    "```",
    "",
    "### Scales",
    "",
    "```css",
    formatScaleCssVariables(paletteScales),
    "```",
    "",
  ];

  return lines.join("\n");
}
