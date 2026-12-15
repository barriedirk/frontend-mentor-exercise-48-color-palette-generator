import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { CopyPaletteFileActions } from "./CopyPaletteFileActions";

const meta = preview.meta({
  component: CopyPaletteFileActions,
  tags: ["ai-generated"],
  args: {
    designMarkdown: "# Paintbox palette\n",
    getEntries: () => [],
    onImport: fn(),
    onOpenRecent: fn(),
    onOpenScales: fn(),
    onMessage: fn(),
    close: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
});

/** Every optional row is present when the page provides its data and callbacks. */
export const Default = meta.story({
  play: async ({ canvas, args, userEvent }) => {
    await expect(
      canvas.getByRole("button", { name: /Download DESIGN\.md/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Recent palettes/ }),
    ).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: /Import palettes/ }),
    ).toBeVisible();

    await userEvent.click(
      canvas.getByRole("button", { name: /Recent palettes/ }),
    );
    await expect(args.close).toHaveBeenCalled();
    await expect(args.onOpenRecent).toHaveBeenCalled();
  },
});

/** Without the optional props the rows are absent, not empty. */
export const WithoutOptionalRows = meta.story({
  args: {
    designMarkdown: undefined,
    onOpenRecent: undefined,
    onOpenScales: undefined,
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole("button", { name: /Download DESIGN\.md/ }),
    ).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: /Recent palettes/ }),
    ).toBeNull();
    await expect(
      canvas.queryByRole("button", { name: /View colour scales/ }),
    ).toBeNull();
    await expect(
      canvas.getByRole("button", { name: /Download JSON/ }),
    ).toBeVisible();
  },
});
