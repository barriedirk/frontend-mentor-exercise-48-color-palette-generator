import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import type {
  CopyPaletteMenuProps,
  CopyPaletteOption,
} from "./CopyPaletteMenu";
import { CopyPaletteMenu } from "./CopyPaletteMenu";
import "./CopyPaletteMenu.stories.css";

/** The design's own palette, so the previews read like the frames. */
const OPTIONS = [
  {
    id: "variables",
    format: "CSS variables",
    preview: "--color-1: #EEE8DF;",
    payload: [
      ":root {",
      "  --color-1: #EEE8DF;",
      "  --color-2: #D8A38C;",
      "  --color-3: #B6363F;",
      "  --color-4: #87294D;",
      "  --color-5: #551B45;",
      "}",
    ].join("\n"),
  },
  {
    id: "hex",
    format: "Hex codes",
    preview: "#EEE8DF, #D8A38C, #B6363F, #87294D, #551B45",
    payload: "#EEE8DF, #D8A38C, #B6363F, #87294D, #551B45",
  },
  {
    id: "link",
    format: "A link to this palette",
    preview: "Opens these exact colours",
    payload: "https://paintbox.example/?colors=EEE8DF,D8A38C,B6363F,87294D,551B45",
  },
  {
    id: "scales",
    format: "Tints and shades",
    preview: "--color-1-50 … --color-5-950",
    payload: [":root {", "  --color-1-50: #FCFCFB;", "}"].join("\n"),
  },
  {
    id: "tailwind",
    format: "Tailwind v4 theme",
    preview: "@theme static, 55 variables",
    payload: ["@theme static {", "  --color-1-500: #EEE8DF;", "}"].join("\n"),
  },
] as const satisfies readonly CopyPaletteOption[];

const GROUP_NAME = "Copy all five colours as";

/**
 * A header-only stand-in for the page: the menu needs a trigger somewhere the
 * design puts one, and the panel hangs below it.
 */
function Page(props: CopyPaletteMenuProps) {
  return (
    <main className="copy-palette-menu-demo" data-layout={props.layout}>
      <header className="copy-palette-menu-demo__header">
        <span className="copy-palette-menu-demo__brand">paintbox</span>
        <CopyPaletteMenu {...props} />
      </header>

      <p className="copy-palette-menu-demo__hint">
        The page behind the menu keeps working.
      </p>
    </main>
  );
}

const meta = preview.meta({
  component: CopyPaletteMenu,
  tags: ["ai-generated"],
  parameters: {
    layout: "fullscreen",
    // The panel is fixed to the viewport; an inline docs canvas would let it
    // float over the docs page instead of a page-sized frame.
    docs: { story: { inline: false, height: "560px" } },
  },
  args: { options: OPTIONS },
  render: (args) => <Page {...args} />,
});

/** At rest the trigger is a closed disclosure and the panel is not shown. */
export const Closed = meta.story({
  args: { layout: "sheet" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).not.toHaveAttribute("data-active");
    await expect(canvas.queryByRole("group", { name: GROUP_NAME })).toBeNull();
  },
});

/**
 * The desktop dropdown: a 272px panel of 69px rows under the labelled header
 * button, focus on the first option and the button in its open fill.
 */
export const Menu = meta.story({
  args: { layout: "menu" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: GROUP_NAME });
    await expect(group).toBeVisible();
    await expect(group.getBoundingClientRect().width).toBe(272);
    await expect(trigger).toHaveAttribute("data-active", "true");

    // 8px under the button, right edge 4px past it (where the open ring sits).
    const panel = group.getBoundingClientRect();
    const button = trigger.getBoundingClientRect();
    await expect(Math.round(panel.top)).toBe(Math.round(button.bottom + 8));
    await expect(Math.round(panel.right)).toBe(Math.round(button.right + 4));

    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "CSS variables" })).toHaveFocus(),
    );
  },
});

/**
 * The phone sheet: 359 wide at the design's phone, 80px rows and the icon-only
 * trigger.
 */
export const Sheet = meta.story({
  args: { layout: "sheet" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: GROUP_NAME });
    const panel = group.getBoundingClientRect();
    const button = trigger.getBoundingClientRect();
    await expect(panel.width).toBe(Math.min(359, window.innerWidth - 16));
    await expect(Math.round(panel.top)).toBe(Math.round(button.bottom + 8));
    await expect(Math.round(panel.right)).toBe(Math.round(button.right + 4));

    const first = canvas.getByRole("button", { name: "CSS variables" });
    await expect(first.getBoundingClientRect().height).toBe(80);
    await waitFor(() => expect(first).toHaveFocus());
  },
});

