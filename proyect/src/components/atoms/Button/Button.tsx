import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./Button.css";

/**
 * The three skins the design system uses for a button:
 *
 * - `ghost` — header actions (Undo, Redo, theme, Copy palette). Hover fills.
 * - `tab`   — the Palette / Preview switcher. Hover outlines instead of filling,
 *             because a tab is one of a set and a fill would read as selected.
 * - `primary` — Generate. Inverted fill and an ink ring on hover/press.
 */
export type ButtonVariant = "primary" | "ghost" | "tab";

/**
 * - `sm` — compact tab: 12px inline padding instead of 16.
 * - `md` — the default for every variant.
 * - `lg` — wide primary: 32px inline padding, room for the shortcut chip.
 */
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /**
   * Icon slot. The atom does not import `Icon`; pass one in so the two stay
   * decoupled: `<Button icon={<Icon name="undo" />} aria-label="Undo" />`.
   *
   * With no children the button becomes a 40 × 40 square, so an icon-only
   * button must always carry an `aria-label`.
   */
  icon?: ReactNode;
  /**
   * Shortcut shown in a `<kbd>` chip on a primary button (the design uses
   * `"Space"` on the large Generate). The chip is `aria-hidden`; the button
   * gets `aria-keyshortcuts` instead, so a screen reader hears the action once.
   */
  shortcut?: string;
}

/** ARIA booleans arrive as `true` or `"true"`, depending on the caller. */
function isOn(value: boolean | "true" | "false" | "mixed" | undefined) {
  return value === true || value === "true";
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "ghost",
    size = "md",
    icon,
    shortcut,
    className,
    children,
    ...rest
  },
  ref,
) {
  /**
   * The "on" skin follows the semantics instead of a second prop: a toggle is
   * on when `aria-pressed` says so, a tab when `aria-selected` does and a
   * disclosure when `aria-expanded` does, so the picture and what a screen
   * reader announces cannot drift apart.
   */
  const active =
    isOn(rest["aria-pressed"]) ||
    isOn(rest["aria-selected"]) ||
    isOn(rest["aria-expanded"]);
  const iconOnly = icon != null && (children == null || children === false);

  return (
    <button
      ref={ref}
      type="button"
      {...rest}
      aria-keyshortcuts={rest["aria-keyshortcuts"] ?? shortcut}
      className={className ? `button ${className}` : "button"}
      data-variant={variant}
      data-size={size}
      data-icon-only={iconOnly || undefined}
      data-active={active || undefined}
    >
      {icon}

      {shortcut ? (
        <span className="button__text">
          {children}
          {/* Decorative: the button itself announces the shortcut. */}
          <kbd className="button__shortcut" aria-hidden="true">
            {shortcut}
          </kbd>
        </span>
      ) : (
        children
      )}
    </button>
  );
});
