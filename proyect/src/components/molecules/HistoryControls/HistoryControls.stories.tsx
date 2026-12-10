import preview from "../../../../.storybook/preview";
import { expect, fn, waitFor } from "storybook/test";
import { HistoryControls } from "./HistoryControls";

const meta = preview.meta({
  component: HistoryControls,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
  args: {
    canUndo: true,
    canRedo: false,
    onUndo: fn(),
    onRedo: fn(),
  },
});

/** The start state: nothing to undo or redo. Disabled controls drop out of
 * the tab order and show no tooltip. */
export const NothingToUndo = meta.story({
  args: { canUndo: false, canRedo: false },
  play: async ({ canvas, userEvent }) => {
    const undo = canvas.getByRole("button", { name: "Undo" });
    const redo = canvas.getByRole("button", { name: "Redo" });

    await expect(undo).toBeDisabled();
    await expect(redo).toBeDisabled();
    await expect(undo).toHaveAttribute("aria-keyshortcuts", "Meta+Z Control+Z");

    const anchor = undo.closest(".tooltip")!;
    await userEvent.hover(undo);
    await new Promise((resolve) => setTimeout(resolve, 260));
    await expect(anchor).not.toHaveAttribute("data-open");
  },
});

export const CanUndo = meta.story({
  play: async ({ canvas, userEvent, args }) => {
    const undo = canvas.getByRole("button", { name: "Undo" });
    await userEvent.click(undo);
    await expect(args.onUndo).toHaveBeenCalledTimes(1);

    const anchor = undo.closest(".tooltip")!;
    await userEvent.hover(undo);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));
    await expect(canvas.getByText("Undo", { selector: ".tooltip__label" })).toBeInTheDocument();
    await expect(canvas.getByText("⌘Z")).toBeInTheDocument();
  },
});

export const BothEnabled = meta.story({
  args: { canUndo: true, canRedo: true },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeEnabled();
    await expect(canvas.getByRole("button", { name: "Redo" })).toBeEnabled();
  },
});
