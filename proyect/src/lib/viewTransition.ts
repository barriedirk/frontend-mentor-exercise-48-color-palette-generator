export interface RunViewTransitionOptions {
  /** A transition type, matched in CSS by `:active-view-transition-type()`. */
  type?: string;
  /**
   * Injection point for tests. Defaults to `document.startViewTransition`.
   * When it is missing, the update runs immediately.
   */
  start?: (options: StartViewTransitionOptions) => unknown;
  /** Injection point for tests; defaults to the media query. */
  reducedMotion?: boolean;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Run a DOM update inside a same-document view transition, or immediately when
 * the browser lacks support or the user asked for reduced motion.
 *
 * View transitions are progressive enhancement: the page must reach its new
 * state either way, so both fallbacks call `update` exactly once.
 */
export function runViewTransition(
  update: () => void,
  { type, start, reducedMotion }: RunViewTransitionOptions = {},
): void {
  const startTransition =
    start ??
    (typeof document !== "undefined"
      ? document.startViewTransition?.bind(document)
      : undefined);

  if (
    typeof startTransition !== "function" ||
    (reducedMotion ?? prefersReducedMotion())
  ) {
    update();
    return;
  }

  startTransition({ update, types: type ? [type] : undefined });
}
