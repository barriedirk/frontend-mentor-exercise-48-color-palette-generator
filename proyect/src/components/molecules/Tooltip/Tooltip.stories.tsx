import { useState } from "react";
import preview from "../../../../.storybook/preview";
import { expect, waitFor } from "storybook/test";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Tooltip } from "./Tooltip";
import "./Tooltip.stories.css";

const meta = preview.meta({
  component: Tooltip,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

const undoButton = (
  <Button variant="ghost" icon={<Icon name="undo" />} aria-label="Undo" />
);

const darkPreviewButton = (
  <Button
    variant="ghost"
    icon={<Icon name="moon" />}
    aria-label="Dark preview"
  />
);

/** A test cannot replay the browser's last-input modality; the real selector
 * still runs, but the story has to ask for it. */
const focusVisible = (element: HTMLElement) =>
  element.focus({ focusVisible: true });

/** Touch and disabled checks need a pointer type `userEvent` does not expose. */
const pointerOver = (element: Element, pointerType: string) =>
  element.dispatchEvent(
    new PointerEvent("pointerover", { bubbles: true, pointerType }),
  );

/** Let a delay that should not fire pass, without waiting on an assertion. */
const settle = (ms = 260) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The design's Undo tooltip, forced open for review: "Undo" plus the `⌘Z`
 * shortcut. The pill is decorative, so the button's name stays "Undo" and no
 * description is attached.
 */
export const Default = meta.story({
  args: {
    label: "Undo",
    shortcut: "⌘Z",
    open: true,
    children: undoButton,
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const bubble = canvas.getByText("⌘Z").closest(".tooltip__bubble")!;

    await expect(bubble).toHaveAttribute("aria-hidden", "true");
    await expect(bubble).toBeVisible();
    // The trigger already says "Undo"; the pill is not a description.
    await expect(button).not.toHaveAttribute("aria-describedby");

    const style = getComputedStyle(bubble);
    await expect(style.fontSize).toBe("13px");
    await expect(style.lineHeight).toBe("16.9px");
    await expect(style.fontWeight).toBe("700");
    await expect(style.letterSpacing).toBe("0.26px");
    await expect(style.paddingTop).toBe("4px");
    await expect(style.paddingBottom).toBe("4px");
    await expect(style.paddingLeft).toBe("12px");
    await expect(style.columnGap).toBe("8px");
    await expect(style.borderRadius).toBe("9999px");
    await expect(style.backgroundColor).toBe("rgb(27, 31, 36)");
    await expect(style.color).toBe("rgb(255, 255, 255)");
    // The 2px white ring sits outside the box, as Figma draws it, so it does
    // not eat into the design's padding.
    await expect(style.boxShadow).not.toContain("inset");
    await expect(style.boxShadow).toContain("0px 0px 0px 2px");

    // 4 + 16.9 + 4, with the ring outside.
    await expect(Math.round(bubble.getBoundingClientRect().height)).toBe(25);
    await expect(getComputedStyle(canvas.getByText("⌘Z")).opacity).toBe("0.8");
  },
});

/** Dark preview has no shortcut, so the pill is the label alone. */
export const WithoutShortcut = meta.story({
  args: {
    label: "Dark preview",
    open: true,
    children: darkPreviewButton,
  },
  play: async ({ canvas }) => {
    const bubble = canvas
      .getByText("Dark preview")
      .closest(".tooltip__bubble")!;

    await expect(bubble).toBeVisible();
    await expect(bubble.querySelector("kbd")).toBeNull();
    await expect(bubble).toHaveTextContent("Dark preview");
  },
});

/**
 * The Dark preview pill sits to the right of its button, centred vertically,
 * with the same 8px gap the design uses below Undo.
 */
export const SideRight = meta.story({
  args: {
    label: "Dark preview",
    side: "right",
    open: true,
    children: darkPreviewButton,
  },
  play: async ({ canvas }) => {
    const bubble = canvas
      .getByText("Dark preview")
      .closest(".tooltip__bubble") as HTMLElement;
    const anchor = bubble.closest(".tooltip") as HTMLElement;
    const pill = bubble.getBoundingClientRect();
    const trigger = anchor.getBoundingClientRect();

    await expect(Math.round(pill.left - trigger.right)).toBe(8);
    await expect(
      Math.round(
        pill.top + pill.height / 2 - (trigger.top + trigger.height / 2),
      ),
    ).toBe(0);
  },
});

/**
 * Resting on the trigger for `--motion-fast` shows the pill; leaving starts
 * the same delay and hides it again. The assertion right after hover also
 * proves the delay exists: without it the pill would already be open.
 */
export const HoverShows = meta.story({
  args: { label: "Undo", shortcut: "⌘Z", children: undoButton },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;

    await expect(anchor).not.toHaveAttribute("data-open");

    await userEvent.hover(button);
    await expect(anchor).not.toHaveAttribute("data-open");
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.unhover(button);
    await waitFor(() => expect(anchor).not.toHaveAttribute("data-open"));
  },
});

/**
 * WCAG 1.4.13's "hoverable": the pointer can cross the 8px gap into the pill
 * without the pill disappearing, because the pill belongs to the same anchor.
 */
export const StaysOpenWhileHovered = meta.story({
  args: { label: "Undo", shortcut: "⌘Z", children: undoButton },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;
    const bubble = canvas.getByText("⌘Z").closest(".tooltip__bubble")!;

    await userEvent.hover(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.hover(bubble);
    await settle(300);
    await expect(anchor).toHaveAttribute("data-open", "true");
  },
});

/**
 * A keyboard user who also passes the mouse over the button keeps the pill
 * when the pointer leaves: the focus is still there. This is why the pointer
 * and the focus are tracked apart.
 */
export const FocusOutlivesThePointer = meta.story({
  args: { label: "Undo", shortcut: "⌘Z", children: undoButton },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;

    focusVisible(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.hover(button);
    await userEvent.unhover(button);
    await settle(300);

    await expect(button).toHaveFocus();
    await expect(anchor).toHaveAttribute("data-open", "true");
  },
});

/**
 * Keyboard focus counts; Escape dismisses the pill without moving focus, and
 * it stays dismissed until focus leaves and comes back.
 */export const FocusShowsAndEscapeDismisses = meta.story({
  args: { label: "Undo", shortcut: "⌘Z", children: undoButton },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;

    focusVisible(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(anchor).not.toHaveAttribute("data-open"));
    // Focus never moved, so the pill must not come back on its own.
    await expect(button).toHaveFocus();
    await settle();
    await expect(anchor).not.toHaveAttribute("data-open");

    button.blur();
    focusVisible(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));
  },
});

