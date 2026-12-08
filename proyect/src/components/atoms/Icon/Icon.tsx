import type { SVGProps } from "react";
import { getIcon, type IconName } from "./icons";

export type { IconName };

export interface IconProps
  extends Omit<SVGProps<SVGSVGElement>, "name" | "width" | "height"> {
  name: IconName;
  /** Square edge in px. Defaults to the size the icon was drawn at. */
  size?: number;
  /**
   * Accessible name. Omit it for decorative icons (the default), which is the
   * right choice inside a button or link that already has a label.
   */
  label?: string;
}

export function Icon({ name, size, label, className, ...rest }: IconProps) {
  const { Glyph, size: intrinsicSize } = getIcon(name);

  return (
    <Glyph
      {...rest}
      width={size ?? intrinsicSize}
      height={size ?? intrinsicSize}
      className={className ? `icon ${className}` : "icon"}
      data-icon={name}
      focusable="false"
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    />
  );
}
