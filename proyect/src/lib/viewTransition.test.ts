import { describe, expect, it, vi } from "vitest";
import { runViewTransition } from "./viewTransition";

describe("runViewTransition", () => {
  it("runs the update immediately without a start function", () => {
    const update = vi.fn();
    runViewTransition(update, { reducedMotion: false });
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("runs the update immediately with reduced motion", () => {
    const update = vi.fn();
    const start = vi.fn();
    runViewTransition(update, { start, reducedMotion: true });
    expect(update).toHaveBeenCalledTimes(1);
    expect(start).not.toHaveBeenCalled();
  });

  it("hands the update and the type to the view transition", () => {
    const update = vi.fn();
    const start = vi.fn();
    runViewTransition(update, { start, reducedMotion: false, type: "to-preview" });
    expect(start).toHaveBeenCalledWith({ update, types: ["to-preview"] });
    expect(update).not.toHaveBeenCalled();
  });

  it("omits types when there is no direction", () => {
    const start = vi.fn();
    runViewTransition(() => {}, { start, reducedMotion: false });
    expect(start).toHaveBeenCalledWith({ update: expect.any(Function), types: undefined });
  });
});
