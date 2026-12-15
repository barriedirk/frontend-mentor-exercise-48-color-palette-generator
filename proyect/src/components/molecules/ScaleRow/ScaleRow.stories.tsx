import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { ScaleRow } from "./ScaleRow";

const meta = preview.meta({
  component: ScaleRow,
  tags: ["ai-generated"],
  args: {
    step: 500,
    hex: "#B6363F",
    copied: false,
    onCopy: fn(),
  },
  decorators: [
    (Story) => (
      <ul style={{ maxWidth: 360, padding: 16, margin: 0 }}>
        <Story />
      </ul>
    ),
  ],
});

/** The row is one button, named with both the visible code and step. */
export const Default = meta.story({
  play: async ({ canvas, args, userEvent }) => {
    const row = canvas.getByRole("button", {
      name: "Copy step 500 #B6363F",
    });
    await expect(row).toHaveTextContent("#B6363F");
    await expect(row).toHaveTextContent("500");
    await userEvent.click(row);
    await expect(args.onCopy).toHaveBeenCalledTimes(1);
  },
});

/** A successful copy switches the icon to a check. */
export const Copied = meta.story({
  args: { copied: true },
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Copy step 500 #B6363F",
    });
    await expect(row).toHaveAttribute("data-copied");
    await expect(row.querySelector('[data-icon="check"]')).not.toBeNull();
  },
});

/** The lightest step still shows a readable step number on the chip. */
export const LightStep = meta.story({
  args: { step: 50, hex: "#FCFCFB" },
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Copy step 50 #FCFCFB",
    });
    await expect(row).toBeVisible();
  },
});
