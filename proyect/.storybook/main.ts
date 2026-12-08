import { defineMain } from "@storybook/react-vite/node";
import svgr from "vite-plugin-svgr";

/**
 * Story discovery is intentionally broad (`src/**`) instead of one glob per
 * Atomic layer: the folders already enforce the convention, and a broad glob
 * means a new atom shows up without touching this file.
 *
 * `src/dev` holds the token smoke-test page, which is a story in its own
 * right until the real screens exist.
 */
export default defineMain({
  stories: ["../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-themes",
  ],
  framework: "@storybook/react-vite",

  /**
   * The builder does not pick up `vite.config.ts`, so the `?react` SVG imports
   * that the app builds with would arrive here as plain URLs. Registering the
   * same plugin keeps component and test output identical.
   */
  viteFinal(config) {
    const plugins = config.plugins ?? [];
    const alreadyRegistered = plugins.some(
      (plugin) =>
        plugin !== null &&
        typeof plugin === "object" &&
        "name" in plugin &&
        plugin.name === "vite-plugin-svgr",
    );

    config.plugins = alreadyRegistered ? plugins : [...plugins, svgr()];
    return config;
  },
});
