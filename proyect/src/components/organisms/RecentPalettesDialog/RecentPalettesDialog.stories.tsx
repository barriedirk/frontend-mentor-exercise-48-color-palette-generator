import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { RecentPalettesDialog } from "./RecentPalettesDialog";
import type { PaletteFileEntry } from "../../../lib/paletteFile";

const ENTRIES: PaletteFileEntry[] = [
  {
    colors: ["#F4EFE6", "#D9C2A7", "#7A8B6F", "#3E5A4C", "#1C2B25"],
    mode: "analogous",
    createdAt: "2026-12-13T09:15:00.000Z",
  },
  {
    colors: ["#E6E2F4", "#A79CD9", "#6F5A8B", "#4C3E5A", "#251C2B"],
    mode: "monochrome",
    createdAt: "2026-12-14T18:40:00.000Z",
  },
  {
    colors: ["#F4E6E2", "#D9A79C", "#8B6F5A", "#5A4C3E", "#2B251C"],
    mode: "triadic",
    createdAt: "2026-12-15T10:30:00.000Z",
  },
];

const meta = preview.meta({
  component: RecentPalettesDialog,
  tags: ["ai-generated"],
  parameters: { layout: "fullscreen" },
  args: {
    entries: ENTRIES,
    open: true,
    onClose: fn(),
    onSelect: fn(),
  },
});

/** Newest first: the last entry in the log is the first row. */
export const Open = meta.story({
  play: async ({ canvas, args, userEvent }) => {
    await expect(
      canvas.getByRole("dialog", { name: "Recent palettes" }),
    ).toBeVisible();

    const rows = canvas.getAllByRole("button", { name: /Analogous|Monochrome|Triadic/ });
    await expect(rows).toHaveLength(3);

    await userEvent.click(rows[0]!);
    await expect(args.onSelect).toHaveBeenCalledWith(ENTRIES[2]);
    await expect(args.onClose).toHaveBeenCalled();
  },
});

/** The palette on screen is not offered again. */
export const ExcludesCurrent = meta.story({
  args: { current: { colors: ENTRIES[2]!.colors, mode: "triadic" } },
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("button", { name: /Analogous|Monochrome|Triadic/ });
    await expect(rows).toHaveLength(2);
    await expect(canvas.queryByRole("button", { name: /Triadic/ })).toBeNull();
  },
});

/** Before the first Generate there is nothing to list. */
export const Empty = meta.story({
  args: { entries: [] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/No recent palettes yet/),
    ).toBeVisible();
  },
});
