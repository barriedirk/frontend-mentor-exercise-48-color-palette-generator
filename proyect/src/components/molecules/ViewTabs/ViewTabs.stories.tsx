import { useState } from "react";
import type React from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, userEvent as userEventApi } from "storybook/test";
import { ViewTabs, type ViewTabId } from "./ViewTabs";

const meta = preview.meta({
  component: ViewTabs,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: {
    value: "palette",
    onChange: fn(),
  },
});

export const Palette = meta.story({});

export const Preview = meta.story({
  args: { value: "preview" },
});

function KeyboardDemo(args: React.ComponentProps<typeof ViewTabs>) {
  const [value, setValue] = useState<ViewTabId>(args.value);
  return <ViewTabs {...args} value={value} onChange={setValue} />;
}

/**
 * Arrow keys move focus and select the next tab. Only the selected tab stays
 * in the tab order, so the pair is one stop.
 */
export const Keyboard = meta.story({
  render: (args) => <KeyboardDemo {...args} />,
  play: async ({ canvas }) => {
    const palette = canvas.getByRole("tab", { name: "Palette" });
    const previewTab = canvas.getByRole("tab", { name: "Preview" });

    await expect(palette).toHaveAttribute("aria-selected", "true");
    await expect(palette).toHaveAttribute("tabindex", "0");
    await expect(previewTab).toHaveAttribute("tabindex", "-1");
    // The panel is mounted only while selected, so tabs carry no dangling
    // aria-controls; the panel names itself from the tab id instead.
    await expect(palette).not.toHaveAttribute("aria-controls");
    await expect(previewTab).not.toHaveAttribute("aria-controls");

    palette.focus();
    await userEventApi.keyboard("{ArrowRight}");

    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(previewTab).toHaveFocus();
    await expect(palette).toHaveAttribute("aria-selected", "false");
    await expect(palette).toHaveAttribute("tabindex", "-1");

    await userEventApi.keyboard("{ArrowLeft}");
    await expect(palette).toHaveAttribute("aria-selected", "true");
    await expect(palette).toHaveFocus();
  },
});
