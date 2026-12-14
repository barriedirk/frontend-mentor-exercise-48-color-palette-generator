import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, fn, userEvent } from "storybook/test";
import { RoleLabel } from "./RoleLabel";
import "./RoleLabel.stories.css";

/**
 * The design's cells are the strip's: 259.2, 131.2 and 63.8 wide. The label
 * queries its own width, so the frame is the only thing a story sets.
 */
const frame = (size: string) => (Story: ComponentType) => (
  <div className={`role-label-demo role-label-demo--${size}`}>
    <Story />
  </div>
);

const meta = preview.meta({
  component: RoleLabel,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: { label: "Page", hex: "EEE8DF" },
});

/**
 * The desktop strip: the code is on the colour above, so the row is the name
 * alone, muted and inset 8px as in the design.
 */
export const Desktop = meta.story({
  decorators: [frame("desktop")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const name = canvas.getByText("Page");
    const root = name.closest(".role-label")!;
    const content = root.querySelector(".role-label__content")!;

    await expect(Math.round(root.getBoundingClientRect().width)).toBe(259);
    await expect(getComputedStyle(content).paddingInlineStart).toBe("8px");
    await expect(
      name.getBoundingClientRect().left - content.getBoundingClientRect().left,
    ).toBe(8);
    await expect(getComputedStyle(name).color).toBe("rgb(84, 91, 99)");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
});

/**
 * The tablet strip: the swatch has only its lock circle, so the code moves
 * here. The pair is centred as one group, and the code is a real copy button.
 */
export const Tablet = meta.story({
  decorators: [frame("tablet")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const code = canvas.getByRole("button", { name: "Copy #EEE8DF" });
    const name = canvas.getByText("Page");
    const root = code.closest(".role-label")!;
    const content = root.querySelector(".role-label__content")!;

    await expect(Math.round(root.getBoundingClientRect().width)).toBe(131);
    await expect(code.getBoundingClientRect().height).toBe(24);
    await expect(getComputedStyle(content).justifyContent).toBe("center");
    await expect(getComputedStyle(name).color).toBe("rgb(84, 91, 99)");

    // Centred as a pair: the space left of the name equals the space right of
    // the code, as Figma centres its 89px instance in the 131px cell.
    const box = root.getBoundingClientRect();
    const left = name.getBoundingClientRect().left - box.left;
    const right = box.right - code.getBoundingClientRect().right;
    await expect(Math.abs(left - right)).toBeLessThanOrEqual(1);
  },
});

/**
 * The phone strip: 63.8px leaves no room for a code, so only the centred name
 * remains, in the page's ink instead of the muted one. Figma does the same;
 * the Palette tab still carries the code and the lock still names its hex.
 */
export const Phone = meta.story({
  decorators: [frame("phone")],
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const name = canvas.getByText("Page");
    const root = name.closest(".role-label")!;
    const content = root.querySelector(".role-label__content")!;

    await expect(Math.round(root.getBoundingClientRect().width)).toBe(64);
    await expect(canvas.queryByRole("button")).toBeNull();
    await expect(getComputedStyle(content).paddingInlineStart).toBe("0px");
    await expect(getComputedStyle(content).justifyContent).toBe("center");
    await expect(getComputedStyle(name).color).toBe("rgb(27, 31, 36)");
  },
});

/** The label reports the copy; the page owns the clipboard and the toast. */
export const Copy = meta.story({
  args: { onCopy: fn() },
  decorators: [frame("tablet")],
  play: async ({ canvas, args }) => {
    const code = canvas.getByRole("button", { name: "Copy #EEE8DF" });

    await userEvent.click(code);
    await expect(args.onCopy).toHaveBeenCalledTimes(1);
  },
});

/**
 * The full tablet row at 704px: five 131px cells, each with its own copy
 * button. This is the composition `AppPage` mounts under the Preview strip.
 */
export const Row = meta.story({
  render: (args) => {
    const cells = [
      ["Page", "EEE8DF"],
      ["Cards", "D8A38C"],
      ["Buttons", "B6363F"],
      ["Footer", "87294D"],
      ["Text", "551B45"],
    ] as const;

    return (
      <div className="role-label-row">
        {cells.map(([label, hex]) => (
          <RoleLabel key={label} {...args} label={label} hex={hex} />
        ))}
      </div>
    );
  },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("button")).toHaveLength(5);
    await expect(
      canvas.getByRole("button", { name: "Copy #551B45" }),
    ).toBeVisible();
  },
});
