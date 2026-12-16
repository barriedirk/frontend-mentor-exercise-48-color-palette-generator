import { useEffect, useRef } from "react";
import type { SyntheticEvent } from "react";

export interface UseModalDialogOptions {
  /** Whether the dialog should be in the top layer. */
  open: boolean;
  /** Called for every dismissal path: Escape, a backdrop click or `close()`. */
  onClose: () => void;
}

/**
 * Whether the browser implements the `closedby` attribute. Chrome and Firefox
 * do; Safari does not yet, so a backdrop click there needs a listener.
 *
 * Read once at module scope: the prototype does not change while the app runs,
 * and `HTMLDialogElement` is missing under SSR/test environments without a DOM.
 */
const supportsClosedBy =
  typeof HTMLDialogElement !== "undefined" &&
  "closedBy" in HTMLDialogElement.prototype;

/**
 * Drive a native modal `<dialog>` from React state.
 *
 * Returns the ref and the attributes every dialog in the app shares
 * (`closedby="any"` plus the `cancel`/`close` wiring), so the three dialogs
 * cannot drift apart. Escape is intercepted with `preventDefault` because the
 * parent owns `open`: the dialog closes when the state says so, not behind its
 * back.
 *
 * Scrolling under a modal is handled in CSS (`overscroll-behavior` on
 * `dialog:modal` and `dialog::backdrop`), not by locking `body` overflow.
 *
 * Safari has no `closedby`, so while that is true a click on the backdrop
 * calls `close()` itself. The coordinates distinguish the backdrop from the
 * dialog's own box: both arrive with the dialog as `event.target`.
 */
export function useModalDialog({ open, onClose }: UseModalDialogOptions) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || supportsClosedBy) return;

    const handleClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const insideDialog =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!insideDialog) dialog.close();
    };

    dialog.addEventListener("click", handleClick);
    return () => dialog.removeEventListener("click", handleClick);
  }, []);

  return {
    dialogRef,
    dialogProps: {
      closedby: "any",
      onCancel: (event: SyntheticEvent<HTMLDialogElement>) => {
        // The parent closes the dialog through `open`; keep the native close
        // from firing a second, untracked dismissal.
        event.preventDefault();
        onClose();
      },
      onClose,
    },
  } as const;
}
