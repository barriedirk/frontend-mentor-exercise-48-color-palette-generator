import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect, waitFor } from "storybook/test";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import type { PaletteModeId } from "../../../lib/paletteModes";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { PaletteTypeMenu } from "./PaletteTypeMenu";
import "./PaletteTypeMenu.stories.css";

const meta = preview.meta({
  component: PaletteTypeMenu,
  tags: ["ai-generated"],
  parameters: {
    layout: "fullscreen",
    // The panel is fixed to the viewport; an inline canvas would let it float
    // over the docs page instead of a phone-sized frame.
    docs: { story: { inline: false, height: "560px" } },
  },
});

const TRIGGER_NAME = "Palette type Analogous";

/**
 * The phone in miniature: a full-height page with the trigger in the bottom
 * controls. The landscape story keeps the trigger top-right, as the design
 * does, so the bottom-left sheet never covers it.
 */
function MenuDemo({
  layout = "column",
  outside = false,
}: {
  layout?: "column" | "landscape";
  outside?: boolean;
}) {
  const [value, setValue] = useState<PaletteModeId>("analogous");
  const [pending, setPending] = useState(false);
  const [outsideClicks, setOutsideClicks] = useState(0);

  return (
    <div
      className="palette-type-menu-demo"
      data-layout={layout}
      data-outside={outside || undefined}
    >
      {outside && (
        <div className="palette-type-menu-demo__top">
          <Button
            variant="primary"
            size="lg"
            icon={<Icon name="generate" />}
            onClick={() => {
              setPending(false);
              setOutsideClicks((count) => count + 1);
            }}
          >
            Outside {outsideClicks}
          </Button>
        </div>
      )}

      <div className="palette-type-menu-demo__controls">
        <PaletteTypeMenu
          modes={PALETTE_MODES}
          value={value}
          pending={pending}
          layout={layout}
          onChange={(id) => {
            setValue(id);
            setPending(true);
          }}
        />
      </div>
    </div>
  );
}

/** At rest the trigger is a closed disclosure; the panel is not in the page. */
export const Closed = meta.story({
  render: () => <MenuDemo />,
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });

    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(trigger).not.toHaveAttribute("data-open");
    await expect(canvas.queryByRole("group", { name: "Palette type" })).toBeNull();
  },
});

/**
 * The portrait sheet: one column of rows, focus on the selected mode, and the
 * trigger wearing its open ring.
 */
export const Column = meta.story({
  render: () => <MenuDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: "Palette type" });
    await expect(group).toBeVisible();
    await expect(group).toHaveAttribute("data-layout", "row");
    await expect(canvas.getAllByRole("radio")).toHaveLength(5);

    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "true"),
    );
    await expect(trigger).toHaveAttribute("data-open", "true");
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Analogous" })).toHaveFocus(),
    );
  },
});

/**
 * The landscape sheet: compact rows, the rail trigger and the panel in the
 * bottom-left, away from the controls column.
 */
export const Landscape = meta.story({
  render: () => <MenuDemo layout="landscape" />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: "Palette type" });
    await expect(group).toHaveAttribute("data-layout", "row-compact");
    await expect(trigger.getBoundingClientRect().width).toBeGreaterThanOrEqual(
      176,
    );

    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Analogous" })).toHaveFocus(),
    );
  },
});

/**
 * A tapped row closes the menu, focus goes back to the trigger, and the trigger
 * shows the new mode waiting for Generate.
 */
export const SelectCloses = meta.story({
  render: () => <MenuDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);

    await canvas.findByRole("group", { name: "Palette type" });
    await userEvent.click(canvas.getByRole("radio", { name: "Triadic" }));

    const waiting = await canvas.findByRole("button", {
      name: "Tap Generate Triadic",
    });
    await waitFor(() =>
      expect(waiting).toHaveAttribute("aria-expanded", "false"),
    );
    await waitFor(() => expect(waiting).toHaveFocus());
  },
});

/**
 * The menu is one radio group: arrows change the selection without closing it,
 * so a keyboard user can read every description before deciding.
 */
export const Keyboard = meta.story({
  render: () => <MenuDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    trigger.focus();
    await userEvent.keyboard("{Enter}");

    await canvas.findByRole("group", { name: "Palette type" });
    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Analogous" })).toHaveFocus(),
    );

    await userEvent.keyboard("{ArrowDown}");

    await waitFor(() =>
      expect(canvas.getByRole("radio", { name: "Complementary" })).toBeChecked(),
    );
    await expect(
      canvas.getByRole("radio", { name: "Complementary" }),
    ).toHaveFocus();
    // The arrow did not choose: the sheet is still open.
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  },
});

/**
 * The sheet does not swallow the page under it: a tap outside still reaches
 * its target, so "Generate" closes the menu and generates in one tap.
 *
 * Under synthetic test events the browser's light dismiss does not run (it
 * needs trusted input), so this proves the click lands; `PlatformClose` covers
 * the state change that light dismiss causes.
 */
export const OutsideClick = meta.story({
  render: () => <MenuDemo outside />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);
    await canvas.findByRole("group", { name: "Palette type" });

    await userEvent.click(canvas.getByRole("button", { name: "Outside 0" }));

    const after = await canvas.findByRole("button", { name: "Outside 1" });
    await expect(after).toBeVisible();
  },
});

/**
 * Escape, a tap outside and `hidePopover()` all close the sheet the same way.
 * This drives that path directly and checks the trigger follows: closed state,
 * focus back on it.
 */
export const PlatformClose = meta.story({
  render: () => <MenuDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: "Palette type" });
    const panel = group.parentElement as HTMLElement;
    panel.hidePopover();

    await waitFor(() =>
      expect(trigger).toHaveAttribute("aria-expanded", "false"),
    );
    await waitFor(() => expect(trigger).toHaveFocus());
  },
});

/** In dark mode the sheet keeps its elevation with the dark surface tokens. */
export const Dark = meta.story({
  globals: { theme: "dark" },
  render: () => <MenuDemo />,
  play: async ({ canvas, userEvent }) => {
    const trigger = canvas.getByRole("button", { name: TRIGGER_NAME });
    await userEvent.click(trigger);

    const group = await canvas.findByRole("group", { name: "Palette type" });
    const panel = group.parentElement;

    await waitFor(() => {
      expect(panel && getComputedStyle(panel).backgroundColor).toBe(
        "rgb(33, 36, 41)",
      );
      expect(panel && getComputedStyle(panel).borderTopColor).toBe(
        "rgb(51, 55, 62)",
      );
    });
  },
});
