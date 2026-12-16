import { describe, expect, it } from "vitest";
import { buildDesignMarkdown } from "./designMarkdown";

const DEFAULT = ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"];
const HARD = ["#E2D6E6", "#77DC4C", "#601527", "#986934", "#84B0DB"];
const DATE = new Date("2026-12-15T12:00:00Z");

describe("buildDesignMarkdown", () => {
  it("names the palette type and the generated-on date", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { mode: "Analogous", date: DATE });
    expect(markdown).toContain("with the Analogous palette type");
    expect(markdown).toContain("date: 2026-12-15");
  });

  it("lists each swatch with its light and dark role", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { date: DATE });
    expect(markdown).toContain("| 1 | `#EEE8DF` | Page | Text |");
    expect(markdown).toContain("| 5 | `#551B45` | Text | Page |");
  });

  it("maps the same roles the app renders, in both modes", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { date: DATE });
    expect(markdown).toContain("| Page | `#EEE8DF` | Page background |");
    expect(markdown).toContain("| Text | `#551B45` | Body text and icons |");
    // Dark preview swaps only page and text.
    expect(markdown).toContain("| Page | `#551B45` | Page background |");
    expect(markdown).toContain("| Text | `#EEE8DF` | Body text and icons |");
  });

  it("reports every text pair as AA or better", () => {
    const markdown = buildDesignMarkdown(HARD, { date: DATE });
    expect(markdown).not.toContain("| Fail |");
    expect(markdown).toContain("| AA |");
  });

  it("includes the 50–950 scales", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { date: DATE });
    expect(markdown).toContain("## Tints and shades");
    expect(markdown).toContain(
      "| 500 | `#EEE8DF` | `#D8A38C` | `#B6363F` | `#87294D` | `#551B45` |",
    );
    expect(markdown).toContain("--color-1-500: #EEE8DF;");
    expect(markdown.match(/--color-\d-\d+:/g)).toHaveLength(55);
  });

  it("notes the Tailwind v4 format and excludes v3", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { date: DATE });
    expect(markdown).toContain("@theme static { … }");
    expect(markdown).toContain("Tailwind v3");
    expect(markdown).toContain("not covered");
  });

  it("includes CSS custom properties for both modes", () => {
    const markdown = buildDesignMarkdown(DEFAULT, { date: DATE });
    expect(markdown).toContain("--color-page: #EEE8DF;");
    expect(markdown).toContain('[data-dark-preview="true"]');
    expect(markdown).toContain("--color-on-buttons:");
  });
});
