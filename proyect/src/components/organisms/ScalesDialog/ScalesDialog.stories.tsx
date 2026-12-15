import preview from "../../../../.storybook/preview";
import { expect, fireEvent, fn } from "storybook/test";
import { scalesFor } from "../../../lib/colorScale";
import { ScalesDialog } from "./ScalesDialog";

const COLORS = ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"];
const SCALES = scalesFor(COLORS);

const meta = preview.meta({
  component: ScalesDialog,
  tags: ["ai-generated"],
  parameters: { layout: "fullscreen" },
  args: {
    colors: COLORS,
    scales: SCALES,
    open: true,
    onClose: fn(),
    onCopy: fn(),
  },
});

/** Eleven rows for the first colour, and five choices in the native select. */
export const Open = meta.story({
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("dialog", { name: "Colour scales" }),
    ).toBeVisible();

    const select = canvas.getByRole("combobox", { name: "Colour" });
    await expect(select).toHaveValue("0");
    await expect(select.querySelectorAll("option")).toHaveLength(5);

    const rows = canvas.getAllByRole("button", { name: /^Copy step / });
    await expect(rows).toHaveLength(11);
    await expect(rows[5]).toHaveAccessibleName(
      `Copy step 500 ${SCALES[0]![500]}`,
    );
  },
});

/** Choosing another colour swaps the eleven rows for that colour's ramp. */
export const SecondColour = meta.story({
  play: async ({ canvas, userEvent }) => {
    const select = canvas.getByRole("combobox", { name: "Colour" });
    await userEvent.selectOptions(select, "1");

    const middle = canvas.getByRole("button", {
      name: `Copy step 500 ${SCALES[1]![500]}`,
    });
    await expect(middle).toBeVisible();
    await expect(
      canvas.queryByRole("button", {
        name: `Copy step 500 ${SCALES[0]![500]}`,
      }),
    ).toBeNull();
  },
});

/** A row click asks the page to copy; the page owns the tick. */
export const CopyStep = meta.story({
  play: async ({ canvas, args, userEvent }) => {
    const row = canvas.getByRole("button", {
      name: `Copy step 700 ${SCALES[0]![700]}`,
    });
    await userEvent.click(row);
    await expect(args.onCopy).toHaveBeenCalledWith(SCALES[0]![700]);
  },
});

/** The page reports which hex it copied, and that row shows the tick. */
export const Copied = meta.story({
  args: { copiedColor: SCALES[0]![200] },
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: `Copy step 200 ${SCALES[0]![200]}`,
    });
    await expect(row).toHaveAttribute("data-copied");
    await expect(row.querySelector('[data-icon="check"]')).not.toBeNull();
  },
});

/**
 * Escape and a backdrop click both reach the dialog as `cancel`/`close`; the
 * component routes them to `onClose`. The browser owns the native gesture, so
 * the story fires the event the dialog would receive.
 */
export const CancelCloses = meta.story({
  play: async ({ canvas, args }) => {
    const dialog = canvas.getByRole("dialog", { name: "Colour scales" });
    await expect(dialog).toBeVisible();
    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));
    await expect(args.onClose).toHaveBeenCalled();
  },
});
