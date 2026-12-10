import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Tooltip } from "../Tooltip/Tooltip";
import "./HistoryControls.css";

export interface HistoryControlsProps {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** Visible shortcut glyph in the tooltip, e.g. "⌘Z". */
  undoShortcut?: string;
  redoShortcut?: string;
  className?: string;
}

/**
 * Undo and Redo as one "History" group.
 *
 * Each button is wrapped in a Tooltip. A disabled trigger shows no tooltip
 * because Tooltip refuses disabled triggers and the button emits no pointer or
 * focus-visible events. The shortcuts are announced via `aria-keyshortcuts`
 * (both Mac and non-Mac forms) and shown as glyphs in the visual pill.
 */
export function HistoryControls({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  undoShortcut = "⌘Z",
  redoShortcut = "⇧⌘Z",
  className,
}: HistoryControlsProps) {
  return (
    <div
      role="group"
      aria-label="History"
      className={
        className ? `history-controls ${className}` : "history-controls"
      }
    >
      <Tooltip label="Undo" shortcut={undoShortcut}>
        <Button
          variant="ghost"
          icon={<Icon name="undo" />}
          aria-label="Undo"
          aria-keyshortcuts="Meta+Z Control+Z"
          disabled={!canUndo}
          onClick={onUndo}
        />
      </Tooltip>

      <Tooltip label="Redo" shortcut={redoShortcut}>
        <Button
          variant="ghost"
          icon={<Icon name="redo" />}
          aria-label="Redo"
          aria-keyshortcuts="Shift+Meta+Z Shift+Control+Z"
          disabled={!canRedo}
          onClick={onRedo}
        />
      </Tooltip>
    </div>
  );
}
