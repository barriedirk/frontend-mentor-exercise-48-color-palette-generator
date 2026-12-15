import { DEFAULT_PALETTE, regeneratePalette } from "../lib/palette";
import type { Palette } from "../lib/palette";
import type { PaletteModeId } from "../lib/paletteModes";
import { PALETTE_MODES } from "../lib/paletteModes";
import { createHistory, pushHistory, redoHistory, undoHistory, canRedo, canUndo } from "../lib/history";
import type { HistoryState } from "../lib/history";
import { appendPaletteLog, loadPaletteLog, mergePaletteLog, savePaletteLog } from "../lib/paletteLog";
import type { PaletteFileEntry } from "../lib/paletteFile";
import { createLocalStore } from "../lib/storage";
import { readPaletteFromUrl, writePaletteToUrl } from "../lib/url";

export type ViewId = "palette" | "preview";

export interface PersistedSession {
  view: ViewId;
  darkPreview: boolean;
  theme: "light" | "dark";
  mode: PaletteModeId;
  colors: Palette["colors"];
  log: PaletteFileEntry[];
}

export interface AppState {
  view: ViewId;
  darkPreview: boolean;
  theme: "light" | "dark";
  locks: [boolean, boolean, boolean, boolean, boolean];
  history: HistoryState<Palette>;
  /** The mode currently selected in the picker (may be pending until Generate). */
  selectedMode: PaletteModeId;
  pendingMode: boolean;
  toast: { message: string; tone: "success" | "failure"; key: number } | null;
  /** Polite screen-reader announcement (spec: new colours, mode, copies, undo/redo). */
  announcement: { text: string; key: number } | null;
  log: PaletteFileEntry[];
}

export type AppAction =
  | { type: "set-view"; view: ViewId }
  | { type: "toggle-dark-preview" }
  | { type: "set-theme"; theme: "light" | "dark" }
  | { type: "select-mode"; mode: PaletteModeId }
  | { type: "generate" }
  | { type: "toggle-lock"; index: number }
  | { type: "set-color"; index: number; hex: string }
  | { type: "load-palette"; entry: PaletteFileEntry }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "show-toast"; message: string; tone: "success" | "failure" }
  | { type: "clear-toast" }
  | { type: "announce"; text: string }
  | { type: "import-palettes"; entries: PaletteFileEntry[]; first: PaletteFileEntry };

const sessionStore = createLocalStore<PersistedSession>("paintbox:session:v1", 1);

function makeEntry(palette: Palette): PaletteFileEntry {
  return { colors: palette.colors, mode: palette.mode, createdAt: new Date().toISOString() };
}

function announce(state: AppState, text: string): AppState {
  return { ...state, announcement: { text, key: Date.now() } };
}

function modeName(mode: PaletteModeId): string {
  return PALETTE_MODES.find((m) => m.id === mode)?.name ?? mode;
}

function paletteAnnouncement(palette: Palette, locks: readonly boolean[]): string {
  const colors = palette.colors.join(", ");
  const lockedCount = locks.filter(Boolean).length;
  if (lockedCount > 0) {
    return `New colours: ${colors}. ${lockedCount} locked.`;
  }
  return `New colours: ${colors}.`;
}

export function initialState(): AppState {
  const url = typeof window !== "undefined" ? readPaletteFromUrl(window.location) : null;
  const stored = sessionStore.load();
  const log = stored?.log?.length ? stored.log : (typeof window !== "undefined" ? loadPaletteLog() : []);

  const palette: Palette = url
    ? { mode: url.mode, colors: url.colors }
    : stored
      ? { mode: stored.mode, colors: stored.colors }
      : DEFAULT_PALETTE;

  const view: ViewId = stored?.view === "preview" ? "preview" : "palette";
  const darkPreview = stored?.darkPreview ?? false;
  const theme = stored?.theme === "dark" ? "dark" : "light";

  return {
    view,
    darkPreview,
    theme,
    locks: [false, false, false, false, false],
    history: createHistory(palette),
    selectedMode: palette.mode,
    pendingMode: false,
    toast: null,
    announcement: null,
    log,
  };
}

