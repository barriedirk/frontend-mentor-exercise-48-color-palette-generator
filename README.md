# Frontend Mentor - Color palette generator solution

This is a solution to the [Color palette generator challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/color-palette-generator). Frontend Mentor challenges help you improve your coding skills by building realistic projects.

## Table of contents

- [Overview](#overview)
  - [The challenge](#the-challenge)
  - [Screenshot](#screenshot)
  - [Links](#links)
- [My process](#my-process)
  - [Built with](#built-with)
  - [What I learned](#what-i-learned)
  - [Continued development](#continued-development)
  - [Useful resources](#useful-resources)
  - [AI collaboration](#ai-collaboration)
- [Author](#author)
- [Acknowledgments](#acknowledgments)

## Overview

### The challenge

paintbox generates a five-colour palette in one of five modes (Random,
Monochrome, Analogous, Complementary, Triadic). You can lock the colours you
like, generate around them, and copy any value with one click. A Preview tab
shows the same palette doing real work on a sample page.

Users can:

- Generate a palette with the Generate button or the space bar
- Lock any colour, see the first locked colour steer the next palette, and get
  a message instead of new colours when all five are locked
- Undo and redo with buttons or `Cmd/Ctrl+Z` and `Shift+Cmd/Ctrl+Z`
- Copy a hex code by clicking it, with a success or failure message and no tick
  when the clipboard refuses
- Copy the whole palette as CSS variables, hex codes, a shareable link,
  a 50–950 tint-and-shade scale, or a Tailwind v4 `@theme static` block
- Keep colours and mode in the URL, so a refresh or a shared link opens the
  same palette
- Switch between Palette and Preview, give each colour a job on the sample
  page, and flip the page to its dark version
- Use the whole app with a keyboard, with visible focus rings and live-region
  announcements for new colours, copies and mode changes

### Screenshot

![](./screenshot.png)

### Links

- Solution URL: [github.com/barriedirk/frontend-mentor-exercise-48-color-palette-generator](https://github.com/barriedirk/frontend-mentor-exercise-48-color-palette-generator)
- Live Site URL: [paintbox on AWS CloudFront](https://dk4f9qeap2kyd.cloudfront.net/?mode=random&colors=EEDDD8-7BD8E4-5D2CCF-6C9B29-212A3E)

## My process

### Built with

- Semantic HTML5, including native `<dialog>` for the edit and scale dialogs,
  the popover API for the menus, and native `<select>` for the scale picker
- CSS custom properties and cascade layers (`reset → tokens → base →
  components → utilities`)
- Flexbox and CSS Grid, with a layout that adapts from 320px phones to wide
  desktops
- [React 19](https://react.dev/) + TypeScript 7
- [Vite 8](https://vite.dev/) for the dev server and build
- OKLCH colour math with gamut mapping for the 50–950 scales
- The View Transitions API for the tab switch and the dark-preview toggle
- [Storybook 11](https://storybook.js.org/) with the a11y addon, plus Vitest
  and Playwright running the stories as browser tests
- No CSS framework and no component library: the design already ships its own
  token system, so a utility layer on top would only add a second source of
  truth

### What I learned

The hardest part was not generating colours — it was keeping the interface
readable on colours I could not predict. Ink on a swatch cannot be a fixed
token, so every colour computes its own text colour from contrast ratios, and
the large hex codes are sized deliberately: no ink pair clears 4.5:1 on every
possible colour, but large text only needs 3:1.

```ts
export function pickTextColor(
  bg: string,
  light = "#FFFFFF",
  dark = "#000000",
): string {
  return contrastRatio(bg, dark) >= contrastRatio(bg, light) ? dark : light;
}
```

The second lesson was to build the UI in layers. Atomic Design kept the
palette screen from turning into one large component, and extracting the colour
logic into pure functions in `src/lib` meant the palette modes and the scale
generator could be tested without a browser.

Finally, native elements paid off. `<dialog>` gives focus trapping and Escape
for free, popover handles dismissal and layering, and a real `<select>` is
usable with a keyboard and a screen reader at 320px wide. Custom recreations of
those behaviours would have been more code and worse accessibility.

### Continued development

- Add the optional one-click contrast fix: nudge a failing text pair's
  lightness until it passes WCAG AA
- Build the dashboard variant of the preview, with a sidebar, stat cards and a
  table, to stress-test denser UI
- Generate a palette from an uploaded photo by sampling its pixels on a canvas
- Add a Tailwind v3 export (a JavaScript `theme.extend` object), which is
  intentionally out of scope today
- Explore accounts and saved palettes, so favourites survive a device change

### Useful resources

- [MDN: OKLCH and colour spaces](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch) — the clearest explanation of perceptual lightness and chroma, and why gamut mapping matters.
- [web.dev: View Transitions API](https://web.dev/blog/view-transitions) — the patterns behind the tab and dark-preview transitions, including the reduced-motion fallback.
- [WCAG contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) — the 3:1 large-text and 4.5:1 body-text thresholds that drive the ink decisions.
- [Frontend Mentor](https://www.frontendmentor.io) — the challenge, the design files and the interaction spec.

### AI collaboration

OpenCode was my pair for this project, but not as a one-shot code generator.
We worked in thin vertical layers: first the pure `scaleFor()` function and
its tests, then the CSS export and its menu row, then the DESIGN.md section,
then the 50–950 explorer, and finally the Tailwind v4 export. Before each
layer we compared options and trade-offs; I made the product calls — OKLCH
with gamut mapping for the scales, the original colour pinned at step 500,
`@theme static` rather than plain `@theme`, and v4 only — and the agent
implemented, tested and reported back. Each finished layer was reviewed and
committed on its own.

Verification was part of the loop, not an afterthought. Every layer ended with
lint, typecheck, unit tests, a full Storybook run with the a11y addon, and a
Playwright pass at 320, 375, 667×375 and 1440. That caught things I would
otherwise have shipped: an `aria-label` on the scale rows failed axe's
`label-content-name-mismatch`, so the accessible name now comes from the
visible step and hex; and the eighth Copy palette row overflowed a 320×700
phone, which led to an internal scroll and a different anchor on narrow
screens. Rejected alternatives and the reason for each decision went into
`PROGRESS.md` (Spanish original in `PROGRESS.es.md`), so a later session —
human or agent — would not reopen them.

What worked well: small, testable units and a written decision log. What
needed care: visual requests without measurements, which is why the Figma file
and the interaction spec stayed open, and why every UI change was checked in a
real browser rather than trusted to a passing test.

## Author

- GitHub - [@barriedirk](https://github.com/barriedirk)

## Acknowledgments

Thanks to Frontend Mentor for the challenge, the design system and the
interaction spec. The palette generator, the sample page and every state in
this solution come from that material.
