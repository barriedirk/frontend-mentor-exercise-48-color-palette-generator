import { definePreview } from "@storybook/react-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByDataAttribute } from "@storybook/addon-themes";

/**
 * The real stylesheet, not a copy: same cascade layers, same @font-face, same
 * tokens the app ships. If a story looks wrong here it looks wrong in the app.
 */
import "../src/styles/index.css";

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes()],

  decorators: [
    // The app switches themes with [data-theme="dark"] on <html>, so the
    // toolbar drives exactly the selector semantic.css expects.
    withThemeByDataAttribute({
      themes: { light: "light", dark: "dark" },
      defaultTheme: "light",
      attributeName: "data-theme",
    }),
  ],

  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    // Surface backgrounds so a component that relies on --color-surface can be
    // reviewed against both the page and the elevated surface.
    backgrounds: {
      options: {
        page: { name: "bg-page", value: "var(--color-background)" },
        surface: { name: "bg-surface", value: "var(--color-surface)" },
        sunken: { name: "bg-surface-alt", value: "var(--color-surface-alt)" },
      },
    },

    // Treat axe violations as test failures: this is a design system, and the
    // addon is only useful if it fails the build instead of printing advice.
    a11y: { test: "error" },
  },

  initialGlobals: {
    backgrounds: { value: "page" },
  },
});
