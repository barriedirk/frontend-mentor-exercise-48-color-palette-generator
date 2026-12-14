import { useEffect, useMemo, useRef } from "react";
import { PALETTE_MODES } from "../../../lib/paletteModes";
import { formatCssVariables, formatHexList } from "../../../lib/palette";
import { buildShareLink } from "../../../lib/url";
import { rolesFor, ROLE_LABELS } from "../../../lib/palette/roles";
import { pickTextColor } from "../../../lib/color";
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
import { useAppDispatch, useAppState } from "../../../state/AppContext";
import { selectCanRedo, selectCanUndo, selectPalette } from "../../../state/paletteState";
import type { CopyPaletteOption } from "../../organisms/CopyPaletteMenu/CopyPaletteMenu";
import "./AppPage.css";

export function AppPage() {
  const state = useAppState();
  const dispatch = useAppDispatch();
  const palette = selectPalette(state);
  const canUndo = selectCanUndo(state);
  const canRedo = selectCanRedo(state);
  const timerRef = useRef<number | undefined>(undefined);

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
    ],
    [palette],
  );

  useEffect(() => {
    if (!state.toast) return;
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      dispatch({ type: "clear-toast" });
    }, 1600);
    return () => window.clearTimeout(timerRef.current);
  }, [state.toast, dispatch]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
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

  const showToast = (message: string, tone: "success" | "failure") => {
    dispatch({ type: "show-toast", message, tone });
  };

  /** The strip, the roles row and the palette share one clipboard path. */
  const copyColor = async (color: string) => {
    const ok = await navigator.clipboard
      ?.writeText(color)
      .then(() => true, () => false);
    showToast(
      ok ? `Copied ${color}` : "Could not copy to clipboard.",
      ok ? "success" : "failure",
    );
  };

  return (
    <div className="app-page" data-view={state.view} data-theme={state.theme}>
      <Header
        view={state.view}
        onViewChange={(view) => dispatch({ type: "set-view", view })}
        viewControls={{ palette: "palette-view", preview: "preview-view" }}
        showDarkPreview
        darkPreview={state.darkPreview}
        onDarkPreviewChange={() => dispatch({ type: "toggle-dark-preview" })}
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
                ok ? `${option.format} copied.` : "Could not copy to clipboard.",
                ok ? "success" : "failure",
              );
            }}
            actions={({ close, announce }) => (
              <CopyPaletteFileActions
                onImport={(entries, first) => {
                  dispatch({ type: "import-palettes", entries, first });
                }}
                onMessage={(message) => {
                  announce(message);
                  showToast(message, message.includes("not") || message.includes("No valid") ? "failure" : "success");
                }}
                close={close}
              />
            )}
          />
        }
      />

      <main className="app-page__main">
        {state.view === "palette" ? (
          <section id="palette-view" className="app-page__colors" aria-label="Palette colours">
            {palette.colors.map((color, index) => (
              <Swatch
                key={index}
                hex={color.replace("#", "")}
                ink={pickTextColor(color, "#FFFFFF", "#000000") === "#FFFFFF" ? "light" : "dark"}
                context="palette"
                locked={state.locks[index] ?? false}
                onToggleLock={() => dispatch({ type: "toggle-lock", index })}
                onCopy={() => copyColor(color)}
              />
            ))}
          </section>
        ) : (
          <section id="preview-view" className="app-page__preview" aria-label="Palette preview">
            <div className="app-page__preview-colors">
              <div className="app-page__preview-strip">
                {palette.colors.map((color, index) => (
                  <Swatch
                    key={index}
                    hex={color.replace("#", "")}
                    ink={pickTextColor(color, "#FFFFFF", "#000000") === "#FFFFFF" ? "light" : "dark"}
                    context="preview"
                    locked={state.locks[index] ?? false}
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
                {ROLE_LABELS.map((label, index) => {
                  const color = palette.colors[index];
                  return (
                    <RoleLabel
                      key={label}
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
      </main>

      <div className="app-page__controls" aria-label="Palette controls">
        <div className="app-page__type-desktop">
          <PaletteTypePicker
            modes={PALETTE_MODES}
            value={state.selectedMode}
            onChange={(mode) => dispatch({ type: "select-mode", mode })}
            layout="label"
          />
          <PaletteTypeCaption mode={selectedMode} selected={state.history.present.mode} pending={state.pendingMode} />
        </div>
        <div className="app-page__type-mobile">
          <PaletteTypeMenu
            modes={PALETTE_MODES}
            value={state.selectedMode}
            onChange={(mode) => dispatch({ type: "select-mode", mode })}
            pending={state.pendingMode}
            layout="column"
          />
        </div>
        <Button
          variant="primary"
          icon={<Icon name="generate" />}
          onClick={() => dispatch({ type: "generate" })}
        >
          Generate
        </Button>
      </div>

      <div className="app-page__toast-area" aria-live="polite" aria-atomic="true">
        <Toast
          message={state.toast?.message ?? ""}
          tone={state.toast?.tone ?? "success"}
          open={!!state.toast}
          width="hug"
        />
      </div>
    </div>
  );
}
