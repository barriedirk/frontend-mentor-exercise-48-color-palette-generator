# paintbox — progress

_English translation. The Spanish original is [PROGRESS.es.md](./PROGRESS.es.md)._

Project progress log. Everything decided, extracted from the `.fig`, or left
pending is written down here so the next session (human or agent) does not have
to re-read the design.

- **Reference design:** `figma/color-palette-generator.fig` (git-ignored, premium material).
- **Interaction spec:** `figma/interaction-spec.md`.
- **Palette algorithm and exact copy:** `README.md`.
- **Initial data:** `starter-code/data.json`.

---

## 1. Status

| Phase | Status |
|---|---|
| React + TS + Vite scaffold | ✅ |
| Token system (colour, spacing, radius, motion, typography) | ✅ |
| Self-hosted fonts | ✅ |
| Icons and illustrations copied to `src/assets/images` | ✅ |
| Token-layer smoke page (`src/dev`) | ✅ |
| Storybook 11 + token story + tests | ✅ |
| `Logo` molecule + stories | ✅ |
| `Icon` atom (18 glyphs, 2 sizes) + stories | ✅ |
| `Button` atom (3 skins, covers Tab / Header / Generate) + stories | ✅ |
| `PaletteType`: `PaletteTypeOption` / `PaletteTypeCaption` molecules + `PaletteTypePicker` organism + stories | ✅ |
| `PaletteTypeButton` molecule (2 widths, open/pending) + stories | ✅ |
| `CopyOption` molecule (copy menu row, copied state) + stories | ✅ |
| `PaletteTypeMenu` organism (column/landscape popover) + stories | ✅ |
| `CopyPaletteMenu` organism (menu/sheet/landscape popover) + `lib/clipboard` + stories | ✅ |
| `SwatchLock` molecule (labelled/icon/compact/compact-small) + stories | ✅ |
| `SwatchCopyHex` molecule (large/small, copied, optional icon) + stories | ✅ |
| `RoleLabel` molecule (name + copyable code, three layouts) + stories | ✅ |
| Domain logic (`src/lib`) | ⏳ (`paletteModes.ts`, `clipboard.ts` done) |
| Remaining atoms / molecules / organisms | ⏳ |
| `Palette` screen (desktop) | ⏳ |
| `Preview` screen / Sample page | ✅ |
| Recent palettes + `DESIGN.md` export (README ideas) | ✅ |
| 50–950 scale: function, CSS export, `DESIGN.md` and explorer | ✅ |
| Tablet / mobile variants | ⏳ |

## 2. Stack

- **React 19 + TypeScript 7 + Vite 8**, scaffolded with `npm create vite@latest proyect -- --template react-ts`.
- **Plain CSS** with custom properties and **cascade layers** (`reset → tokens → base → components → utilities`).
- **No CSS framework, no component library.** The design already ships its own token system; a utility layer on top would only add a second source of truth.
- `strict` + `noUncheckedIndexedAccess` enabled in `tsconfig.app.json`.
- Linter: `oxlint` (the one shipped with the Vite 8 template).
- **Storybook 11** with `@storybook/react-vite`, the `docs`, `a11y`, `themes` and `vitest` addons; stories run as browser tests with Vitest 5 + Playwright. See §5.

### Commands

```bash
cd proyect
npm run dev             # http://localhost:5173
npm run build           # tsc -b + vite build
npm run typecheck       # types only
npm run lint
npm run storybook       # http://localhost:6006
npm run build-storybook # static build in storybook-static/
npx vitest --project storybook run   # stories as tests + axe
```

## 3. Structure

```
proyect/
├── .storybook/
│   ├── main.ts              # addons + stories glob
│   └── preview.tsx          # real tokens, theme and backgrounds
├── public/favicon-32x32.png
├── src/
│   ├── assets/
│   │   ├── fonts/{funnel-sans,funnel-display}/   # static 400/700 and 600/700
│   │   └── images/                               # 18 icons + logo + 4 illustrations
│   ├── components/
│   │   ├── atoms/Icon/                              # registry + what the designer drew
│   │   ├── atoms/Button/                            # 3 skins from the design
│   │   ├── molecules/Logo/                          # wordmark + dots + stories
│   │   ├── molecules/PaletteTypeOption/             # one radio, 4 sizes
│   │   ├── molecules/PaletteTypeCaption/            # name + description + hint
│   │   ├── molecules/PaletteTypeButton/             # menu trigger (2 widths + pending)
│   │   ├── molecules/CopyOption/                    # copy menu row (format + preview)
│   │   ├── molecules/SwatchLock/                    # one colour's toggle (4 sizes)
│   │   ├── molecules/SwatchCopyHex/                 # hex + copy icon (1 control)
│   │   ├── molecules/Swatch/                        # one colour: lock + hex, 6 CSS layouts
│   │   ├── organisms/PaletteTypePicker/             # fieldset of the 5 modes
│   │   ├── organisms/PaletteTypeMenu/               # trigger + popover (column / landscape)
│   │   ├── organisms/CopyPaletteMenu/               # trigger + popover (menu / sheet / landscape)
│   │   ├── templates/ pages/                        # empty, for now
│   ├── dev/                 # TokensPreview + its story: token-layer smoke test
│   ├── lib/                 # pure logic: paletteModes.ts, clipboard.ts
│   ├── state/               # store (pending)
│   ├── styles/
│   │   ├── index.css        # @layer order + imports
│   │   ├── reset.css
│   │   ├── fonts.css        # @font-face
│   │   ├── base.css         # element defaults + .sr-only
│   │   └── tokens/
│   │       ├── primitives.css
│   │       ├── semantic.css
│   │       └── typography.css
│   ├── App.tsx              # renders TokensPreview for now
│   ├── main.tsx
│   └── data.json
├── index.html
├── vitest.config.ts         # "storybook" project
├── PROGRESS.es.md         # Spanish original
└── PROGRESS.md            # this file
```

`starter-code/` is left untouched as a reference. The assets were **copied**, not
linked by relative path: the starter is not part of the build.

## 4. Tokens

Three files, two levels. Components only consume **semantic** tokens; the
primitives exist so the theme can alias them.

### 4.1 Primitives → `tokens/primitives.css`

Values read from the `.fig` `Primitives` collection (converted from RGB float to
hex, without eyeballing the rounding).

| Token | Value |
|---|---|
| `--neutral-0` | `#ffffff` |
| `--neutral-50` | `#f7f8f6` |
| `--neutral-75` | `#eef0ee` |
| `--neutral-100` | `#ecefec` |
| `--neutral-200` | `#dde1dd` |
| `--neutral-400` | `#959ca4` |
| `--neutral-500` | `#7a828b` |
| `--neutral-550` | `#737b85` |
| `--neutral-600` | `#545b63` |
| `--neutral-750` | `#33373e` |
| `--neutral-800` | `#2a2e34` |
| `--neutral-850` | `#212429` |
| `--neutral-900` | `#1b1f24` |
| `--neutral-950` | `#17191c` |
| `--violet-300` / `--violet-600` | `#b892f0` / `#6a2bc9` |
| `--green-400` / `--green-700` | `#58b374` / `#1e7a3e` |

Alphas: `--neutral-alpha-8/10/13/14/15`, `--white-alpha-15`,
`--neutral-light-alpha-18`, `--black-alpha-40/45/50`. They are `rgba()` on
purpose, so they compose over each swatch's own colour.

The **spacing ramps** (`--spacing-0…1000`: 0, 4, 8, 12, 16, 20, 24, 32, 40,
48, 64, 80), **radius** (`--corner-radius-0/8/12/16/20/full`) and **motion**
(`--motion-fast 120ms`, `--motion-base 220ms`, `--motion-slow 380ms`,
`--motion-standard cubic-bezier(.4,0,.2,1)`, `--motion-stagger 60ms`) live in
the same file.

> The radius variables `13/17/19/21` exist in Figma but do not appear used on
> any screen, so they are **not exposed**: a token without a consumer is debt.
> If they show up in Preview, they get added then.

### 4.2 Semantic → `tokens/semantic.css`

They change with `[data-theme="dark"]`. The app chrome stays light; the Sample
page's "Dark preview" toggle applies `data-theme="dark"` to the illustration
subtree, not to the document.

| Token | Light | Dark |
|---|---|---|
| `--color-background` | neutral-50 | neutral-950 |
| `--color-surface` | neutral-0 | neutral-850 |
| `--color-surface-alt` | neutral-100 | neutral-800 |
| `--color-text` | neutral-900 | neutral-75 |
| `--color-text-muted` | neutral-600 | neutral-400 |
| `--color-divider` | neutral-200 | neutral-750 |
| `--color-border` | neutral-500 | neutral-550 |
| `--color-focus` | violet-600 | violet-300 |
| `--color-pending` | green-700 | green-400 |

The `Palette type button` hover uses `--color-divider` **as a fill**: that is how
Figma links it (`color/divider`), one step darker than `surface-alt`. No hover
token was added that the design does not define.

`--color-on-swatch-light` / `--color-on-swatch-dark` and their `-hover`
variants **do not change with the theme**: they are the ink chosen by contrast
against the swatch colour, not against the app background.

Shadows: `--shadow-md` (`0 3px 8px`, toast and tooltips) and `--shadow-lg`
(`0 10px 24px -2px`, menus and popover). **There is no `--shadow-sm`**: the
variable exists in Figma but the style guide does not document its value, and it
is not invented.

### 4.3 Typography → `tokens/typography.css`

Nine presets from the style guide. They are broken into three axes so a
component can combine them freely: `--text-*` (size), `--leading-*` (line
height as a ratio) and `--tracking-*` (em).

| Preset | Role | Family | Weight | Size | Leading | Tracking |
|---|---|---|---|---|---|---|
| 1 | `--text-hero` | Sans | 700 | `clamp(28px, 23.07px + 1.315vw, 44px)` | 1.05 | −0.02em |
| 2 | `--text-display` | Sans | 700 | `clamp(24px, 21.18px + 0.751vw, 32px)` | 1.15 | −0.02em |
| 3 | `--text-heading` | Display | 600 | `clamp(24px, 22.59px + 0.376vw, 28px)` | 1.2 | 0 |
| 4 | `--text-subheading` | Display | 600 | 1.75rem (28) | 1 | +0.02em |
| 5 | `--text-label-lg` | Display | 700 | 1.375rem (22) | 1 | +0.02em |
| 6 | `--text-body-lg` | Sans | 400/700 | 1.1875rem (19) | 1.5 | 0 |
| 7 | `--text-body` | Sans | 400/700 | 1rem (16) | 1.55 | 0 |
| 8 | `--text-body-sm` | Sans | 400/700 | 0.875rem (14) | 1.45 | 0 |
| 9 | `--text-caption` | Sans | 700 | 0.8125rem (13) | 1.3 | +0.02em |

The Figma spec gives three cuts per preset (375 / 768 / 1440); the `clamp()`
values reproduce exactly those three points and the maximum the preset declares.

**Fonts:** the **static** cuts are loaded (Sans 400/700, Display 600/700), not
the variable ones, because the design uses no intermediate weights. The variable
TTFs stay in `assets/fonts/` in case they are needed later.

## 5. Storybook

Installed with `npx storybook@latest init` (Storybook **11.0.3**), which already
supports Vite 8 and React 19. Stories run as browser tests with
**Vitest 5 + Playwright (chromium)**.

### Why this way

- **`preview.tsx` imports the real CSS** (`../src/styles/index.css`), not a copy.
  If a token breaks, it breaks in the story and in the app alike. This includes
  `@font-face` and the `@layer` order.
- **The theme toolbar uses `data-theme`**, which is exactly the selector in
  `semantic.css`. There is no second theming mechanism just for Storybook.
- **Backgrounds are variables**, not hex: `bg-page` → `var(--color-background)`,
  `bg-surface`, `bg-surface-alt`. They follow the theme because they resolve at
  paint time.
- **`a11y.test: "error"`**: an axe violation fails the test. In a design system
  the addon is only useful if it breaks the build instead of giving advice.
