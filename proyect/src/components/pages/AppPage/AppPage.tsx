import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { runViewTransition } from "../../../lib/viewTransition";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import type { PaletteModeId } from "../../../lib/paletteModes";
import { formatCssVariables, formatHexList } from "../../../lib/palette";
import { buildDesignMarkdown } from "../../../lib/designMarkdown";
import {
  formatScaleCssVariables,
  formatScaleTailwindTheme,
  scalesFor,
} from "../../../lib/colorScale";
import { buildShareLink } from "../../../lib/url";
import { rolesFor, roleLabelsForStrip } from "../../../lib/palette/roles";
import { pickTextColor } from "../../../lib/color";
import { copyText } from "../../../lib/clipboard";
import { Button } from "../../atoms/Button/Button";
import { Icon } from "../../atoms/Icon/Icon";
import { Toast } from "../../molecules/Toast/Toast";
import { PaletteTypeCaption } from "../../molecules/PaletteTypeCaption/PaletteTypeCaption";
import { RoleLabel } from "../../molecules/RoleLabel/RoleLabel";
import { CopyPaletteMenu } from "../../organisms/CopyPaletteMenu/CopyPaletteMenu";
import { CopyPaletteFileActions } from "../../organisms/CopyPaletteMenu/CopyPaletteFileActions";
import { Header } from "../../organisms/Header/Header";
import { PaletteTypeMenu } from "../../organisms/PaletteTypeMenu/PaletteTypeMenu";
import { PaletteTypePicker } from "../../organisms/PaletteTypePicker/PaletteTypePicker";
import { SamplePage } from "../../organisms/SamplePage/SamplePage";
import { Swatch } from "../../molecules/Swatch/Swatch";
import { EditColorDialog } from "../../molecules/EditColorDialog/EditColorDialog";
import { RecentPalettesDialog } from "../../organisms/RecentPalettesDialog/RecentPalettesDialog";
import { ScalesDialog } from "../../organisms/ScalesDialog/ScalesDialog";
import { useAppDispatch, useAppState } from "../../../state/AppContext";
import { selectCanRedo, selectCanUndo, selectPalette } from "../../../state/paletteState";
import type { ViewId } from "../../../state/paletteState";
import type {
  CopyPaletteOption,
  CopyPaletteOptionId,
} from "../../organisms/CopyPaletteMenu/CopyPaletteMenu";
import "./AppPage.css";

/** What the page says after each copy option. */
const COPY_MESSAGE: Record<CopyPaletteOptionId, string> = {
  variables: "Copied as CSS variables",
  hex: "Copied as hex codes",
  link: "Copied a link to this palette",
  scales: "Copied the colour scales",
  tailwind: "Copied as a Tailwind v4 theme",
};

