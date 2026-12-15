/* Every icon comes in as a component from the same source files the designer
   exported. The assets use `currentColor` and the theme tokens, so there is no
   per-theme icon set and no duplicated file. */
import IconAlert from "../../../assets/images/icon-alert.svg?react";
import IconCheck from "../../../assets/images/icon-check.svg?react";
import IconChevronUp from "../../../assets/images/icon-chevron-up.svg?react";
import IconCopy from "../../../assets/images/icon-copy.svg?react";
import IconCopyAll from "../../../assets/images/icon-copy-all.svg?react";
import IconEdit from "../../../assets/images/icon-edit.svg?react";
import IconGenerate from "../../../assets/images/icon-generate.svg?react";
import IconLockClosed from "../../../assets/images/icon-lock-closed.svg?react";
import IconLockOpen from "../../../assets/images/icon-lock-open.svg?react";
import IconModeAnalogous from "../../../assets/images/icon-mode-analogous.svg?react";
import IconModeComplementary from "../../../assets/images/icon-mode-complementary.svg?react";
import IconModeMonochrome from "../../../assets/images/icon-mode-monochrome.svg?react";
import IconModeRandom from "../../../assets/images/icon-mode-random.svg?react";
import IconModeTriadic from "../../../assets/images/icon-mode-triadic.svg?react";
import IconMoon from "../../../assets/images/icon-moon.svg?react";
import IconPalette from "../../../assets/images/icon-palette.svg?react";
import IconPreview from "../../../assets/images/icon-preview.svg?react";
import IconRedo from "../../../assets/images/icon-redo.svg?react";
import IconUndo from "../../../assets/images/icon-undo.svg?react";

/**
 * Each entry carries its own natural size, because the design has two:
 * the 20px UI set and the 32px palette-mode diagrams. Calling
 * `<Icon name="mode-random" />` gets the size the designer drew, and `size`
 * overrides it when a layout needs something else.
 *
 * Kept apart from `Icon.tsx` so that file only exports a component and React
 * Fast Refresh can update it in place.
 */
const ICONS = {
  alert: { Glyph: IconAlert, size: 20 },
  check: { Glyph: IconCheck, size: 20 },
  "chevron-up": { Glyph: IconChevronUp, size: 20 },
  copy: { Glyph: IconCopy, size: 20 },
  "copy-all": { Glyph: IconCopyAll, size: 20 },
  edit: { Glyph: IconEdit, size: 20 },
  generate: { Glyph: IconGenerate, size: 20 },
  "lock-closed": { Glyph: IconLockClosed, size: 20 },
  "lock-open": { Glyph: IconLockOpen, size: 20 },
  "mode-analogous": { Glyph: IconModeAnalogous, size: 32 },
  "mode-complementary": { Glyph: IconModeComplementary, size: 32 },
  "mode-monochrome": { Glyph: IconModeMonochrome, size: 32 },
  "mode-random": { Glyph: IconModeRandom, size: 32 },
  "mode-triadic": { Glyph: IconModeTriadic, size: 32 },
  moon: { Glyph: IconMoon, size: 20 },
  palette: { Glyph: IconPalette, size: 20 },
  preview: { Glyph: IconPreview, size: 20 },
  redo: { Glyph: IconRedo, size: 20 },
  undo: { Glyph: IconUndo, size: 20 },
} as const;

export type IconName = keyof typeof ICONS;

/** For galleries, tests and anything that has to iterate the set. */
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function getIcon(name: IconName) {
  return ICONS[name];
}
