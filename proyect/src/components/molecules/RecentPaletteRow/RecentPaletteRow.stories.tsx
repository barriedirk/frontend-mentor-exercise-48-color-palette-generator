import preview from "../../../../.storybook/preview";
import { expect, fn } from "storybook/test";
import { RecentPaletteRow } from "./RecentPaletteRow";

const meta = preview.meta({
  component: RecentPaletteRow,
  tags: ["ai-generated"],
  args: {
    colors: ["#EEE8DF", "#D8A38C", "#B6363F", "#87294D", "#551B45"],
    mode: "analogous",
    createdAt: "2026-12-15T10:30:00.000Z",
    onSelect: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 360, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
});

export const Default = meta.story({
  play: async ({ canvas, args, userEvent }) => {
    const row = canvas.getByRole("button", { name: /Analogous/ });
    await expect(row).toHaveTextContent("#EEE8DF, #D8A38C, #B6363F, #87294D, #551B45");
    await userEvent.click(row);
    await expect(args.onSelect).toHaveBeenCalledTimes(1);
  },
});