/**
 * The landscape sheet ignores the trigger and sits in the bottom-left, clear
 * of the controls column.
 */
export const Landscape = meta.story({
  args: { layout: "landscape" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: GROUP_NAME });
    const rect = group.getBoundingClientRect();

    await expect(rect.width).toBe(Math.min(459, window.innerWidth - 16));
    await expect(Math.round(rect.left)).toBe(8);
    await expect(Math.round(rect.bottom)).toBe(window.innerHeight - 8);
  },
});

/**
 * A copy that works ticks the row, tells the page and closes the menu 600ms
 * later, with focus back on Copy palette.
 */
export const Copied = meta.story({
  args: {
    layout: "sheet",
    copy: fn(async () => true),
    onCopyResult: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const option = await canvas.findByRole("button", {
      name: "CSS variables",
    });
    await userEvent.click(option);

    await waitFor(() => expect(option).toHaveAttribute("data-copied"));
    await expect(args.copy).toHaveBeenCalledWith(OPTIONS[0].payload);
    await expect(args.onCopyResult).toHaveBeenCalledWith(OPTIONS[0], true);

    // The tick is held for 600ms before the panel closes itself.
    await waitFor(
      () => expect(trigger).toHaveAttribute("aria-expanded", "false"),
      { timeout: 2500 },
    );
    await expect(trigger).toHaveFocus();
    await expect(trigger).not.toHaveAttribute("data-active");
    await expect(canvas.queryByRole("group", { name: GROUP_NAME })).toBeNull();
  },
});

/**
 * A refused clipboard leaves the row unticked and the menu open: only the
 * page's toast may say what happened.
 */
export const CopyFails = meta.story({
  args: {
    layout: "sheet",
    copy: fn(async () => false),
    onCopyResult: fn(),
  },
  play: async ({ canvas, userEvent, args }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const option = await canvas.findByRole("button", {
      name: "Hex codes",
    });
    await userEvent.click(option);

    await waitFor(() =>
      expect(args.onCopyResult).toHaveBeenCalledWith(OPTIONS[1], false),
    );
    await expect(option).not.toHaveAttribute("data-copied");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(
      canvas.getByRole("group", { name: GROUP_NAME }),
    ).toBeVisible();
  },
});

/**
 * The keyboard path: opening moves focus to the first option, and Tab walks
 * the three rows.
 */
/** Icon-only triggers can show a tooltip, but it stays hidden while the menu is open. */
export const IconTriggerTooltip = meta.story({
  args: { layout: "sheet", triggerTooltip: { label: "Copy palette" } },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    const anchor = trigger.closest(".tooltip")!;
    await userEvent.hover(trigger);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.click(trigger);
    await canvas.findByRole("group", { name: GROUP_NAME });
    await expect(anchor).not.toHaveAttribute("data-open");
  },
});

export const Keyboard = meta.story({
  args: { layout: "sheet" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    trigger.focus();
    await userEvent.keyboard("{Enter}");

    await canvas.findByRole("group", { name: GROUP_NAME });
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "CSS variables" })).toHaveFocus(),
    );

    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Hex codes" })).toHaveFocus();

    await userEvent.tab();
    await expect(
      canvas.getByRole("button", { name: "A link to this palette" }),
    ).toHaveFocus();
  },
});

/**
 * Escape, light dismiss and `hidePopover()` close the sheet the same way. This
 * drives that path directly and checks the trigger follows: closed state,
 * focus back on it.
 *
 * Synthetic events cannot trigger a popover's light dismiss, so the other two
 * are covered by the platform rather than by this story.
 */
export const PlatformClose = meta.story({
  args: { layout: "sheet" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: GROUP_NAME });
    (group as HTMLElement).hidePopover();

    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** In dark mode the panel keeps its elevation with the dark tokens. */
export const Dark = meta.story({
  args: { layout: "sheet" },
  globals: { theme: "dark" },
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: "Copy palette" });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: GROUP_NAME });

    await waitFor(() => {
      const styles = getComputedStyle(group);
      expect(styles.backgroundColor).toBe("rgb(33, 36, 41)");
      expect(styles.borderTopColor).toBe("rgb(51, 55, 62)");
    });
  },
});
