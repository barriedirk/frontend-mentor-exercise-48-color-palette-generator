import type { HTMLAttributes } from "react";
import { Icon } from "../../atoms/Icon/Icon";
import "./Toast.css";

/**
 * What the toast reports:
 *
 * - `success` — a check, for any copy that worked.
 * - `failure` — the alert glyph, for a refused copy or Generate with every
 *   colour locked.
 */
export type ToastTone = "success" | "failure";

/**
 * How much room the pill takes, mirroring the design's `Width` variants:
 *
 * - `hug` — as wide as its words plus padding. The desktop default.
 * - `wide` — the design's 313px minimum, used where a hugged pill would land
 *   too close to a well edge. Content that needs more still grows.
 * - `full` — fills its placement, as on tablet and phone where the toast spans
 *   the header. Long messages wrap here.
 */
export type ToastWidth = "hug" | "wide" | "full";

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  /** The sentence to show, e.g. `"Copied #B6363F"`. */
  message: string;
  /** Which icon and urgency the message carries. Defaults to `success`. */
  tone?: ToastTone;
  /** The design's width variant. Defaults to `hug`. */
  width?: ToastWidth;
  /** Whether the pill is on screen. The page owns the 1.6s timer. */
  open?: boolean;
}

/**
 * The result pill: an icon and a short sentence, dark on a white ring.
 *
 * This is the visual half of the toast. The page owns the other half — the
 * single polite live region and the 1.6s hold — because the same region also
 * announces things that are not toasts ("New colours: …"). The pill is
 * therefore `aria-hidden`: it is never read twice, and it must not be
 * discoverable by Tab or by a pointer either. The interaction spec keeps it
 * out of the page's interactive order entirely, so this component has no
 * handlers and `pointer-events: none` in CSS.
 *
 * `open` drives the entrance and exit: 220ms of fade plus an 8px slide down
 * from above. A new message while open changes the text in the same frame and
 * must not restart the animation, so the page keeps `open` true and only
 * swaps `message`; the timer resets on the page.
 *
 * The 2px white ring is drawn outside the frame, as in Figma
 * (`strokeAlign=OUTSIDE`), so it separates the pill from a coloured well
 * without eating into the design's 8/16 padding.
 */
export function Toast({
  message,
  tone = "success",
  width = "hug",
  open = false,
  className,
  ...rest
}: ToastProps) {
  return (
    <div
      {...rest}
      className={className ? `toast ${className}` : "toast"}
      data-tone={tone}
      data-width={width}
      data-open={open || undefined}
      aria-hidden="true"
    >
      <Icon name={tone === "failure" ? "alert" : "check"} />
      <span className="toast__message">{message}</span>
    </div>
  );
}
