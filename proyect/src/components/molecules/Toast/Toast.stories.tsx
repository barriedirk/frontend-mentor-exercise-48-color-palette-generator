import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import preview from "../../../../.storybook/preview";
import { expect, waitFor } from "storybook/test";
import { Button } from "../../atoms/Button/Button";
import { Toast, type ToastTone } from "./Toast";
import "./Toast.stories.css";

const meta = preview.meta({
  component: Toast,
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

/** A camera-width frame for the full-width states. */
const inColumn = (width: number) => (Story: ComponentType) => (
  <div className="toast-column" style={{ inlineSize: width }}>
    <Story />
  </div>
);

const settle = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/* Web fonts load after the first paint, and the fallback face is wider. Any
   story that measures the sentence has to wait for the real one, or the same
   toast is 164px in the browser and 176px in the test. */
const fontsReady = () => document.fonts.ready;

/**
 * The story stand-in for the page's toast controller: one polite live region,
 * one 1.6s hold, and a new message that swaps the text and restarts the timer.
 * The molecule itself is presentation only.
 */
interface DemoAction {
  label: string;
  message: string;
  tone?: ToastTone;
}

function ToastDemo({ actions }: { actions: DemoAction[] }) {
  const [current, setCurrent] = useState<DemoAction | null>(null);
  const fallback = actions[0]!;

  useEffect(() => {
    if (!current) return;
    const id = window.setTimeout(() => setCurrent(null), 1600);
    return () => window.clearTimeout(id);
  }, [current]);

  return (
    <div className="toast-demo">
      <div className="toast-demo__stage">
        <Toast
          message={current?.message ?? fallback.message}
          tone={current?.tone ?? fallback.tone}
          open={current !== null}
        />
      </div>

      <div className="toast-demo__actions">
        {actions.map((action) => (
          <Button
            key={action.label}
            onClick={() => setCurrent({ ...action })}
          >
            {action.label}
          </Button>
        ))}
      </div>

      <p className="sr-only" role="status">
        {current?.message}
      </p>
    </div>
  );
}

/** The design's 1440 success toast: check, "Copied #B6363F", hugging its text. */
export const Default = meta.story({
  args: { message: "Copied #B6363F", open: true },
  play: async ({ canvas }) => {
    await fontsReady();
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;
    const style = getComputedStyle(toast);

    await expect(toast).toHaveAttribute("aria-hidden", "true");
    await expect(toast).toBeVisible();
    // Never a target: no pointer, and no control inside.
    await expect(style.pointerEvents).toBe("none");
    await expect(canvas.queryByRole("button")).toBeNull();

    await expect(style.paddingTop).toBe("8px");
    await expect(style.paddingBottom).toBe("8px");
    await expect(style.paddingLeft).toBe("16px");
    await expect(style.columnGap).toBe("8px");
    await expect(style.borderRadius).toBe("20px");
    await expect(style.backgroundColor).toBe("rgb(27, 31, 36)");
    await expect(style.color).toBe("rgb(255, 255, 255)");
    await expect(style.fontSize).toBe("14px");
    await expect(style.lineHeight).toBe("20.3px");
    await expect(style.fontWeight).toBe("700");
    // The ring is outside the 40px box, as Figma draws it.
    await expect(style.boxShadow).not.toContain("inset");
    await expect(style.boxShadow).toContain("0px 0px 0px 2px");

    // The agreed normalisation: 8 + 20.3 + 8 = 36.3 becomes a 40px pill.
    await expect(Math.round(toast.getBoundingClientRect().height)).toBe(40);
    await expect(
      Math.abs(toast.getBoundingClientRect().width - 164),
    ).toBeLessThanOrEqual(2);

    const check = toast.querySelector('svg[data-icon="check"]');
    await expect(check).not.toBeNull();
    await expect(check?.getAttribute("aria-hidden")).toBe("true");
  },
});

/** A refused copy: the alert glyph and the longer sentence. */
export const Failure = meta.story({
  args: {
    message: "Couldn't copy #B6363F. Try again.",
    tone: "failure",
    open: true,
  },
  play: async ({ canvas }) => {
    await fontsReady();
    const toast = canvas
      .getByText("Couldn't copy #B6363F. Try again.")
      .closest(".toast")!;

    await expect(
      toast.querySelector('svg[data-icon="alert"]'),
    ).not.toBeNull();
    await expect(
      Math.abs(toast.getBoundingClientRect().width - 273),
    ).toBeLessThanOrEqual(3);
  },
});

/**
 * The design's Wide variant: the same 164px sentence, widened to a 313px
 * minimum so it does not land within 16px of a well edge.
 */
export const Wide = meta.story({
  args: { message: "Copied #B6363F", width: "wide", open: true },
  play: async ({ canvas }) => {
    await fontsReady();
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;

    await expect(Math.round(toast.getBoundingClientRect().width)).toBe(313);
    await expect(getComputedStyle(toast).justifyContent).toBe("center");
  },
});

/** The phone and tablet shape: the pill fills its column, content at the start. */
export const Full = meta.story({
  args: { message: "Copied #B6363F", width: "full", open: true },
  decorators: [inColumn(351)],
  play: async ({ canvas }) => {
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;

    await expect(Math.round(toast.getBoundingClientRect().width)).toBe(351);

    const toastBox = toast.getBoundingClientRect();
    const iconBox = toast.querySelector("svg")!.getBoundingClientRect();
    const messageBox = toast
      .querySelector(".toast__message")!
      .getBoundingClientRect();
    await expect(Math.round(iconBox.left - toastBox.left)).toBe(16);
    await expect(Math.round(messageBox.left - toastBox.left)).toBe(44);
    await expect(Math.round(toastBox.height)).toBe(40);
  },
});

/**
 * A long message wraps inside `full` and the pill grows by whole lines. The
 * agreed rule stops it at 8 + two lines + 8, not the design's 72px one-off.
 */
export const FullTwoLines = meta.story({
  args: {
    message: "All five colours are locked. Unlock one to get new colours.",
    tone: "failure",
    width: "full",
    open: true,
  },
  decorators: [inColumn(351)],
  play: async ({ canvas }) => {
    await fontsReady();
    const toast = canvas
      .getByText(/All five colours are locked/)
      .closest(".toast")!;
    const height = toast.getBoundingClientRect().height;

    // Two 20.3px lines plus 8px padding, not the 72px single instance.
    await expect(height).toBeGreaterThan(52);
    await expect(height).toBeLessThan(62);
  },
});

/** Closed: still in the DOM so the exit can play, but gone from sight and hits. */
export const Hidden = meta.story({
  args: { message: "Copied #B6363F" },
  play: async ({ canvas }) => {
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;
    const style = getComputedStyle(toast);

    await expect(toast).not.toBeVisible();
    await expect(style.visibility).toBe("hidden");
    await expect(style.opacity).toBe("0");
    await expect(style.translate).toContain("-8px");
    await expect(style.pointerEvents).toBe("none");
  },
});

function ToggleDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="toast-demo">
      <div className="toast-demo__stage">
        <Toast message="Copied #B6363F" open={open} />
      </div>
      <Button onClick={() => setOpen((value) => !value)}>
        {open ? "Hide" : "Show"}
      </Button>
    </div>
  );
}

