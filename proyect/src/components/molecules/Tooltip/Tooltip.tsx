import { useEffect, useRef, useState } from "react";
import type { HTMLAttributes, ReactNode } from "react";
import "./Tooltip.css";

/**
 * Where the pill sits relative to its trigger:
 *
 * - `bottom` — the default. Undo, Redo and the icon-only Copy palette.
 * - `top` — when the trigger is close to the bottom edge.
 * - `right` / `left` — Dark preview, whose pill sits beside the button.
 */
export type TooltipSide = "bottom" | "top" | "right" | "left";

export interface TooltipProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The words in the pill, e.g. `"Undo"`. */
  label: string;
  /**
   * The keyboard shortcut, shown at 80% opacity, e.g. `"⌘Z"`. Leave it out for
   * actions the design gives no shortcut (Dark preview).
   */
  shortcut?: string;
  /** Which side of the trigger the pill sits on. Defaults to `bottom`. */
  side?: TooltipSide;
  /**
   * Force the pill open (`true`) or closed (`false`). Leave it out to let the
   * pointer and the keyboard own it.
   *
   * `false` also forgets the current interest, so a tooltip told to hide
   * because its menu opened does not pop back the moment that menu closes
   * under the same pointer. It returns on the next hover or focus.
   */
  open?: boolean;
  /** The trigger: one focusable control, usually a `Button`. */
  children: ReactNode;
}

/**
 * How long the pointer or focus must rest before the pill shows or hides.
 * Read from `--motion-fast` so the token stays the single source of truth;
 * with reduced motion the spec asks for no delay at all, and the token does
 * not change, so that case is checked here.
 */
function restDelay(element: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return 0;

  const value = getComputedStyle(element)
    .getPropertyValue("--motion-fast")
    .trim();
  const ms = Number.parseFloat(value);
  if (Number.isNaN(ms)) return 0;

  return value.endsWith("ms") ? ms : ms * 1000;
}

/**
 * A short, visual reminder of what a control does, plus its shortcut.
 *
 * The interaction spec keeps this deliberately less capable than a disclosure:
 * it is never focusable, never clickable and never read out. The trigger's own
 * name already carries the same words, so the pill is `aria-hidden` and
 * `aria-describedby` is pointedly not set; adding one would make a screen
 * reader repeat every button. That is also why the design calls it a visual
 * aid rather than help content.
 *
 * Timing lives in one place: every change of interest schedules the new state
 * after `--motion-fast`, so entering and leaving share the delay and a pointer
 * that crosses the 8px gap into the pill cancels the pending hide. Escape
 * dismisses the pill without moving the pointer or the focus (WCAG 1.4.13)
 * and is swallowed so the page's open menu does not also close.
 *
 * Pointer and keyboard focus are tracked apart. They are two reasons to show
 * the same pill, and losing one must not hide it while the other still holds:
 * with a single flag, passing the mouse over a keyboard-focused button and
 * leaving would blink the tooltip off. Escape latches until both have gone.
 *
 * Touch pointers and disabled triggers never open it. Focus only counts when
 * it is keyboard-visible (`:focus-visible`), so tapping a button on a phone
 * does not leave a pill behind.
 */
export function Tooltip({
  label,
  shortcut,
  side = "bottom",
  open,
  className,
  children,
  ...rest
}: TooltipProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [pointerInside, setPointerInside] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [shown, setShown] = useState(false);

  /* A controlled close also forgets the interest behind it. Without this, the
     Copy palette tooltip would reappear as soon as the menu closed, because
     the pointer never left the button. */
  useEffect(() => {
    if (open !== false) return;
    // Synchronising with a controlled input, not deriving it: the parent's
    // `false` is a fact this component cannot see while rendering.
    // oxlint-disable-next-line react/set-state-in-effect
    setPointerInside(false);
    setKeyboardFocus(false);
    setShown(false);
  }, [open]);

  /* One timer for both directions: open and close wait the same delay, and a
     change of heart during the wait clears the old timer. */
  useEffect(() => {
    if (open !== undefined) return;

    const element = anchor.current;
    if (!element) return;

    const wants = (pointerInside || keyboardFocus) && !dismissed;
    const id = window.setTimeout(() => setShown(wants), restDelay(element));

    return () => window.clearTimeout(id);
  }, [pointerInside, keyboardFocus, dismissed, open]);

  const isOpen = open ?? shown;
  const interest = pointerInside || keyboardFocus;
  const triggerDisabled = () =>
    Boolean(anchor.current?.querySelector(":disabled"));

  return (
    <span
      {...rest}
      ref={anchor}
      className={className ? `tooltip ${className}` : "tooltip"}
      data-side={side}
      data-open={isOpen || undefined}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse" || triggerDisabled()) return;
        setDismissed(false);
        setPointerInside(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        setPointerInside(false);
        // Escape must keep the pill hidden until the other input has gone too.
        if (!keyboardFocus) setDismissed(false);
      }}
      onFocus={(event) => {
        if (!(event.target instanceof HTMLElement)) return;
        if (!event.target.matches(":focus-visible") || triggerDisabled()) return;
        setDismissed(false);
        setKeyboardFocus(true);
      }}
      onBlur={() => {
        setKeyboardFocus(false);
        if (!pointerInside) setDismissed(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !(isOpen || interest)) return;
        event.stopPropagation();
        setDismissed(true);
      }}
    >
      {children}

      {/* Decorative by contract: the trigger already says these words. */}
      <span className="tooltip__bubble" aria-hidden="true">
        <span className="tooltip__label">{label}</span>
        {shortcut && <kbd className="tooltip__shortcut">{shortcut}</kbd>}
      </span>
    </span>
  );
}