- **The `vitest` addon is active**, so the stories are the test suite while
  `src/lib` has no unit tests of its own.

### Files

| File | Role |
|---|---|
| `.storybook/main.ts` | `src/**/*.stories.@(ts|tsx)` glob + addons |
| `.storybook/preview.tsx` | real CSS, theme via `data-theme`, backgrounds, a11y |
| `vitest.config.ts` | `storybook` project (Playwright provider, chromium) |
| `src/dev/TokensPreview.stories.tsx` | `Default`, `Dark`, `CssCheck` |

`CssCheck` is the story that proves the shared CSS really loaded: it asserts
`getComputedStyle(h1).color === "rgb(27, 31, 36)"` (that is, `--color-text`), not
just that the heading exists. A story without styles passes `toBeVisible`, so
that check is the only honest one.

### Convention for upcoming stories

- They live **next to the component**: `src/components/atoms/Button/Button.stories.tsx`
  (or `Button.stories.tsx` beside `Button.tsx`, depending on what the folder ends
  up as).
- One file per component. Visual variants are `args`; `play` only when it tests
  something the render does not (ARIA state, an interaction, resolved CSS).
- Components with state receive it through props; the global store is decorated
  once in `preview.tsx` when it exists, not story by story.

### TypeScript 7 warning

Storybook warns that TS 7 does not expose the compiler API it uses to read prop
types, and falls back to `react-docgen` (deprecated, removed in SB12). The
stories work; what is lost is the props table generated from the types. The fix
Storybook suggests is installing TS 6 in parallel with aliases
(`"typescript": "npm:@typescript/typescript6@^6"` + `"@typescript/native"`), but
that changes how `npm run build` resolves and has not been done without
confirming it.

## 6. Components

One directory per component, with the CSS and the stories beside it:

```
src/components/<layer>/<Component>/
├── <Component>.tsx
├── <Component>.css        # always inside @layer components
├── <Component>.stories.tsx
└── <extra>.ts              # large constants, if needed
```

No barrels (`index.ts`) for now: direct imports avoid cycles once a molecule
starts importing atoms.

### 6.1 `Logo` — molecule ✅

| File | What it does |
|---|---|
| `Logo.tsx` | SVG wordmark + 5 dots, `size: "lg" \| "md" \| "sm"` |
| `Logo.css` | geometry of the three Figma components |
| `wordmark.ts` | the wordmark path, extracted from `logo.svg` |
| `Logo.stories.tsx` | Desktop, Tablet, Mobile, Dark, AlternativePalette |

Decisions:

- **The wordmark is a path, not text.** In Figma it is text (Funnel Display
  28/600), but as SVG it renders identically in the stories and in the app
  without depending on the font having loaded, and it never breaks into two
  lines. The path comes from the starter's `logo.svg`, which is the same vector
  as the `.fig`.
- **The dots are HTML elements with `box-shadow`, not SVG circles.** That way the
  fill is `var(--swatch-N)` and the border is `var(--color-swatch-edge)`, which
  changes on its own in dark mode. The design's stroke (1.333px centred on the
edge) is reproduced with two 0.667px shadows, one outside and one inside: the
  dot does not lose fill diameter as it would with `border`.
- **The colours are not props.** The component reads `--swatch-1…5`; the palette
  owner writes them once on a container. The fallbacks are the design's first
  palette, so the logo looks right in isolation (docs, stories) and before the
  store exists.
- **`size` instead of its own media queries.** Desktop 34px wordmark and
  13.333 dots; tablet 31px; mobile 29px with 10px dots and a 3px gap. The
  organism placing it decides the size; the logo does not guess the breakpoint.
- **One accessible name**: the wrapper is `role="img"` with
  `aria-label="paintbox"` and the SVG and dots are `aria-hidden`, so the reader
  does not announce five decorative elements.

### 6.2 `Icon` — atom ✅

| File | What it does |
|---|---|
| `Icon.tsx` | the component; props `name`, `size`, `label` + all `SVGProps` |
| `icons.ts` | `?react` imports, name → glyph registry + natural size |
| `Icon.stories.tsx` | Default, Labelled, Sizes, AllIcons, Dark |
| `Icon.stories.css` | gallery, stories only |

18 names: the 13 UI ones (20×20) and the 5 mode diagrams (32×32). The natural
size comes from the SVG, so `<Icon name="mode-random" />` measures what the
designer drew and `size` is only used when the layout demands otherwise.

Decisions:

- **`vite-plugin-svgr`, not a `<use>` sprite.** A sprite means one `<symbol>` per
  icon, global ids and a parallel registry; on top of that, an external `<use>`
  does not inherit `currentColor` well in every engine. With SVGR each icon is a
  component: typed, tree-shakeable (only what is imported gets bundled) and the
  stroke is truly `currentColor`. The cost is one more component per icon in the
  React tree; at this scale it is irrelevant.
- **The starter SVGs were normalised, not redrawn.** `stroke="#1b1f24"` became
  `currentColor` in all 18; in the mode diagrams the `#7a828b` ring became
  `var(--color-border)` and the dots' stroke became `var(--color-swatch-edge)`.
  The dot fills stay fixed: they are the mode's illustration, not theme UI.
- **Decorative by default.** Without `label` the SVG is `aria-hidden` and has no
  `role`, which is correct inside a button that already has text. With `label`
  it becomes `role="img"` with an accessible name. Same contract as `Logo`: the
  accessible name is declared once, on the element that owns it.
- **The registry lives in `icons.ts`, not in `Icon.tsx`.** Exporting constants
  and a component from the same file breaks Fast Refresh (oxlint's
  `only-export-components`). The component kept a single value export;
  `IconName` is re-exported as a type, which is fine.
- **Storybook needs the plugin separately.** The builder does not read
  `vite.config.ts`, so `main.ts` registers `svgr()` in `viteFinal`. Without it
  the `?react` imports arrive as a data URL and React tries to create an element
  from that string (the error is `InvalidCharacterError`). If another Vite
  plugin is ever needed by the preview, it goes in the same place.

### 6.3 `Button` — atom ✅

| File | What it does |
|---|---|
| `Button.tsx` | a native `<button>`; props `variant`, `size`, `icon`, `shortcut` + all `ButtonHTMLAttributes` |
| `Button.css` | the three skins: `ghost`, `tab`, `primary` |
| `Button.stories.tsx` | HeaderButton, HeaderButtonLabelled, Tab, TabSelected, TabCompact, ToggleOn, Generate, GenerateMedium, FocusRing, Disabled, Dark |
| `Button.stories.css` | row that aligns the buttons, stories only |

The design's four controls are **the same atom** with a different fill:

| Design | `variant` | `size` | extras |
|---|---|---|---|
| `Header button` | `ghost` | `md` | `icon` without children → 40×40 |
| `Header button labelled` | `ghost` | `md` | `icon` + children |
| `Tab` | `tab` | `md` (`sm` in compact) | `role="tab"` + `aria-selected` |
| `Generate` | `primary` | `lg` (`md` without shortcut) | `shortcut="Space"` |

Measurements from the `.fig` (the reference export is at 3×, which is why the
widths match to the pixel: Tab 105, labelled 133, Generate medium 136, large
230):

| | height | padding-inline | gap | type | radius |
|---|---|---|---|---|---|
| ghost | 40 | 12 | 8 | 14/700 | full |
| tab | 40 | 16 (compact 12) | 8 | 14/700 | full |
| primary | 48 | 20 (large 32) | 8 | 16/700 | full |

States: ghost hover `surface-alt`; ghost/tab "on" `surface-alt` + 2px inner ring
`text-muted`; tab hover 2px inner ring `divider`; primary hover 2px outer ring
`text` at 2px; primary pressed 4px inner ring of the background colour at 25%;
focus 3px `focus` at 2px on every skin.

Decisions:

- **One variant, not four components.** `Header button` and
  `Header button labelled` only differ in having children; `Tab` is the same
  control with another skin. Four components would have duplicated the same
  measurements and the same focus. The cost: the props table grows a little; the
  payoff is that a height or focus change happens once.
- **The "on" state comes from ARIA, not from a prop.** The CSS looks at
  `[data-active]`, and the component derives it from `aria-pressed` or
  `aria-selected`. With a separate `active` prop, the picture and what the screen
  reader announces could contradict each other, and nothing would catch it.
  `isOn` accepts `true` and `"true"` because ARIA attributes arrive as strings
  from HTML.
- **`icon` is a `ReactNode`, not an `IconName`.** The atom does not import
  another component (`AGENTS.md` rule), so the button does not drag the 18-icon
  registry along. The owner writes `<Button icon={<Icon name="undo" />} />`.
  With children the button is text; without them it becomes a 40px square and
  requires `aria-label`.
- **The shortcut is announced once.** The `<kbd>` chip is decorative
  (`aria-hidden`); the button carries `aria-keyshortcuts="Space"`. Without that
  a reader would hear "Generate Space" and also "Space" as button content.
- **The rings do not change the layout.** The inner state uses
  `box-shadow: inset`, which takes no box; the outer rings use `outline` +
  `outline-offset: 2px`, which does not either. A `border` would have moved the
  content every time focus appeared.
- **The outline starts transparent, not `none`.** Transitions do not animate from
  `none`, so focus used to appear abruptly while the background did fade. With
  `2px solid transparent` the ring enters with the rest of the transition; focus
  only changes colour and width.
- **The pressed ring is the background colour at 25%.** In Figma it is not a
  light border: it is a 4px stroke of the page colour with `opacity: 0.25`. That
  is why it uses `color-mix` instead of a fully opaque `--color-background`,
  which looked almost white on the dark pill.
- **Hover and pressed have no story of their own.** `:hover` and `:active` are
  browser states: `userEvent` fires them with synthetic events and
  `getComputedStyle` returns the previous state. They were verified with
  Playwright against a real pointer and captures compared with the `.fig`
  exports; in Storybook you see them by hovering. The stories that do exist test
  what the render does not: accessible name, `aria-pressed`/`aria-selected`,
  `aria-keyshortcuts`, focus and disabled.
- **The `base.css` focus ring no longer sets `border-radius`.** It used to force
  8px on `:focus-visible`, which would have squared the ring of a pill button.
  The outline follows each element's own radius.

### 6.4 `Palette type` — option, caption and picker ✅

| File | What it does |
|---|---|
| `lib/paletteModes.ts` | `PaletteModeId`, `PaletteMode` and `PALETTE_MODES` (read from `data.json`) |
| `molecules/PaletteTypeOption` | a native `<input type="radio">` with 4 sizes: `label`, `cell`, `row`, `row-compact` |
| `molecules/PaletteTypeCaption` | description of the shown mode; name on preview; green hint while waiting |
| `organisms/PaletteTypePicker` | `<fieldset>` + `<legend class="sr-only">` with the five radios |

The `.fig` `Palette type` component has two axes: `Size` (4 values) and `State`
(Default / Hover / Selected / Focus). The state is **not** a prop: it comes from
the radio itself (`:checked`) and from the browser (`:hover`, `:focus-visible`).
Measurements verified in the browser against the `.fig` (they match to the
pixel):

| Size | height | padding | gap | icon | radius | type |
|---|---|---|---|---|---|---|
| `label` (desktop) | 69 | 8 / 12 | 4 | 32 | 16 | 13/700, tracking 0.02em |
| `cell` (tablet) | 61 | 8 / 12 | 4 | 24 | 16 | 13/700 |
| `row` (menu) | 61 | 8 / 16 | 12 | 24 | 12 | 16/700 + 14/400 |
| `row-compact` | 53 | 4 / 16 | 12 | 24 | 12 | 16/700 + 14/400 |

Selected: `surface-alt` fill + 2px inner ring `text-muted`, and the tick as a
second signal (it does not rely on colour alone). Hover: 2px inner ring
`divider`. Focus: 3px `focus` at 2px, same as `Button`. The widths of the five
modes (75.5 / 105.7 / 89.4 / 123 / 65.5) match Figma, so the font and tracking
are right.

Decisions:

