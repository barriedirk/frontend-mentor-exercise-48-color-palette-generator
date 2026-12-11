/** Trigger a browser file download. No-op outside the browser. */
export function downloadText(filename: string, text: string, type = "application/json"): void {
  if (typeof document === "undefined") return;
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  // The link must be in the document for Safari to honor the download.
  document.body.append(link);
  link.click();
  link.remove();
  // Revoke after the click has been handed off.
  URL.revokeObjectURL(url);
}

export function paletteFileName(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `paintbox-palettes-${y}-${m}-${d}.json`;
}
