import { useRef } from "react";
import { downloadText, paletteFileName } from "../../../lib/download";
import { loadPaletteLog, mergePaletteLog, savePaletteLog } from "../../../lib/paletteLog";
import { parsePaletteFile, serializePaletteFile } from "../../../lib/paletteFile";
import type { PaletteFileEntry } from "../../../lib/paletteFile";
import { CopyOption } from "../../molecules/CopyOption/CopyOption";

export interface CopyPaletteFileActionsProps {
  /** Entries to export. Defaults to the persisted palette log. */
  getEntries?: () => PaletteFileEntry[];
  /** The current palette as DESIGN.md. The row is left out when absent. */
  designMarkdown?: string;
  /** Called after a successful import. `first` is the first imported palette. */
  onImport?: (entries: PaletteFileEntry[], first: PaletteFileEntry) => void;
  /** Opens the recent-palettes drawer. The row is left out when absent. */
  onOpenRecent?: () => void;
  /** Opens the 50–950 explorer. The row is left out when absent. */
  onOpenScales?: () => void;
  /** Called with a message for the page toast / menu feedback. */
  onMessage?: (message: string) => void;
  /** Close the menu (used after download or successful import). */
  close?: () => void;
}

export function CopyPaletteFileActions({
  getEntries = loadPaletteLog,
  designMarkdown,
  onImport,
  onOpenRecent,
  onOpenScales,
  onMessage,
  close,
}: CopyPaletteFileActionsProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDownload = () => {
    const entries = getEntries();
    downloadText(paletteFileName(), serializePaletteFile(entries));
    onMessage?.("Palette file saved.");
    close?.();
  };

  const handleDesignDownload = () => {
    if (!designMarkdown) return;
    downloadText("DESIGN.md", designMarkdown, "text/markdown;charset=utf-8");
    onMessage?.("DESIGN.md saved.");
    close?.();
  };

  const handleRecent = () => {
    // Close first: it returns focus to the trigger, which the modal then
    // replaces with its own first control.
    close?.();
    onOpenRecent?.();
  };

  const handleScales = () => {
    close?.();
    onOpenScales?.();
  };

  const handleImportClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Allow picking the same file again later.
    e.target.value = "";
    if (!file) return;

    const text = await file.text();
    const result = parsePaletteFile(text);
    if (result.error) {
      onMessage?.(result.error);
      return; // keep menu open for retry
    }

    const merged = mergePaletteLog(loadPaletteLog(), result.entries);
    savePaletteLog(merged);
    const first = result.entries[0];
    if (first) onImport?.(result.entries, first);

    const imported = result.entries.length;
    const skipped = result.skipped;
    const base = imported === 1 ? "1 palette imported." : `${imported} palettes imported.`;
    onMessage?.(skipped > 0 ? `${base} ${skipped} skipped.` : base);
    close?.();
  };

  return (
    <>
      {onOpenScales ? (
        <CopyOption
          format="View colour scales"
          preview="11 steps per colour, 50–950"
          onClick={handleScales}
        />
      ) : null}
      <CopyOption
        format="Download JSON"
        preview="Save all generated palettes as a file"
        onClick={handleDownload}
      />
      {designMarkdown ? (
        <CopyOption
          format="Download DESIGN.md"
          preview="Roles, contrast pairs and dark mappings"
          onClick={handleDesignDownload}
        />
      ) : null}
      {onOpenRecent ? (
        <CopyOption
          format="Recent palettes"
          preview="Reload a palette you generated"
          onClick={handleRecent}
        />
      ) : null}
      <CopyOption
        format="Import palettes"
        preview="Load palettes from a JSON file"
        onClick={handleImportClick}
      />
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="copy-palette-menu__file-input"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void handleFileChange(e);
        }}
      />
    </>
  );
}