/** The entrance and exit: a 220ms fade plus an 8px slide down from above. */
export const EntersAndLeaves = meta.story({
  render: () => <ToggleDemo />,
  play: async ({ canvas, userEvent }) => {
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;

    await expect(toast).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Show" }));
    await waitFor(() =>
      expect(getComputedStyle(toast).opacity).toBe("1"),
    );
    // Chrome serialises a zero translate as a single value, so check the
    // offset that matters rather than its spelling.
    await expect(getComputedStyle(toast).translate).not.toContain("-8px");

    await userEvent.click(canvas.getByRole("button", { name: "Hide" }));
    await waitFor(() =>
      expect(getComputedStyle(toast).opacity).toBe("0"),
    );
    await expect(getComputedStyle(toast).translate).toContain("-8px");
  },
});

/** The page's 1.6s hold: the toast is gone a moment after it appears. */
export const AutoDismiss = meta.story({
  render: () => (
    <ToastDemo
      actions={[{ label: "Copy hex", message: "Copied #B6363F" }]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const toast = canvas.getByText("Copied #B6363F").closest(".toast")!;
    const status = canvas.getByRole("status");

    await userEvent.click(canvas.getByRole("button", { name: "Copy hex" }));
    await waitFor(() => expect(toast).toHaveAttribute("data-open", "true"));
    await expect(status).toHaveTextContent("Copied #B6363F");

    await settle(1000);
    await expect(toast).toHaveAttribute("data-open", "true");

    await settle(800);
    await expect(toast).not.toHaveAttribute("data-open");
    await expect(status).toBeEmptyDOMElement();
  },
});

/**
 * A new message swaps the text in the same frame and restarts the 1.6s hold;
 * the pill does not fade out and in again.
 */
export const NewMessageRestartsTimer = meta.story({
  render: () => (
    <ToastDemo
      actions={[
        { label: "Copy hex", message: "Copied #B6363F" },
        {
          label: "Copy CSS",
          message: "Copied as CSS variables",
          tone: "success",
        },
      ]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const status = canvas.getByRole("status");
    const toast = status.closest(".toast-demo")!.querySelector(".toast")!;

    await userEvent.click(canvas.getByRole("button", { name: "Copy hex" }));
    await waitFor(() => expect(status).toHaveTextContent("Copied #B6363F"));

    await settle(1000);
    await userEvent.click(canvas.getByRole("button", { name: "Copy CSS" }));

    // The text changes at once, without a new entrance.
    await expect(status).toHaveTextContent("Copied as CSS variables");
    await expect(toast).toHaveAttribute("data-open", "true");

    // 1.8s after the first message, still open: the second click restarted it.
    await settle(800);
    await expect(status).toHaveTextContent("Copied as CSS variables");

    await settle(900);
    await expect(status).toBeEmptyDOMElement();
  },
});

/**
 * The message sheet from the `.fig`: every sentence, its tone and the width
 * the page picks at 1440. The last one is the phone's wrapped message.
 */
export const AllMessages = meta.story({
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="toast-gallery">
      <Toast message="Copied #B6363F" open />
      <Toast
        message="Couldn't copy #B6363F. Try again."
        tone="failure"
        width="wide"
        open
      />
      <Toast
        message="All five colours are locked. Unlock one to get new colours."
        tone="failure"
        open
      />
      <Toast message="Copied as CSS variables" width="wide" open />
      <Toast message="Copied as hex codes" open />
      <Toast message="Copied a link to this palette" width="wide" open />
      <Toast
        message="Couldn't copy the palette. Try again."
        tone="failure"
        width="wide"
        open
      />
      <div className="toast-gallery__phone">
        <Toast
          message="All five colours are locked. Unlock one to get new colours."
          tone="failure"
          width="full"
          open
        />
      </div>
    </div>
  ),
});
