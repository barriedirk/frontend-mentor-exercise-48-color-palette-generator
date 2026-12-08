import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // `import Icon from './x.svg?react'` → an inline SVG component, so strokes
    // can use currentColor and CSS variables instead of being baked in.
    svgr(),
  ],
});
