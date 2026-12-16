import preview from "../../../../.storybook/preview";
import { expect, userEvent } from "storybook/test";
import { AppProvider } from "../../../state/AppContext";
import { AppPage } from "./AppPage";

const meta = preview.meta({
  component: AppPage,
  tags: ["ai-generated"],
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <AppProvider>
        <Story />
      </AppProvider>
    ),
  ],
});

/**
 * The whole page: one h1 for the document outline, the visible tab paired with
 * a named tabpanel, and the controls inside the main landmark.
 */
export const Page = meta.story({
  play: async ({ canvas }) => {
    // Session storage can remember a previous view between story runs.
    if (
      canvas.getByRole("tab", { name: "Preview" }).getAttribute("aria-selected") ===
      "true"
    ) {
      await userEvent.click(canvas.getByRole("tab", { name: "Palette" }));
    }

    await expect(
      canvas.getByRole("heading", { level: 1, name: "Colour palette generator" }),
    ).toHaveTextContent("Colour palette generator");

    const main = canvas.getByRole("main");
    const panel = canvas.getByRole("tabpanel");
    await expect(panel).toHaveAccessibleName("Palette");
    await expect(main).toContainElement(panel);
    await expect(main).toContainElement(
      canvas.getByRole("group", { name: "Palette controls" }),
    );

    await userEvent.click(canvas.getByRole("tab", { name: "Preview" }));
    // The switch runs inside a view transition, so the new panel lands a frame
    // later; findByRole polls instead of reading the old one.
    const previewPanel = await canvas.findByRole("tabpanel", { name: "Preview" });
    await expect(canvas.getByRole("main")).toContainElement(previewPanel);
    await expect(canvas.getByRole("main")).toContainElement(
      canvas.getByRole("group", { name: "Palette controls" }),
    );
  },
});