/**
 * Near a viewport edge the pill is pulled back inside by up to an 8px margin,
 * whether it hangs past the left or the right edge. The triggers are pinned to
 * each edge here, so the story holds at any viewport width.
 */
export const NearViewportEdge = meta.story({
  render: () => (
    <div style={{ position: "fixed", inset: 0 }}>
      <div style={{ position: "absolute", left: 0, top: "50%" }}>
        <Tooltip label="Left edge" open>
          <Button
            variant="ghost"
            icon={<Icon name="undo" />}
            aria-label="Left edge"
          />
        </Tooltip>
      </div>
      <div style={{ position: "absolute", right: 0, top: "50%" }}>
        <Tooltip label="Right edge" open>
          <Button
            variant="ghost"
            icon={<Icon name="undo" />}
            aria-label="Right edge"
          />
        </Tooltip>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    for (const name of ["Left edge", "Right edge"]) {
      const bubble = canvas
        .getByText(name)
        .closest(".tooltip__bubble") as HTMLElement;
      await waitFor(() => {
        const rect = bubble.getBoundingClientRect();
        expect(rect.left).toBeGreaterThanOrEqual(8);
        expect(rect.right).toBeLessThanOrEqual(window.innerWidth - 8);
      });
    }
  },
});

/** A finger never opens it: the pointer type has to be a mouse. */
export const TouchIgnored = meta.story({
  args: { label: "Undo", shortcut: "⌘Z", children: undoButton },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;

    pointerOver(button, "touch");
    await settle();
    await expect(anchor).not.toHaveAttribute("data-open");
  },
});

/** A disabled trigger has no tooltip, as the interaction spec says. */
export const DisabledTrigger = meta.story({
  args: {
    label: "Undo",
    shortcut: "⌘Z",
    children: (
      <Button
        variant="ghost"
        icon={<Icon name="undo" />}
        aria-label="Undo"
        disabled
      />
    ),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Undo" });
    const anchor = button.closest(".tooltip")!;

    await expect(button).toBeDisabled();
    pointerOver(button, "mouse");
    await settle();
    await expect(anchor).not.toHaveAttribute("data-open");
  },
});

/* The Copy palette button with its menu open: the page forces the tooltip
   closed, and it must not pop back when the menu closes under the pointer. */
function MenuOpenDemo() {
  const [openMenu, setOpenMenu] = useState(false);

  return (
    <Tooltip
      label="Copy palette"
      open={openMenu ? false : undefined}
      className="tooltip-demo"
    >
      <Button
        variant="ghost"
        icon={<Icon name="copy-all" />}
        aria-label="Copy palette"
        aria-expanded={openMenu}
        onClick={() => setOpenMenu((open) => !open)}
      />
      {openMenu && (
        <span className="tooltip-demo__menu" aria-hidden="true">
          Copy palette menu
        </span>
      )}
    </Tooltip>
  );
}

/**
 * The interaction spec hides this tooltip while its menu is open. Closing the
 * menu under the same pointer does not bring it back; a fresh hover does.
 */
export const HiddenWhileMenuOpen = meta.story({
  render: () => <MenuOpenDemo />,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole("button", { name: "Copy palette" });
    const anchor = button.closest(".tooltip")!;

    await userEvent.hover(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));

    await userEvent.click(button);
    await expect(anchor).not.toHaveAttribute("data-open");
    await expect(button).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(button);
    await expect(button).toHaveAttribute("aria-expanded", "false");
    await settle();
    await expect(anchor).not.toHaveAttribute("data-open");

    await userEvent.unhover(button);
    await userEvent.hover(button);
    await waitFor(() => expect(anchor).toHaveAttribute("data-open", "true"));
  },
});

/** A review board: each side of the trigger, with the 8px gap drawn. */
export const AllSides = meta.story({
  render: () => (
    <div className="tooltip-gallery">
      {(["top", "bottom", "left", "right"] as const).map((side) => (
        <Tooltip key={side} label={side} side={side} open>
          <Button
            variant="ghost"
            icon={<Icon name="undo" />}
            aria-label={`Trigger, ${side}`}
          />
        </Tooltip>
      ))}
    </div>
  ),
});
