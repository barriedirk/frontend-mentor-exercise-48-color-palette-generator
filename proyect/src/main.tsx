import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

/* The global sheet must be evaluated before App: its first declaration is
   `@layer reset, tokens, base, components, utilities`, and a layer is ordered
   the first time its name appears. Import App first and the components' CSS
   creates the `components` layer before that statement runs, leaving it below
   `reset` — the reset's `svg { display: block }` then beats the component
   rules that hide the second lock glyph. */
import "./styles/index.css";
import App from "./App.tsx";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing #root element in index.html");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
