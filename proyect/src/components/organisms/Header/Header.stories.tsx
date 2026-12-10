import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, userEvent as userEventApi } from "storybook/test";
import { CopyPaletteMenu } from "../CopyPaletteMenu/CopyPaletteMenu";
import { Header, type HeaderProps } from "./Header";
import type { CopyPaletteMenuProps } from "../CopyPaletteMenu/CopyPaletteMenu";
import type { ViewTabId } from "../../molecules/ViewTabs/ViewTabs";
import "./Header.stories.css";

const OPTIONS = [
  {
    id: "variables",
    format: "CSS variables",
    preview: "--color-1: #EEE8DF;",
    payload: ":root { --color-1: #EEE8DF; }",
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
] as const satisfies CopyPaletteMenuProps["options"];

function copyMenu(layout: "menu" | "sheet") {
  return (
    <CopyPaletteMenu
      options={OPTIONS}
      layout={layout}
      triggerTooltip={layout === "sheet" ? { label: "Copy palette" } : undefined}
    />
  );
}

function Demo(args: HeaderProps) {
  const [view, setView] = useState<ViewTabId>(args.view);
  const [dark, setDark] = useState(Boolean(args.darkPreview));
  return (
    <div
      className="header-demo"
      style={{
        ["--swatch-1" as string]: "#eee8df",
        ["--swatch-2" as string]: "#d8a38c",
        ["--swatch-3" as string]: "#b6363f",
        ["--swatch-4" as string]: "#87294d",
        ["--swatch-5" as string]: "#551b45",
      }}
    >
      <Header
        {...args}
        view={view}
        onViewChange={setView}
        darkPreview={dark}
        onDarkPreviewChange={setDark}
        copyMenu={args.copyMenu}
      />
    </div>
  );
}

const meta = preview.meta({
  component: Header,
  tags: ["ai-generated"],
  parameters: { layout: "fullscreen" },
  args: {
    view: "palette",
    onViewChange: fn(),
    showDarkPreview: true,
    darkPreview: false,
    onDarkPreviewChange: fn(),
    canUndo: false,
    canRedo: false,
    onUndo: fn(),
    onRedo: fn(),
    copyMenu: copyMenu("menu"),
  },
  render: (args) => <Demo {...args} />,
});

/** Desktop Palette: labelled copy, dots visible, tabs centred. */
export const DesktopPalette = meta.story({
  decorators: [
    (Story) => (
      <div style={{ width: 1344, padding: "32px 48px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const tabs = canvas.getByRole("tablist", { name: "View" });
    await expect(tabs).toBeVisible();
    await expect(canvas.getByRole("tab", { name: "Palette" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(
      canvas.getByRole("group", { name: "History" }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Copy palette" }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole("button", { name: "Dark preview" }),
    ).toBeNull();
  },
});

/** Desktop Preview: dark-preview toggle appears to the right of the tabs. */
export const DesktopPreview = meta.story({
  args: { view: "preview" },
  decorators: [
    (Story) => (
      <div style={{ width: 1344, padding: "32px 48px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Dark preview" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  },
});

export const DesktopPreviewDark = meta.story({
  args: { view: "preview", darkPreview: true },
  decorators: [
    (Story) => (
      <div style={{ width: 1344, padding: "32px 48px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Dark preview" }),
    ).toHaveAttribute("aria-pressed", "true");
  },
});

export const Tablet = meta.story({
  args: { copyMenu: copyMenu("sheet") },
  decorators: [
    (Story) => (
      <div style={{ width: 704, padding: "20px 32px" }}>
        <Story />
      </div>
    ),
  ],
});

export const MobilePortrait = meta.story({
  args: { copyMenu: copyMenu("sheet") },
  decorators: [
    (Story) => (
      <div style={{ width: 351, padding: "20px 12px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    // Stacked: tabs are still a single tablist.
    await expect(canvas.getByRole("tablist", { name: "View" })).toBeVisible();
  },
});

export const MobileLandscape = meta.story({
  args: { copyMenu: copyMenu("sheet") },
  decorators: [
    (Story) => (
      <div style={{ width: 643, padding: "20px 12px" }}>
        <Story />
      </div>
    ),
  ],
});

/** Keyboard: arrows move and select the view tab. */
export const KeyboardTabs = meta.story({
  decorators: [
    (Story) => (
      <div style={{ width: 704, padding: "20px 32px" }}>
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const palette = canvas.getByRole("tab", { name: "Palette" });
    palette.focus();
    await userEventApi.keyboard("{ArrowRight}");
    const previewTab = canvas.getByRole("tab", { name: "Preview" });
    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(previewTab).toHaveFocus();
  },
});
