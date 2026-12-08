import type { CSSProperties } from "react";
import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { Logo } from "./Logo";

const meta = preview.meta({
  component: Logo,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

/**
 * One export per component in the design file. No `play` on the variants: if
 * the render breaks, the story fails on its own, and a repeated `toBeVisible`
 * would add noise rather than proof.
 */
export const Desktop = meta.story({
  play: async ({ canvas }) => {
    // The lockup has to expose one accessible name, not read "paintbox" as
    // loose text nor announce the five dots.
    await expect(canvas.getByRole("img", { name: "paintbox" })).toBeVisible();
  },
});

export const Tablet = meta.story({ args: { size: "md" } });

export const Mobile = meta.story({ args: { size: "sm" } });

/** The wordmark is `currentColor`, so the dark theme flips it without a prop. */
export const Dark = meta.story({ globals: { theme: "dark" } });

/**
 * Dots are driven by `--swatch-1…5`, the same variables the live palette will
 * write. Setting them on a wrapper is the whole contract; no prop needed.
 */
export const AlternativePalette = meta.story({
  decorators: [
    (Story) => (
      <div
        style={
          {
            "--swatch-1": "#e8f1f2",
            "--swatch-2": "#a1c6ea",
            "--swatch-3": "#5072a7",
            "--swatch-4": "#2e4a62",
            "--swatch-5": "#14213d",
          } as CSSProperties
        }
      >
        <Story />
      </div>
    ),
  ],
});
