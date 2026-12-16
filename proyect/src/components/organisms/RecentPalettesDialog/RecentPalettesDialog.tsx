import { useId, useMemo } from "react";
import type { PaletteFileEntry } from "../../../lib/paletteFile";
import { Button } from "../../atoms/Button/Button";
import { RecentPaletteRow } from "../../molecules/RecentPaletteRow/RecentPaletteRow";
import { useModalDialog } from "../../../lib/modalDialog";
import "./RecentPalettesDialog.css";

export interface RecentPalettesDialogProps {
  /** The palette log, oldest first, as the state stores it. */
  entries: readonly PaletteFileEntry[];
  /** The palette on screen; it is left out of the list. */
  current?: { colors: readonly string[]; mode: string };
  open: boolean;
  onClose: () => void;
  /** Loads the chosen palette; the dialog closes after this. */
  onSelect: (entry: PaletteFileEntry) => void;
  /** How many palettes the drawer lists. */
  max?: number;
}

function paletteKey(colors: readonly string[], mode: string): string {
  return `${mode}:${colors.map((color) => color.toUpperCase()).join(",")}`;
}

/**
 * The recent-palettes drawer: the newest palettes from the log, newest first,
 * without the one already on screen. It is a native modal `<dialog>` pinned to
 * the inline end, so the browser traps focus, closes it on Escape and, with
 * `closedby="any"`, also on a backdrop click (see `useModalDialog`). The log
 * itself lives in state and localStorage; this organism only reads it, and the
 * page under it stays in place because scrolling is contained in CSS.
 */
export function RecentPalettesDialog({
  entries,
  current,
  open,
  onClose,
  onSelect,
  max = 20,
}: RecentPalettesDialogProps) {
  const { dialogRef, dialogProps } = useModalDialog({ open, onClose });
  const titleId = useId();

  const rows = useMemo(() => {
    const currentKey = current ? paletteKey(current.colors, current.mode) : null;
    return [...entries]
      .reverse()
      .filter((entry) => paletteKey(entry.colors, entry.mode) !== currentKey)
      .slice(0, max);
  }, [entries, current, max]);

  return (
    <dialog
      ref={dialogRef}
      className="recent-palettes"
      aria-labelledby={titleId}
      {...dialogProps}
    >
      <div className="recent-palettes__panel">
        <header className="recent-palettes__header">
          <h2 id={titleId} className="recent-palettes__title">
            Recent palettes
          </h2>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </header>

        {rows.length > 0 ? (
          <ul className="recent-palettes__list">
            {rows.map((entry, index) => (
              <li key={`${entry.createdAt}-${index}`}>
                <RecentPaletteRow
                  colors={entry.colors}
                  mode={entry.mode}
                  createdAt={entry.createdAt}
                  onSelect={() => {
                    onSelect(entry);
                    onClose();
                  }}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="recent-palettes__empty">
            No recent palettes yet. Generate one and it will show up here.
          </p>
        )}
      </div>
    </dialog>
  );
}
