import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, MouseEvent } from "react";
import type { PaletteMode, PaletteModeId } from "../../../lib/paletteModes";
import {
  PaletteTypeButton,
  type PaletteTypeButtonLayout,
} from "../../molecules/PaletteTypeButton/PaletteTypeButton";
import { PaletteTypePicker } from "../PaletteTypePicker/PaletteTypePicker";
import "./PaletteTypeMenu.css";

/** The two shapes of the `Palette type menu` component set. */
export type PaletteTypeMenuLayout = "column" | "landscape";

export interface PaletteTypeMenuProps {
  modes: readonly PaletteMode[];
  value: PaletteModeId;
  onChange: (id: PaletteModeId) => void;
  /** A mode was picked and the palette has not been poured yet. */
  pending?: boolean;
  /** `column` on a portrait phone, `landscape` on a landscape one. */
  layout?: PaletteTypeMenuLayout;
  /** The trigger width; defaults to the design's width for the layout. */
  triggerLayout?: PaletteTypeButtonLayout;
}

/** Keys that move a radio group and therefore also fire a click on the radio. */
const ARROW_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "Home",
  "End",
]);

/**
 * The phone palette-type menu: a trigger and the five modes as a native
 * popover.
 *
 * The trigger is a disclosure and the panel is a `popover="auto"`, so the top
 * layer, light dismiss, Escape and the tap-outside-reaches-the-target rule come
 * from the browser. The panel contains a real radio group: one tab stop, arrow
 * keys and "checked" are the browser's job, not a second keyboard system.
 *
 * Opening moves focus to the selected row, as the interaction spec asks.
 * Pointer, Enter/Space and screen-reader activation close the menu and return
 * focus to the trigger; an arrow key only changes the selection, so keyboard
 * users can look at every mode before they decide.
 */
export function PaletteTypeMenu({
  modes,
  value,
  onChange,
  pending = false,
  layout = "column",
  triggerLayout = layout === "landscape" ? "rail" : "default",
}: PaletteTypeMenuProps) {
  const id = useId();
  const slug = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const menuId = `palette-type-menu-${slug}`;
  const triggerId = `${menuId}-trigger`;
  const anchorName = `--palette-type-menu-${slug}`;

  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const arrowNavigation = useRef(false);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    // Anchor positioning arrived after the Popover API. Without it the panel
    // still has to sit above its trigger, so measure the one thing CSS cannot:
    // the trigger's distance from the bottom of the viewport.
    const placeWithoutAnchor = () => {
      if (CSS.supports("inset-block-end", "anchor(top)")) return;

      const trigger = document.getElementById(triggerId);
      if (!trigger) return;

      const gap =
        Number.parseFloat(
          getComputedStyle(trigger).getPropertyValue("--spacing-100"),
        ) || 8;

      panel.style.setProperty(
        "--palette-type-menu-bottom",
        `${window.innerHeight - trigger.getBoundingClientRect().top + gap}px`,
      );
    };

    const handleBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === "open") placeWithoutAnchor();
    };

    const handleToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      setOpen(isOpen);

      if (!isOpen) return;

      panel
        .querySelector<HTMLInputElement>("input[type='radio']:checked")
        ?.focus();
    };

    const handleResize = () => {
      if (panel.matches(":popover-open")) placeWithoutAnchor();
    };

    panel.addEventListener("beforetoggle", handleBeforeToggle);
    panel.addEventListener("toggle", handleToggle);
    window.addEventListener("resize", handleResize);

    return () => {
      panel.removeEventListener("beforetoggle", handleBeforeToggle);
      panel.removeEventListener("toggle", handleToggle);
      window.removeEventListener("resize", handleResize);
    };
  }, [triggerId]);

  const closeMenu = () => {
    // Put focus back before the row is hidden, so the browser never has to
    // restore focus to something that is no longer rendered.
    document.getElementById(triggerId)?.focus({ preventScroll: true });
    panelRef.current?.hidePopover();
  };

  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLInputElement) || target.type !== "radio") {
      return;
    }

    // An arrow key selects the next radio and fires a click with detail 0;
    // that is not a choice yet. A pointer, Enter/Space or a screen reader
    // activation closes the menu, as the design asks for a tapped row.
    if (arrowNavigation.current) {
      arrowNavigation.current = false;
      return;
    }

    closeMenu();
  };

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    arrowNavigation.current = ARROW_KEYS.has(event.key);
  };

  const selectedMode = modes.find((mode) => mode.id === value) ?? modes[0];
  if (!selectedMode) return null;

  return (
    <div
      className="palette-type-menu"
      data-layout={layout}
      style={{ "--palette-type-menu-anchor": anchorName } as CSSProperties}
    >
      <PaletteTypeButton
        id={triggerId}
        className="palette-type-menu__trigger"
        mode={selectedMode}
        layout={triggerLayout}
        pending={pending}
        aria-expanded={open}
        aria-controls={menuId}
        popoverTarget={menuId}
      />

      <div
        id={menuId}
        ref={panelRef}
        className="palette-type-menu__panel"
        popover="auto"
        onClick={handlePanelClick}
        onKeyDown={handlePanelKeyDown}
        onPointerDown={() => {
          arrowNavigation.current = false;
        }}
      >
        <PaletteTypePicker
          modes={modes}
          value={value}
          onChange={onChange}
          layout={layout === "landscape" ? "row-compact" : "row"}
        />
      </div>
    </div>
  );
}
