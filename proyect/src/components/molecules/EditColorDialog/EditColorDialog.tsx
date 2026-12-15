import { useEffect, useRef, useState } from "react";
import { Button } from "../../atoms/Button/Button";
import { ColorInput } from "../../atoms/ColorInput/ColorInput";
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

export function EditColorDialog({
  colorNumber,
  hex,
  open,
  onClose,
  onSave,
}: EditColorDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState(() => normalizeHex(hex));

  // Sync draft when opened for a (possibly different) color.
  useEffect(() => {
    if (open) setDraft(normalizeHex(hex));
  }, [open, hex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const normalizedCurrent = normalizeHex(hex);
  const normalizedDraft = normalizeHex(draft);
  const unchanged = normalizedDraft === normalizedCurrent;

  return (
    <dialog
      ref={dialogRef}
      className="edit-color-dialog"
      aria-labelledby="edit-color-dialog-title"
      onCancel={(e) => {
        e.preventDefault(); // we control closing via state
        onClose();
      }}
      onClose={onClose}
      onClick={(e) => {
        // Prevent accidental dismiss by clicking the backdrop.
        if (e.target === e.currentTarget) e.preventDefault();
      }}
    >
      <form
        method="dialog"
        className="edit-color-dialog__form"
        onSubmit={(e) => {
          e.preventDefault();
          if (unchanged) return;
          onSave(normalizedDraft);
        }}
      >
        <h2 id="edit-color-dialog-title" className="edit-color-dialog__title">
          Edit colour {colorNumber}
        </h2>
        <p className="edit-color-dialog__value" aria-live="polite">
          {normalizedDraft}
        </p>
        <ColorInput
          aria-label={`Pick colour ${colorNumber}`}
          value={normalizedDraft}
          onChange={(value) => setDraft(normalizeHex(value))}
        />
        <div className="edit-color-dialog__actions">
          <Button variant="ghost" onClick={onClose}>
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
