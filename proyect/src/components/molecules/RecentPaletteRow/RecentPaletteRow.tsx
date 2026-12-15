import { PALETTE_MODES } from "../../../lib/paletteModes";
import "./RecentPaletteRow.css";

export interface RecentPaletteRowProps {
  /** Five colours in strip order, as #RRGGBB. */
  colors: readonly string[];
  mode: string;
  /** ISO timestamp from the palette log. */
  createdAt: string;
  /** Loads this palette into the app. */
  onSelect: () => void;
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

function modeName(id: string): string {
  return PALETTE_MODES.find((mode) => mode.id === id)?.name ?? id;
}

function formattedDate(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateFormat.format(date);
}

/**
 * One saved palette in the recent-palettes drawer: its five colours, its type
 * and when it was generated. The whole row is the button, so a click or Enter
 * loads the palette; the colours are shown as decoration and spoken as hex.
 */
export function RecentPaletteRow({
  colors,
  mode,
  createdAt,
  onSelect,
}: RecentPaletteRowProps) {
  return (
    <button type="button" className="recent-palette-row" onClick={onSelect}>
      <span className="recent-palette-row__swatches" aria-hidden="true">
        {colors.map((color, index) => (
          <span
            key={`${index}-${color}`}
            className="recent-palette-row__swatch"
            style={{ backgroundColor: color }}
          />
        ))}
      </span>
      <span className="recent-palette-row__meta">
        <span className="recent-palette-row__mode">{modeName(mode)}</span>
        <span className="recent-palette-row__date">{formattedDate(createdAt)}</span>
      </span>
      <span className="sr-only">{colors.join(", ")}</span>
    </button>
  );
}
