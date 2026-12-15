import { useEffect, useId, useRef, useState } from "react";
import type { ColorScale, ScaleStep } from "../../../lib/colorScale";
import { SCALE_STEPS } from "../../../lib/colorScale";
import { Button } from "../../atoms/Button/Button";
import { ScaleRow } from "../../molecules/ScaleRow/ScaleRow";
import "./ScalesDialog.css";

export interface ScalesDialogProps {
  /** The five palette colours, in strip order. */
  colors: readonly string[];
  /** The scales derived from those colours. */
  scales: readonly ColorScale[];
  open: boolean;
  onClose: () => void;
  /** Copies one step through the page's clipboard flow. */
  onCopy: (hex: string) => void;
  /** The hex the page last copied, for the tick. */
  copiedColor?: string | null;
}

/**
 * The 50–950 explorer: one colour at a time, its eleven steps as rows. A
 * native `<select>` picks the colour, so the control is keyboard- and
 * screen-reader-native and stays usable at 320px; the list is the only
 * scrollable region. The source colour is step 500, which the hint says.
 *
 * The dialog is a modal `<dialog>`: focus is trapped, Escape closes it, and a
 * backdrop click closes it through `closedby="any"`. The page keeps ownership
 * of the clipboard, so a refused copy cannot show a tick here either.
 */
export function ScalesDialog({
  colors,
  scales,
  open,
  onClose,
  onCopy,
  copiedColor,
}: ScalesDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const selectId = useId();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const lastIndex = Math.max(colors.length - 1, 0);
  const activeIndex = Math.min(selectedIndex, lastIndex);
  const active = scales[activeIndex] as ColorScale | undefined;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="scales-dialog"
      aria-labelledby={titleId}
      closedby="any"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
    >
      <div className="scales-dialog__panel">
        <header className="scales-dialog__header">
          <h2 id={titleId} className="scales-dialog__title">
            Colour scales
          </h2>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </header>

        <div className="scales-dialog__body">
          <div className="scales-dialog__picker">
            <label className="scales-dialog__label" htmlFor={selectId}>
              Colour
            </label>
            <select
              id={selectId}
              className="scales-dialog__select"
              value={activeIndex}
              onChange={(event) => setSelectedIndex(Number(event.target.value))}
            >
              {colors.map((color, index) => (
                <option key={`${index}-${color}`} value={index}>
                  {`Colour ${index + 1} — ${color.toUpperCase()}`}
                </option>
              ))}
            </select>
          </div>

          <p className="scales-dialog__hint">
            Step 500 is the palette colour; the ramp keeps its hue and gives up
            chroma toward each end.
          </p>

          <ul className="scales-dialog__list">
            {SCALE_STEPS.map((step: ScaleStep) => {
              const hex = active?.[step] ?? "#000000";
              return (
                <ScaleRow
                  key={step}
                  step={step}
                  hex={hex}
                  copied={copiedColor?.toUpperCase() === hex}
                  onCopy={() => onCopy(hex)}
                />
              );
            })}
          </ul>
        </div>
      </div>
    </dialog>
  );
}
