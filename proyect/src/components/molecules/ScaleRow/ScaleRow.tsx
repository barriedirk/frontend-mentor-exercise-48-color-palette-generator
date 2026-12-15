import { pickTextColor } from "../../../lib/color";
import type { ScaleStep } from "../../../lib/colorScale";
import { Icon } from "../../atoms/Icon/Icon";
import "./ScaleRow.css";

export interface ScaleRowProps {
  /** The step this row shows: 50, 100, … 950. */
  step: ScaleStep;
  /** The step's colour as #RRGGBB. */
  hex: string;
  /** The page's clipboard call succeeded for this colour. */
  copied?: boolean;
  onCopy: () => void;
}

/**
 * One step of a colour scale: the step number on the colour itself, the hex
 * code beside it and a copy icon. The whole row is one button and one tab
 * stop, named from its visible content plus a hidden "Copy step", as
 * `SwatchCopyHex` does. The ink on the chip is whatever contrasts more, white
 * or black, which keeps the number readable on every step.
 *
 * This molecule does not call the clipboard; the page owns the tick and the
 * toast, exactly like `SwatchCopyHex` and `CopyOption`.
 */
export function ScaleRow({ step, hex, copied = false, onCopy }: ScaleRowProps) {
  return (
    <li className="scale-row">
      <button
        type="button"
        className="scale-row__button"
        data-copied={copied || undefined}
        onClick={onCopy}
      >
        <span className="sr-only">Copy step </span>
        <span
          className="scale-row__chip"
          style={{ backgroundColor: hex, color: pickTextColor(hex) }}
        >
          {step}
        </span>
        <span className="scale-row__hex">{hex}</span>
        <span className="scale-row__icon" aria-hidden="true">
          <Icon name={copied ? "check" : "copy"} />
        </span>
      </button>
    </li>
  );
}
