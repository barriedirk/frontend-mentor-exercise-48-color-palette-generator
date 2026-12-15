import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";
import "./ColorInput.css";

export interface ColorInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  /** Hex color value as #RRGGBB. */
  value: string;
  /** Called with the normalized #RRGGBB value. */
  onChange: (value: string) => void;
}

function normalizeHex(value: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(value.trim());
  return m && m[1] ? `#${m[1].toLowerCase()}` : "#000000";
}

/** Native color picker, used as the editable color control. */
export const ColorInput = forwardRef<HTMLInputElement, ColorInputProps>(
  function ColorInput({ value, onChange, className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        type="color"
        {...rest}
        className={className ? `color-input ${className}` : "color-input"}
        value={normalizeHex(value)}
        onChange={(e) => onChange(normalizeHex(e.currentTarget.value))}
      />
    );
  },
);
