/** The closest a tooltip may come to the viewport edge, in px. */
export const TOOLTIP_VIEWPORT_MARGIN = 8;

/**
 * Horizontal correction that keeps a tooltip pill inside the viewport.
 *
 * The bubble is positioned relative to its trigger, so a trigger near an edge
 * (the Dark preview button, or any header control on a phone) makes it hang
 * out of the page. Positive values move the pill right, negative values left;
 * the base placement already applies its own centring.
 */
export function clampTooltipShift(
  left: number,
  right: number,
  viewportWidth: number,
  margin = TOOLTIP_VIEWPORT_MARGIN,
): number {
  if (right > viewportWidth - margin) return viewportWidth - margin - right;
  if (left < margin) return margin - left;
  return 0;
}
