import { describe, expect, it } from "vitest";
import { clampTooltipShift } from "./tooltip";

describe("clampTooltipShift", () => {
  it("leaves a pill that fits alone", () => {
    expect(clampTooltipShift(100, 200, 400)).toBe(0);
  });

  it("pulls a pill back from the right edge", () => {
    // 20px past the 8px margin.
    expect(clampTooltipShift(300, 412, 400)).toBe(-20);
  });

  it("pushes a pill in from the left edge", () => {
    expect(clampTooltipShift(-20, 80, 400)).toBe(28);
  });

  it("uses a custom margin", () => {
    expect(clampTooltipShift(300, 412, 400, 12)).toBe(-24);
  });

  it("trusts the right edge first when the pill is wider than the viewport", () => {
    // A pathological pill: pinning its right edge keeps the start readable.
    expect(clampTooltipShift(-50, 450, 400)).toBe(-58);
  });
});