export function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "set-view":
      return { ...state, view: action.view };
    case "toggle-dark-preview":
      return { ...state, darkPreview: !state.darkPreview };
    case "set-theme":
      return { ...state, theme: action.theme };
    case "select-mode": {
      const pending = action.mode !== state.history.present.mode;
      const next = { ...state, selectedMode: action.mode, pendingMode: pending };
      return pending
        ? announce(next, `${modeName(action.mode)} picked. Generate to use it.`)
        : next;
    }
    case "generate": {
      const mode = state.selectedMode;
      const allLocked = state.locks.every(Boolean);
      if (allLocked) {
        const message = "All five colours are locked. Unlock one to get new colours.";
        return announce(
          {
            ...state,
            toast: { message, tone: "failure", key: Date.now() },
          },
          message,
        );
      }
      const next = regeneratePalette(state.history.present, state.locks, mode);
      const history = pushHistory(state.history, next);
      const log = appendPaletteLog(state.log, makeEntry(next));
      return announce(
        {
          ...state,
          history,
          selectedMode: mode,
          pendingMode: false,
          log,
          toast: null,
        },
        paletteAnnouncement(next, state.locks),
      );
    }
    case "toggle-lock": {
      const locks = state.locks.map((v, i) => (i === action.index ? !v : v)) as AppState["locks"];
      return { ...state, locks };
    }
    case "set-color": {
      const { index, hex } = action;
      if (index < 0 || index > 4) return state;
      const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
      if (!m || !m[1]) return state;
      const nextHex = `#${m[1].toUpperCase()}`;
      if (state.history.present.colors[index] === nextHex) return state;
      const colors = state.history.present.colors.map((c, i) =>
        i === index ? nextHex : c,
      ) as Palette["colors"];
      const next: Palette = { ...state.history.present, colors };
      const history = pushHistory(state.history, next);
      const log = appendPaletteLog(state.log, makeEntry(next));
      return announce(
        { ...state, history, log, toast: null },
        `Colour ${index + 1} set to ${nextHex}.`,
      );
    }
    case "load-palette": {
      const palette: Palette = {
        mode: action.entry.mode as PaletteModeId,
        colors: action.entry.colors,
      };
      const history = pushHistory(state.history, palette);
      return announce(
        {
          ...state,
          history,
          selectedMode: palette.mode,
          pendingMode: false,
          locks: [false, false, false, false, false],
          toast: null,
        },
        `Palette restored: ${palette.colors.join(", ")}.`,
      );
    }
    case "undo": {      if (!canUndo(state.history)) return state;
      const history = undoHistory(state.history);
      return announce(
        { ...state, history, selectedMode: history.present.mode, pendingMode: false },
        "Undone.",
      );
    }
    case "redo": {
      if (!canRedo(state.history)) return state;
      const history = redoHistory(state.history);
      return announce(
        { ...state, history, selectedMode: history.present.mode, pendingMode: false },
        "Redone.",
      );
    }
    case "show-toast":
      return { ...state, toast: { message: action.message, tone: action.tone, key: Date.now() } };
    case "clear-toast":
      return { ...state, toast: null };
    case "announce":
      return announce(state, action.text);
    case "import-palettes": {
      const merged = mergePaletteLog(state.log, action.entries, 200);
      const palette: Palette = { mode: action.first.mode as PaletteModeId, colors: action.first.colors };
      return {
        ...state,
        log: merged,
        history: pushHistory(state.history, palette),
        selectedMode: palette.mode,
        pendingMode: false,
        locks: [false, false, false, false, false],
      };
    }
    default:
      return state;
  }
}



export function persistState(state: AppState): void {
  const palette = state.history.present;
  const snapshot: PersistedSession = {
    view: state.view,
    darkPreview: state.darkPreview,
    theme: state.theme,
    mode: palette.mode,
    colors: palette.colors,
    log: state.log,
  };
  sessionStore.save(snapshot);
  savePaletteLog(state.log);
  if (typeof window !== "undefined") {
    writePaletteToUrl(palette, window.location);
  }
}

export function selectCanUndo(state: AppState): boolean {
  return canUndo(state.history);
}
export function selectCanRedo(state: AppState): boolean {
  return canRedo(state.history);
}
export function selectPalette(state: AppState): Palette {
  return state.history.present;
}
