import { useId, useState } from "react";
import { Button } from "../../atoms/Button/Button";
import { ColorInput } from "../../atoms/ColorInput/ColorInput";
import { useModalDialog } from "../../../lib/modalDialog";
import "./EditColorDialog.css";

export interface EditColorDialogProps {
  /** 1-based color number for the label. */
  colorNumber: number;
  /** Current hex color as #RRGGBB. */
  hex: string;
  open: boolean;
  onClose: () => void;
  /** Called with the chosen #RRGGBB when the user confirms. */
  onSave: (hex: string) => void;
}

function normalizeHex(value: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(value.trim());
  return m && m[1] ? `#${m[1].toUpperCase()}` : "#000000";
}

/**
 * The colour editor: a native modal `<dialog>` with a real `<form>`, the
 * platform colour picker and a Save/Cancel pair.
 *
 * Dismissal is the same as the other dialogs: Escape, the Close/Cancel button
 * and a backdrop click all call `onClose`, and the draft is discarded on every
 * path because it only reaches the palette through Save. The live value is an
 * `<output>` pointing at the picker, so its changes are announced as the result
 * of the form control rather than as a generic live region.
 */
export function EditColorDialog({
  colorNumber,
  hex,
  open,
  onClose,
  onSave,
}: EditColorDialogProps) {
  const titleId = useId();
  const inputId = useId();
  /** `null` means "not edited yet": show the palette's current value. */
  const [draft, setDraft] = useState<string | null>(null);

  const close = () => {
    setDraft(null);
    onClose();
  };
  const { dialogRef, dialogProps } = useModalDialog({ open, onClose: close });

  const normalizedCurrent = normalizeHex(hex);
  const normalizedDraft = normalizeHex(draft ?? hex);
  const unchanged = normalizedDraft === normalizedCurrent;

  return (
    <dialog
      ref={dialogRef}
      className="edit-color-dialog"
      aria-labelledby={titleId}
      {...dialogProps}
    >
      <form
        className="edit-color-dialog__form"
        onSubmit={(e) => {
          // The dialog closes through `open`, not through a native method, so
          // the form submits only to hand the draft to the page.
          e.preventDefault();
          if (unchanged) return;
          onSave(normalizedDraft);
        }}
      >
        <h2 id={titleId} className="edit-color-dialog__title">
          Edit colour {colorNumber}
        </h2>
        <output className="edit-color-dialog__value" htmlFor={inputId}>
          {normalizedDraft}
        </output>
        <label className="sr-only" htmlFor={inputId}>
          Pick colour {colorNumber}
        </label>
        <ColorInput
          id={inputId}
          value={normalizedDraft}
          onChange={(value) => setDraft(normalizeHex(value))}
        />
        <div className="edit-color-dialog__actions">
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={unchanged}>
            Save
          </Button>
        </div>
      </form>
    </dialog>
  );
}
