import type { ReactNode } from "react";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Logo } from "../../molecules/Logo/Logo";
import { Tooltip } from "../../molecules/Tooltip/Tooltip";
import {
  HistoryControls,
  type HistoryControlsProps,
} from "../../molecules/HistoryControls/HistoryControls";
import {
  ViewTabs,
  type ViewTabId,
} from "../../molecules/ViewTabs/ViewTabs";
import "./Header.css";

export interface HeaderProps
  extends Omit<HistoryControlsProps, "className"> {
  /** Active view. */
  view: ViewTabId;
  onViewChange: (view: ViewTabId) => void;
  /** Panel ids for the tabs' `aria-controls`. */
  viewControls?: Partial<Record<ViewTabId, string>>;
  /** Preview-only dark page toggle. */
  showDarkPreview?: boolean;
  darkPreview?: boolean;
  onDarkPreviewChange?: (pressed: boolean) => void;
  /**
   * The copy-palette menu. The page owns its layout and feedback; the header
   * only places the trigger.
   */
  copyMenu: ReactNode;
  className?: string;
}

/**
 * The app header: brand, view switcher, history and copy.
 *
 * Layout is driven by the header's own width (container query), not the
 * viewport: desktop is a single row with centred tabs, phone portrait stacks
 * the tabs below the brand/actions row. The Dark preview toggle hangs to the
 * right of the tabs so the tabs stay centred when Preview is active.
 */
export function Header({
  view,
  onViewChange,
  viewControls,
  showDarkPreview = false,
  darkPreview = false,
  onDarkPreviewChange,
  copyMenu,
  className,
  ...history
}: HeaderProps) {
  const showDark = showDarkPreview && view === "preview";

  return (
    <header className={className ? `header ${className}` : "header"}>
      <div className="header__layout">
        <div className="header__brand">
          <Logo className="header__logo" />
        </div>

        <div className="header__view">
          <ViewTabs
            value={view}
            onChange={onViewChange}
            controls={viewControls}
          />
          {showDark ? (
            <Tooltip label="Dark preview" side="right" className="header__dark-preview">
              <Button
                variant="ghost"
                icon={<Icon name="moon" />}
                aria-label="Dark preview"
                aria-pressed={darkPreview}
                onClick={() => onDarkPreviewChange?.(!darkPreview)}
              />
            </Tooltip>
          ) : null}
        </div>

        <div className="header__actions">
          <HistoryControls {...history} />
          {copyMenu}
        </div>
      </div>
    </header>
  );
}
