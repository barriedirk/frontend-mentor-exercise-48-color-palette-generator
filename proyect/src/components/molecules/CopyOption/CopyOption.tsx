import { useId } from "react";
import type { ButtonHTMLAttributes } from "react";
import { Icon } from "../../atoms/Icon/Icon";
import "./CopyOption.css";

export interface CopyOptionProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** The visible title: what the option copies, e.g. "CSS variables". */
  format: string;
  /** The sample of what lands on the clipboard, e.g. "--color-1: #EEE8DF;". */
  preview: string;
  /**
   * The page's clipboard call succeeded for this option. The design shows a
   * check beside the title; the page clears it again (with the toast).
   */
  copied?: boolean;
}

/**
 * One row of the `Copy palette menu`: a native button with a title and a
 * preview of the clipboard payload.
 *
 * The design's `Copied` state is not a visual flag of its own: the page owns
 * the clipboard result, so `copied` is controlled and this component only
 * draws the check. If the clipboard rejects, the page never turns it on, which
 * is why the check cannot say "copied" when nothing was.
 *
 * The visible title is the accessible name. The preview is visible copy, so it
 * is hidden from the name (it would otherwise make every option's name a line
 * of CSS) and supplied as the description instead, the same split
 * `PaletteTypeOption` uses for its mode descriptions.
 */
export function CopyOption({
  format,
  preview,
  copied = false,
  className,
  ...rest
}: CopyOptionProps) {
  const previewId = useId();
  const callerDescribedBy = rest["aria-describedby"];
  const describedBy = callerDescribedBy
    ? `${callerDescribedBy} ${previewId}`
    : previewId;

  return (
    <button
      type="button"
      {...rest}
      aria-describedby={describedBy}
      className={className ? `copy-option ${className}` : "copy-option"}
      data-copied={copied || undefined}
    >
      <span className="copy-option__text">
        <span className="copy-option__format-row">
          <span className="copy-option__format">{format}</span>
          {/* Decorative: the page announces the result through the toast. */}
          {copied && <Icon name="check" />}
        </span>
        {/* aria-hidden because the hidden copy below is what assistive tech
            reads as the description; announcing both would repeat the line. */}
        <span className="copy-option__preview" aria-hidden="true">
          {preview}
        </span>
      </span>

      <span id={previewId} hidden>
        {preview}
      </span>
    </button>
  );
}
