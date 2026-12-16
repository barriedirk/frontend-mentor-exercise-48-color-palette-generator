import { useEffect, useId, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { copyText } from "../../../lib/clipboard";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { CopyOption } from "../../molecules/CopyOption/CopyOption";
import { Tooltip } from "../../molecules/Tooltip/Tooltip";
import "./CopyPaletteMenu.css";

/** The three clipboard payloads the design offers. */
export type CopyPaletteOptionId =
  | "variables"
  | "hex"
  | "link"
  | "scales"
  | "tailwind";

export interface CopyPaletteOption {
  id: CopyPaletteOptionId;
  /** The visible title, e.g. "CSS variables". */
  format: string;
  /** A short sample of what lands on the clipboard. */
  preview: string;
  /**
   * The full text the copy sends. It can be longer than the preview, which is
   * a one-line sample: the link preview describes the payload instead of
   * showing the URL.
   */
  payload: string;
}

/** Tooltip content for the icon-only trigger. */
export interface CopyPaletteMenuTooltip {
  label: string;
  shortcut?: string;
  side?: "bottom" | "top" | "left" | "right";
}

/**
 * The three shapes of the `Copy palette menu` component set:
 *
 * - `menu`      — desktop: a 272 × 254 dropdown, 69px rows, radius 20.
 * - `sheet`     — phone/tablet: 359 wide, 295 tall, 80px rows, radius 16.
 * - `landscape` — a wide phone: 459 × 295 in the bottom-left corner.
 */
export type CopyPaletteMenuLayout = "menu" | "sheet" | "landscape";

export interface CopyPaletteMenuActionContext {
  close: () => void;
  /** Show a transient confirmation message in the menu feedback region. */
  announce: (message: string) => void;
}

export interface CopyPaletteMenuProps {
  options: readonly CopyPaletteOption[];
  layout?: CopyPaletteMenuLayout;
  /** Visual tooltip for the icon-only trigger. Ignored when `layout` is `menu`. */
  triggerTooltip?: CopyPaletteMenuTooltip;
  /**
   * Extra rows rendered after the copy options (e.g. export/import). They
   * receive helpers to close the menu or announce a result.
   */
  actions?: (context: CopyPaletteMenuActionContext) => ReactNode;
  /**
   * The clipboard writer. Defaults to `copyText` in `lib/clipboard`. The page
   * replaces it when it needs to build the payload at the moment of the copy
   * (for example, a link that tracks the current palette).
   */
  copy?: (text: string) => Promise<boolean>;
  /**
   * Called after the clipboard answer, with the option and whether it worked.
   * The menu handles its own tick; the page uses this for the toast and for
   * announcing the result in a live region.
   */
  onCopyResult?: (option: CopyPaletteOption, ok: boolean) => void;
}

/** How long the tick stays visible before the menu closes itself. */
const CLOSE_DELAY = 600;

/**
 * The Copy palette menu: the header's disclosure and the ways to copy the
 * palette, from the five colours to their tint and shade scales.
 *
 * The trigger is the shared `Button` and the panel a native `popover="auto"`,
 * so the top layer, light dismiss, Escape and the focus return are the
 * browser's. Opening moves focus to the first option, as the interaction spec
 * asks; Tab walks the three, and closing puts focus back on Copy palette.
 *
 * A choice copies through `copy` and, when the clipboard accepts it, ticks the
 * row and closes after 600ms so the tick can be seen. A refusal leaves the
 * menu open and the row unticked: the page's toast is the only thing that may
 * say what happened.
 */
export function CopyPaletteMenu({
  options,
  layout = "sheet",
  triggerTooltip,
  actions,
  copy = copyText,
  onCopyResult,
}: CopyPaletteMenuProps) {
  const id = useId();
  const slug = id.replace(/[^a-zA-Z0-9_-]/g, "");
  const menuId = `copy-palette-menu-${slug}`;
  const triggerId = `${menuId}-trigger`;
  const headingId = `${menuId}-heading`;
  const anchorName = `--copy-palette-menu-${slug}`;

  const [open, setOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<CopyPaletteOptionId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const panelRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const copying = useRef(false);

  const cancelClose = () => {
    if (closeTimer.current !== undefined) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = undefined;
    }
  };

  const announce = (message: string) => {
    setAnnouncement(message);
    window.setTimeout(() => setAnnouncement(""), 1600);
  };

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    // The panel hangs below and to the right of the trigger. CSS anchor
    // positioning does that in one rule; where it is missing, the trigger's
    // box is the only source for the two distances.
    const placeWithoutAnchor = () => {
      if (CSS.supports("inset-block-start", "anchor(bottom)")) return;

      const trigger = document.getElementById(triggerId);
      if (!trigger) return;

      const styles = getComputedStyle(trigger);
      const gap =
        Number.parseFloat(styles.getPropertyValue("--spacing-100")) || 8;
      const overhang =
        Number.parseFloat(styles.getPropertyValue("--spacing-050")) || 4;
      const rect = trigger.getBoundingClientRect();

      panel.style.setProperty(
        "--copy-palette-menu-top",
        `${rect.bottom + gap}px`,
      );
      panel.style.setProperty(
        "--copy-palette-menu-right",
        `${window.innerWidth - rect.right - overhang}px`,
      );
    };

    const handleBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === "open") placeWithoutAnchor();
    };

    const handleToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      setOpen(isOpen);

      if (!isOpen) {
        cancelClose();
        setCopiedId(null);
        return;
      }

      panel.querySelector<HTMLButtonElement>(".copy-option")?.focus();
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
      cancelClose();
    };
  }, [triggerId]);

  const closeMenu = () => {
    cancelClose();
    // Focus first, then hide: the browser never restores focus to a row that
    // has just been removed from the top layer.
    document.getElementById(triggerId)?.focus({ preventScroll: true });
    panelRef.current?.hidePopover();
  };

  const handleCopy = async (option: CopyPaletteOption) => {
    if (copying.current || copiedId) return;

    copying.current = true;
    let ok = false;

    try {
      ok = await copy(option.payload);
    } catch {
      // A replaced `copy` may throw instead of resolving false; the menu
      // treats both as a refusal and leaves the tick off.
      ok = false;
    } finally {
      copying.current = false;
    }

    onCopyResult?.(option, ok);

    if (!ok || !panelRef.current?.matches(":popover-open")) return;

    setCopiedId(option.id);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = undefined;
      closeMenu();
    }, CLOSE_DELAY);
  };

  // Only the desktop frame has room for the label; the sheet and landscape
  // triggers are the 40px icon, named by `aria-label`.
  const labelled = layout === "menu";

  const trigger = (
    <Button
      id={triggerId}
      className="copy-palette-menu__trigger"
      variant="ghost"
      icon={<Icon name="copy-all" />}
      aria-label={labelled ? undefined : "Copy palette"}
      aria-expanded={open}
      aria-controls={menuId}
      popoverTarget={menuId}
    >
      {labelled ? "Copy palette" : null}
    </Button>
  );

  return (
    <div
      className="copy-palette-menu"
      data-layout={layout}
      style={{ "--copy-palette-menu-anchor": anchorName } as CSSProperties}
    >
      {!labelled && triggerTooltip ? (
        <Tooltip
          label={triggerTooltip.label}
          shortcut={triggerTooltip.shortcut}
          side={triggerTooltip.side}
          open={open ? false : undefined}
        >
          {trigger}
        </Tooltip>
      ) : (
        trigger
      )}

      <div
        id={menuId}
        ref={panelRef}
        className="copy-palette-menu__panel"
        popover="auto"
        role="group"
        aria-labelledby={headingId}
      >
        <p id={headingId} className="copy-palette-menu__heading">
          Copy all five colours as
        </p>

        {options.map((option) => (
          <CopyOption
            key={option.id}
            format={option.format}
            preview={option.preview}
            copied={copiedId === option.id}
            onClick={() => {
              void handleCopy(option);
            }}
          />
        ))}
        {/* closeMenu only reads the ref when the callback runs, not here. */}
        {/* oxlint-disable-next-line react/refs */}
        {actions?.({ close: closeMenu, announce })}
        <p className="copy-palette-menu__feedback" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
      </div>
    </div>
  );
}