export function AppPage() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const palette = selectPalette(state);
  const canUndo = selectCanUndo(state);
  const canRedo = selectCanRedo(state);
  const timerRef = useRef<number | undefined>(undefined);
  const copyFeedbackTimerRef = useRef<number | undefined>(undefined);
  /** The mode under the pointer or focus, previewed in the caption (spec §Palette type). */
  const [previewMode, setPreviewMode] = useState<PaletteModeId | null>(null);
  /** Hex of the color showing the "Copied" tick (clears after 1.2s, spec). */
  const [copiedColor, setCopiedColor] = useState<string | null>(null);
  /** Index of the swatch being edited (opens EditColorDialog). */
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  /** Whether the recent-palettes drawer is open. */
  const [recentOpen, setRecentOpen] = useState(false);
  /** Whether the 50–950 explorer is open. */
  const [scalesOpen, setScalesOpen] = useState(false);

  const scales = useMemo(() => scalesFor(palette.colors), [palette.colors]);
  const options = useMemo<CopyPaletteOption[]>(
    () => [
      {
        id: "variables",
        format: "CSS variables",
        preview: `--color-1: ${palette.colors[0]};`,
        payload: formatCssVariables(palette.colors),
      },
      {
        id: "hex",
        format: "Hex codes",
        preview: formatHexList(palette.colors),
        payload: formatHexList(palette.colors),
      },
      {
        id: "link",
        format: "A link to this palette",
        preview: "Opens these exact colours",
        payload: buildShareLink(palette),
      },
      {
        id: "scales",
        format: "Tints and shades",
        preview: "--color-1-50 … --color-5-950",
        payload: formatScaleCssVariables(scales),
      },
      {
        id: "tailwind",
        format: "Tailwind v4 theme",
        preview: "@theme static, 55 variables",
        payload: formatScaleTailwindTheme(scales),
      },
    ],
    [palette, scales],
  );

  useEffect(() => {
    if (!state.toast) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      dispatch({ type: "clear-toast" });
    }, 1600);
    return () => window.clearTimeout(timerRef.current);
  }, [state.toast, dispatch]);

  useEffect(() => () => window.clearTimeout(copyFeedbackTimerRef.current), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Space pours a new palette from anywhere on the page, except when a
      // control that Space itself operates has focus (interaction spec). The
      // `repeat` guard is the spec's "holding Space generates once".
      if (e.key === " " && !e.repeat) {
        const target = e.target instanceof Element ? e.target : null;
        const control = target?.closest(
          "button, a[href], input, select, textarea, summary, [contenteditable='true']",
        );
        if (!control) {
          e.preventDefault();
          dispatch({ type: "generate" });
        }
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        dispatch({ type: "undo" });
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        dispatch({ type: "redo" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [dispatch]);

  const roles = rolesFor(palette.colors, state.view === "preview" && state.darkPreview);
  const selectedMode = PALETTE_MODES.find((m) => m.id === state.selectedMode) ?? PALETTE_MODES[0]!;
  const designMarkdown = useMemo(
    () => buildDesignMarkdown(palette.colors, { mode: selectedMode.name, scales }),
    [palette.colors, selectedMode.name, scales],
  );
  /* The caption describes the mode under the pointer/focus, or the picked one.
     Its `selected` is the picked mode: a preview of a different one leads with
     that name, and a picked mode stays nameless while it waits for Generate. */
  const previewedMode = previewMode
    ? PALETTE_MODES.find((mode) => mode.id === previewMode)
    : undefined;
  const captionMode = previewedMode ?? selectedMode;

  const showToast = (message: string, tone: "success" | "failure") => {
    dispatch({ type: "show-toast", message, tone });
    // The visible toast is aria-hidden; the same message is announced politely.
    dispatch({ type: "announce", text: message });
  };

  /* The tab switch and the dark-preview toggle are the two changes that redraw
     a whole region without moving the header. They go through a same-document
     view transition when the browser supports it; the dispatch is synchronous
     so the browser captures the new state before animating. */
  const withViewTransition = (update: () => void, type: string) => {
    runViewTransition(() => flushSync(update), { type });
  };

  const changeView = (view: ViewId) => {
    if (view === state.view) return;
    withViewTransition(
      () => dispatch({ type: "set-view", view }),
      view === "preview" ? "to-preview" : "to-palette",
    );
  };

  const toggleDarkPreview = () => {
    withViewTransition(
      () => dispatch({ type: "toggle-dark-preview" }),
      "dark-preview",
    );
  };

  /** The strip, the roles row and the palette share one clipboard path. */
  const copyColor = async (color: string) => {
    const normalized = color.toUpperCase();
    const ok = await copyText(normalized);
    if (ok) {
      // The tick lives for 1.2s; a newer copy replaces it (spec).
      setCopiedColor(normalized);
      window.clearTimeout(copyFeedbackTimerRef.current);
      copyFeedbackTimerRef.current = window.setTimeout(() => {
        setCopiedColor((current) => (current === normalized ? null : current));
      }, 1200);
      showToast(`Copied ${normalized}`, "success");
    } else {
      // Refusal: no tick, and the message names the color (spec).
      showToast(`Couldn't copy ${normalized}. Try again.`, "failure");
    }
  };

  return (
    <div className="app-page" data-view={state.view} data-theme={state.theme}>
      <Header
        view={state.view}
        onViewChange={changeView}
        showDarkPreview
        darkPreview={state.darkPreview}
        onDarkPreviewChange={toggleDarkPreview}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={() => dispatch({ type: "undo" })}
        onRedo={() => dispatch({ type: "redo" })}
        copyMenu={
          <CopyPaletteMenu
            options={options}
            layout="menu"
            onCopyResult={(option, ok) => {
              showToast(
                ok ? COPY_MESSAGE[option.id] : "Couldn't copy the palette. Try again.",
                ok ? "success" : "failure",
              );
            }}
            actions={({ close }) => (
              <CopyPaletteFileActions
                designMarkdown={designMarkdown}
                onOpenRecent={() => setRecentOpen(true)}
                onOpenScales={() => setScalesOpen(true)}
                onImport={(entries, first) => {
                  dispatch({ type: "import-palettes", entries, first });
                }}
                onMessage={(message) => {
                  // showToast also announces via the global live region.
                  showToast(message, message.includes("not") || message.includes("No valid") ? "failure" : "success");
                }}
                close={close}
              />
            )}
          />
        }
      />

      <main className="app-page__main">
        {/* The design has no visible page title, so the outline gets one that
            only assistive tech reads. It is not the brand: the logo already
            announces that. */}
        <h1 className="sr-only">Colour palette generator</h1>

        {state.view === "palette" ? (
          <section
            id="palette-view"
            className="app-page__colors"
            role="tabpanel"
            aria-labelledby="view-tab-palette"
          >
            {palette.colors.map((color, index) => (
              <Swatch
                key={index}
                hex={color.replace("#", "")}
                ink={pickTextColor(color, "#FFFFFF", "#000000") === "#FFFFFF" ? "light" : "dark"}
                context="palette"
                locked={state.locks[index] ?? false}
                copied={copiedColor === color.toUpperCase()}
                onToggleLock={() => dispatch({ type: "toggle-lock", index })}
                onCopy={() => copyColor(color)}
                onEdit={() => setEditingIndex(index)}
              />
            ))}
          </section>
        ) : (
          <section
            id="preview-view"
            className="app-page__preview"
            role="tabpanel"
            aria-labelledby="view-tab-preview"
          >
            <div className="app-page__preview-colors">
              <div className="app-page__preview-strip">
                {palette.colors.map((color, index) => (
                  <Swatch
                    key={index}
                    hex={color.replace("#", "")}
                    ink={pickTextColor(color, "#FFFFFF", "#000000") === "#FFFFFF" ? "light" : "dark"}
                    context="preview"
                    locked={state.locks[index] ?? false}
                    copied={copiedColor === color.toUpperCase()}
                    onToggleLock={() => dispatch({ type: "toggle-lock", index })}
                    onCopy={() => copyColor(color)}
                  />
                ))}
              </div>
              <div
                className="app-page__role-labels"
                role="group"
                aria-label="Colour roles"
              >
                {roleLabelsForStrip(palette.colors, state.darkPreview).map((label, index) => {
                  const color = palette.colors[index];
                  return (
                    <RoleLabel
                      key={`${index}-${label}`}
                      label={label}
                      hex={color?.replace("#", "")}
                      onCopy={color ? () => copyColor(color) : undefined}
                    />
                  );
                })}
              </div>
            </div>
            <div className="app-page__sample-wrap">
              <SamplePage palette={palette.colors} roles={roles} dark={state.darkPreview} />
            </div>
          </section>
        )}
        <div className="app-page__controls" role="group" aria-label="Palette controls">
          {/* The palette type is mounted once per composition: its Figma Size
              axis is a prop, not something CSS can infer from the width. The
              page's stylesheet shows exactly one of these at a time. */}
          <div className="app-page__types app-page__types--label">
            <PaletteTypePicker
              modes={PALETTE_MODES}
              value={state.selectedMode}
              onChange={(mode) => dispatch({ type: "select-mode", mode })}
              onPreview={setPreviewMode}
              layout="label"
            />
          </div>
          <div className="app-page__types app-page__types--cell">
            <PaletteTypePicker
              modes={PALETTE_MODES}
              value={state.selectedMode}
              onChange={(mode) => dispatch({ type: "select-mode", mode })}
              onPreview={setPreviewMode}
              layout="cell"
            />
          </div>
          <div className="app-page__types app-page__types--column">
            <PaletteTypeMenu
              modes={PALETTE_MODES}
              value={state.selectedMode}
              onChange={(mode) => dispatch({ type: "select-mode", mode })}
              pending={state.pendingMode}
              layout="column"
            />
          </div>
          <div className="app-page__types app-page__types--landscape">
            <PaletteTypeMenu
              modes={PALETTE_MODES}
              value={state.selectedMode}
              onChange={(mode) => dispatch({ type: "select-mode", mode })}
              pending={state.pendingMode}
              layout="landscape"
            />
          </div>

          <PaletteTypeCaption
            className="app-page__caption"
            mode={captionMode}
            selected={state.selectedMode}
            pending={state.pendingMode}
          />

          <Button
            className="app-page__generate"
            variant="primary"
            size="lg"
            shortcut="Space"
            icon={<Icon name="generate" />}
            onClick={() => dispatch({ type: "generate" })}
          >
            Generate
          </Button>
        </div>
      </main>

      <EditColorDialog
        colorNumber={(editingIndex ?? 0) + 1}
        hex={editingIndex !== null ? (palette.colors[editingIndex] ?? "#000000") : "#000000"}
        open={editingIndex !== null}
        onClose={() => setEditingIndex(null)}
        onSave={(hex) => {
          if (editingIndex === null) return;
          dispatch({ type: "set-color", index: editingIndex, hex });
          setEditingIndex(null);
        }}
      />

      <ScalesDialog
        colors={palette.colors}
        scales={scales}
        open={scalesOpen}
        onClose={() => setScalesOpen(false)}
        onCopy={copyColor}
        copiedColor={copiedColor}
      />

      <RecentPalettesDialog
        entries={state.log}
        current={{ colors: palette.colors, mode: palette.mode }}
        open={recentOpen}
        onClose={() => setRecentOpen(false)}
        onSelect={(entry) => {
          dispatch({ type: "load-palette", entry });
        }}
      />

      <div className="app-page__toast-area">
        <Toast
          message={state.toast?.message ?? ""}
          tone={state.toast?.tone ?? "success"}
          open={!!state.toast}
          width="hug"
        />
      </div>
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        <span key={state.announcement?.key ?? "empty"}>{state.announcement?.text ?? ""}</span>
      </div>
    </div>
  );
}
