import type { ReactNode } from "react";
import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { rolesFor, samplePageLabel } from "../../../lib/palette/roles";
import { SamplePage } from "./SamplePage";

const DEFAULT = ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"] as const;
const HARD = ["#CDE7B0", "#A3D49C", "#6DB193", "#4A8C7F", "#2F5D62"] as const;

const meta = preview.meta({
  component: SamplePage,
  tags: ["ai-generated"],
  parameters: { layout: "fullscreen" },
  argTypes: {
    palette: { control: false },
    roles: { control: false },
  },
});

function Frame({ width, children }: { width: number; children: ReactNode }) {
  return <div style={{ width, margin: "24px auto" }}>{children}</div>;
}

/** Desktop (1344) — default palette, light roles. */
export const Desktop = meta.story({
  render: () => {
    const roles = rolesFor(DEFAULT);
    return (
      <Frame width={1344}>
        <SamplePage palette={DEFAULT} roles={roles} />
      </Frame>
    );
  },
  play: async ({ canvas }) => {
    const roles = rolesFor(DEFAULT);
    const img = canvas.getByRole("img");
    await expect(img).toHaveAttribute("aria-label", samplePageLabel(roles));
    const focusable = img.querySelectorAll(
      'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    await expect(focusable.length).toBe(0);
  },
});

/** Desktop with dark-preview role inversion (page/text swap). */
export const DesktopDark = meta.story({
  render: () => {
    const roles = rolesFor(DEFAULT, true);
    return (
      <Frame width={1344}>
        <SamplePage palette={DEFAULT} roles={roles} dark />
      </Frame>
    );
  },
  play: async ({ canvas }) => {
    const img = canvas.getByRole("img");
    await expect(img.getAttribute("aria-label")).toContain("set dark");
  },
});

/** Tablet (704). */
export const Tablet = meta.story({
  render: () => (
    <Frame width={704}>
      <SamplePage palette={DEFAULT} roles={rolesFor(DEFAULT)} />
    </Frame>
  ),
});

/** Mobile landscape (451) — text-first hero. */
export const MobileLandscape = meta.story({
  render: () => (
    <Frame width={451}>
      <SamplePage palette={DEFAULT} roles={rolesFor(DEFAULT)} />
    </Frame>
  ),
});

/** Mobile portrait (351) — illustration-first hero, stacked cards. */
export const MobilePortrait = meta.story({
  render: () => (
    <Frame width={351}>
      <SamplePage palette={DEFAULT} roles={rolesFor(DEFAULT)} />
    </Frame>
  ),
});

/** A harder (green) palette to confirm roles repaint the illustrations. */
export const HardPalette = meta.story({
  render: () => (
    <Frame width={1344}>
      <SamplePage palette={HARD} roles={rolesFor(HARD)} />
    </Frame>
  ),
});