- **A native radio, not five buttons.** The group is a single tab stop, arrows
  move and select, and the state is announced as "checked" without any `aria-*`
  of ours. The browser also already implements wrapping from the last to the
  first. The keyboard spec in `figma/interaction-spec.md` comes for free.
- **The transparent input is the whole box.** It is stretched over the `<label>`
  (`position: absolute; inset: 0`) and inherits the container's radius. That
  makes it the click target, the focus ring (global `:focus-visible`) and the
  real control at once. There is no decorative `<span>` acting as the radio.
- **The hint and the description are not read twice.** Each radio carries its
  description with `aria-describedby`; the visible caption is `aria-hidden`
  because it is the same copy. If the caption were a live region, every hover
  would repeat the sentence. The announcement on choosing ("Complementary
  picked. Generate to use it.") belongs to the page, not the component.
- **The name only appears when previewing another mode.** In Default the caption
  shows only the description (the group already says which one is selected); on
  Hover, the mode name goes on top, as in the `Desktop - Palette - Hover` frame.
- **The caption is a sibling of the picker, not a child.** The design places it
  beside the group on desktop and next to Generate on tablet (`Caption and
  Generate`). If the picker wrapped it, on tablet Generate would be centred
  against both instead of aligned with the caption row. The page composes the
  three and decides the caption size (`md` / `sm`).
- **Desktop and tablet change two things, not the DOM.** `label` leaves the cells
  at their natural width (a group of 530 in the design); `cell` shares them
  equally (`flex: 1 1 0`, a group of 704). In the `.fig` the group's radios are
  137.6 each, exactly `(704 − 16) / 5`.
- **Hover and Focus have no frozen story.** `:hover` is the browser's; the ring
  shows by hovering. Focus is tested in the `Button` stories with
  `focus({ focusVisible: true })`; in the picker it shows in the `ChangeMode`
  story (the click leaves the ring) and the keyboard test covers it.
- **`row` and `row-compact` are built even though the mobile menu does not exist
  yet.** They are the same atom with another layout; having them now avoids
  duplicating the control when the popover arrives.

### 6.5 `Palette type button` — molecule ✅

| File | What it does |
|---|---|
| `molecules/PaletteTypeButton` | native `<button>` with diagram, hint, name and chevron; props `layout` and `pending` |

The `Palette type button` set (`16:830`) has three axes: `Layout` (Default /
Rail), `State` (Default / Hover / Focus / Open) and `Waiting` (Off / On). The
state is **not** a prop: `Open` comes from `aria-expanded`, and `Hover` /
`Focus` from the browser.

| Layout | width | height | padding | gap | text | diagram | chevron |
|---|---|---|---|---|---|---|---|
| `default` | 236 | 48 | 4 / 16 / 4 / 12 | 8 | 148 | 24 | 20 |
| `rail` | 176 | 48 | 4 / 12 / 4 / 8 | 4 | 104 | 24 | 20 |

Hint 13/700 with 0.02em tracking in `text-muted`; name 14/700 in `text`.
Default `surface-alt`; hover `divider` fill and the hint rises to `text`; open
with a 2px inner ring `text-muted`; focus 3px `focus` at 2px. `pending` changes
the hint to "Tap Generate" and paints it with `--color-pending`.

Decisions:

- **The open ring comes from `aria-expanded`.** Just as `Button` derives "on"
  from `aria-pressed` / `aria-selected`, here there is no visual `open` that can
  drift from what is announced. The molecule sets `aria-expanded={false}` by
  default: it is always a disclosure. Whoever composes the popover passes
  `aria-controls`, `onClick` and the state; no state is kept here.
- **`pending`, not `waiting`.** The prop uses the vocabulary
  `PaletteTypeCaption` and `--color-pending` already share; in Figma the axis is
  called `Waiting`.
- **Widths with `min-inline-size`, not `inline-size`.** The design fixes 236/176
  because it reserves room for the longest name. With `min-*` the measure is the
  same for all five modes and the control can grow a pixel rather than clip
  "Complementary"; a template can also stretch it.
- **The accessible name is the visible text.** A fixed `aria-label` was tried
  and axe rejects it (`label-content-name-mismatch`) as soon as the hint says
  "Tap Generate". The button is now called "Palette type Analogous" or "Tap
  Generate Analogous", exactly what is read. The "Complementary picked. Generate
  to use it." announcement still belongs to the page; the button only says which
  mode it shows.
- **The `{" "}` at the end of the hint is not an oversight.** Axe concatenates
  the two spans without a space when checking `label-content-name-mismatch` and
  would get "typeAnalogous"; the trailing space (trimmed on render) makes the
  visible text tokenise the same way as the name.
- **No hover story.** `:hover` is the browser's and `userEvent.hover()` does not
  move a real pointer: the background does not change in the test (checked). It
  is reviewed by hand; what is frozen is `Open`, `Focus`, `Pending` and the two
  widths.
- **Measurements verified against the `.fig`:** `compare_image` gives 0.24–0.32%
  differing pixels (one glyph edge of "Analogous") in Default, Rail, Pending and
  Open, and 0.15% in Hover and Hover+Waiting (with a real pointer); diagram, text
  and chevron land where the design puts them (≤ 0.2px).
- **The menu already exists, in another layer.** This molecule is only the
  trigger; the popover combining `PaletteTypeButton` + `PaletteTypePicker` is
  `organisms/PaletteTypeMenu` (§6.7). That is why the button does not import the
  picker.

### 6.6 `Copy option` — molecule ✅

A native `<button>` with title and preview: the `Copy palette menu` row
(`383:1129`), which offers **CSS variables**, **Hex codes** and **A link to this
palette**.

| Height | Padding | Gap | Radius | Type |
|---|---|---|---|---|
| 61 | 8 / 12 | 12 | 12 | 16/700 over 14/400 |

States of the set: `Default`, `Hover` (`surface-alt`), `Copied` (20px `check`
icon next to the title) and `Focus`. The component is controlled (`format`,
`preview`, `copied`): whoever uses it decides the width — the row fills its menu
— and turns `copied` on only if the clipboard resolved. The toast announces
"Copied as CSS variables"; the row announces nothing on its own.

Decisions:

- **The visible title is the name; the preview is the description.** The name
  comes from the content; the visible preview is `aria-hidden` and the full text
  travels in a `<span hidden>` referenced with `aria-describedby`, the same
  pattern as `PaletteTypeOption`. Without that split, the name of every option
  would be a line of CSS, and with `aria-describedby` on the visible preview axe
  would see visible text outside the name (`label-content-name-mismatch`).
- **The preview is truncated with an ellipsis, not clipped.** The full text stays
  in the DOM and in the description, so the payload is copied in full even when
  the menu is narrow. The title truncates too, so it does not break mid-glyph.
- **`copied` belongs to the page, not the component.** Like `aria-expanded` in
  `PaletteTypeButton`: if the clipboard fails, the page never turns the check on,
  so the drawing cannot contradict the result. Clearing it (together with the
  toast) is also the page's job.
- **The check is decorative.** `Icon` already applies `aria-hidden` without a
  `label`, and the name does not change when copying.
- **Hover with `surface-alt`.** That is Figma's binding for this row, different
  from the `divider` of the palette trigger; the design is respected and noted so
  it does not look like an inconsistency.
- **System focus.** Figma draws the ring at 5px; we use the shared 3px at 2px so
  focus looks the same on every control.
- **Measurements verified:** 256×61.1, padding 8/12, radius 12, title 16/700
  (24.8) and preview 14/400 (20.3). `compare_image` gives 0.5–0.9 % differing
  pixels, all text (glyph edges from the 0.2px rounding between the Figma line
  and the CSS one); on Hover the non-text difference is 0 %.
- **No hover story**, for the same reason as in `PaletteTypeButton`: it was
  checked with a real pointer and the background resolves to
  `--color-surface-alt`.
- **The menu does not live here.** The `Copy palette menu` organism (three
  `CopyOption`s, header and result feedback) is the next step; this molecule does
  not import it.

### 6.7 `Palette type menu` — organism ✅

| File | What it does |
|---|---|
| `organisms/PaletteTypeMenu` | Trigger + panel: `PaletteTypeButton` + `PaletteTypePicker`, with the popover, focus and closing |

It combines `PaletteTypeButton` and `PaletteTypePicker` into a single organism
that owns the open/closed state. The `Palette type menu` set (`228:3900`) has
two variants:

| Layout | width | height | rows | trigger |
|---|---|---|---|---|
| `column` | `min(459, 100vw - 16)` | 494.4 | `row` at 92 | 236 (`default`) |
| `landscape` | 459 | 295 | `row-compact` at 52.2 | 176 (`rail`) |

Padding 8, gap 4, radius 16, 1px `divider` border and `shadow-lg`; the panel is
`surface`. In portrait it opens **above** the trigger, centred with 8px on each
side; in landscape it goes bottom-left, also 8px from the edge, and the trigger
stays top-right without the panel covering it.

Decisions:

- **Native `popover="auto"`, not a `<div>` with `position: absolute`.** The top
  layer, light dismiss, Escape, focus return and the outside tap still reaching
  its destination (Generate) all come from the browser. A custom menu would have
  to reimplement the four and always forgets one. The trigger uses
  `popovertarget`; `commandfor` is not in React 19.3's types yet but
  `popovertarget` is, and there is no `command` to give here.
- **There is a real radio group inside.** `PaletteTypePicker` already was one: a
  single tab stop, arrows, wrap and "checked" come from the browser. The menu
  does not add a second keyboard system; it only listens for where focus ends
  up.
- **On open, focus goes to the chosen row.** The interaction spec asks for it.
  It happens in `toggle`, when the panel is already visible; the focus is
  programmatic and `:focus-visible` decides whether to draw the ring, so with a
  mouse or finger it does not appear and with a keyboard it does (checked with a
  real click and with Enter: `false` / `true`).
- **Arrows do not close; choosing does.** Arrows, Home and End move the radio and
  fire a `click` with `detail: 0`, indistinguishable from choosing with the
  keyboard if only the click is looked at. The organism marks the navigation
  `keydown` and skips that click: the user can walk the five descriptions and
  decide afterwards. A pointer click, Enter, Space or a screen-reader activation
  choose and close. The `pointerdown` clears the mark so an arrow without a click
  does not swallow the next tap.
- **Focus returns to the trigger before hiding.** The button is focused and then
  `hidePopover()` runs; the browser would already do it, but making it explicit
  keeps the same order with the fallback and with any close that does not come
  from the popover.
- **Placement: CSS anchor positioning, with a measured fallback.** In portrait
  the panel anchors to the trigger with `anchor(top) + 8px` under `@supports`;
  if the browser has no anchor positioning, a `beforetoggle` handler measures the
  trigger's distance to the viewport and writes it to a custom property. Without
  that, the browser would centre the popover on screen and the menu would float
  far from the control. In landscape it is not needed: its place is fixed
  (bottom-left) and does not depend on the trigger.
- **`display: contents` on the wrapper.** The trigger stays a direct child of
  the template's control row (which may be flex or grid) without an intermediate
  `div` breaking the layout; the panel lives in the top layer and does not
  count.
- **`useId` is sanitised before being used as `anchor-name`.** The ids React
  generates are valid as `id` but not always as a CSS ident; the organism keeps
  letters, digits, `_` and `-` before building the `anchor-name`.
- **Rows of 92 in portrait and 52.2 in landscape.** The standalone row measures
  61 (`row`) and 53 (`row-compact`). The one-column menu stretches them to 92 so
  the two-line description fits and the five rows weigh the same; landscape
  fixes them at 52.2, which is what the frame measures: 0.8px per row invisible,
  but without that adjustment the panel came out 4px taller than the design's
  295. The text overflows 0.4px top and bottom and is not clipped.
- **The panel does not leave the screen.** `max-block-size` and
  `overflow-y: auto` cover a short phone or an open keyboard; the 494 of
  portrait does not fit every viewport.
- **Measurements verified against the `.fig`:** 359×494 in portrait and 459×295
  in landscape, with the trigger at 8px. `compare_image` gives **2.8 %** differing
  pixels in `column` (2.6 points are text: glyph edges) and **3.9 %** in
  `landscape` (2.5 text); the rest is the 2px ring of the chosen row, which falls
  on fractional coordinates. Icons, ticks and fills land at ≤ 0.2px.
- **Escape and light dismiss cannot be tested with synthetic events.**
  `userEvent` dispatches untrusted events, and the browser only closes the
  popover with real input; that is why `OutsideClick` proves the click reaches
  the background and `PlatformClose` calls `hidePopover()` (the same path Escape
  and the outside tap use) and checks that `aria-expanded` and focus are still
  there. The native behaviour was checked with Playwright and a real pointer.

### 6.8 `Copy palette menu` — organism ✅

| File | What it does |
|---|---|
| `organisms/CopyPaletteMenu` | Trigger + panel: three `CopyOption`s, header, copy and closing |
| `lib/clipboard.ts` | `copyText`: `true` if the clipboard accepted, `false` on any rejection |

It combines the header `Button` with the three `CopyOption` rows and owns the
open/closed state. The `Copy palette menu` set (`383:1129`) has `Menu` and
`Sheet`; landscape comes from another instance (`390:1167`):

| Layout | size | rows | radius | shadow | trigger |
|---|---|---|---|---|---|
| `menu` | 272 × 254 | 69 | 20 | — | 133 × 40 with text |
| `sheet` | 359 × 295 | 80 | 16 | `shadow-lg` | 40 × 40, icon only |
| `landscape` | 459 × 295, bottom-left | 80 | 16 | `shadow-lg` | 40 × 40, icon only |

Padding 8, 1px `divider` border, header 13/700 `text-muted` with 8/12/4 and rows
that fill the panel. `sheet` and `landscape` add 12px of block padding, which is
what takes their 80px rows to offset 42 of the frame and leaves the panel at
295. In `menu` and `sheet` the panel hangs 8px below the trigger and its right
edge sticks out 4px (where the open ring falls); `landscape` ignores the trigger
and sticks to the bottom-left at 8px.

Decisions:

- **Native `popover="auto"` again.** Top layer, light dismiss, Escape and the
  outside click still reaching the page come from the browser; the trigger uses
  `popovertarget` and `aria-expanded`. `aria-controls` points at the panel and
  `role="group"` + the header give it an accessible name.
- **On open, focus goes to the first option.** The spec asks for it. It happens
  in `toggle`, with the panel already visible; the focus is programmatic and
  `:focus-visible` decides the ring, so a real click does not draw it and the
  keyboard does (checked with Playwright: `false` / `true`). Tab walks the three
  rows.
- **Closing returns focus before hiding.** The choosing path focuses the trigger
  and then calls `hidePopover()`, so the order does not depend on whether the
  browser restores focus. Escape and the outside click are resolved by the
  browser; with real input, focus returns to the trigger on Escape, and on an
  outside click it stays where the user just clicked.
- **The copy is honest.** `copyText` turns a context without
  `navigator.clipboard`, a denied permission or a document without focus into
  `false`; it never throws. The row turns on only with `true`, and the panel
  waits 600ms so the tick is seen before closing. With `false` there is no tick,
  the menu stays open and does not close on its own.
- **The toast does not live in this organism.** The same `Toast` serves copying a
  hex and Generate with everything locked, so it belongs to the page (a single
  live region). The menu delivers `onCopyResult(option, ok)` and the page decides
  the message: "Copied as CSS variables" / "Copied as hex codes" / "Copied a link
  to this palette" or "Couldn't copy the palette. Try again.". That way the
  organism does not invent a message the page cannot share.
- **The payload is not the preview.** The preview is a one-line sample; the
  payload is what gets copied. For the link, the preview describes the
  destination ("Opens these exact colours") instead of showing the whole URL. The
  previews are passed by the page with the palette at the time of opening.
- **CSS anchor positioning, with a measured fallback.** `anchor(bottom) + 8px`
  and `anchor(right) - 4px`; the sign matters: `anchor(right)` is measured
  inwards from the viewport, so the overlap is subtracted. Without anchor
  positioning, a `beforetoggle` handler measures the trigger and writes both
  distances to custom properties. `landscape` is not anchored: its place is
  fixed.
- **The open look comes from `aria-expanded`.** `Button` applies its "on" state
  when the disclosure is expanded: `surface-alt` fill and a 2px `text-muted`
  inner ring, which is exactly the frame's fill and stroke. There is no second
  prop that could contradict what is announced.
- **Desktop width: 272, not 267.2.** The system component measures 272 and the
  frame instance 267.2 (4.8px less, for no apparent reason); the component is
  respected. The difference only changes where the hex preview truncates.
- **`useId` sanitised for `anchor-name`.** React's id works as `id` but not
  always as a CSS ident; the organism keeps letters, digits, `_` and `-`.
- **The timer is cancelled on close.** If the user closes during the 600ms, no
  `setTimeout` is left to close a reopened menu; `copiedId` is cleared too. A
  copy in flight is ignored if the panel is no longer open, but its result is
  still reported, which is what happened.
- **Measurements verified against the `.fig`:** 272×254.2, 359×294.9 and
  459×294.9; 8px gap and right edge at 4px in both dropdowns, 8/8 in landscape.
  `compare_image` with threshold 16 gives **0 % non-text pixels** in all three;
  the total is 3.7 % in `menu`, 2.5 % in `sheet` and 2.0 % in `landscape`, all
  glyph edges. The large differences on the first attempt were the focus ring
  `userEvent` leaves in tests, not a layout fault.
- **9 stories:** closed, the three layouts, copied with tick and close at 600ms,
  failure that leaves it open, keyboard, platform close and dark. Closing with
  Escape/light dismiss was checked with Playwright and real input, because
  `userEvent` does not fire them.

### 6.9 `Swatch lock` — molecule ✅

| File | What it does |
|---|---|
| `molecules/SwatchLock` | Toggle for one colour: padlock + word/hex, four sizes |
| `molecules/SwatchLock/SwatchLock.stories.tsx` | 11 stories; the four sizes, locked, focus, toggle and gallery |

The `Lock` set (`6:215`) has four sizes. The component covers all of them
because the same control appears in the column, in the desktop row and in both
Preview strips:

| Size | Box | Dot | Icon | Word |
|---|---|---|---|---|
| `labelled` | 122 × 40, full radius | — | 20 | "Lock" / "Locked", 19/700 |
| `icon` | 40 × 40, full radius | — | 20 | hidden (`sr-only`) |
| `compact` | fills the tile (64 × 56 in the set) | 32 | 20 | hidden |
| `compact-small` | fills the tile (64 × 56 in the set) | 20 | 16 | hidden |

`compact` and `compact-small` do not set their box: the mobile strip gives them
64 × 56 and the landscape row only 29.4 of height. That is why the control fills
the swatch's width and height. The big dot is the area filled when locking; the
colour is still visible around it.

States: `Default` (2px inner ink border), `Hover` (ink at 15%), `Locked` (ink
fill with the content in the opposite ink; in compact only the dot is filled)
and `Focus` (ink ring). The ink belongs to the swatch, not the theme:
`ink="dark"` on light colours and `light` on dark ones, with the
`--color-on-swatch-*` tokens.

Decisions:

- **`aria-pressed` and the word come from the same prop.** `locked` paints the
  state and sets `aria-pressed`; there is no visual flag that could contradict
  what is announced. The accessible name is made of the visible text ("Lock" /
  "Locked") plus the hex in `sr-only`: "Lock #EEE8DF". A fixed `aria-label` would
  read the same, but could drift from the word on screen.
- **Both padlocks are in the DOM.** One is hidden with CSS. That way hover can
  show the next state without React state: closed over an open Lock, open over a
  locked one. The rule lives in `@media (hover: hover) and (pointer: fine)`, so a
  tap does not leave the wrong padlock.
- **The border is an inset `box-shadow`, not a `border`.** Figma draws the stroke
  inside the frame; a 2px CSS border would eat 2px of the content width. With the
  inset shadow the content keeps the design's 90px and the button still measures
  122. `labelled`'s `locked` measures a real 122.36 (the word "Locked" is 0.36px
  wider than Figma's gap), without clipping.
- **Focus is the design's ring, not the shared violet.** Three bands: 2px ink,
  3px of on-swatch white as a separator and 2px ink. It is drawn in `::after`
  with `inset: -7px`; the button's `box-shadow` cannot do it without fighting the
  inner border. In `compact` the ring radius is 19 (12 + 7). In forced-colors it
  is replaced by a real `outline`, because shadows disappear.
- **No hover story.** `userEvent.hover()` does not activate `:hover` (checked:
  the icon does not change). Real hover was verified with Playwright and a
  trusted mouse: 15% fill, padlock closed when passing over the unlocked one,
  open when passing over the locked one. The stories do freeze focus, toggle and
  the four sizes.
- **Measurements verified against the `.fig`.** `compare_image` with threshold
  16: unlocked `compact` **0.27 %** with no regions; locked `compact` 0.75 %
  (icon edges). In labelled, 2.5 % unlocked (1.0 non-text) and 3.0 % locked
  (0.6 non-text); icon 3.2 % and 1.9 %, almost all the padlock ring. Hover and
  locked hover land at 2.3 % / 2.9 %, again text and anti-aliasing. The boxes,
  dots and colours land where the design puts them.
- **11 stories:** labelled (default and locked), icon (default and locked),
  compact and compact-small (default and locked), focus, controlled toggle and
  the gallery of both inks.

### 6.10 `Swatch copy hex` — molecule ✅

| File | What it does |
|---|---|
| `molecules/SwatchCopyHex` | Hex code + copy icon as a single button |
| `molecules/SwatchCopyHex/SwatchCopyHex.stories.tsx` | 8 stories; two sizes, copied, without icon, focus, action and gallery |

The `Copy hex` set (`6:320`) has 16 variants: `Ink` (dark/light) × `Size`
(large/small) × `State` (default/hover/focus/copied). The component covers the
three dimensions:

| Size | Height | Padding | Gap | Code | Icon ring | Icon |
|---|---|---|---|---|---|---|
| `large` | 40 | 8 | 4 | 28/600/28, tracking 0.56px | 36 | 20 |
| `small` | 40 | 4 | 4 | 22/700/22 | 28 | 20 |

The width comes from the content, as in Figma: 186 for the large `#EEE8DF`, 145
for the small one with an icon and 113 for the strip where the icon is not
drawn. The code keeps its own 4px of padding, and the preset's `0.02em`.

Decisions:

- **The name `SwatchCopyHex`.** It is the parallel of `SwatchLock` (where it
  lives + what it does) and keeps `CopyHex` from being confused with the menu
  organism. The alternatives `SwatchHex` (does not say it copies) and
  `HexCopyButton` (describes the label, not the context) were discarded.
- **A single control.** The code and the icon are not two buttons: one tab stop,
  one `onClick` and an accessible name "Copy #EEE8DF". The verb goes in an
  `sr-only` before the visible code, so the name contains the on-screen text; the
  icon is decorative and adds no second name.
- **`copied` is controlled and the component does not touch the clipboard.**
  Like `CopyOption`, it draws the tick when the page confirms the copy worked.
  The 1.2s timer and the toast live in the page; that way a clipboard failure can
  never show a tick or say "Copied".
- **The icon is optional (`showIcon`).** In Figma the strip hides the copy
  button on the instance; it is not a property of the size. That is why `size`
  and `showIcon` are separate axes: the strip uses `small` + `showIcon={false}`,
  and the other sizes keep the icon.
- **Hover with underline and ring.** The underline is a 2px `text-decoration`
  with `text-underline-offset: 3px`, not a border: it follows the glyphs and
  survives forced-colors and text zoom. The icon ring is filled with the
  swatch's ink at 15 %. Both live in `@media (hover: hover) and (pointer: fine)`,
  so a touch tap does not leave the hover stuck.
- **Focus with the ink ring.** The same three bands as the Lock (2px ink, 3px
  white, 2px ink) in `::after` with `inset: -7px`; the shared violet outline is
  replaced, not added. In forced-colors a real outline is used.
- **No hover story.** `userEvent.hover()` does not activate `:hover`; it was
  verified with Playwright and a real mouse: `underline` of 2px, `offset` 3px and
  a `rgba(27, 31, 36, 0.15)` fill when passing over the icon. The stories freeze
  the states that can be mounted.
- **Measurements against the `.fig`.** `compare_image` with threshold 16 and the
  width fixed to the design's: large 3.2% total / **0.2% non-text**, hover 3.2%
  / 0.17%, copied **0% non-text**, small 4.3% / 0.75%, strip 4.3% / **0%
  non-text**. The rest are glyph edges: the browser font does not rasterise
  exactly like Figma, but the boxes, the icon, the tick and the ring land where
  they should.
- **8 stories:** default, copied, light, small, strip without icon, focus,
  controlled action and the gallery of both inks.

### 6.11 `Swatch` — molecule ✅

| File | What it does |
|---|---|
| `molecules/Swatch` | One colour with its lock and its hex above; six compositions by container query |
| `molecules/Swatch/Swatch.stories.tsx` | 13 stories; the six layouts, the narrowest column, two inks, locked, copied, actions, tab order and gallery |

The `Swatch` set (`6:379`) has six `Layout` variants: `Column`, `Row`,
`Row Compact`, `Strip`, `Strip Icon` and `Strip Compact`. The component has no
`layout` prop: it is an inline-size container and the same DOM recomposes at the
widths the design already uses on the page.

| Context | Swatch width | Composition |
|---|---|---|
| `palette` | < 320 | 259 column: hex below, `labelled` lock above |
| `palette` | 320–399 | 351 row: hex on the left, `labelled` lock collapsed to 40 |
| `palette` | ≥ 400 | 704 row: hex on the left, `labelled` lock with word |
| `preview` | < 100 | 64 × 56 tile: only the `compact` lock, which fills the tile |
| `preview` | 100–179 | 131 strip: only the lock, as a 40 circle |
| `preview` | ≥ 180 | 259 strip: `small` hex without icon + 40 lock |

The breakpoints (320, 400, 100, 180) separate exactly the design's measurements
(259/351/704 and 64/131/259). The `Row Compact` state (451 × 51, 32 lock and
32-high `Copy hex`) is pending: `SwatchCopyHex` has no 32 size and in landscape
the row depends on a viewport media query, not the container width. It will be
added with the header bar or when `PalettePage` is mounted.

Decisions:

- **The molecule composes molecules, with a documented exception.**
  `SwatchLock` and `SwatchCopyHex` only make sense inside a colour; moving the
  composition up to an organism would put the palette grid in the page. The
  exception is noted in `AGENTS.md` and here, and it is the project's only one.
- **The layout is CSS, not a prop.** Figma needs six variants because a
  component does not reflow; with `container: swatch / inline-size` the same DOM
  goes from column to row and to the three strips. The layout rules go in
  `__body`, not the container: a container query can only style descendants.
- **Fixed tab order: lock → hex.** It is the interaction spec's order and it
  holds at every breakpoint. In rows and in the strip the hex is painted on the
  left with `order: -1`, so the design's visual order does not change the focus
  order. It is a deliberate exception to "do not reorder focusable content": the
  pair has no semantic order and a stable tab between breakpoints is better for
  keyboards. The alternative, `reading-flow`, is not supported enough.
- **The `labelled` lock collapses, the `compact` one expands.** In the 351 row
  the lock keeps its `labelled` size (and its name "Lock #EEE8DF") but the word
  is clipped with `clip-path` instead of `display: none`, so it stays in the
  accessibility tree. In the 131 strip the `compact` one goes from filling the
  tile to a 40 circle with the same fill and hover, and in the 64 tile it fills
  it again with the 32 dot.
- **The hex is not a second tab stop in the narrow strips.** Below 180 it is
  hidden with `display: none`, out of the tree, because the lock already carries
  the colour in its name. Leaving the copy button hidden but focusable would
  have created an invisible tab stop.
- **The 2px border is an inset shadow.** Figma draws the stroke inside the
  frame; a `border` would add 2px to the content. In forced-colors the shadow
  disappears, so the tile gets an inset `CanvasText` outline.
- **Padding per state.** Column 16/16/16/8 (the 8 on the left aligns the hex with
  the design's text); row 12/12/12/4 (4 + the hex's 8 gives 12 visible); strip 8;
  strip-icon 12; tile 0. The column's lock carries 8px extra so its border falls
  on the hex text's edge.
- **Measurements against the `.fig` with `compare_image` (threshold 16):**
  column **1.16 %** (0.72 non-text), 351 row **1.90 %** (0.47), 704 row
  **1.47 %** (0.79), strip **3.36 %** (0.78), strip-icon **1.42 %** (1.42, all
  the lock ring) and strip-compact **0.86 %** (0.86). The strip's total is almost
  all 22/700 code glyphs; boxes, order, lock and borders land where the design
  puts them. The first attempt gave 12.7 % in the strip because the hex ended up
  on the right: the Preview row's `order: -1` was missing.
- **13 stories:** column, narrow column, row, row with word, light ink, the three
  strips, copied, actions, tab order, controlled toggle and gallery. The
  measurements are asserted with `boundingBox` (259 × 679, 351 × 113.6,
  704 × 147.8) and the focus order with `userEvent.tab()`.
- **The code does not shrink: the page stacks rows.** It was first tried to drop
  the code to the `small` preset (22/700, 28 icon) below 210px of swatch and to
  remove the icon below 169; it was discarded because the copy affordance changed
  shape with the width. Now `AppPage` stops drawing columns below 1200 (see §10),
  so the narrowest column that exists measures 211: 8 inset + 186 code + 17
  spare, and the code always keeps its 28px and its 36 icon. `ColumnNarrow` sets
  that floor: at 211.2 × 300 it asserts 28px, a 36 icon and that the code stays
  inside the swatch. There is no swatch state where the code changes size.

### 6.12 `Tooltip` — molecule ✅

| File | What it does |
|---|---|
| `molecules/Tooltip` | The help pill: `label` + optional `shortcut`; owns hover, focus, Escape and the controlled close |
| `molecules/Tooltip/Tooltip.stories.tsx` | 12 stories; open with/without shortcut, right side, viewport edge, hover, hoverable, focus + Escape, focus that outlives the pointer, touch, disabled, menu open and the sides gallery |

The `Tooltip` (`90:2742`) is a standalone component, not a set: its properties
are `Label`, `Shortcut` and `Has shortcut`. It measures 25 high, padding 4/12,
gap 8, full radius, text 13/700/16.9 with 0.02em tracking, and the shortcut at
80 %.

Decisions:

- **The 2px white ring goes outside.** Figma draws it with
  `strokeAlign=OUTSIDE`: the dark fill takes the whole 84 × 25 frame and the ring
  separates it from whatever is behind. It is implemented with
  `box-shadow: 0 0 0 2px var(--color-surface)` (plus `--shadow-md`), not with
  `border` (which would add size) nor an inset shadow (which would steal padding
  and the fill would stop filling the box).
- **Visibility belongs to the component; the trigger enters as `children`.** A
  `Tooltip` that only painted the pill would force every organism to repeat the
  timings, the focus and the touch. This way the molecule composes the atom it
  receives, still has no business logic, and the header only provides the button.
- **A single timer for opening and closing**, with the `--motion-fast` delay
  (120 ms) read from the token; with reduced motion the delay is 0 because the
  token does not change. The 220 ms fade is set by CSS. There is no displacement:
  the interaction guide only asks for it on the toast.
- **Pointer and focus are tracked separately.** They are two reasons to show the
  same pill and losing one must not hide it while the other remains: with a
  single flag, moving the mouse over a keyboard-focused button and then away
  turned the tooltip off even though focus remained. Escape leaves a latch that
  only releases when both have gone. `FocusOutlivesThePointer` proves it.
- **Hoverable (WCAG 1.4.13).** The pill is a descendant of the anchor, so
  crossing the 8px and entering it cancels the pending close; it also has
  `pointer-events: auto` while open. The `StaysOpenWhileHovered` story proves it.
- **Escape dismisses it without moving focus** (1.4.13's third condition) and
  `stopPropagation` keeps the same Escape from also closing an open menu. It
  shows again when focus or the pointer leaves and comes back.
- **Touch and disabled do not open it.** The pointer has to be `pointerType:
  "mouse"` and the focus has to be `:focus-visible`; a disabled button is
  detected with `:disabled` on the anchor.
- **`open` is the controlled close.** The page passes `open={false}` while the
  Copy palette menu is open. That close forgets the interest, so when the menu
  closes the pill does not reappear under the same pointer; a new hover is
  needed. `open` also serves the review stories.
- **Visual help only.** The pill is `aria-hidden` and is not linked with
  `aria-describedby`: the button's name already carries the same words and the
  spec asks that a screen reader not hear them twice. That is why
  `popover="hint"` + `interestfor` was discarded (it would need two polyfills and
  would expose the text in the accessibility tree).
- **Position with 8px on all four sides.** Figma separates Undo's 30px below and
  Dark preview's 8px to the right; it is normalised to 8px, which is what the
  design uses next to the button. `side` accepts `top | bottom | left | right`,
  `bottom` by default.
- **The pill moves away from the viewport edge.** The anchor centres it, so near
  an edge (the Dark preview button or any header control on mobile) it went off
  the page and opened horizontal scroll. `lib/tooltip.ts` computes a shift with
  an 8px margin and the component applies it with `--tooltip-shift` in
  `translate`, without touching the layout. It is measured with
  `useLayoutEffect` on every render (the header moves the anchor when changing
  tab, without a `resize`) and also on resize. It is measured **while closed
  too**: the pill uses `visibility`, not `display`, and a closed one outside the
  viewport widened the document all the same. 5 unit tests cover the
  calculation.
- **Measurement against the `.fig` with `compare_image` (threshold 16):**
  **5.76 %** (1.13 non-text, 4.63 text). The non-text part is the ring's corners;
  the text is glyph anti-aliasing, with the boxes and lines in place.
- **12 stories:** `Default` (Undo + ⌘Z), `WithoutShortcut` (Dark preview),
  `SideRight`, `NearViewportEdge`, `HoverShows`, `StaysOpenWhileHovered`,
  `FocusOutlivesThePointer`, `FocusShowsAndEscapeDismisses`, `TouchIgnored`,
  `DisabledTrigger`, `HiddenWhileMenuOpen` and `AllSides`.

### 6.13 `Toast` — molecule ✅

| File | What it does |
|---|---|
| `molecules/Toast` | The result pill: `message`, `tone` (`success \| failure`), `width` (`hug \| wide \| full`) and a controlled `open` |
| `molecules/Toast/Toast.stories.tsx` | 10 stories; success, failure, wide width, full, two lines, closed, enter/leave, autodismiss, new message and message sheet |

The `Toast` (`6:391`) is a set with `Result` × `Width`. Common measurements:
padding 8/16, gap 8, full radius, text 14/700/20.3, 20 icon, `#1b1f24` fill,
white text and a 2px white ring outside. `Full` and `Wide` carry a
`0 3 8 #1b1f24/10.2 %` shadow; the `.fig`'s `Hug` does not.

Decisions:

- **40px minimum height, not 36.** The 1440 frame measures 36.3 (8 + 20.3 + 8),
  but the tablet and mobile instances measure 40. One rule for all screens:
  `min-block-size: 40px` with the same padding.
- **Two lines grow in whole lines.** The long message gives
  8 + 2 × 20.3 + 8 ≈ 56.6, not the 72 of the standalone mobile instance, which
  also used padding 16. It is the normalisation agreed for point 3.
- **Shadow on all three widths.** The `.fig` only draws it on `Full` and `Wide`;
  `--shadow-md` is used on `Hug` too so the pill separates the same way from a
  colour well. It is intentional, not a leak from the design.
- **`width` replicates the set's variants.** `hug` measures its text; `wide` has
  a 313px minimum; `full` fills its placement and aligns to the start. `wide`'s
  minimum is a flat 313px, not `min(313px, 100%)`: a percentage in a
  shrink-to-fit container (a story's centred root) resolves as auto and the
  width stayed at 164. The real cap is `max-inline-size: 100%`, and the page only
  uses `wide` where the column exceeds 313.
- **Pure presentation.** `aria-hidden` and `pointer-events: none`: it is not
  focusable, cannot be clicked and is not read. The page owns the `polite` live
  region and the 1.6s timer, because that same region announces things that are
  not toasts. The component only paints and opens or closes with `open`.
- **220ms enter and leave.** A fade plus an 8px slide from above. With reduced
  motion the transitions are removed entirely: the duration token goes to 0, but
  `visibility`'s delay does not, and the closed pill would keep receiving hits
  for another `--motion-base`.
- **New message without re-entry.** If `open` stays true and only `message`
  changes, the text is replaced in the same frame; the page resets the timer.
  `NewMessageRestartsTimer` proves it.
- **Closed, it stays in the DOM.** `visibility: hidden` + `opacity: 0` lets the
  leave play; when it ends, visibility is delayed by `--motion-base`. There is no
  unmount and no layout jump.
- **Measurement against the `.fig` with `compare_image` (threshold 16):**
  Default 15.65 % (9.33 non-text, 6.32 text), Failure 17.26 %, Wide 10.62 % and
  Full 11.47 %. The percentage is high because of the height normalisation: the
  reference measures 36 and the implementation 40, so the text falls ~2px lower
  and the ring band shifts. Horizontally the boxes match: 163.42 vs 164, 272.95
  vs 273, 313 vs 313 and 351 vs 351.
- **10 stories:** `Default`, `Failure`, `Wide`, `Full`, `FullTwoLines`,
  `Hidden`, `EntersAndLeaves`, `AutoDismiss`, `NewMessageRestartsTimer` and
  `AllMessages`.

Test notes, not component notes: any story that measures text awaits
`document.fonts.ready` (the fallback font is wider and gave 176 instead of 164);
the `justify-content` keyword is not asserted because Chrome serialises it as
`flow-start`, and a zero `translate` serialises with a single value.

### 6.14 `RoleLabel` — molecule ✅

| File | What it does |
|---|---|
| `molecules/RoleLabel` | Role name + its code when the strip does not carry it; three layouts by container query |
| `molecules/RoleLabel/RoleLabel.stories.tsx` | 5 stories; the three widths, copy and the full tablet row |

Preview does not lose the code when narrowing: **it changes place**. In the 259
cells the hex lives inside the colour (`Swatch`, 22/700) and the role row is only
the name; in the 131 ones the swatch keeps only the 40 lock and the code moves
to this molecule, below the colour; below 100 it fits in neither and the name
remains, as in the design.

| Cell width | `Swatch` | `RoleLabel` |
|---|---|---|
| ≥ 180 | 22/700 code + 40 lock | name, muted, 8 inset |
| 100–179 | 40 lock, no code | name + copyable 13/700 code, centred |
| < 100 | `compact` lock filling the tile | centred name, in the text ink |

The three widths are the design's: 259.2 (Desktop), 131.2 (Tablet) and 63.8
(Mobile). On the page, the role row shares the same five-column grid and the
same `gap` as the strip, so each label measures exactly what the colour above
it does: the code moves to the swatch at 1044 (cell 180) and returns to the row
at 1043 (cell 179.8), without a separate viewport breakpoint.

Decisions:

- **The container is the root and the layout lives in `__content`.** A container
  query only styles descendants: putting `container` and the layout rules on the
  same div does nothing. It is the same pattern as `Swatch` with `__body`, and it
  lets the label query its own cell (259/131/64) without a `layout` prop or a
  page media query.
- **The code is hidden with `display: none`, not `visibility`.** Outside
  100–179 it does not exist for the keyboard or the reader; leaving it hidden but
  focusable would create an invisible tab stop. At ≥ 180 the button is in the
  swatch; at < 100 the design does not paint it and the code still lives in the
  Palette tab and in the lock's name ("Lock #EEE8DF").
- **The only stretch without per-colour copy is 600–611.** With the band's 12
  `gap` and 32 padding, the cell measures 97.6–99.8: the swatch is already
  compact and the row does not show the code yet. It is 12px of window; the rest
  of the range always has one of the two affordances.
- **The mobile name uses `--color-text`, not muted.** Figma changes the ink of
  `Layout=Label centred` (#1b1f24) versus the other two (#545b63); at 13px the
  muted one falls short on the page background.
- **The row is a named `group`.** The `aria-label="Colour roles"` used to hang
  off a role-less `<div>` and was ignored. Now the group is announced and the
  code button is called "Copy #EEE8DF", the same name as the swatch's; they never
  coincide in the tree because one of the two is `display: none`.
- **Hover with underline and focus with the shared ring.** The 1px underline
  follows the glyphs and only activates with a fine pointer; focus uses the 3px
  violet outline with 2 offset, like `Button`.
- **The role row measures what the design says.** The Colors block goes from 64
  to 89 (desktop, 24.9 row) or to 92 (tablet, 28); strip → roles `gap` is 0 and
  the 4px is the row's padding; the block sits 24 from the sample. Measured in
  the browser: roles at y=160 with the strip ending at 160, and sample at +24.
- **The strip is `Swatch`, not five divs.** It used to be five `<div>`s with
  `background-color` and `aria-hidden`: no border, no 12 radius, no code, no
  lock, no interaction, and out of the accessibility tree. Now it mounts the same
  component as Palette with `context="preview"`, so Preview's lock and code are
  the same controls as in the other tab.
- **The strip measures 64, and 56 only when the cell is already compact.** The
  design asks for 56 on mobile, but at 599 a cell measures 108.6 and the 40 lock
  needs the tablet's 64: the height breakpoint is at 555 (cell 99.8), not at the
  padding's 599. That way there is no 56 tile with a 40 circle overflowing.
- **Measurement against the `.fig` with `compare_image` (threshold 16):**
  Desktop 0.66 % (0.56 non-text), Tablet 0.72 % (0.59) and Mobile 0.73 % (0.55).
  Before mounting the swatch and the role, Tablet gave 26 %: the flat strip had
  neither the border nor the lock, and the code did not exist at any width.
- **5 stories:** `Desktop` (259, no code), `Tablet` (131, 24 code and centred),
  `Phone` (63.8, name only), `Copy` (callback) and `Row` (the 704 row with five
  buttons).

### 6.15 Stories

This project uses **CSF Factories** (`preview.meta` / `meta.story`), not
`Meta`/`StoryObj`, because `.storybook/preview.tsx` uses `definePreview`:

```tsx
import preview from "../../../../.storybook/preview";

const meta = preview.meta({ component: Logo });
export const Desktop = meta.story({ args: {} });
```

- No `title`: it is derived from the path (`components/molecules/Logo`).
- `play` only when it tests something the render does not (an accessible name,
  an interaction, a resolved style). Visual variants do not carry it.
- Stories are tagged `tags: ["ai-generated"]`; if a file does not pass the tests,
  it is left as `needs-work` so it shows in Storybook.

### 6.16 `Recent palettes` — molecule + organism ✅

| File | What it does |
|---|---|
| `molecules/RecentPaletteRow` | One palette from the history: five samples, type and date; the whole row is the button |
| `organisms/RecentPalettesDialog` | Modal drawer with the 20 most recent, minus the one on screen |
| `state/paletteState.ts` | `load-palette` action: loads an entry, resets locks and puts it in the undo history |
| `organisms/CopyPaletteMenu/CopyPaletteFileActions.tsx` | The "Recent palettes" row that opens the drawer |

Decisions:

- **The history already existed; the view was missing.** `lib/paletteLog.ts`
  stores up to 200 entries in `localStorage` and the state loads them at startup.
  The drawer adds no storage: it only reads `state.log`, reverses it and removes
  the current palette by comparing normalised colours + mode. That way Generate
  remains the only write and undo/redo do not dirty the list.
- **It is entered from the Copy palette menu**, next to Download/Import JSON, to
  avoid adding another button to a header that is already tight on mobile. The
  menu closes before opening the dialog; focus returns to the trigger and the
  modal picks it up in Close.
- **Native `<dialog>` with `closedby="any"`.** It traps focus, closes with
  Escape and with a backdrop click, and returns focus on close. There is also a
  visible Close button (voice and keyboard) and the `body` is locked while it is
  open. The panel anchors to the right edge and measures `min(420px, 100%)`; on
  mobile it takes the full width. `max-inline-size: none` is needed because the
  UA limits `dialog`s to `calc(100% - 2em)`.
- **The animation is enter-only** (`translate` + `@starting-style`); closing does
  not wait. With reduced motion the global rule leaves the transition at 0.01ms.
- **Loading a palette is a history step**, not an import: the `load-palette`
  action does `pushHistory`, sets the mode, clears locks and announces
  `Palette restored: …`, so Undo can go back to the previous one.
- **3 drawer stories** (`Open`, `ExcludesCurrent`, `Empty`), 1 for the row and 2
  for the menu rows; axe with no violations.

### 6.17 `DESIGN.md` export ✅

`lib/designMarkdown.ts` builds the document from the current palette and mode. It
reuses `rolesFor`, `roleLabelsForStrip`, `onRoles` and `contrastRatio`, which are
the same rules the app paints, so the document cannot drift from what is seen. It
includes:

- each colour with its role in light and in dark preview;
- the role tables of both modes and the note that only page/text change;
- the four text pairs per mode (page, cards, buttons, footer) with ratio and
  AA/AAA level;
- the CSS custom properties of both modes.

It downloads as `DESIGN.md` (`text/markdown`) from the **Download DESIGN.md** row
of the Copy palette menu, next to the JSON. No new button is added
nor the requested behaviour is touched. `designMarkdown.test.ts` fixes the
format, the roles and that no pair falls below AA.

### 6.18 View transitions ✅

Only two changes start a transition: the tab change (`Palette` ⇄ `Preview`) and
the dark preview toggle. The rest of the app does not change shape, so there is
nothing to animate.

- `lib/viewTransition.ts` wraps `document.startViewTransition` with two
  fallbacks: if the browser does not support it or `prefers-reduced-motion:
  reduce` is active, it runs the update once and that is it. As it is
  progressive enhancement, the page always reaches its final state.
- The dispatch goes inside `flushSync` so React has painted the new state by the
  time the browser takes the capture.
- Transitions carry a type: `to-preview` / `to-palette` / `dark-preview`.
  `AppPage.css` uses `:active-view-transition-type()` to choose the direction:
  entering Preview comes from the right, entering Palette from the left. The
  toggle has no type and cross-fades.
- `header` and `app-page__controls` have their own `view-transition-name` and a
  `none` animation: they stay still while the `main` moves. `root` is not
  animated. The `main` enters opaque and the outgoing one fades, so the change
  reads as a slide, not a double render.
- With reduced motion the API is not called, so there is no CSS animation to
  disable beyond the global rule in `base.css`.
- `viewTransition.test.ts` covers the three cases: unsupported, reduced motion
  and typed.

### 6.19 50–950 scale, layer 1: the pure function ✅

`lib/colorScale.ts` expands a colour into the eleven steps of the scale. Layer 1
ends here: only the rule and its tests. The export and `DESIGN.md` are in §6.20;
the UI to explore them is still missing.

Decisions and why:

- **OKLCH, not HSL.** OKLCH's lightness is perceptual and the hue does not shift
  when mixing with white or black. In exchange, sRGB → linear → OKLab and back
  has to be done, with a `gamut mapping` that reduces chroma instead of clipping
  channels (clipping changes the hue).
- **The original is step 500 exactly.** The other steps interpolate between it
  and near-white (`L = 0.99`) or near-black (`L = 0.14`), with the same spacing
  around 500. That way the ramp is monotonic in lightness and the colour the user
  chose is recognisable at the centre.
- **Chroma drops towards the ends** according to a table (10 % at 50, 100 % at
  500, 55 % at 950). Without that curve, step 50 would be a saturated colour
  instead of a tint, and 950 would not fit in sRGB.
- **The cap and the floor are fixed.** If the origin is already lighter than
  0.99 or darker than 0.14, that end stays at the origin: the scale is still
  monotonic even though its light or dark half is compressed. It is the cost of
  anchoring 500.
- **It is a pure function.** It touches neither state nor storage; the UI will
  derive the scales when it needs them, so they do not enter the undo history.

`colorScale.test.ts` fixes: eleven valid hex steps, 500 identical to the origin,
lightness monotonicity across seven colours, hue preserved in the central
stretch, greys that stay grey, ends that stay inside sRGB (#FFFFFF, #000000,
#FFFF00, #00FFFF), determinism and clear/dark contrast at the ends.

### 6.20 Scale, layers 2 and 3: CSS export and DESIGN.md ✅

- **Export format:** `formatScaleCssVariables(scales)` writes a `:root` block
  with 55 declarations, `--color-1-50 … --color-5-950`. It reuses the
  `--color-N` contract that "copy as CSS variables" already used and adds the
  step as a second suffix, without inventing another naming scheme.
- **Row in Copy palette:** "Tints and shades", between the link and the file
  actions. It copies the block with the same tick/toast flow as the other three
  options; the message is "Copied the colour scales". `CopyPaletteOptionId` now
  includes `"scales"` and `AppPage` maps the messages with a `Record`, instead of
  chaining ternaries.
- **DESIGN.md:** a new "Tints and shades" section with an 11-row × 5-column table
  (colours in columns, steps in rows) and a CSS block with the 55 custom
  properties. `buildDesignMarkdown` accepts precomputed `scales` so it does not
  derive them twice; if they are not passed, it computes them. The document
  reminds that the original colour is step 500.
- **Cost:** deriving the 5 scales is a pure, cheap function; `AppPage` memoises
  them once and shares them between the menu and the markdown, so they are not
  recomputed on every render and do not enter the undo history.
- **The menu grew to eight rows.** On short screens the panel could already go
  past the bottom edge; it now reserves 136px for the header and its margin and
  scrolls internally (320×700 and 667×375). Also, below 360px it anchors to the
  left gutter instead of the trigger, which left it starting at `x = -32`.
- **Tests:** 3 new for `formatScaleCssVariables` (55 lines, exact 500,
  determinism) and 1 for `DESIGN.md` (section, 500 row and 55 variables). Total:
  49 unit tests; the menu's 10 stories and their axe checks still pass.

### 6.21 Scale, layer 4: 50–950 explorer ✅

| File | What it does |
|---|---|
| `molecules/ScaleRow` | One step: number over the colour, hex and copy; the whole row is a button |
| `organisms/ScalesDialog` | Modal dialog with a colour picker and the eleven steps |
| `CopyPaletteFileActions` | "View colour scales" row that opens the dialog from the menu |

Decisions:

- **It is entered from Copy palette**, next to "Tints and shades", instead of
  adding another control to every swatch: the swatch already has lock, copy and
  edit, and a fourth icon does not fit on mobile. The menu closes before opening
  the dialog, so focus returns to the trigger and the modal picks it up.
- **One colour at a time with a native `<select>`.** Five scales at once are 55
  samples and do not fit in 320px without horizontal scroll. The picker is native
  HTML (keyboard and screen reader for free) and the eleven-step list is the only
  scrolling area; the title and Close stay fixed.
- **The accessible name comes from the content**, as in `SwatchCopyHex`: a hidden
  "Copy step " + the visible number + the visible hex. An `aria-label` produced
  `label-content-name-mismatch` in axe because the chip's number was not part of
  the button's visible text.
- **The chip's ink is white or black, whichever has more contrast**, not the
  theme tokens: the chip can be any colour of the scale and the number is small
  text, so it needs 4.5:1. The maximum of white/black always exceeds it.
- **The clipboard still belongs to the page.** `ScaleRow` and `ScalesDialog` do
  not copy: they receive `onCopy` and `copiedColor`, so a failure cannot paint a
  tick. The global toast appears above the dialog because it is a popover.
- **Modal `<dialog>`** with `closedby="any"`: trapped focus, Escape and backdrop
  click, `body` scroll locked and focus returned to the trigger. At 420px or less
  the dialog uses `calc(100% - 16px)`; at 320×700 the body scrolls and nothing is
  clipped.
- **Stories:** 3 for `ScaleRow` (normal, copied, light step) and 5 for
  `ScalesDialog` (open, second colour, copy, tick, cancel). Axe with no
  violations.

### 6.22 Scale, layer 5: Tailwind v4 export ✅

- **One more row in Copy palette:** "Tailwind v4 theme", right after "Tints and
  shades". Same copy, tick and toast flow; the message is "Copied as a Tailwind
  v4 theme". The menu goes to ten rows and still does not clip: it scrolls
  internally from 320×700 and the last item is visible when scrolling.
- **The format is shared, not duplicated:** `scaleDeclarations()` produces the 55
  lines and `formatScaleCssVariables` / `formatScaleTailwindTheme` only change the
  wrapper (`:root` vs `@theme static`). That way the two exports cannot drift.
- **`@theme static`, not plain `@theme`:** `static` emits the 55 variables even
  if no utility uses them, which is what a token export promises. In normal mode
  Tailwind would drop the unused ones from the final CSS.
- **v4 stated explicitly in the UI:** the row says "Tailwind v4 theme" because v3
  uses a `theme.extend` in JavaScript and pasting this block would not work. v3
  is left out on purpose; adding it would be another formatter and another row.
- **`DESIGN.md`:** a short note pointing to `@theme static { … }` to get
  `bg-color-1-500` and company, and warning that v3 is not covered. It does not
  repeat the whole block: the 55 variables are already in the CSS section.
- **Tests:** 2 new for `formatScaleTailwindTheme` (wrapper and 55 declarations
  identical to the CSS export, determinism) and 1 for the note in `DESIGN.md`.
  Total: 52 unit tests. The menu story includes the two new rows.

### 6.23 Page accessibility: `h1`, tabpanel and controls inside `main` ✅

- **Two axe violations on the page, not in the components.** Opening the app and
  running axe gave `page-has-heading-one` and `region`; the open dialogs already
  came back clean. The 176 stories did not see them because there was no
  full-page story. This block closes both.
- **`<h1 class="sr-only">Colour palette generator</h1>`.** The design has no
  visible title, so the outline gets one that only the screen reader reads. The
  text describes the tool; it is not "paintbox", which the logo already announces
  (`role="img" aria-label="paintbox"`) and repeating it would duplicate the
  brand.
- **The panel is named from its tab.** Both views are now
  `<section role="tabpanel" aria-labelledby="view-tab-palette|preview">` and lose
  their `aria-label`: a tabpanel's correct name is its tab's, and that way the
  section stops being a `region` unrelated to the tablist.
- **No `aria-controls`.** The panel is mounted only while selected, so the
  inactive tab pointed at a non-existent id (the tabs guide also advises against
  it because no reader uses it). The attributes were removed, along with the
  `controls` prop of `ViewTabs` and `viewControls` of `Header`; an id hardcoded
  across three layers was exactly the kind of contract that is unnecessary.
- **The controls move inside `main`.** They were siblings of `<main>` and ended
  up outside every landmark. Moving them does not change the tab order (they
  still come after the view). The cost was CSS: `.app-page` drops to two rows,
  `.app-page__main` becomes a flex column with the `gap` the page used to set
  (24/16/12 per breakpoint), landscape turns `main` into the two view + 176 rail
  tracks, and the `view-transition-name: app-controls` selector follows the new
  parent.
- **Geometry verified against the published demo.** At 320, 375, 667×375, 768,
  1199 and 1440 the header, main, view and controls boxes match the previous
  build pixel for pixel (including the 8 gap and the 176 rail), with no new
  horizontal scroll and the transition intact.
- **The first page story.** `AppPage.stories.tsx` mounts the real `AppProvider`
  and checks the `h1`, that the tabpanel takes the tab's name, that the controls
  are inside `main` and the change to Preview. Because the view change runs
  inside `startViewTransition`, the new panel arrives one frame later: the story
  waits with `findByRole`, not with an immediate read. The story passes axe, so
  the page is now covered by Storybook's check (177 stories).
- **Left for a second batch** (not part of this): removing the two scroll locks
  with `overscroll-behavior` on `dialog`/`::backdrop`, the `closedby` fallback for
  Safari and the always-mounted panels with `hidden="until-found"`.

### 6.24 Uniform dialogs: scroll contained in CSS and light-weight dismissal ✅

- **A single hook for the three dialogs.** `lib/modalDialog.ts`
  (`useModalDialog`) concentrates what Scales, Recent palettes and Edit colour
  duplicated: opening and closing from `open`, `closedby="any"` and the
  `cancel`/`close` wiring. `cancel` still calls `preventDefault()` because the
  parent owns the state: the dialog closes when `open` changes, not on its own.
- **The editor stops blocking the backdrop.** It used to have an `onClick` that
  cancelled the click-outside close; now it behaves like the other two. The draft
  is not lost on any path, because it only reaches the palette through Save;
  Cancel, Escape and the backdrop discard the same thing.
- **No `body.style.overflow`.** The two `useEffect`s that set
  `overflow: hidden` on the body are gone. The background is contained in
  `base.css` with `dialog:modal { overscroll-behavior: contain }` and
  `dialog::backdrop { overflow: hidden; overscroll-behavior: contain }`, which is
  what the guide asks for: it avoids removing the scrollbar, the layout jump and
  broken `position: sticky`. Measured in Chromium and WebKit 27.2: with the
  dialog open, the wheel over the backdrop moves the page **0 px in Chromium**.
- **WebKit 27.2 does not apply it yet in containers that do not overflow**, so
  there the background page can scroll under the backdrop (the document is
  already `inert`). It is accepted as progressive enhancement, which is the
  guide's recommendation; the old body-lock did prevent it, at the cost of
  scrollbar jumps.
- **`closedby` fallback.** Chrome/Firefox and WebKit 27.2 already implement
  `closedBy`; for those that do not, the hook listens for clicks on the
  `<dialog>` itself and closes only if the coordinates fall outside its box.
  Verified by simulating a browser without the property and without the
  attribute: a click inside does not close, a click on the backdrop does.
- **Native editor details.** `useId()` for the title, the input and the value;
  `<output htmlFor>` replaces the `<p aria-live>` (implicit `status` role,
  announced as the control's result); a real `<label class="sr-only">` instead of
  `aria-label`; and `method="dialog"` removed, because the state intercepts the
  submit and it promised a native close that did not happen.
- **Stories:** `Dismissible` (`closedby` attribute + `cancel` → `onClose`),
  `Save` (the `<output>` announces the draft, Save stays disabled without
  changes and the value reaches the page). `179 stories`, axe with no violations.
- **`toReversed`/`toSorted`** are already in (§6.25) and the page story in §6.23.

### 6.25 Deterministic tests: fixed seed in `palette.test.ts` ✅

- **The flake came from the tolerance, not the generator.** `random spreads hues
  apart` required ≥28° on the *measured* distance after hsl → hex → hsl, while
  the generator guarantees 30° in hue space. 8-bit quantisation can move the
  measured hue by up to ~4.4°: the worst case over 400,000 palettes was 25.6°,
  and a real run gave 27.9°. The threshold becomes 24° with the reason written
  next to it.
- **`Math.random` seeded per file.** A `mulberry32` cached in `beforeEach` makes
  the 40–60 samples of each invariant the same on every run and a failure
  reproducible. `vi.restoreAllMocks()` in `afterEach` leaves the rest of the suite
  intact.
- **Verified:** 52/52 in three consecutive runs, same result; typecheck and lint
  clean. The test still catches a real regression: if the generator lowered
  `MIN_RANDOM_HUE_GAP` from 30 to 20, the measured distances would fall to ~16°
  and it would fail.

### 6.26 Metadata: identity, SEO and social card ✅

- **`index.html` now carries what the app needs to be findable and shareable:**
  `description` with the phrase that is searched ("colour palette generator for
  websites"), `canonical`, Open Graph, `twitter:card`, `theme-color`, `author`
  and three `rel="me"` for LinkedIn, GitHub and Frontend Mentor.
- **JSON-LD for `WebApplication`, not a standalone `Person`.** The main node
  describes the tool (`applicationCategory: DesignApplication`,
  `operatingSystem: Any`, `isAccessibleForFree`, `offers` at 0) and the author
  goes inside as a `Person` with `sameAs`, which is what search engines read.
  `alternateName` was added with the "color" spelling because the site uses
  "colour" but most searches are in American English.
- **The canonical is the origin without query.** `?colors=…` and `?mode=…` seed
  the state, so the same page is reached by infinite URLs; `canonical`, `og:url`
  and `sitemap.xml` point to `https://dk4f9qeap2kyd.cloudfront.net/`.
- **`public/og-cover.png` (1200 × 630)** is a real capture of the app at that
  size, not a montage: the social card shows the product. `og:image` and the
  JSON-LD `screenshot` point to it, already on CloudFront.
- **`public/robots.txt` and `public/sitemap.xml`** allow crawling and declare the
  site's only URL. Vite copies them to `dist/` like any asset; the deploy
  workflow uploads them with the rest (note: also with `immutable` caching, so a
  sitemap change takes until CloudFront invalidation).
- **Verified:** the build copies the four files, the JSON-LD parses, the
  canonical and the `rel="me"`s resolve, and the app renders the same (title and
  `h1` unchanged). What is missing is on the platform side: registering the
  property in Search Console and submitting the sitemap once deployed.

## 7. Reserved names
These prefixes belong to the palette at runtime and **must not be used for
anything else**:

- `--swatch-1 … --swatch-5` → colour of each well, in order.
- `--lightest / --light / --mid / --dark / --darkest` → palette roles; the
  Sample page illustrations use them.
- `--fellside-sun`, `--fellside-peak` → "Fellside" brand of the Sample page.
- `--color-1 … --color-5` → output format of "copy as CSS variables". It is
  **not** a design token; it is the export contract.
- `--color-1-50 … --color-5-950` → output format of "Tints and shades" and
  "Tailwind v4 theme". Step 500 of each colour is the exact original colour. The
  `@theme static` block is not a token of the app's theme: it is the
  export contract for Tailwind v4.

## 8. `.fig` inventory (so the read does not have to be repeated)

- **No bitmap images.** Everything is vector + text → the asset pipeline is SVG
  only.
- **15 component sets**: `Swatch`, `Lock`, `Copy hex`, `Tab`, `Header button`,
  `Header button labelled`, `Generate`, `Palette type`, `Palette type button`,
  `Palette type menu`, `Copy palette menu`, `Copy option`, `Role label`, `Toast`,
  `Sample page`.
- **23 standalone**: `Tooltip`, 18 icons, 3 logos, `cursor-pointer`.
  `cursor-pointer` (22:725) **is not an app component**: it is the mouse pointer
  drawing the designer pastes into hover frames to show what is clickable. It is
  not copied to `src/assets` and not rendered.
- Main screen: `Desktop - Palette - Default` (`19:225`), 1440×900.
- There are sibling screens for tablet 768×1024 and mobile 375×812, preview,
  menus, toast, tooltip and mobile landscape 667×375.

## 9. Pending / next batch

1. `src/lib/color.ts` — hex↔HSL conversion, luminance/contrast to decide
   `--color-on-swatch-*`, and the saturation/lightness clamp for each band.
2. `src/lib/palette.ts` — the 5 modes and the hue offsets (20 / 180 / 120).
3. `src/lib/history.ts` — undo/redo stack capped at 50.
4. `src/lib/share.ts` — serialise/deserialise the state in the URL.
5. `src/state/` — a single reducer: colours, locks, mode, history, preview.
6. Runtime tokens: write `--swatch-N` and the 5 roles on `<html>` or on the
   palette container as the state changes.
7. Atoms → molecules → organisms → `PalettePage`. Done: `atoms/Icon` (§6.2),
   `atoms/Button` (§6.3), `molecules/Logo` (§6.1), all of `Palette type` (§6.4),
   `molecules/PaletteTypeButton` (§6.5), `molecules/CopyOption` (§6.6),
   `organisms/PaletteTypeMenu` (§6.7), `organisms/CopyPaletteMenu` (§6.8),
   `molecules/SwatchLock` (§6.9), `molecules/SwatchCopyHex` (§6.10),
   `molecules/Swatch` (§6.11), `molecules/Tooltip` (§6.12), `molecules/Toast`
   (§6.13) and `lib/clipboard`. Next: the header bar (tabs with roving tabindex,
   undo/redo, toggles), the page's Toast controller (live region + 1.6s timer)
   and `PalettePage`. The swatch's `Row Compact` layout (mobile landscape) is
   left for that batch.
8. ~~Export: confirm `vite-plugin-svgr` or a sprite.~~ Resolved: SVGR (§6.2).

## 10. Notes and open decisions

- ~~**Icons:** the starter SVGs come with a fixed `stroke="#1b1f24"`.~~ Resolved
  in §6.2: 18 files normalised to `currentColor` /
  `var(--color-border)` / `var(--color-swatch-edge)`. The `icon-mode-*` keep the
  5 fixed fills because they are the mode's illustration.
- **Logo:** it is not exported. The "paintbox" wordmark is text (Funnel Display
  28/600) and exporting it would produce outlines; the 5 dots are painted with
  `--swatch-1…5`.
- **`cursor-pointer` is not implemented.** In the `.fig` it is a drawing of the
  pointer (component `22:725`) pasted as an absolute layer in hover frames to
  point at the clickable area. In the app that is `cursor: pointer`, and the
  browser already sets it on `<button>`, `<a>`, `<summary>` and a control's
  `<label>`. If the temptation appears to add `cursor: pointer` to a `<div>` with
  `onClick`, the signal is not the cursor: it is that it should be a `<button>`.
  The `Desktop - Palette - Hover` frame (`22:2987`) does work as an interaction
  checklist: it marks tabs, theme toggle, each swatch's actions, mode buttons and
  `Generate`.
- **`starter-code/AGENTS.md`** is an untracked duplicate of the root `AGENTS.md`;
  it should be deleted, but that has not been done without confirmation.
- **`AGENTS.md`** has uncommitted changes (the Atomic Design section added by the
  user) plus the agreed update still to be written.
- **`@chromatic-com/storybook` removed.** The init adds it, but without a
  Chromatic token it does nothing and adds a dependency. It can be brought back
  with `npx storybook add @chromatic-com/storybook` once there is CI uploading
  snapshots.
- **Init side effects at the repo root:** `AGENTS.md` and `CLAUDE.md` now have a
  `storybook-skills` section between markers (to remove it, delete the block),
  and `.agents/skills/`, `.claude/skills/` and `skills-lock.json` were created.
  Those skills are what make an agent write stories and test them; if they are
  not to be versioned, they have to be added to `.gitignore`.
- **TypeScript 7 vs docgen:** see §5. Stories and tests work; only the automatic
  props table is degraded. Still to decide whether TS 6 gets installed in
  parallel.
- **`.storybook/` is excluded from `oxlint`** (`ignorePatterns`), because
  `preview.tsx` is configuration and not a component with Fast Refresh.
- **Toast over the header on tablet and mobile.** The design places it above the
  header and it is accepted as intentional: it is a temporary notice, not part of
  the layout. The live region and the 1.6s timer will live in the page, not the
  molecule, because the same region also announces messages that are not toasts.
- **The menu and the Toast are resolved with `z-index` for now.** The
  alternative was for the page to measure the menu's rect and shift the toast. It
  is discarded until the header and `CopyPaletteMenu` are mounted, which is where
  the real geometry is seen; if the menu covers it badly, it changes then.
- **The Toast shadow goes on all three widths.** The `.fig` only draws it on
  `Full` and `Wide`; `Hug` gets `--shadow-md` on purpose so the pill separates
  the same way from a colour well.
- **`@layer` order in `main.tsx`: the global sheet goes first.** A layer is
  ordered the first time its name appears; if `App` is imported before
  `styles/index.css`, the first component CSS creates `components` before
  `@layer reset, tokens, base, components, utilities` is evaluated, and the layer
  ends up *below* `reset`. The visible symptom was the double padlock
  (`svg { display: block }` from the reset beat the second glyph's
  `display: none`), but the damage was global: the reset's `font: inherit`,
  `background: none` and `border: 0` cancelled the typography and fill of every
  control. The bundle showed the same: production CSS started with
  `@layer components{`. Fixed in `b9c404c`, with the comment in `main.tsx` so
  nobody reorders it.
- **The palette stacks rows below 1200.** The five columns need ~210px each so
  the 28px code (186 with its 36 icon) keeps its 8px inset and 16 right padding:
  `5 × 210 + 4 × 12 + 96 = 1194`; the breakpoint is set at 1200 to not push the
  font rounding. It was first tried to stack at 1440 (`e2304b5`), following
  `Tablet - Palette - Default` (`19:467`, `Colors` in `VERTICAL`), and it was
  reverted because the desktop grid was wanted on tablet; and it was tried to
  shrink the code to 22px and drop the icon below 210/169 (`ef8dd9a`), also
  reverted because the copy affordance must not change shape. The final rule is a
  single one: above 1200, five columns of 211–259; below, one column of five rows
  (125.6 high at 1060, 135.2 at 768 versus the `.fig`'s 147.8; the rows stretch)
  and the swatch enters its row layout through its own 320 container query. On
  mobile the 8 `gap` is kept. The 1200–1440 stretch keeps columns of 211–259,
  narrower than the design's 259: the code leaves 17px to its right at 1200 and
  65 at 1440. Verified without overflows or overlaps from 320 to 1440.
- **In Preview the code changes place, it does not shrink.** The strip mounts
  `Swatch` with `context="preview"`: in 259 cells it carries the 22/700 hex and
  the 40 lock; at 131 only the lock; at 64 the compact lock. When the swatch
  releases the code (cell < 180) `RoleLabel` picks it up in the role row, with a
  13/700 button; below 100 the row does not paint it either, which is what Figma
  does. The strip and the row share grid and `gap`, so the handover falls at
  1044/1043 without its own breakpoint. The strip measures 64 and drops to 56
  only at 555 (cell 99.8, already compact); between 600 and 611 there is no
  per-colour copy in Preview — the only stretch — and on mobile the Palette tab
  remains the place for the code. `compare_image` with threshold 16: Desktop
  0.66 %, Tablet 0.72 % (previously 26 %) and Mobile 0.73 %.
- **Preview horizontal overflow at 375–390, resolved.** The header's
  `.tooltip__bubble` went outside the viewport and left ~102px of horizontal
  scroll. It did not come from the strip or the role: it was the Dark preview
  anchor without a correction against the edge. It is now measured and shifted
  (§6.12); `document.scrollWidth` equals the viewport from 320 to 1440 in Palette
  and in Preview.
- **Sample contrast on hard palettes, resolved.** `HardPalette` used
  `--_on-footer`/`--_on-action` = `--sample-page`, which gave 2.92:1 on the footer
  links and left the inverse pill almost invisible. It now uses the computed
  `--sample-on-buttons`/`--sample-on-footer` roles (with `--sample-page` as
  fallback) and the inverse pill is painted with `--sample-page` +
  `--sample-text`. The 6 `SamplePage` stories pass axe with no violations.
- **Lint of the new stories, resolved.** `ColorInput` and `EditColorDialog`
  called `useState` inside an anonymous `render`; each demo is now a named
  component. `CopyPaletteMenu`'s `react/refs` warning is silenced on the line
  where the callback still does not read the ref (it only reads it on open), and
  `EditColorDialog`'s effect `setState` disappeared by using
  `draft: string | null` (`null` = unedited) instead of syncing the draft in an
  effect.
