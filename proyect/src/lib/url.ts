import { isPaletteMode, parsePaletteColors } from "./palette";
import type { Palette, PaletteMode } from "./palette";

export interface UrlPaletteState {
  mode: PaletteMode;
  colors: Palette["colors"];
}

export function readPaletteFromUrl(location: Location = window.location): UrlPaletteState | null {
  const params = new URLSearchParams(location.search);
  const modeParam = params.get("mode");
  const colorsParam = params.get("colors");
  if (!modeParam || !colorsParam) return null;
  if (!isPaletteMode(modeParam)) return null;
  const colors = parsePaletteColors(colorsParam.split("-").map((c) => `#${c}`));
  if (!colors) return null;
  return { mode: modeParam, colors };
}

export function writePaletteToUrl(palette: Palette, location: Location = window.location): void {
  const url = new URL(location.href);
  url.searchParams.set("mode", palette.mode);
  url.searchParams.set("colors", palette.colors.map((c) => c.replace("#", "")).join("-"));
  const next = `${url.pathname}?${url.searchParams.toString()}${url.hash}`;
  const current = `${location.pathname}${location.search}${location.hash}`;
  if (next !== current) {
    window.history.replaceState(null, "", next);
  }
}

export function buildShareLink(palette: Palette, origin = window.location.origin): string {
  const url = new URL(origin);
  url.searchParams.set("mode", palette.mode);
  url.searchParams.set("colors", palette.colors.map((c) => c.replace("#", "")).join("-"));
  return url.toString();
}
