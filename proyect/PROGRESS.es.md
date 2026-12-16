# paintbox — progreso

_Original en castellano. La traducción al inglés está en [PROGRESS.md](./PROGRESS.md)._

Registro de avance del proyecto. Todo lo que se decide, se extrae del `.fig` o
queda pendiente se anota aquí para que la siguiente sesión (humana o agente) no
tenga que releer el diseño.

- **Diseño de referencia:** `figma/color-palette-generator.fig` (ignorado por git, material premium).
- **Especificación de interacción:** `figma/interaction-spec.md`.
- **Algoritmo de paletas y copy exacto:** `README.md`.
- **Datos iniciales:** `starter-code/data.json`.

---

## 1. Estado

| Fase | Estado |
|---|---|
| Scaffold React + TS + Vite | ✅ |
| Sistema de tokens (color, spacing, radius, motion, tipografía) | ✅ |
| Fuentes self-hosted | ✅ |
| Iconos e ilustraciones copiados a `src/assets/images` | ✅ |
| Página de humo del token layer (`src/dev`) | ✅ |
| Storybook 11 + story de tokens + tests | ✅ |
| Molécula `Logo` + stories | ✅ |
| Átomo `Icon` (18 glifos, 2 tamaños) + stories | ✅ |
| Átomo `Button` (3 pieles, cubre Tab / Header / Generate) + stories | ✅ |
| `PaletteType`: moléculas `PaletteTypeOption` / `PaletteTypeCaption` + organismo `PaletteTypePicker` + stories | ✅ |
| Molécula `PaletteTypeButton` (2 anchos, open/pending) + stories | ✅ |
| Molécula `CopyOption` (fila del menú de copiar, estado copied) + stories | ✅ |
| Organismo `PaletteTypeMenu` (popover column/landscape) + stories | ✅ |
| Organismo `CopyPaletteMenu` (popover menu/sheet/landscape) + `lib/clipboard` + stories | ✅ |
| Molécula `SwatchLock` (labelled/icon/compact/compact-small) + stories | ✅ |
| Molécula `SwatchCopyHex` (large/small, copiado, icono opcional) + stories | ✅ |
| Molécula `RoleLabel` (nombre + código copiable, tres layouts) + stories | ✅ |
| Lógica de dominio (`src/lib`) | ⏳ (`paletteModes.ts`, `clipboard.ts` hechos) |
| Resto de átomos / moléculas / organismos | ⏳ |
| Pantalla `Palette` (desktop) | ⏳ |
| Pantalla `Preview` / Sample page | ✅ |
| Paletas recientes + export `DESIGN.md` (ideas del README) | ✅ |
| Escala 50–950: función, export CSS, `DESIGN.md` y explorador | ✅ |
| Variantes tablet / mobile | ⏳ |

## 2. Stack

- **React 19 + TypeScript 7 + Vite 8**, scaffold con `npm create vite@latest proyect -- --template react-ts`.
- **CSS plano** con custom properties y **cascade layers** (`reset → tokens → base → components → utilities`).
- **Sin framework de CSS ni librería de componentes.** El diseño ya trae su propio sistema de tokens; una capa de utilidades encima solo añadiría una segunda fuente de verdad.
- `strict` + `noUncheckedIndexedAccess` activados en `tsconfig.app.json`.
- Linter: `oxlint` (el que trae la plantilla de Vite 8).
- **Storybook 11** con `@storybook/react-vite`, addons de `docs`, `a11y`, `themes` y `vitest`; las stories se ejecutan como tests de navegador con Vitest 5 + Playwright. Ver §5.

### Comandos

```bash
cd proyect
npm run dev             # http://localhost:5173
npm run build           # tsc -b + vite build
npm run typecheck       # solo tipos
npm run lint
npm run storybook       # http://localhost:6006
npm run build-storybook # estático en storybook-static/
npx vitest --project storybook run   # stories como tests + axe
```

## 3. Estructura

```
proyect/
├── .storybook/
│   ├── main.ts              # addons + glob de stories
│   └── preview.tsx          # tokens reales, tema y backgrounds
├── public/favicon-32x32.png
├── src/
│   ├── assets/
│   │   ├── fonts/{funnel-sans,funnel-display}/   # estáticas 400/700 y 600/700
│   │   └── images/                               # 18 iconos + logo + 4 ilustraciones
│   ├── components/
│   │   ├── atoms/Icon/                              # registry + lo que el diseñador dibujó
│   │   ├── atoms/Button/                            # 3 pieles del diseño
│   │   ├── molecules/Logo/                          # wordmark + dots + stories
│   │   ├── molecules/PaletteTypeOption/             # un radio, 4 tamaños
│   │   ├── molecules/PaletteTypeCaption/            # nombre + descripción + hint
│   │   ├── molecules/PaletteTypeButton/             # trigger del menú (2 anchos + pending)
│   │   ├── molecules/CopyOption/                    # fila del menú de copiar (formato + preview)
│   │   ├── molecules/SwatchLock/                    # toggle de un color (4 tamaños)
│   │   ├── molecules/SwatchCopyHex/                 # hex + icono de copiar (1 control)
│   │   ├── molecules/Swatch/                        # un color: lock + hex, 6 layouts CSS
│   │   ├── organisms/PaletteTypePicker/             # fieldset de los 5 modos
│   │   ├── organisms/PaletteTypeMenu/               # trigger + popover (column / landscape)
│   │   ├── organisms/CopyPaletteMenu/               # trigger + popover (menu / sheet / landscape)
│   │   ├── templates/ pages/                        # vacías, por ahora
│   ├── dev/                 # TokensPreview + su story: smoke test del token layer
│   ├── lib/                 # lógica pura: paletteModes.ts, clipboard.ts
│   ├── state/               # store (pendiente)
│   ├── styles/
│   │   ├── index.css        # orden de @layer + imports
│   │   ├── reset.css
│   │   ├── fonts.css        # @font-face
│   │   ├── base.css         # defaults de elemento + .sr-only
│   │   └── tokens/
│   │       ├── primitives.css
│   │       ├── semantic.css
│   │       └── typography.css
│   ├── App.tsx              # por ahora renderiza TokensPreview
│   ├── main.tsx
│   └── data.json
├── index.html
├── vitest.config.ts         # proyecto "storybook"
├── PROGRESS.md            # versión en inglés
└── PROGRESS.es.md         # este archivo
```

`starter-code/` se deja intacto como referencia. Los assets se **copiaron**, no se
referencian por ruta relativa: el starter no forma parte del build.

## 4. Tokens

Tres ficheros, dos niveles. Los componentes solo consumen tokens **semánticos**;
los primitivos existen para que el tema pueda aliasarlos.

### 4.1 Primitivos → `tokens/primitives.css`

Valores leídos de la colección `Primitives` del `.fig` (convertidos de RGB float
a hex, sin redondear a ojo).

| Token | Valor |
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

Alfas: `--neutral-alpha-8/10/13/14/15`, `--white-alpha-15`,
`--neutral-light-alpha-18`, `--black-alpha-40/45/50`. Son `rgba()` a propósito,
para que compongan sobre el color de cada swatch.

Las **rampas de spacing** (`--spacing-0…1000`: 0, 4, 8, 12, 16, 20, 24, 32, 40,
48, 64, 80), **radius** (`--corner-radius-0/8/12/16/20/full`) y **motion**
(`--motion-fast 120ms`, `--motion-base 220ms`, `--motion-slow 380ms`,
`--motion-standard cubic-bezier(.4,0,.2,1)`, `--motion-stagger 60ms`) viven en el
mismo fichero.

> Las variables de radius `13/17/19/21` existen en Figma pero no aparecen usadas
> en ninguna pantalla, así que **no se exponen**: un token sin consumidor es
> deuda. Si aparecen en Preview, se añaden entonces.

### 4.2 Semánticos → `tokens/semantic.css`

Cambian con `[data-theme="dark"]`. El chrome de la app se queda en light; el
toggle "Dark preview" del Sample page aplicará `data-theme="dark"` al subárbol
de la ilustración, no al documento.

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

El hover de `Palette type button` usa `--color-divider` **como relleno**: así lo
vincula Figma (`color/divider`), un paso más oscuro que `surface-alt`. No se
añadió un token de hover que el diseño no define.

`--color-on-swatch-light` / `--color-on-swatch-dark` y sus `-hover` **no cambian
con el tema**: son la tinta que se elige por contraste contra el color del
swatch, no contra el fondo de la app.

Sombras: `--shadow-md` (`0 3px 8px`, toast y tooltips) y `--shadow-lg`
(`0 10px 24px -2px`, menús y popover). **No hay `--shadow-sm`**: la variable
existe en Figma pero el style guide no documenta su valor, y no se inventa.

### 4.3 Tipografía → `tokens/typography.css`

Nueve presets del style guide. Se descomponen en tres ejes para que un
componente combine libremente: `--text-*` (tamaño), `--leading-*` (interlineado
como ratio) y `--tracking-*` (em).

| Preset | Rol | Familia | Peso | Tamaño | Leading | Tracking |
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

El spec de Figma da tres cortes por preset (375 / 768 / 1440); los `clamp()`
reproducen exactamente esos tres puntos y el máximo que declara el preset.

**Fuentes:** se cargan las **estáticas** (Sans 400/700, Display 600/700), no las
variables, porque el diseño no usa pesos intermedios. Los TTF variables siguen
en `assets/fonts/` por si más adelante hacen falta.

## 5. Storybook

Instalado con `npx storybook@latest init` (Storybook **11.0.3**), que ya soporta
Vite 8 y React 19. Las stories se ejecutan como tests de navegador con
**Vitest 5 + Playwright (chromium)**.

### Por qué así

- **`preview.tsx` importa el CSS real** (`../src/styles/index.css`), no una copia.
  Si un token se rompe, se ve roto en la story y en la app. Esto incluye
  `@font-face` y el orden de `@layer`.
- **El toolbar de tema usa `data-theme`**, que es exactamente el selector de
  `semantic.css`. No hay un segundo mecanismo de temas solo para Storybook.
- **Los backgrounds son variables**, no hex: `bg-page` → `var(--color-background)`,
  `bg-surface`, `bg-surface-alt`. Cambian con el tema porque se resuelven en
  tiempo de pintado.
- **`a11y.test: "error"`**: una violación de axe falla el test. En un sistema de
  diseño, el addon solo sirve si rompe el build en vez de dar consejos.
- **El addon `vitest` está activo**, así que las stories son la suite de tests
  mientras `src/lib` no tenga tests unitarios propios.

### Archivos

| Archivo | Rol |
|---|---|
| `.storybook/main.ts` | glob `src/**/*.stories.@(ts|tsx)` + addons |
| `.storybook/preview.tsx` | CSS real, tema por `data-theme`, backgrounds, a11y |
| `vitest.config.ts` | proyecto `storybook` (provider Playwright, chromium) |
| `src/dev/TokensPreview.stories.tsx` | `Default`, `Dark`, `CssCheck` |

`CssCheck` es la story que demuestra que el CSS compartido cargó de verdad:
afirma `getComputedStyle(h1).color === "rgb(27, 31, 36)"` (o sea,
`--color-text`), no solo que el heading exista. Una story sin estilos pasa
`toBeVisible`, así que ese chequeo es el único honesto.

### Convención para las stories que vengan

- Van **al lado del componente**: `src/components/atoms/Button/Button.stories.tsx`
  (o `Button.stories.tsx` junto a `Button.tsx`, según acabe siendo la carpeta).
- Un archivo por componente. Las variantes visuales son `args`; los `play` solo
  cuando prueban algo que el render no prueba (estado ARIA, una interacción, CSS
  resuelto).
- Los componentes con lógica de estado reciben el estado por props; el store
  global se decora una vez en `preview.tsx` cuando exista, no story por story.

### Aviso de TypeScript 7

Storybook avisa de que TS 7 no expone la compiler API que usa para leer los
tipos de las props, y cae a `react-docgen` (deprecado, se elimina en SB12).
Las stories funcionan; lo que se pierde es la tabla de props generada desde los
tipos. La solución que propone Storybook es instalar TS 6 en paralelo con alias
(`"typescript": "npm:@typescript/typescript6@^6"` + `"@typescript/native"`),
pero eso toca cómo resuelve `npm run build` y no lo he hecho sin confirmarlo.

## 6. Componentes

Un directorio por componente, con el CSS y las stories al lado:

```
src/components/<capa>/<Componente>/
├── <Componente>.tsx
├── <Componente>.css        # siempre dentro de @layer components
├── <Componente>.stories.tsx
└── <extra>.ts              # constantes grandes, si hacen falta
```

Sin barrels (`index.ts`) por ahora: los imports directos evitan ciclos cuando una
molécula empieza a importar átomos.

### 6.1 `Logo` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `Logo.tsx` | wordmark SVG + 5 dots, `size: "lg" \| "md" \| "sm"` |
| `Logo.css` | geometría de los tres componentes de Figma |
| `wordmark.ts` | el path del wordmark, extraído de `logo.svg` |
| `Logo.stories.tsx` | Desktop, Tablet, Mobile, Dark, AlternativePalette |

Decisiones:

- **El wordmark es un path, no texto.** En Figma es texto (Funnel Display 28/600),
  pero como SVG se renderiza idéntico en las stories y en la app sin depender de
  que la fuente haya cargado, y no parte en dos líneas nunca. El path sale del
  `logo.svg` del starter, que es el mismo vector del `.fig`.
- **Los dots son elementos HTML con `box-shadow`, no círculos SVG.** Así el
  relleno es `var(--swatch-N)` y el borde `var(--color-swatch-edge)`, que en
  oscuro cambia solo. El trazo del diseño (1.333px centrado en el borde) se
  reproduce con dos sombras de 0.667px, una fuera y otra dentro: el dot no
  pierde diámetro de relleno como pasaría con `border`.
- **Los colores no son props.** El componente lee `--swatch-1…5`; el dueño de la
  paleta las escribe una vez en un contenedor. Los fallbacks son la primera
  paleta del diseño, para que el logo se vea bien aislado (docs, stories) y antes
  de que exista el store.
- **`size` en vez de media queries propias.** Desktop 34px de wordmark y dots de
  13.333; tablet 31px; móvil 29px con dots de 10 y gap 3. El organismo que lo
  coloque decide el tamaño; el logo no adivina el breakpoint.
- **Un solo nombre accesible**: el wrapper es `role="img"` con
  `aria-label="paintbox"` y el SVG y los dots van `aria-hidden`, así el lector
  no anuncia cinco elementos decorativos.

### 6.2 `Icon` — atom ✅

| Archivo | Qué hace |
|---|---|
| `Icon.tsx` | el componente; props `name`, `size`, `label` + todo `SVGProps` |
| `icons.ts` | imports `?react`, registry nombre → glifo + tamaño natural |
| `Icon.stories.tsx` | Default, Labelled, Sizes, AllIcons, Dark |
| `Icon.stories.css` | galería, solo para las stories |

18 nombres: los 13 de UI (20×20) y los 5 diagramas de modo (32×32). El tamaño
natural sale del SVG, así que `<Icon name="mode-random" />` mide lo que dibujó
el diseñador y `size` solo se usa cuando el layout manda otra cosa.

Decisiones:

- **`vite-plugin-svgr`, no sprite con `<use>`.** Un sprite implica un `<symbol>`
  por icono, ids globales y un registro paralelo; además, un `<use>` externo no
  hereda bien `currentColor` en todos los motores. Con SVGR cada icono es un
  componente: tipado, tree-shakeable (solo se bundlea lo importado) y el stroke
  es `currentColor` de verdad. El coste es que cada icono es un componente más
  en el árbol de React; a esta escala es irrelevante.
- **Los SVG del starter se normalizaron, no se re-dibujaron.** `stroke="#1b1f24"`
  pasó a `currentColor` en los 18; en los diagramas de modo el aro
  `#7a828b` pasó a `var(--color-border)` y el trazo de los dots a
  `var(--color-swatch-edge)`. Los rellenos de los dots se quedan fijos: son la
  ilustración del modo, no UI del tema.
- **Decorativo por defecto.** Sin `label` el SVG va `aria-hidden` y sin `role`,
  que es lo correcto dentro de un botón que ya tiene texto. Con `label` se
  convierte en `role="img"` con nombre accesible. Es el mismo contrato que el
  `Logo`: el nombre accesible se declara una vez, en el elemento que lo posee.
- **El registry vive en `icons.ts`, no en `Icon.tsx`.** Exportar constantes y un
  componente del mismo archivo rompe Fast Refresh (`only-export-components` de
  oxlint). El componente quedó con un solo export de valor; `IconName` se
  re-exporta como tipo, que sí es válido.
- **Storybook necesita el plugin aparte.** El builder no lee `vite.config.ts`,
  así que `main.ts` registra `svgr()` en `viteFinal`. Sin eso los imports
  `?react` llegan como URL de datos y React intenta crear un elemento con ese
  string (el error es `InvalidCharacterError`). Si algún día se añade otro
  plugin de Vite que el preview necesite, va en el mismo sitio.

### 6.3 `Button` — atom ✅

| Archivo | Qué hace |
|---|---|
| `Button.tsx` | un `<button>` nativo; props `variant`, `size`, `icon`, `shortcut` + todo `ButtonHTMLAttributes` |
| `Button.css` | las tres pieles: `ghost`, `tab`, `primary` |
| `Button.stories.tsx` | HeaderButton, HeaderButtonLabelled, Tab, TabSelected, TabCompact, ToggleOn, Generate, GenerateMedium, FocusRing, Disabled, Dark |
| `Button.stories.css` | fila que alinea los botones, solo para las stories |

Los cuatro controles del diseño son **el mismo átomo** con distinto relleno:

| Diseño | `variant` | `size` | extras |
|---|---|---|---|
| `Header button` | `ghost` | `md` | `icon` sin children → 40×40 |
| `Header button labelled` | `ghost` | `md` | `icon` + children |
| `Tab` | `tab` | `md` (`sm` en compact) | `role="tab"` + `aria-selected` |
| `Generate` | `primary` | `lg` (`md` sin atajo) | `shortcut="Space"` |

Medidas del `.fig` (el export de referencia está a 3×, por eso las anchuras
coinciden al píxel: Tab 105, labelled 133, Generate medium 136, large 230):

| | alto | padding-inline | gap | tipografía | radio |
|---|---|---|---|---|---|
| ghost | 40 | 12 | 8 | 14/700 | full |
| tab | 40 | 16 (compact 12) | 8 | 14/700 | full |
| primary | 48 | 20 (large 32) | 8 | 16/700 | full |

Estados: ghost hover `surface-alt`; ghost/tab "encendido" `surface-alt` + aro
interior 2px `text-muted`; tab hover aro interior 2px `divider`; primary hover
aro exterior 2px `text` a 2px; primary pressed aro interior 4px del color de
fondo al 25%; focus 3px `focus` a 2px en todas las pieles.

Decisiones:

- **Una variante, no cuatro componentes.** `Header button` y
  `Header button labelled` solo se diferencian en que uno tiene children; `Tab`
  es el mismo control con otra piel. Cuatro componentes habrían duplicado las
  mismas medidas y el mismo foco. El coste: la tabla de props crece un poco; la
  compensación es que un cambio de altura o de foco se hace una vez.
- **El estado "encendido" sale de ARIA, no de una prop.** El CSS mira
  `[data-active]`, y el componente lo deriva de `aria-pressed` o
  `aria-selected`. Si hubiera una prop `active` aparte, el dibujo y lo que anuncia
  el lector de pantalla podrían contradecirse, y nada lo detectaría. `isOn` acepta
  `true` y `"true"` porque los atributos ARIA llegan como string desde HTML.
- **`icon` es un `ReactNode`, no un `IconName`.** El átomo no importa otro
  componente (regla de `AGENTS.md`) y así el botón no arrastra el registry de 18
  iconos. El dueño escribe `<Button icon={<Icon name="undo" />} />`. Con children
  el botón es texto; sin children se vuelve cuadrado de 40 y exige `aria-label`.
- **El atajo se anuncia una vez.** El chip `<kbd>` es decorativo
  (`aria-hidden`); el botón lleva `aria-keyshortcuts="Space"`. Sin eso un lector
  leería "Generate Space" y además "Space" como contenido del botón.
- **Los aros no cambian el layout.** El estado interior va con
  `box-shadow: inset`, que no ocupa caja; los aros exteriores con `outline` +
  `outline-offset: 2px`, que tampoco. Un `border` habría movido el contenido cada
  vez que aparece el foco.
- **El outline arranca transparente, no `none`.** Las transiciones no animan
  desde `none`, así que el foco aparecía de golpe mientras el fondo sí fundía.
  Con `2px solid transparent` el aro entra con el resto de la transición; el
  foco solo cambia color y grosor.
- **El anillo de pressed es color de fondo al 25%.** En Figma no es un borde
  claro: es un trazo de 4px del color de página con `opacity: 0.25`. Por eso usa
  `color-mix` en vez de `--color-background` a plena opacidad, que se veía casi
  blanco sobre el pill oscuro.
- **Hover y pressed no tienen story propia.** `:hover` y `:active` son estados
  del navegador: `userEvent` los dispara con eventos sintéticos y
  `getComputedStyle` devuelve el estado anterior. Se verificaron con Playwright
  contra un puntero real y capturas comparadas con los exports del `.fig`; en
  Storybook se ven pasando el ratón por encima. Las stories que sí existen prueban
  lo que el render no prueba: nombre accesible, `aria-pressed`/`aria-selected`,
  `aria-keyshortcuts`, foco y disabled.
- **El foco del `base.css` ya no pone `border-radius`.** Antes forzaba 8px en
  `:focus-visible`, lo que habría cuadrado el aro de un botón pill. El outline
  sigue el radio propio de cada elemento.

### 6.4 `Palette type` — option, caption y picker ✅

| Archivo | Qué hace |
|---|---|
| `lib/paletteModes.ts` | `PaletteModeId`, `PaletteMode` y `PALETTE_MODES` (leídos de `data.json`) |
| `molecules/PaletteTypeOption` | un `<input type="radio">` nativo con 4 tamaños: `label`, `cell`, `row`, `row-compact` |
| `molecules/PaletteTypeCaption` | descripción del modo mostrado; nombre al previsualizar; hint verde al esperar |
| `organisms/PaletteTypePicker` | `<fieldset>` + `<legend class="sr-only">` con los cinco radios |

El componente `Palette type` del `.fig` tiene dos ejes: `Size` (4 valores) y
`State` (Default / Hover / Selected / Focus). El estado **no** es una prop: sale
del propio radio (`:checked`) y del navegador (`:hover`, `:focus-visible`).
Medidas verificadas en el navegador contra el `.fig` (coinciden al píxel):

| Tamaño | alto | padding | gap | icono | radio | tipo |
|---|---|---|---|---|---|---|
| `label` (desktop) | 69 | 8 / 12 | 4 | 32 | 16 | 13/700, tracking 0.02em |
| `cell` (tablet) | 61 | 8 / 12 | 4 | 24 | 16 | 13/700 |
| `row` (menú) | 61 | 8 / 16 | 12 | 24 | 12 | 16/700 + 14/400 |
| `row-compact` | 53 | 4 / 16 | 12 | 24 | 12 | 16/700 + 14/400 |

Selected: relleno `surface-alt` + aro interior 2px `text-muted`, y el tick como
segunda señal (no depende solo del color). Hover: aro interior 2px `divider`.
Focus: 3px `focus` a 2px, igual que `Button`. Las anchuras de los cinco modos
(75.5 / 105.7 / 89.4 / 123 / 65.5) coinciden con Figma, así que la fuente y el
tracking están bien.

Decisiones:

- **Un radio nativo, no cinco botones.** El grupo es un solo tab stop, las
  flechas mueven y seleccionan, y el estado se anuncia como "checked" sin
  `aria-*` nuestro. Además el navegador ya implementa el wrap del último al
  primero. La especificación de teclado de `figma/interaction-spec.md` sale
  gratis.
- **El input transparente es la caja entera.** Va estirado sobre el `<label>`
  (`position: absolute; inset: 0`) y hereda el radio del contenedor. Así es a la
  vez la diana de clic, el foco (`:focus-visible` global) y el control real. No
  hay un `<span>` decorativo haciendo de radio.
- **El hint y la descripción no se leen dos veces.** Cada radio lleva su
  descripción con `aria-describedby`; el caption visible es `aria-hidden` porque
  es la misma copia. Si el caption fuera live region, cada hover repetiría la
  frase. El anuncio al elegir ("Complementary picked. Generate to use it.") le
  toca a la página, no al componente.
- **El nombre solo aparece al previsualizar otro modo.** En Default el caption
  muestra solo la descripción (el grupo ya dice cuál está seleccionado); en
  Hover, el nombre del modo encima, como en el frame `Desktop - Palette - Hover`.
- **El caption es hermano del picker, no hijo.** El diseño lo coloca al lado del
  grupo en desktop y junto a Generate en tablet (`Caption and Generate`). Si el
  picker lo envolviera, en tablet Generate quedaría centrado contra los dos y no
  alineado con la fila del caption. La página compone los tres y decide el
  tamaño del caption (`md` / `sm`).
- **Desktop y tablet cambian dos cosas, no el DOM.** `label` deja las celdas
  con su ancho natural (grupo de 530 en el diseño); `cell` las reparte a partes
  iguales (`flex: 1 1 0`, grupo de 704). En el `.fig` los radios del grupo son
  137.6 cada uno, exactamente `(704 − 16) / 5`.
- **Hover y Focus no tienen story congelada.** `:hover` es del navegador; el anillo
  se ve pasando el ratón. El foco sí se prueba en las stories de `Button` con
  `focus({ focusVisible: true })`; en el picker se ve en la story `ChangeMode`
  (el clic deja el anillo) y lo cubre el test de teclado.
- **`row` y `row-compact` se construyen aunque el menú móvil aún no exista.**
  Son el mismo átomo con otro layout; tenerlos ya evita duplicar el control
  cuando llegue el popover.

### 6.5 `Palette type button` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/PaletteTypeButton` | `<button>` nativo con diagrama, hint, nombre y chevron; props `layout` y `pending` |

El set `Palette type button` (`16:830`) tiene tres ejes: `Layout` (Default /
Rail), `State` (Default / Hover / Focus / Open) y `Waiting` (Off / On). El
estado **no** es una prop: `Open` sale de `aria-expanded`, y `Hover` / `Focus`
del navegador.

| Layout | ancho | alto | padding | gap | texto | diagrama | chevron |
|---|---|---|---|---|---|---|---|
| `default` | 236 | 48 | 4 / 16 / 4 / 12 | 8 | 148 | 24 | 20 |
| `rail` | 176 | 48 | 4 / 12 / 4 / 8 | 4 | 104 | 24 | 20 |

Hint 13/700 con tracking 0.02em en `text-muted`; nombre 14/700 en `text`.
Default `surface-alt`; hover relleno `divider` y el hint sube a `text`; open con
aro interior 2px `text-muted`; focus 3px `focus` a 2px. `pending` cambia el hint
a "Tap Generate" y lo pinta con `--color-pending`.

Decisiones:

- **El anillo de abierto sale de `aria-expanded`.** Igual que `Button` deriva
  "on" de `aria-pressed` / `aria-selected`, aquí no hay un `open` visual que
  pueda desincronizarse de lo que se anuncia. La molécula pone
  `aria-expanded={false}` por defecto: siempre es un disclosure. Quien compone
  el popover pasa `aria-controls`, `onClick` y el estado; aquí no se guarda
  estado.
- **`pending`, no `waiting`.** La prop usa el vocabulario que ya comparten
  `PaletteTypeCaption` y `--color-pending`; en Figma el eje se llama `Waiting`.
- **Anchos con `min-inline-size`, no `inline-size`.** El diseño fija 236/176
  porque reserva sitio para el nombre más largo. Con `min-*` la medida es la
  misma para los cinco modos y el control puede crecer un píxel antes que
  recortar "Complementary"; además una plantilla puede estirarlo.
- **El nombre accesible es el texto visible.** Un `aria-label` fijo se probó y
  axe lo rechaza (`label-content-name-mismatch`) en cuanto el hint dice "Tap
  Generate". Ahora el botón se llama "Palette type Analogous" o "Tap Generate
  Analogous", exactamente lo que se lee. El anuncio "Complementary picked.
  Generate to use it." sigue siendo de la página; el botón solo dice qué modo
  muestra.
- **El `{" "}` al final del hint no es un descuido.** Axe concatena los dos
  spans sin espacio al comprobar `label-content-name-mismatch` y obtendría
  "typeAnalogous"; el espacio final (recortado al renderizar) hace que el texto
  visible tokenice igual que el nombre.
- **Sin story de hover.** `:hover` es del navegador y `userEvent.hover()` no
  mueve el puntero real: el fondo no cambia en el test (comprobado). Se revisa a
  mano; lo que sí se congela es `Open`, `Focus`, `Pending` y las dos anchuras.
- **Medidas verificadas contra el `.fig`:** `compare_image` da 0.24–0.32 % de
  píxeles distintos (un borde de glifo de "Analogous") en Default, Rail,
  Pending y Open, y 0.15 % en Hover y Hover+Waiting (con puntero real); diagrama,
  texto y chevron caen donde el diseño (≤ 0.2 px).
- **El menú ya existe, en otra capa.** Esta molécula es solo el trigger; el
  popover que combina `PaletteTypeButton` + `PaletteTypePicker` es
  `organisms/PaletteTypeMenu` (§6.7). Por eso el botón no importa el picker.

### 6.6 `Copy option` — molecule ✅

Un `<button>` nativo con título y preview: la fila del `Copy palette menu`
(`383:1129`), que ofrece **CSS variables**, **Hex codes** y **A link to this
palette**.

| Alto | Padding | Gap | Radio | Tipo |
|---|---|---|---|---|
| 61 | 8 / 12 | 12 | 12 | 16/700 sobre 14/400 |

Estados del set: `Default`, `Hover` (`surface-alt`), `Copied` (icono `check` de
20px junto al título) y `Focus`. El componente es controlado (`format`,
`preview`, `copied`): quien lo usa decide el ancho —la fila llena su menú— y
enciende `copied` solo si el clipboard resolvió. El toast anuncia "Copied as CSS
variables"; la fila no anuncia nada por su cuenta.

Decisiones:

- **El título visible es el nombre; el preview es la descripción.** El nombre
  sale del contenido; el preview visible va `aria-hidden` y el texto completo
  viaja en un `<span hidden>` referenciado con `aria-describedby`, el mismo
  patrón que `PaletteTypeOption`. Sin ese reparto, el nombre de cada opción
  sería una línea de CSS, y con `aria-describedby` sobre el preview visible axe
  vería texto visible fuera del nombre (`label-content-name-mismatch`).
- **El preview se trunca con puntos suspensivos, no se corta.** El texto
  completo sigue en el DOM y en la descripción, así que el payload se copia
  entero aunque el menú sea estrecho. El título también trunca para no romper a
  mitad de glifo.
- **`copied` pertenece a la página, no al componente.** Como `aria-expanded` en
  `PaletteTypeButton`: si el clipboard falla, la página nunca enciende el check,
  así que el dibujo no puede contradecir el resultado. Limpiarlo (a la vez que
  el toast) también es de la página.
- **El check es decorativo.** `Icon` ya aplica `aria-hidden` sin `label`, y el
  nombre no cambia al copiar.
- **Hover con `surface-alt`.** Es la vinculación de Figma para esta fila,
  distinta del `divider` del trigger de paletas; se respeta el diseño y se anota
  para que no parezca una inconsistencia.
- **Focus del sistema.** Figma dibuja el anillo a 5px; usamos el compartido de
  3px a 2px para que el foco sea igual en todos los controles.
- **Medidas verificadas:** 256×61.1, padding 8/12, radio 12, título 16/700
  (24.8) y preview 14/400 (20.3). `compare_image` da 0.5–0.9 % de píxeles
  distintos, todos de texto (bordes de glifo por el redondeo de 0.2px entre la
  línea de Figma y la de CSS); en Hover la diferencia no textual es 0 %.
- **Sin story de hover**, por la misma razón que en `PaletteTypeButton`: se
  comprobó con puntero real y el fondo da `--color-surface-alt`.
- **El menú no vive aquí.** El organismo `Copy palette menu` (tres
  `CopyOption`, cabecera y devolución del resultado) es el siguiente paso; esta
  molécula no lo importa.

### 6.7 `Palette type menu` — organism ✅

| Archivo | Qué hace |
|---|---|
| `organisms/PaletteTypeMenu` | Trigger + panel: `PaletteTypeButton` + `PaletteTypePicker`, con el popover, el foco y el cierre |

Combina `PaletteTypeButton` y `PaletteTypePicker` en un solo organismo que
posee el estado abierto/cerrado. El set `Palette type menu` (`228:3900`) tiene
dos variantes:

| Layout | ancho | alto | filas | trigger |
|---|---|---|---|---|
| `column` | `min(459, 100vw - 16)` | 494.4 | `row` a 92 | 236 (`default`) |
| `landscape` | 459 | 295 | `row-compact` a 52.2 | 176 (`rail`) |

Padding 8, gap 4, radio 16, borde 1px `divider` y `shadow-lg`; el panel es
`surface`. En retrato se abre **encima** del trigger, centrado con 8px a los
lados; en apaisado va abajo a la izquierda, también a 8px del borde, y el
trigger queda arriba a la derecha sin que el panel lo tape.

Decisiones:

- **`popover="auto"` nativo, no un `<div>` con `position: absolute`.** El top
  layer, el light dismiss, Escape, la devolución de foco y que el toque de
  fuera llegue igualmente a su destino (Generate) son del navegador. Un menú
  propio tendría que reimplementar los cuatro y siempre olvida uno. El trigger
  usa `popovertarget`; `commandfor` aún no está en los tipos de React 19.3
  pero `popovertarget` sí, y aquí no hay `command` que dar.
- **Dentro hay un radio group real.** `PaletteTypePicker` ya lo era: un solo
  tab stop, flechas, wrap y "checked" vienen del navegador. El menú no añade un
  segundo sistema de teclado; solo escucha dónde acaba el foco.
- **Al abrir, el foco va a la fila elegida.** Lo pide la especificación de
  interacción. Se hace en `toggle`, cuando el panel ya es visible; el foco es
  programático y `:focus-visible` decide si dibuja el anillo, así que con ratón
  o dedo no aparece y con teclado sí (comprobado con un click real y con
  Enter: `false` / `true`).
- **Las flechas no cierran; elegir sí.** Flechas, Home y End mueven el radio y
  disparan un `click` con `detail: 0`, indistinguible de elegir con teclado si
  solo se mira el click. El organismo marca el `keydown` de navegación y se
  salta ese click: el usuario puede recorrer las cinco descripciones y decidir
  después. Un click de puntero, Enter, Espacio o una activación de lector de
  pantalla eligen y cierran. El `pointerdown` limpia la marca para que una
  flecha sin click no se coma el siguiente toque.
- **El foco vuelve al trigger antes de ocultar.** Se enfoca el botón y luego
  `hidePopover()`; el navegador ya lo haría, pero hacerlo explícito deja el
  mismo orden con el fallback y con cualquier cierre que no venga del popover.
- **Colocación: CSS anchor positioning, con respaldo medido.** En retrato el
  panel se ancla al trigger con `anchor(top) + 8px` bajo `@supports`; si el
  navegador no tiene anchor positioning, un handler de `beforetoggle` mide la
  distancia del trigger al viewport y la escribe en una custom property. Sin
  eso, el navegador centraría el popover en la pantalla y el menú quedaría
  flotando lejos del control. En apaisado no hace falta: su sitio es fijo
  (abajo a la izquierda) y no depende del trigger.
- **`display: contents` en el wrapper.** El trigger sigue siendo hijo directo de
  la fila de controles de la plantilla (que puede ser flex o grid) sin un `div`
  intermedio que rompa el layout; el panel vive en el top layer y no cuenta.
- **`useId` se sanea antes de usarlo como `anchor-name`.** Los ids que genera
  React son válidos como `id` pero no siempre como ident CSS; el organismo se
  queda con las letras, dígitos, `_` y `-` antes de construir el `anchor-name`.
- **Filas de 92 en retrato y 52.2 en apaisado.** La fila suelta mide 61
  (`row`) y 53 (`row-compact`). El menú de una columna las estira a 92 para que
  la descripción de dos líneas quepa y las cinco filas pesen lo mismo; el
  apaisado las fija en 52.2, que es lo que mide el frame: 0.8px por fila
  invisible, pero sin ese ajuste el panel salía 4px más alto que los 295 del
  diseño. El texto sobresale 0.4px por arriba y por abajo y no se recorta.
- **El panel no se sale de la pantalla.** `max-block-size` y `overflow-y: auto`
  cubren un móvil corto o el teclado abierto; los 494 de retrato no caben en
  todos los viewports.
- **Medidas verificadas contra el `.fig`:** 359×494 en retrato y 459×295 en
  apaisado, con el trigger a 8px. `compare_image` da **2.8 %** de píxeles
  distintos en `column` (2.6 puntos son texto: bordes de glifo) y **3.9 %** en
  `landscape` (2.5 texto); el resto es el aro de 2px de la fila elegida, que cae
  sobre coordenadas fraccionarias. Iconos, ticks y rellenos caen a ≤ 0.2px.
- **Escape y light dismiss no se pueden probar con eventos sintéticos.**
  `userEvent` despacha eventos no confiables, y el navegador solo cierra el
  popover con entrada real; por eso `OutsideClick` demuestra que el click llega
  al fondo y `PlatformClose` llama a `hidePopover()` (el mismo camino que usan
  Escape y el toque fuera) y comprueba que `aria-expanded` y el foco siguen.
  El comportamiento nativo se comprobó con Playwright y puntero real.

### 6.8 `Copy palette menu` — organism ✅

| Archivo | Qué hace |
|---|---|
| `organisms/CopyPaletteMenu` | Trigger + panel: tres `CopyOption`, cabecera, copia y cierre |
| `lib/clipboard.ts` | `copyText`: `true` si el clipboard aceptó, `false` ante cualquier rechazo |

Combina el `Button` de cabecera con las tres filas de `CopyOption` y posee el
estado abierto/cerrado. El set `Copy palette menu` (`383:1129`) tiene `Menu` y
`Sheet`; el apaisado sale de otra instancia (`390:1167`):

| Layout | tamaño | filas | radio | sombra | trigger |
|---|---|---|---|---|---|
| `menu` | 272 × 254 | 69 | 20 | — | 133 × 40 con texto |
| `sheet` | 359 × 295 | 80 | 16 | `shadow-lg` | 40 × 40, solo icono |
| `landscape` | 459 × 295, abajo a la izquierda | 80 | 16 | `shadow-lg` | 40 × 40, solo icono |

Padding 8, borde 1px `divider`, cabecera 13/700 `text-muted` con 8/12/4 y filas
que llenan el panel. `sheet` y `landscape` añaden 12px de padding en bloque,
que es lo que lleva sus filas de 80 al offset 42 del frame y deja el panel en
295. En `menu` y `sheet` el panel cuelga 8px por debajo del trigger y su borde
derecho sobresale 4px (donde cae el aro de abierto); `landscape` ignora el
trigger y se pega abajo a la izquierda a 8px.

Decisiones:

- **`popover="auto"` nativo otra vez.** Top layer, light dismiss, Escape y el
  click de fuera que sigue llegando a la página son del navegador; el trigger
  usa `popovertarget` y `aria-expanded`. `aria-controls` apunta al panel y
  `role="group"` + la cabecera le dan nombre accesible.
- **Al abrir, foco a la primera opción.** Lo pide la especificación. Se hace en
  `toggle`, con el panel ya visible; el foco es programático y `:focus-visible`
  decide el anillo, así que un click real no lo dibuja y el teclado sí
  (comprobado con Playwright: `false` / `true`). Tab recorre las tres filas.
- **Cerrar devuelve el foco antes de ocultar.** El camino de la elección enfoca
  el trigger y después llama a `hidePopover()`, para que el orden no dependa de
  si el navegador restaura el foco. Escape y el click de fuera los resuelve el
  navegador; con entrada real el foco vuelve al trigger en Escape, y en un click
  de fuera se queda donde el usuario acaba de pulsar.
- **La copia es honesta.** `copyText` convierte en `false` un contexto sin
  `navigator.clipboard`, un permiso denegado o un documento sin foco; nunca
  lanza. La fila se enciende solo con `true`, y el panel espera 600ms para que
  el tick se vea antes de cerrarse. Con `false` no hay tick, el menú sigue
  abierto y no se cierra solo.
- **El toast no vive en este organismo.** El mismo `Toast` sirve para copiar un
  hex y para Generate con todo bloqueado, así que es de la página (una sola live
  region). El menú entrega `onCopyResult(option, ok)` y la página decide el
  mensaje: "Copied as CSS variables" / "Copied as hex codes" / "Copied a link
  to this palette" o "Couldn't copy the palette. Try again.". Así el organismo
  no inventa un mensaje que la página no pueda compartir.
- **El payload no es el preview.** El preview es una muestra de una línea; el
  payload es lo que se copia. En el link el preview describe el destino
  ("Opens these exact colours") en vez de enseñar la URL entera. Los previews
  los pasa la página con la paleta del momento de abrir.
- **CSS anchor positioning, con respaldo medido.** `anchor(bottom) + 8px` y
  `anchor(right) - 4px`; el signo importa: `anchor(right)` se mide hacia dentro
  desde el viewport, así que el solape se resta. Sin anchor positioning, un
  handler de `beforetoggle` mide el trigger y escribe las dos distancias en
  custom properties. `landscape` no se ancla: su sitio es fijo.
- **El look de abierto sale de `aria-expanded`.** `Button` aplica su estado
  "on" cuando el disclosure está expandido: relleno `surface-alt` y aro interior
  de 2px `text-muted`, que es exactamente el relleno y el stroke del frame. No
  hay un segundo prop que pueda contradecir lo que se anuncia.
- **Ancho de escritorio: 272, no 267.2.** El componente del sistema mide 272 y
  la instancia del frame 267.2 (4.8px menos, sin motivo aparente); se respeta el
  componente. La diferencia solo cambia dónde trunca el preview de hex.
- **`useId` saneado para `anchor-name`.** El id de React vale como `id` pero no
  siempre como ident CSS; el organismo se queda con letras, dígitos, `_` y `-`.
- **El temporizador se cancela al cerrar.** Si el usuario cierra durante los
  600ms, no queda un `setTimeout` que cierre un menú reabierto; `copiedId`
  también se limpia. Una copia en vuelo se ignora si el panel ya no está
  abierto, pero su resultado se comunica igual, que es lo que pasó.
- **Medidas verificadas contra el `.fig`:** 272×254.2, 359×294.9 y 459×294.9;
  gap de 8px y borde derecho a 4px en los dos desplegables, 8/8 en apaisado.
  `compare_image` con umbral 16 da **0 % de píxeles no-texto** en los tres; el
  total es 3.7 % en `menu`, 2.5 % en `sheet` y 2.0 % en `landscape`, todo
  bordes de glifo. Las diferencias grandes del primer intento eran el anillo de
  foco que deja `userEvent` en los tests, no un fallo de layout.
- **9 stories:** cerrado, los tres layouts, copiado con tick y cierre a 600ms,
  fallo que deja abierto, teclado, cierre de plataforma y dark. El cierre con
  Escape/light dismiss se comprobó con Playwright y entrada real, porque
  `userEvent` no los dispara.

### 6.9 `Swatch lock` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/SwatchLock` | Toggle de un color: padlock + palabra/hex, cuatro tamaños |
| `molecules/SwatchLock/SwatchLock.stories.tsx` | 11 stories; los cuatro tamaños, locked, foco, toggle y galería |

El set `Lock` (`6:215`) tiene cuatro tamaños. El componente los cubre todos
porque el mismo control aparece en la columna, en la fila de escritorio y en
los dos strips de Preview:

| Tamaño | Caja | Dot | Icono | Palabra |
|---|---|---|---|---|
| `labelled` | 122 × 40, radio full | — | 20 | "Lock" / "Locked", 19/700 |
| `icon` | 40 × 40, radio full | — | 20 | oculta (`sr-only`) |
| `compact` | llena el tile (64 × 56 en el set) | 32 | 20 | oculta |
| `compact-small` | llena el tile (64 × 56 en el set) | 20 | 16 | oculta |

`compact` y `compact-small` no fijan su caja: el strip móvil les da 64 × 56 y
la fila de paisaje solo 29.4 de alto. Por eso el control llena el ancho y el
alto del swatch. El punto grande es el área que se rellena al bloquear; el
color sigue viéndose alrededor.

Estados: `Default` (borde interior 2px de tinta), `Hover` (tinta al 15%),
`Locked` (relleno de tinta y contenido en la tinta opuesta; en compact solo se
rellena el dot) y `Focus` (anillo de tinta). La tinta es del swatch, no del
tema: `ink="dark"` sobre colores claros y `light` sobre oscuros, con los tokens
`--color-on-swatch-*`.

Decisiones:

- **`aria-pressed` y la palabra salen de la misma prop.** `locked` pinta el
  estado y pone `aria-pressed`; no hay un flag visual que pueda contradecir lo
  que se anuncia. El nombre accesible se compone del texto visible ("Lock" /
  "Locked") más el hex en `sr-only`: "Lock #EEE8DF". Un `aria-label` fijo se
  leería igual, pero podría separarse de la palabra en pantalla.
- **Los dos padlocks están en el DOM.** Uno se oculta con CSS. Así el hover
  puede enseñar el siguiente estado sin estado de React: cerrado sobre un
  Lock abierto, abierto sobre uno bloqueado. La regla vive en
  `@media (hover: hover) and (pointer: fine)`, para que un tap no deje el
  padlock equivocado.
- **El borde es un `box-shadow` interior, no un `border`.** Figma dibuja el
  stroke dentro del frame; un borde CSS de 2px se comería 2px del ancho de
  contenido. Con la sombra interior el contenido conserva los 90px del diseño
  y el botón sigue midiendo 122. El `locked` de `labelled` mide 122.36 reales
  (la palabra "Locked" es 0.36px más ancha que el hueco de Figma), sin recorte.
- **El foco es el anillo del diseño, no el violeta compartido.** Tres bandas:
  2px de tinta, 3px del blanco on-swatch como separador y 2px de tinta. Se
  dibuja en `::after` con `inset: -7px`; el `box-shadow` del botón no puede
  hacerlo sin pelearse con el borde interior. En `compact` el radio del anillo
  es 19 (12 + 7). En forced-colors se sustituye por un `outline` real, porque
  las sombras desaparecen.
- **Sin story de hover.** `userEvent.hover()` no activa `:hover` (comprobado:
  el icono no cambia). El hover real se verificó con Playwright y ratón
  confiable: relleno 15%, padlock cerrado al pasar por el desbloqueado, abierto
  al pasar por el bloqueado. Las stories sí congelan foco, toggle y los cuatro
  tamaños.
- **Medidas verificadas contra el `.fig`.** `compare_image` con umbral 16:
  `compact` desbloqueado **0.27 %** y sin regiones; `compact` bloqueado 0.75 %
  (bordes del icono). En labelled, 2.5 % desbloqueado (1.0 no-texto) y 3.0 %
  bloqueado (0.6 no-texto); icon 3.2 % y 1.9 %, casi todo el aro del padlock.
  Hover y hover bloqueado quedan en 2.3 % / 2.9 %, de nuevo texto y
  anti-aliasing. Las cajas, dots y colores caen donde el diseño.
- **11 stories:** labelled (default y locked), icon (default y locked),
  compact y compact-small (default y locked), foco, toggle controlado y la
  galería de los dos inks.

### 6.10 `Swatch copy hex` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/SwatchCopyHex` | Código hex + icono de copiar como un solo botón |
| `molecules/SwatchCopyHex/SwatchCopyHex.stories.tsx` | 8 stories; dos tamaños, copiado, sin icono, foco, acción y galería |

El set `Copy hex` (`6:320`) tiene 16 variantes: `Ink` (dark/light) × `Size`
(large/small) × `State` (default/hover/focus/copied). El componente cubre las
tres dimensiones:

| Tamaño | Alto | Padding | Gap | Código | Aro del icono | Icono |
|---|---|---|---|---|---|---|
| `large` | 40 | 8 | 4 | 28/600/28, tracking 0.56px | 36 | 20 |
| `small` | 40 | 4 | 4 | 22/700/22 | 28 | 20 |

El ancho lo pone el contenido, como en Figma: 186 para el `#EEE8DF` grande,
145 para el pequeño con icono y 113 para el strip donde el icono no se dibuja.
El código conserva 4px de padding propio, y el `0.02em` del preset de Figma.

Decisiones:

- **Nombre `SwatchCopyHex`.** Es el paralelo de `SwatchLock` (dónde vive +
  qué hace) y evita que `CopyHex` se confunda con el organismo del menú. Las
  alternativas `SwatchHex` (no dice que copia) y `HexCopyButton` (describe la
  etiqueta, no el contexto) se descartaron.
- **Un solo control.** El código y el icono no son dos botones: un tab stop,
  un `onClick` y un nombre accesible "Copy #EEE8DF". El verbo va en un
  `sr-only` delante del código visible, de modo que el nombre contiene el texto
  en pantalla; el icono es decorativo y no añade un segundo nombre.
- **`copied` es controlado y el componente no toca el portapapeles.** Igual
  que `CopyOption`, dibuja el tick cuando la página confirma que la copia
  funcionó. El temporizador de 1.2s y el toast viven en la página; así un fallo
  del portapapeles nunca puede enseñar un tick ni decir "Copied".
- **El icono es opcional (`showIcon`).** En Figma el strip oculta el botón de
  copiar de la instancia; no es una propiedad del tamaño. Por eso `size` y
  `showIcon` son ejes separados: el strip usa `small` + `showIcon={false}`, y
  el resto de tamaños mantienen el icono.
- **Hover con subrayado y aro.** El subrayado es `text-decoration` de 2px con
  `text-underline-offset: 3px`, no un borde: sigue a los glifos y sobrevive a
  forced-colors y al zoom del texto. El aro del icono se rellena con la tinta
  del swatch al 15%. Ambos viven en `@media (hover: hover) and (pointer:
  fine)`, para que un tap táctil no deje el hover pegado.
- **Foco con el anillo de tinta.** Las mismas tres bandas que el Lock (2px
  tinta, 3px blanco, 2px tinta) en `::after` con `inset: -7px`; el outline
  violeta compartido se sustituye, no se suma. En forced-colors se usa un
  outline real.
- **Sin story de hover.** `userEvent.hover()` no activa `:hover`; se verificó
  con Playwright y ratón real: subrayado `underline` de 2px, `offset` 3px y
  relleno `rgba(27, 31, 36, 0.15)` al pasar por el icono. Las stories congelan
  los estados que sí se pueden montar.
- **Medidas contra el `.fig`.** `compare_image` con umbral 16 y el ancho fijado
  al del diseño: large 3.2% total / **0.2% no-texto**, hover 3.2% / 0.17%,
  copied **0% no-texto**, small 4.3% / 0.75%, strip 4.3% / **0% no-texto**. El
  resto son bordes de glifo: la fuente del navegador no rasteriza exactamente
  como Figma, pero las cajas, el icono, el tick y el anillo caen donde toca.
- **8 stories:** default, copied, light, small, strip sin icono, foco, acción
  controlada y galería de los dos inks.

### 6.11 `Swatch` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/Swatch` | Un color con su lock y su hex encima; seis composiciones por container query |
| `molecules/Swatch/Swatch.stories.tsx` | 13 stories; los seis layouts, la columna más estrecha, dos inks, locked, copied, acciones, orden de tab y galería |

El set `Swatch` (`6:379`) tiene seis variantes `Layout`: `Column`, `Row`,
`Row Compact`, `Strip`, `Strip Icon` y `Strip Compact`. El componente no tiene
prop `layout`: es un container de inline-size y el mismo DOM se recompone a los
anchos que el diseño ya usa en la página.

| Contexto | Ancho del swatch | Composición |
|---|---|---|
| `palette` | < 320 | columna de 259: hex abajo, lock `labelled` encima |
| `palette` | 320–399 | fila de 351: hex a la izquierda, lock `labelled` colapsado a 40 |
| `palette` | ≥ 400 | fila de 704: hex a la izquierda, lock `labelled` con palabra |
| `preview` | < 100 | tile de 64 × 56: solo el lock `compact`, que llena el tile |
| `preview` | 100–179 | strip de 131: solo el lock, como círculo de 40 |
| `preview` | ≥ 180 | strip de 259: hex `small` sin icono + lock de 40 |

Los cortes (320, 400, 100, 180) separan justo las medidas del diseño
(259/351/704 y 64/131/259). El estado `Row Compact` (451 × 51, lock de 32 y
`Copy hex` de 32 de alto) queda pendiente: `SwatchCopyHex` no tiene un tamaño
de 32 y en apaisado la fila vive de un media query de viewport, no del ancho
del contenedor. Se añadirá con la barra de cabecera o al montar `PalettePage`.

Decisiones:

- **La molécula compone moléculas, con excepción documentada.** `SwatchLock` y
  `SwatchCopyHex` solo tienen sentido dentro de un color; subir la composición
  a un organismo metería la rejilla de la paleta en la página. La excepción
  está anotada en `AGENTS.md` y aquí, y es la única del proyecto.
- **El layout es CSS, no una prop.** Figma necesita seis variantes porque un
  componente no reflowa; con `container: swatch / inline-size` el mismo DOM
  pasa de columna a fila y a los tres strips. Las reglas de layout van en el
  `__body`, no en el contenedor: un container query solo puede estilizar
  descendientes.
- **Orden de tab fijo: lock → hex.** Es el orden de la especificación de
  interacción y se mantiene en todos los cortes. En filas y en el strip el hex
  se pinta a la izquierda con `order: -1`, de modo que el orden visual del
  diseño no cambia el orden de foco. Es una excepción deliberada a "no
  reordenar contenido focusable": el par no tiene un orden semántico y un tab
  estable entre breakpoints es mejor para teclado. La alternativa,
  `reading-flow`, no está lo bastante soportada.
- **El lock `labelled` se colapsa, el `compact` se expande.** En la fila de
  351 el lock conserva su tamaño `labelled` (y su nombre "Lock #EEE8DF") pero
  la palabra se recorta con `clip-path` en vez de `display: none`, así que
  sigue en el árbol de accesibilidad. En el strip de 131 el `compact` pasa de
  llenar el tile a un círculo de 40 con el mismo relleno y hover, y en el tile
  de 64 vuelve a llenarlo con el dot de 32.
- **El hex no es un segundo tab stop en los strips estrechos.** Por debajo de
  180 se oculta con `display: none`, fuera del árbol, porque el lock ya lleva
  el color en su nombre. Dejar el botón de copiar escondido pero focusable
  habría creado un tab stop invisible.
- **El borde de 2px es una sombra interior.** Figma dibuja el stroke dentro
  del frame; un `border` sumaría 2px al contenido. En forced-colors la sombra
  desaparece, así que el tile recibe un `outline` interior de `CanvasText`.
- **Padding por estado.** Columna 16/16/16/8 (el 8 de la izquierda alinea el
  hex con el texto del diseño); fila 12/12/12/4 (4 + los 8 del hex dan 12
  visibles); strip 8; strip-icon 12; tile 0. El lock de la columna lleva 8px
  extra para que su borde caiga en el borde del texto del hex.
- **Medidas contra el `.fig` con `compare_image` (umbral 16):** columna
  **1.16 %** (0.72 no-texto), fila 351 **1.90 %** (0.47), fila 704 **1.47 %**
  (0.79), strip **3.36 %** (0.78), strip-icon **1.42 %** (1.42, todo el aro
  del lock) y strip-compact **0.86 %** (0.86). El total del strip es casi todo
  glifo del código 22/700; cajas, orden, lock y bordes caen donde el diseño.
  El primer intento dio 12.7 % en el strip porque el hex quedaba a la derecha:
  faltaba el `order: -1` de la fila de Preview.
- **13 stories:** columna, columna estrecha, fila, fila con palabra, ink claro,
  los tres strips, copiado, acciones, orden de tab, toggle controlado y galería.
  Las medidas se afirman con `boundingBox` (259 × 679, 351 × 113.6,
  704 × 147.8) y el orden de foco con `userEvent.tab()`.
- **El código no se encoge: la página apila filas.** Se probó primero a bajar el
  código al preset `small` (22/700, icono de 28) por debajo de 210px de swatch y
  a quitarle el icono por debajo de 169; se descartó porque la affordance de
  copiar cambiaba de forma con el ancho. Ahora `AppPage` deja de dibujar
  columnas por debajo de 1200 (ver §10), así que la columna más estrecha que
  existe mide 211: 8 de inset + 186 del código + 17 de sobrante, y el código
  conserva siempre sus 28px y su icono de 36. `ColumnNarrow` fija ese suelo: en
  211.2 × 300 afirma 28px, icono de 36 y que el código queda dentro del swatch.
  No hay ningún estado del swatch en el que el código cambie de tamaño.

### 6.12 `Tooltip` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/Tooltip` | La píldora de ayuda: `label` + `shortcut` opcional; dueña del hover, el foco, Escape y del cierre controlado |
| `molecules/Tooltip/Tooltip.stories.tsx` | 12 stories; abierto con/sin atajo, lado derecho, borde del viewport, hover, hoverable, foco + Escape, foco que sobrevive al puntero, touch, disabled, menú abierto y galería de lados |

El `Tooltip` (`90:2742`) es un componente suelto, no un set: propiedades
`Label`, `Shortcut` y `Has shortcut`. Mide 25 de alto, padding 4/12, gap 8,
radio full, texto 13/700/16.9 con tracking 0.02em, y el atajo al 80 %.

Decisiones:

- **El aro blanco de 2px va por fuera.** Figma lo dibuja con
  `strokeAlign=OUTSIDE`: el relleno oscuro ocupa todo el frame de 84 × 25 y el
  aro lo separa de lo que haya detrás. Se implementa con
  `box-shadow: 0 0 0 2px var(--color-surface)` (más `--shadow-md`), no con
  `border` (sumaría tamaño) ni con una sombra interior (robaría padding y el
  relleno dejaría de llenar la caja).
- **La visibilidad es del componente; el disparador entra como `children`.**
  Un `Tooltip` que solo pintara la píldora obligaría a cada organismo a
  repetir los tiempos, el foco y el touch. Así la molécula compone el átomo que
  recibe, sigue sin lógica de negocio y la cabecera solo aporta el botón.
- **Un único temporizador para abrir y cerrar**, con el retardo de
  `--motion-fast` (120 ms) leído del token; con reduced motion el retardo es 0
  porque el token no cambia. El fundido de 220 ms lo pone CSS. No hay
  desplazamiento: la guía de interacción solo lo pide para el toast.
- **Puntero y foco se siguen por separado.** Son dos motivos para enseñar la
  misma píldora y perder uno no debe ocultarla mientras el otro siga: con un
  único flag, pasar el ratón por un botón enfocado con teclado y sacarlo
  apagaba el tooltip aunque el foco permaneciera. Escape deja un pestillo que
  solo se suelta cuando se han ido los dos. `FocusOutlivesThePointer` lo prueba.
- **Hoverable (WCAG 1.4.13).** La píldora es descendiente del ancla, así que
  cruzar los 8px y entrar en ella cancela el cierre pendiente; además tiene
  `pointer-events: auto` mientras está abierta. La story
  `StaysOpenWhileHovered` lo prueba.
- **Escape lo descarta sin mover el foco** (la tercera condición de 1.4.13) y
  `stopPropagation` evita que el mismo Escape cierre también un menú abierto.
  Vuelve a mostrarse cuando el foco o el puntero salen y regresan.
- **Touch y disabled no lo abren.** El puntero tiene que ser `pointerType:
  "mouse"` y el foco tiene que ser `:focus-visible`; un botón deshabilitado se
  detecta con `:disabled` en el ancla.
- **`open` es el cierre controlado.** La página pasa `open={false}` mientras el
  menú de Copy palette está abierto. Ese cierre olvida el interés, así que al
  cerrar el menú la píldora no reaparece bajo el mismo puntero; hace falta un
  hover nuevo. `open` también sirve para las stories de revisión.
- **Solo ayuda visual.** La píldora es `aria-hidden` y no se enlaza con
  `aria-describedby`: el nombre del botón ya lleva las mismas palabras y la
  especificación pide que un lector de pantalla no las oiga dos veces. Por eso
  se descartó `popover="hint"` + `interestfor` (exigiría dos polyfills y
  expondría el texto en el árbol de accesibilidad).
- **Posición con 8px en los cuatro lados.** Figma separa el de Undo 30px por
  debajo y el de Dark preview 8px a la derecha; se normaliza a 8px, que es lo
  que usa el diseño junto al botón. `side` acepta `top | bottom | left |
  right`, por defecto `bottom`.
- **La píldora se aparta del borde del viewport.** El ancla la centra, así que
  cerca de un borde (el botón de Dark preview o cualquier control del header en
  móvil) se salía de la página y abría scroll horizontal. `lib/tooltip.ts`
  calcula un desplazamiento con 8px de margen y el componente lo aplica con
  `--tooltip-shift` en `translate`, sin tocar el layout. Se mide con
  `useLayoutEffect` en cada render (el header mueve el ancla al cambiar de
  pestaña, sin `resize`) y también al redimensionar. Se mide **también cerrada**:
  la píldora usa `visibility`, no `display`, y una cerrada fuera del viewport
  ensanchaba el documento igual. 5 tests unitarios cubren el cálculo.
- **Medida contra el `.fig` con `compare_image` (umbral 16):** **5.76 %**
  (1.13 no-texto, 4.63 texto). El no-texto son las esquinas del aro; el texto
  es antialias de glifos, con las cajas y las líneas en su sitio.
- **12 stories:** `Default` (Undo + ⌘Z), `WithoutShortcut` (Dark preview),
  `SideRight`, `NearViewportEdge`, `HoverShows`, `StaysOpenWhileHovered`,
  `FocusOutlivesThePointer`,
  `FocusShowsAndEscapeDismisses`, `TouchIgnored`, `DisabledTrigger`,
  `HiddenWhileMenuOpen` y `AllSides`.

### 6.13 `Toast` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/Toast` | La píldora de resultado: `message`, `tone` (`success \| failure`), `width` (`hug \| wide \| full`) y `open` controlado |
| `molecules/Toast/Toast.stories.tsx` | 10 stories; éxito, fallo, ancho wide, full, dos líneas, cerrado, entrada/salida, autodismiss, mensaje nuevo y hoja de mensajes |

El `Toast` (`6:391`) es un set con `Result` × `Width`. Medidas comunes: padding
8/16, gap 8, radio full, texto 14/700/20.3, icono de 20, relleno `#1b1f24`,
texto blanco y aro blanco de 2px por fuera. `Full` y `Wide` llevan sombra
`0 3 8 #1b1f24/10.2 %`; el `Hug` del `.fig` no la tiene.

Decisiones:

- **40px de alto mínimo, no 36.** El frame de 1440 mide 36.3 (8 + 20.3 + 8),
  pero las instancias de tablet y móvil miden 40. Una sola regla para todas las
  pantallas: `min-block-size: 40px` con el mismo padding.
- **Dos líneas crecen por líneas enteras.** El mensaje largo da
  8 + 2 × 20.3 + 8 ≈ 56.6, no los 72 de la instancia suelta de móvil, que
  además usaba padding 16. Es la normalización acordada para el punto 3.
- **Sombra en los tres anchos.** El `.fig` solo la dibuja en `Full` y `Wide`;
  se usa `--shadow-md` también en `Hug` para que la píldora se separe igual de
  un pozo de color. Es intencionado, no una fuga del diseño.
- **`width` replica las variantes del set.** `hug` mide su texto; `wide` tiene
  313px de mínimo; `full` llena su colocación y alinea al inicio. El mínimo de
  `wide` es un 313px plano, no `min(313px, 100%)`: un porcentaje en un
  contenedor shrink-to-fit (la raíz centrada de una story) se resuelve como
  auto y el ancho se quedaba en 164. El tope real es `max-inline-size: 100%`, y
  la página solo usa `wide` donde la columna supera 313.
- **Presentación pura.** `aria-hidden` y `pointer-events: none`: no es
  focusable, no se puede clicar y no se lee. La página es dueña de la región
  viva `polite` y del timer de 1.6s, porque esa misma región anuncia cosas que
  no son toasts. El componente solo pinta y se abre o cierra con `open`.
- **Entrada y salida de 220ms.** Fundido más 8px de deslizamiento desde arriba.
  Con reduced motion se quitan las transiciones enteras: el token de duración
  se pone a 0, pero el retardo de `visibility` no, y la píldora cerrada
  seguiría recibiendo hits durante otro `--motion-base`.
- **Mensaje nuevo sin reentrada.** Si `open` sigue verdadero y solo cambia
  `message`, el texto se sustituye en el mismo frame; el timer lo reinicia la
  página. `NewMessageRestartsTimer` lo prueba.
- **Cerrado sigue en el DOM.** `visibility: hidden` + `opacity: 0` deja que la
  salida se reproduzca; al terminar, la visibilidad se retrasa
  `--motion-base`. No hay desmontaje ni salto de layout.
- **Medida contra el `.fig` con `compare_image` (umbral 16):** Default 15.65 %
  (9.33 no-texto, 6.32 texto), Failure 17.26 %, Wide 10.62 % y Full 11.47 %.
  El porcentaje es alto por la normalización de altura: la referencia mide 36
  y la implementación 40, así que el texto cae ~2px más abajo y la banda del
  aro se desplaza. En horizontal las cajas coinciden: 163.42 vs 164, 272.95 vs
  273, 313 vs 313 y 351 vs 351.
- **10 stories:** `Default`, `Failure`, `Wide`, `Full`, `FullTwoLines`,
  `Hidden`, `EntersAndLeaves`, `AutoDismiss`, `NewMessageRestartsTimer` y
  `AllMessages`.

Notas de los tests, no del componente: cualquier story que mida texto espera
`document.fonts.ready` (la fuente de reserva es más ancha y daba 176 en vez de
164); no se afirma el keyword de `justify-content` porque Chrome lo serializa
como `flow-start`, y un `translate` cero se serializa con un solo valor.

### 6.14 `RoleLabel` — molecule ✅

| Archivo | Qué hace |
|---|---|
| `molecules/RoleLabel` | Nombre del rol + su código cuando el strip no lo lleva; tres layouts por container query |
| `molecules/RoleLabel/RoleLabel.stories.tsx` | 5 stories; los tres anchos, copia y la fila completa de tablet |

El Preview no pierde el código al estrecharse: **cambia de sitio**. En las celdas
de 259 el hex vive dentro del color (`Swatch`, 22/700) y la fila de roles es
solo el nombre; en las de 131 el swatch conserva únicamente el lock de 40 y el
código pasa a esta molécula, debajo del color; por debajo de 100 no cabe en
ninguno de los dos y queda el nombre, como en el diseño.

| Ancho de la celda | `Swatch` | `RoleLabel` |
|---|---|---|
| ≥ 180 | código 22/700 + lock de 40 | nombre, muted, inset de 8 |
| 100–179 | lock de 40, sin código | nombre + código 13/700 copiable, centrados |
| < 100 | lock `compact` que llena el tile | nombre centrado, en la tinta de texto |

Los tres anchos son los del diseño: 259.2 (Desktop), 131.2 (Tablet) y 63.8
(Mobile). En la página, la fila de roles comparte la misma rejilla de cinco
columnas y el mismo `gap` que el strip, así que cada etiqueta mide exactamente
lo que el color de arriba: el código se va al swatch en 1044 (celda 180) y
vuelve a la fila en 1043 (celda 179.8), sin un corte de viewport distinto.

Decisiones:

- **El contenedor es la raíz y el layout vive en `__content`.** Un container
  query solo estiliza descendientes: poner `container` y las reglas de layout en
  el mismo div no hace nada. Es el mismo patrón que `Swatch` con `__body`, y
  permite que la etiqueta consulte su propia celda (259/131/64) sin una prop
  `layout` ni un media query de página.
- **El código se oculta con `display: none`, no con `visibility`.** Fuera de
  100–179 no existe para el teclado ni para el lector; dejarlo escondido pero
  focusable crearía un tab stop invisible. En ≥ 180 el botón está en el swatch;
  en < 100 el diseño no lo pinta y el código sigue en la pestaña Palette y en el
  nombre del lock ("Lock #EEE8DF").
- **El único tramo sin copia por color es 600–611.** Con el `gap` de 12 y el
  padding de 32 de esa franja, la celda mide 97.6–99.8: el swatch ya es compacto
  y la fila aún no enseña el código. Son 12px de ventana; el resto del rango
  tiene siempre una de las dos affordances.
- **El nombre en móvil usa `--color-text`, no el muted.** Figma cambia la tinta
  del `Layout=Label centred` (#1b1f24) frente a las otras dos (#545b63); a 13px
  el muted se queda corto sobre el fondo de página.
- **La fila es un `group` con nombre.** Antes el `aria-label="Colour roles"`
  colgaba de un `<div>` sin rol y se ignoraba. Ahora el grupo se anuncia y el
  botón del código se llama "Copy #EEE8DF", el mismo nombre que el del swatch;
  nunca coinciden en el árbol porque uno de los dos está en `display: none`.
- **Hover con subrayado y foco con el anillo compartido.** El subrayado de 1px
  sigue a los glifos y solo se activa con puntero fino; el foco usa el outline
  violeta de 3px con 2 de offset, como `Button`.
- **La fila de roles mide lo que el diseño.** El bloque Colors va de 64 a 89
  (desktop, 24.9 de fila) o a 92 (tablet, 28); el `gap` strip → roles es 0 y los
  4px son padding de la fila; el bloque queda a 24 del sample. Medido en
  navegador: roles a y=160 con el strip terminando en 160, y sample a +24.
- **El strip es `Swatch`, no cinco divs.** Antes eran cinco `<div>` con
  `background-color` y `aria-hidden`: ni borde, ni radio 12, ni código, ni lock,
  ni interacción, y fuera del árbol de accesibilidad. Ahora monta el mismo
  componente que Palette con `context="preview"`, así que el lock y el código
  del Preview son los mismos controles que en la otra pestaña.
- **La tira mide 64, y 56 solo cuando la celda ya es compacta.** El diseño pide
  56 en el móvil, pero a 599 una celda mide 108.6 y el lock de 40 necesita los
  64 del tablet: el corte de altura va en 555 (celda 99.8), no en el 599 del
  padding. Así no hay un tile de 56 con un círculo de 40 desbordando.
- **Medida contra el `.fig` con `compare_image` (umbral 16):** Desktop 0.66 %
  (0.56 no-texto), Tablet 0.72 % (0.59) y Mobile 0.73 % (0.55). Antes de montar
  el swatch y el rol, el Tablet daba 26 %: la tira plana no tenía ni el borde ni
  el lock, y el código no existía en ningún ancho.
- **5 stories:** `Desktop` (259, sin código), `Tablet` (131, código de 24 y
  centrado), `Phone` (63.8, solo nombre), `Copy` (callback) y `Row` (la fila de
  704 con cinco botones).

### 6.15 Stories

Este proyecto usa **CSF Factories** (`preview.meta` / `meta.story`), no
`Meta`/`StoryObj`, porque `.storybook/preview.tsx` usa `definePreview`:

```tsx
import preview from "../../../../.storybook/preview";

const meta = preview.meta({ component: Logo });
export const Desktop = meta.story({ args: {} });
```

- Sin `title`: se deriva del path (`components/molecules/Logo`).
- `play` solo cuando prueba algo que el render no prueba (un nombre accesible,
  una interacción, un estilo resuelto). Las variantes visuales no lo llevan.
- Las stories se marcan `tags: ["ai-generated"]`; si un archivo no pasa los
  tests, se le deja `needs-work` para que se vea en Storybook.

### 6.16 `Recent palettes` — molecule + organism ✅

| Archivo | Qué hace |
|---|---|
| `molecules/RecentPaletteRow` | Una paleta del historial: cinco muestras, tipo y fecha; la fila entera es el botón |
| `organisms/RecentPalettesDialog` | Cajón modal con las 20 más recientes, sin la que está en pantalla |
| `state/paletteState.ts` | Acción `load-palette`: carga una entrada, reinicia locks y la mete en el historial de undo |
| `organisms/CopyPaletteMenu/CopyPaletteFileActions.tsx` | La fila "Recent palettes" que abre el cajón |

Decisiones:

- **El historial ya existía; falta la vista.** `lib/paletteLog.ts` guarda hasta
  200 entradas en `localStorage` y el estado las carga al arrancar. El cajón no
  añade almacenamiento: solo lee `state.log`, lo invierte y quita la paleta
  actual comparando colores normalizados + modo. Así Generate sigue siendo la
  única escritura y undo/redo no ensucian la lista.
- **Se entra desde el menú de Copy palette**, junto a Download/Import JSON, para
  no añadir otro botón a una cabecera que en móvil ya va justa. El menú se
  cierra antes de abrir el diálogo; el foco vuelve al disparador y el modal lo
  recoge en Close.
- **`<dialog>` nativo con `closedby="any"`.** Atrapa el foco, cierra con Escape
  y con clic en el backdrop, y devuelve el foco al cerrar. Además hay un botón
  Close visible (voz y teclado) y el `body` se bloquea mientras está abierto.
  El panel se ancla al borde derecho y mide `min(420px, 100%)`; en móvil ocupa
  el ancho completo. `max-inline-size: none` es necesario porque el UA limita
  los `dialog` a `calc(100% - 2em)`.
- **La animación es solo de entrada** (`translate` + `@starting-style`); al
  cerrar no se espera. Con reduced motion la regla global deja la transición en
  0.01ms.
- **Cargar una paleta es un paso de historial**, no una importación: la acción
  `load-palette` hace `pushHistory`, fija el modo, limpia locks y anuncia
  `Palette restored: …`, así Undo puede volver a la anterior.
- **3 stories del cajón** (`Open`, `ExcludesCurrent`, `Empty`), 1 de la fila y
  2 de las filas del menú; axe sin violaciones.

### 6.17 Export `DESIGN.md` ✅

`lib/designMarkdown.ts` genera el documento desde la paleta y el modo actuales.
Reutiliza `rolesFor`, `roleLabelsForStrip`, `onRoles` y `contrastRatio`, que son
las mismas reglas que pinta la app, así que el documento no puede divergir de
lo que se ve. Incluye:

- cada color con su rol en claro y en dark preview;
- las tablas de roles de ambos modos y el aviso de que solo page/text cambian;
- los cuatro pares de texto por modo (page, cards, buttons, footer) con ratio y
  nivel AA/AAA;
- las custom properties CSS de ambos modos.

Se descarga como `DESIGN.md` (`text/markdown`) desde la fila **Download
DESIGN.md** del menú de Copy palette, junto al JSON. No se añade un botón nuevo
ni se toca el comportamiento pedido. `designMarkdown.test.ts` fija el formato,
los roles y que ningún par quede por debajo de AA.

### 6.18 View transitions ✅

Solo dos cambios arrancan una transición: el cambio de pestaña
(`Palette` ⇄ `Preview`) y el toggle de dark preview. El resto de la app no
cambia de forma, así que no hay nada que animar.

- `lib/viewTransition.ts` envuelve `document.startViewTransition` con dos
  fallbacks: si el navegador no la soporta o `prefers-reduced-motion: reduce`
  está activo, ejecuta el update una sola vez y ya. Como es mejora progresiva,
  la página siempre llega a su estado final.
- El dispatch va dentro de `flushSync` para que React haya pintado el estado
  nuevo cuando el navegador toma la captura.
- Las transiciones llevan tipo: `to-preview` / `to-palette` /
  `dark-preview`. `AppPage.css` usa `:active-view-transition-type()` para
  elegir la dirección: hacia Preview entra desde la derecha, hacia Palette
  desde la izquierda. El toggle no tiene tipo y hace cross-fade.
- `header` y `app-page__controls` tienen su propio `view-transition-name` y
  animación `none`: se quedan quietos mientras el `main` se mueve. `root` no
  se anima. El `main` entra opaco y el saliente se desvanece, así que el
  cambio se lee como un desplazamiento, no como un doble render.
- Con reduced motion no se llama a la API, así que tampoco hay animación CSS
  que desactivar aparte de la regla global de `base.css`.
- `viewTransition.test.ts` cubre los tres casos: sin soporte, con reduced
  motion y con tipos.

### 6.19 Escala 50–950, capa 1: la función pura ✅

`lib/colorScale.ts` expande un color a los once pasos de la escala. La capa 1
termina aquí: solo la regla y sus tests. El export y `DESIGN.md` están en
§6.20; falta la UI para explorarlas.

Decisiones y por qué:

- **OKLCH, no HSL.** La luminosidad de OKLCH es perceptual y el hue no se
  desplaza al mezclar con blanco o negro. A cambio hay que convertir sRGB →
  linear → OKLab y volver, con un `gamut mapping` que reduce croma en vez de
  recortar canales (recortar cambia el tono).
- **El original es el paso 500 exacto.** Los demás pasos interpolan entre él y
  casi blanco (`L = 0.99`) o casi negro (`L = 0.14`), con el mismo espaciado
  alrededor del 500. Así la rampa es monótona en luminosidad y el color que
  eligió el usuario se reconoce en el centro.
- **El croma baja hacia los extremos** según una tabla (10 % en 50, 100 % en
  500, 55 % en 950). Sin esa curva, el paso 50 sería un color saturado en vez
  de un tinte, y el 950 no cabría en sRGB.
- **Tope y suelo son fijos.** Si el origen ya es más claro que 0.99 o más
  oscuro que 0.14, ese extremo se queda en el origen: la escala sigue siendo
  monótona aunque su mitad clara u oscura se comprima. Es el coste de anclar
  el 500.
- **Es una función pura.** No toca estado ni almacenamiento; la UI derivará las
  escalas cuando las necesite, así que no entran en el historial de undo.

`colorScale.test.ts` fija: once pasos hex válidos, el 500 idéntico al origen,
monotonía de luminosidad en siete colores, hue conservado en el tramo central,
grises que siguen siendo grises, extremos sin salirse de sRGB (#FFFFFF,
#000000, #FFFF00, #00FFFF), determinismo y contraste claro/oscuro en los
extremos.

### 6.20 Escala, capas 2 y 3: export CSS y DESIGN.md ✅

- **Formato de export:** `formatScaleCssVariables(scales)` escribe un bloque
  `:root` con 55 declaraciones, `--color-1-50 … --color-5-950`. Reutiliza el
  contrato `--color-N` que ya usaba "copy as CSS variables" y añade el paso como
  segundo sufijo, sin inventar otro esquema de nombres.
- **Fila en Copy palette:** "Tints and shades", entre el link y las acciones de
  archivo. Copia el bloque con el mismo flujo de tick/toast que las otras tres
  opciones; el mensaje es "Copied the colour scales". `CopyPaletteOptionId`
  ahora incluye `"scales"` y `AppPage` mapea los mensajes con un `Record`, en
  vez de encadenar ternarios.
- **DESIGN.md:** nueva sección "Tints and shades" con una tabla de 11 filas ×
  5 columnas (los colores en columnas, los pasos en filas) y un bloque CSS con
  las 55 custom properties. `buildDesignMarkdown` acepta `scales`
  precalculadas para no derivarlas dos veces; si no se las pasan, las calcula.
  El documento recuerda que el color original es el paso 500.
- **Coste:** derivar las 5 escalas es una función pura y barata; `AppPage` las
  memoriza una vez y las comparte entre el menú y el markdown, así que no se
  recalculan en cada render ni entran en el historial de undo.
- **El menú creció a ocho filas.** En pantallas bajas el panel ya podía
  pasarse del borde inferior; ahora reserva 136px para la cabecera y su margen
  y hace scroll interno (320×700 y 667×375). Además, por debajo de 360px se
  ancla al gutter izquierdo en vez de al trigger, que lo dejaba empezando en
  `x = -32`.
- **Tests:** 3 nuevos de `formatScaleCssVariables` (55 líneas, 500 exacto,
  determinismo) y 1 de `DESIGN.md` (sección, fila 500 y 55 variables). Total:
  49 unitarios; las 10 stories del menú y sus chequeos de axe siguen pasando.

### 6.21 Escala, capa 4: explorador 50–950 ✅

| Archivo | Qué hace |
|---|---|
| `molecules/ScaleRow` | Un paso: número sobre el color, hex y copiar; toda la fila es un botón |
| `organisms/ScalesDialog` | Diálogo modal con selector de color y los once pasos |
| `CopyPaletteFileActions` | Fila "View colour scales" que abre el diálogo desde el menú |

Decisiones:

- **Se entra desde Copy palette**, junto a "Tints and shades", en vez de añadir
  otro control a cada swatch: el swatch ya tiene lock, copiar y editar, y en
  móvil no cabe un cuarto icono. El menú se cierra antes de abrir el diálogo,
  así el foco vuelve al trigger y el modal lo recoge.
- **Un color a la vez con `<select>` nativo.** Cinco escalas a la vez son 55
  muestras y en 320px no caben sin scroll horizontal. El selector es HTML
  nativo (teclado y lector de pantalla gratis) y la lista de once pasos es la
  única zona con scroll; el título y Close quedan fijos.
- **El nombre accesible sale del contenido**, como en `SwatchCopyHex`: un
  "Copy step " oculto + el número visible + el hex visible. Un `aria-label`
  producía `label-content-name-mismatch` en axe porque el número del chip no
  formaba parte del texto visible del botón.
- **La tinta del chip es blanco o negro, el que más contraste**, no los tokens
  del tema: el chip puede ser cualquier color de la escala y el número es texto
  pequeño, así que necesita 4.5:1. El máximo de blanco/negro siempre lo supera.
- **El portapapeles sigue siendo de la página.** `ScaleRow` y `ScalesDialog` no
  copian: reciben `onCopy` y `copiedColor`, así un fallo no puede pintar un
  tick. El toast global aparece por encima del diálogo porque es un popover.
- **`<dialog>` modal** con `closedby="any"`: foco atrapado, Escape y clic en el
  backdrop, scroll del `body` bloqueado y foco devuelto al trigger. En 420px o
  menos el diálogo usa `calc(100% - 16px)`; a 320×700 el cuerpo hace scroll y
  no queda nada cortado.
- **Stories:** 3 de `ScaleRow` (normal, copiado, paso claro) y 5 de
  `ScalesDialog` (abierto, segundo color, copiar, tick, cancelar). Axe sin
  violaciones.

### 6.22 Escala, capa 5: export para Tailwind v4 ✅

- **Una fila más en Copy palette:** "Tailwind v4 theme", justo después de
  "Tints and shades". Mismo flujo de copiar, tick y toast; el mensaje es
  "Copied as a Tailwind v4 theme". El menú pasa a diez filas y sigue sin
  cortarse: hace scroll interno desde 320×700 y el último elemento queda
  visible al desplazarse.
- **El formato se comparte, no se duplica:** `scaleDeclarations()` produce las
  55 líneas y `formatScaleCssVariables` / `formatScaleTailwindTheme` solo
  cambian la envoltura (`:root` vs `@theme static`). Así los dos exports no
  pueden divergir.
- **`@theme static`, no `@theme` a secas:** `static` emite las 55 variables
  aunque ninguna utilidad las use, que es lo que promete un export de tokens.
  Con el modo normal Tailwind descartaría las no usadas del CSS final.
- **v4 explícito en la UI:** la fila dice "Tailwind v4 theme" porque v3 usa
  un `theme.extend` en JavaScript y pegar este bloque no funcionaría. v3 queda
  fuera a propósito; añadirlo sería otro formateador y otra fila.
- **`DESIGN.md`:** nota breve que remite a `@theme static { … }` para obtener
  `bg-color-1-500` y compañía, y avisa de que v3 no está cubierto. No repite
  el bloque entero: ya están las 55 variables en la sección CSS.
- **Tests:** 2 nuevos de `formatScaleTailwindTheme` (envoltura y 55
  declaraciones idénticas al export CSS, determinismo) y 1 de la nota en
  `DESIGN.md`. Total: 52 unitarios. La story del menú incluye las dos filas
  nuevas.

### 6.23 Accesibilidad de la página: `h1`, tabpanel y controles en `main` ✅

- **Dos violaciones de axe en la página, no en los componentes.** Abrir la app
  y pasar axe daba `page-has-heading-one` y `region`; los diálogos abiertos ya
  pasaban limpios. Las 176 stories no las veían porque no existía una story de
  la página completa. Este bloque cierra las dos.
- **`<h1 class="sr-only">Colour palette generator</h1>`.** El diseño no tiene
  título visible, así que el outline recibe uno que solo lee el lector de
  pantalla. El texto describe la herramienta; no es "paintbox", que ya lo
  anuncia el logo (`role="img" aria-label="paintbox"`) y repetirlo sería
  duplicar la marca.
- **El panel se nombra desde su pestaña.** Las dos vistas son ahora
  `<section role="tabpanel" aria-labelledby="view-tab-palette|preview">` y
  pierden su `aria-label`: el nombre correcto de un tabpanel es el de su tab,
  y así la sección deja de ser una `region` sin relación con el tablist.
- **Sin `aria-controls`.** El panel se monta solo mientras está seleccionado,
  así que la pestaña inactiva apuntaba a un id inexistente (la guía de tabs lo
  desaconseja además porque ningún lector lo usa). Se quitaron los atributos,
  la prop `controls` de `ViewTabs` y `viewControls` de `Header`; un id
  hardcodeado en tres capas era justo el tipo de contrato que sobra.
- **Los controles pasan dentro de `main`.** Eran hermanos de `<main>` y
  quedaban fuera de todo landmark. Moverlos no cambia el orden de tabulación
  (siguen después de la vista). El coste fue CSS: `.app-page` baja a dos filas,
  `.app-page__main` pasa a flex column con el `gap` que antes ponía la página
  (24/16/12 según breakpoint), la landscape convierte `main` en las dos pistas
  view + rail de 176, y el selector de `view-transition-name: app-controls`
  sigue al nuevo padre.
- **Geometría verificada contra la demo publicada.** A 320, 375, 667×375, 768,
  1199 y 1440 las cajas de header, main, vista y controles coinciden píxel a
  píxel con el build anterior (incluido el `gap` de 8 y el rail de 176), sin
  scroll horizontal nuevo y con la transición intacta.
- **Primera story de la página.** `AppPage.stories.tsx` monta el `AppProvider`
  real y comprueba el `h1`, que el tabpanel tome el nombre de la pestaña, que
  los controles queden dentro de `main` y el cambio a Preview. Como el cambio
  de vista corre dentro de `startViewTransition`, el panel nuevo llega un frame
  después: la story espera con `findByRole`, no con una lectura inmediata. La
  story pasa axe, así que la página ya está cubierta por el chequeo de Storybook
  (177 stories).
- **Queda para una segunda tanda** (no entra aquí): quitar los dos scroll locks
  con `overscroll-behavior` en `dialog`/`::backdrop`, el fallback de `closedby`
  para Safari y los paneles siempre montados con `hidden="until-found"`.

### 6.24 Diálogos uniformes: scroll contenido en CSS y descarte ligero ✅

- **Un solo hook para los tres diálogos.** `lib/modalDialog.ts` (`useModalDialog`)
  concentra lo que Scales, Recent palettes y Edit colour duplicaban: abrir y
  cerrar desde `open`, `closedby="any"` y el cableado de `cancel`/`close`. El
  `cancel` sigue llamando a `preventDefault()` porque el padre es dueño del
  estado: el diálogo se cierra cuando `open` cambia, no por su cuenta.
- **El editor deja de bloquear el backdrop.** Antes tenía un `onClick` que
  anulaba el cierre por clic fuera; ahora se comporta como los otros dos. El
  borrador no se pierde en ningún camino, porque solo llega a la paleta por
  Save; Cancel, Escape y el backdrop descartan lo mismo.
- **Sin `body.style.overflow`.** Los dos `useEffect` que ponían
  `overflow: hidden` en el body desaparecen. El fondo se contiene en
  `base.css` con `dialog:modal { overscroll-behavior: contain }` y
  `dialog::backdrop { overflow: hidden; overscroll-behavior: contain }`, que
  es lo que pide la guía: evita quitar la barra de scroll, el salto de layout y
  el `position: sticky` roto. Medido en Chromium y WebKit 27.2: con el diálogo
  abierto, la rueda sobre el backdrop mueve la página **0 px en Chromium**.
- **WebKit 27.2 aún no lo aplica en contenedores que no desbordan**, así que
  allí la página de fondo puede desplazarse bajo el backdrop (el documento ya
  es `inert`). Se acepta como mejora progresiva, que es la recomendación de la
  guía; el body-lock antiguo sí lo evitaba, a costa de saltos de scrollbar.
- **Fallback de `closedby`.** Chrome/Firefox y WebKit 27.2 ya implementan
  `closedBy`; para los que no, el hook escucha clic en el propio `<dialog>` y
  cierra solo si las coordenadas caen fuera de su caja. Verificado simulando un
  navegador sin la propiedad y sin el atributo: clic dentro no cierra, clic en
  el backdrop sí.
- **Detalles nativos del editor.** `useId()` para el título, el input y el
  valor; `<output htmlFor>` sustituye al `<p aria-live>` (rol `status`
  implícito, anunciado como resultado del control); `<label class="sr-only">`
  real en vez de `aria-label`; y `method="dialog"` fuera, porque el submit lo
  intercepta el estado y prometía un cierre nativo que no ocurría.
- **Stories:** `Dismissible` (atributo `closedby` + `cancel` → `onClose`),
  `Save` (el `<output>` anuncia el borrador, Save sigue deshabilitado sin
  cambios y el valor llega a la página). `179 stories`, axe sin violaciones.
- **`toReversed`/`toSorted`** ya están (§6.25) y la story de la página en
  §6.23.

### 6.25 Tests deterministas: semilla fija en `palette.test.ts` ✅

- **El flake venía de la tolerancia, no del generador.** `random spreads hues
  apart` pedía ≥28° sobre la distancia *medida* después de hsl → hex → hsl,
  mientras que el generador garantiza 30° en espacio de tono. La cuantización a
  8 bits puede mover el tono medido hasta ~4.4°: el peor caso de 400 000
  paletas fue 25.6°, y una corrida real dio 27.9°. El umbral pasa a 24° con el
  motivo escrito al lado.
- **`Math.random` con semilla por archivo.** Un `mulberry32` cacheado en
  `beforeEach` hace que las 40–60 muestras de cada invariante sean las mismas en
  cada corrida y que un fallo se pueda reproducir. `vi.restoreAllMocks()` en
  `afterEach` deja el resto de la suite intacta.
- **Verificado:** 52/52 en tres corridas seguidas, mismo resultado; typecheck y
  lint limpios. El test sigue detectando una regresión real: si el generador
  bajara `MIN_RANDOM_HUE_GAP` de 30 a 20, las distancias medidas caerían a ~16°
  y fallaría.

### 6.26 Metadatos: identidad, SEO y tarjeta social ✅

- **`index.html` lleva ahora lo que la app necesita para ser encontrable y
  compartible:** `description` con la frase que se busca ("colour palette
  generator for websites"), `canonical`, Open Graph, `twitter:card`,
  `theme-color`, `author` y tres `rel="me"` para LinkedIn, GitHub y Frontend
  Mentor.
- **JSON-LD de `WebApplication`, no un `Person` suelto.** El nodo principal
  describe la herramienta (`applicationCategory: DesignApplication`,
  `operatingSystem: Any`, `isAccessibleForFree`, `offers` a 0) y el autor va
  dentro como `Person` con `sameAs`, que es lo que leen los buscadores. Se
  añadió `alternateName` con la grafía "color" porque el sitio usa "colour"
  pero la búsqueda mayoritaria es en inglés americano.
- **La canónica es el origen sin query.** `?colors=…` y `?mode=…` siembran el
  estado, así que la misma página se alcanza por infinitas URLs; `canonical`,
  `og:url` y el `sitemap.xml` apuntan a
  `https://dk4f9qeap2kyd.cloudfront.net/`.
- **`public/og-cover.png` (1200 × 630)** es una captura real de la app a ese
  tamaño, no un montaje: la tarjeta social enseña el producto. `og:image` y
  `screenshot` del JSON-LD apuntan a ella ya en CloudFront.
- **`public/robots.txt` y `public/sitemap.xml`** permiten el rastreo y declaran
  la única URL del sitio. Vite los copia a `dist/` como cualquier asset; el
  workflow de deploy los sube con el resto (nota: también con caché
  `immutable`, así que un cambio de sitemap tarda hasta invalidar CloudFront).
- **Verificado:** build copia los cuatro archivos, el JSON-LD parsea, la
  canónica y los `rel="me"` resuelven, y la app renderiza igual (título y `h1`
  intactos). Lo que falta es del lado de la plataforma: dar de alta la
  propiedad en Search Console y enviar el sitemap una vez desplegado.

## 7. Nombres reservados
Estos prefijos pertenecen a la paleta en runtime y **no deben usarse para otra
cosa**:

- `--swatch-1 … --swatch-5` → color de cada pozo, en orden.
- `--lightest / --light / --mid / --dark / --darkest` → roles de la paleta; los
  usan las ilustraciones del Sample page.
- `--fellside-sun`, `--fellside-peak` → marca "Fellside" del Sample page.
- `--color-1 … --color-5` → formato de salida de "copy as CSS variables".
  **No** es un token de diseño; es el contrato del export.
- `--color-1-50 … --color-5-950` → formato de salida de "Tints and shades" y
  de "Tailwind v4 theme". El paso 500 de cada color es el color original
  exacto. El bloque `@theme static` no es un token del tema de la app: es el
  contrato del export para Tailwind v4.

## 8. Inventario del `.fig` (para no repetir la lectura)

- **Sin imágenes bitmap.** Todo es vector + texto → el pipeline de assets es
  solo SVG.
- **15 component sets**: `Swatch`, `Lock`, `Copy hex`, `Tab`, `Header button`,
  `Header button labelled`, `Generate`, `Palette type`, `Palette type button`,
  `Palette type menu`, `Copy palette menu`, `Copy option`, `Role label`,
  `Toast`, `Sample page`.
- **23 sueltos**: `Tooltip`, 18 iconos, 3 logos, `cursor-pointer`.
  `cursor-pointer` (22:725) **no es un componente de la app**: es el gráfico del
  puntero del ratón que el diseñador pega en los frames de hover para indicar
  qué es clicable. No se copia a `src/assets` ni se renderiza.
- Pantalla principal: `Desktop - Palette - Default` (`19:225`), 1440×900.
- Hay pantallas hermanas para tablet 768×1024 y mobile 375×812, preview,
  menús, toast, tooltip y mobile landscape 667×375.

## 9. Pendiente / siguiente tanda

1. `src/lib/color.ts` — conversión hex↔HSL, luminancia/contraste para decidir
   `--color-on-swatch-*`, y el clamp de saturación/luz de cada banda.
2. `src/lib/palette.ts` — los 5 modos y los offsets de tono (20 / 180 / 120).
3. `src/lib/history.ts` — pila de undo/redo con tope de 50.
4. `src/lib/share.ts` — serializar/deserializar el estado en la URL.
5. `src/state/` — reducer único: colores, locks, modo, historial, preview.
6. Tokens de runtime: escribir `--swatch-N` y los 5 roles en el `<html>` o en el
   contenedor de la paleta según cambie el estado.
7. Átomos → moléculas → organismos → `PalettePage`. Hechos: `atoms/Icon`
   (§6.2), `atoms/Button` (§6.3), `molecules/Logo` (§6.1), todo `Palette type`
   (§6.4), `molecules/PaletteTypeButton` (§6.5), `molecules/CopyOption`
   (§6.6), `organisms/PaletteTypeMenu` (§6.7), `organisms/CopyPaletteMenu`
   (§6.8), `molecules/SwatchLock` (§6.9), `molecules/SwatchCopyHex` (§6.10),
   `molecules/Swatch` (§6.11), `molecules/Tooltip` (§6.12),
   `molecules/Toast` (§6.13) y `lib/clipboard`.
   Siguiente: la barra de cabecera (tabs con roving tabindex, undo/redo,
   toggles), el controlador de página del Toast (región viva + timer de 1.6s)
   y `PalettePage`. El layout `Row Compact` del swatch (apaisado móvil) queda
   para esa tanda.
8. ~~Export: confirmar `vite-plugin-svgr` o un sprite.~~ Resuelto: SVGR (§6.2).

## 10. Notas y decisiones abiertas

- ~~**Iconos:** los SVG del starter traen `stroke="#1b1f24"` fijo.~~ Resuelto en
  §6.2: 18 archivos normalizados a `currentColor` / `var(--color-border)` /
  `var(--color-swatch-edge)`. Los `icon-mode-*` mantienen los 5 rellenos fijos
  porque son la ilustración del modo.
- **Logo:** no se exporta. El wordmark "paintbox" es texto (Funnel Display
  28/600) y al exportar saldría como contornos; los 5 dots se pintan con
  `--swatch-1…5`.
- **`cursor-pointer` no se implementa.** En el `.fig` es un dibujo del puntero
  (componente `22:725`) que se pega como capa absoluta en los frames de hover
  para señalar la zona clicable. En la app eso es `cursor: pointer`, y el
  navegador ya lo pone solo en `<button>`, `<a>`, `<summary>` y `<label>` de un
  control. Si aparece la tentación de añadir `cursor: pointer` a un `<div>` con
  `onClick`, la señal no es el cursor: es que debería ser un `<button>`.
  El frame `Desktop - Palette - Hover` (`22:2987`) sí sirve como checklist de
  interacción: marca tabs, toggle de tema, acciones de cada swatch, botones de
  modo y `Generate`.
- **`starter-code/AGENTS.md`** es un duplicado sin trackear del `AGENTS.md` de la
  raíz; conviene borrarlo, pero no se ha hecho sin confirmación.
- **`AGENTS.md`** tiene cambios sin commitear (sección de Atomic Design añadida
  por el usuario) más la actualización acordada pendiente de escribir.
- **`@chromatic-com/storybook` eliminado.** El init lo añade, pero sin token de
  Chromatic no hace nada y suma dependencia. Se puede recuperar con
  `npx storybook add @chromatic-com/storybook` cuando haya CI que suba snapshots.
- **Efectos secundarios del init en la raíz del repo:** `AGENTS.md` y `CLAUDE.md`
  tienen ahora una sección `storybook-skills` entre marcadores (para quitarla,
  borra el bloque), y se crearon `.agents/skills/`, `.claude/skills/` y
  `skills-lock.json`. Esas skills son las que hacen que un agente escriba stories
  y las testee; si no se quieren versionar, hay que añadirlas al `.gitignore`.
- **TypeScript 7 vs docgen:** ver §5. Las stories y los tests funcionan; solo la
  tabla de props automática queda degradada. Pendiente de decidir si se instala
  TS 6 en paralelo.
- **`.storybook/` está excluido de `oxlint`** (`ignorePatterns`), porque
  `preview.tsx` es configuración y no un componente con Fast Refresh.
- **Toast sobre la cabecera en tablet y móvil.** El diseño lo coloca encima del
  header y se acepta como intencionado: es un aviso temporal, no parte del
  layout. La región viva y el timer de 1.6s vivirán en la página, no en la
  molécula, porque la misma región anuncia también mensajes que no son toasts.
- **El menú y el Toast se resuelven con `z-index` por ahora.** La alternativa
  era que la página midiera el rect del menú y desplazara el toast. Se descarta
  hasta montar la cabecera y `CopyPaletteMenu`, que es donde se ve la geometría
  real; si el menú lo tapa de forma fea, se cambia entonces.
- **La sombra del Toast va en los tres anchos.** El `.fig` solo la dibuja en
  `Full` y `Wide`; en `Hug` se añade `--shadow-md` a propósito para que la
  píldora se separe igual de un pozo de color.
- **Orden de `@layer` en `main.tsx`: la hoja global va primero.** Una capa se
  ordena la primera vez que aparece su nombre; si `App` se importa antes que
  `styles/index.css`, el primer CSS de componente crea `components` antes de
  que se evalúe `@layer reset, tokens, base, components, utilities`, y la capa
  queda *por debajo* de `reset`. El síntoma visible era el doble candado
  (`svg { display: block }` del reset ganaba al `display: none` del segundo
  glifo), pero el daño era global: `font: inherit`, `background: none` y
  `border: 0` del reset anulaban la tipografía y el relleno de todos los
  controles. En el bundle se veía igual: el CSS de producción empezaba en
  `@layer components{`. Arreglado en `b9c404c`, con el comentario en
  `main.tsx` para que nadie lo reordene.
- **La paleta apila filas por debajo de 1200.** Las cinco columnas necesitan
  ~210px cada una para que el código de 28px (186 con su icono de 36) quede con
  sus 8px de inset y 16 de padding derecho: `5 × 210 + 4 × 12 + 96 = 1194`; el
  corte se pone en 1200 para no apurar el redondeo de la fuente. Antes se probó
  a apilar ya en 1440 (`e2304b5`), siguiendo `Tablet - Palette - Default`
  (`19:467`, `Colors` en `VERTICAL`), y se revirtió porque se quería conservar
  la rejilla de escritorio en tablet; y se probó a encoger el código a 22px y
  quitarle el icono por debajo de 210/169 (`ef8dd9a`), y también se revirtió
  porque la affordance de copiar no debe cambiar de forma. La regla final es
  una sola: arriba de 1200, cinco columnas de 211–259; por debajo, una columna
  de cinco filas (125.6 de alto a 1060, 135.2 a 768 frente a los 147.8 del
  `.fig`; las filas se estiran) y el swatch entra en su layout de fila por su
  propia container query de 320. En móvil se conserva el `gap` de 8. El tramo
  1200–1440 queda con columnas de 211–259, más estrechas que las 259 del
  diseño: el código deja 17px a su derecha a 1200 y 65 a 1440. Verificado sin
  desbordes ni solapes de 320 a 1440.
- **En Preview el código cambia de sitio, no se encoge.** La tira monta
  `Swatch` con `context="preview"`: en celdas de 259 lleva el hex de 22/700 y el
  lock de 40; en 131 solo el lock; en 64 el lock compacto. Cuando el swatch
  suelta el código (celda < 180) lo recoge `RoleLabel` en la fila de roles, con
  un botón de 13/700; por debajo de 100 la fila tampoco lo pinta, que es lo que
  hace Figma. La tira y la fila comparten rejilla y `gap`, así que el relevo cae
  en 1044/1043 sin un breakpoint propio. La tira mide 64 y baja a 56 solo en
  555 (celda 99.8, ya compacta); entre 600 y 611 no hay copia por color en
  Preview —el único tramo—, y en móvil la pestaña Palette sigue siendo el sitio
  del código. `compare_image` con umbral 16: Desktop 0.66 %, Tablet 0.72 %
  (antes 26 %) y Mobile 0.73 %.
- **Desborde horizontal de Preview a 375–390, resuelto.** La `.tooltip__bubble`
  del header quedaba fuera del viewport y dejaba ~102px de scroll horizontal.
  No venía de la tira ni del rol: era el ancla de Dark preview sin corregir
  contra el borde. Ahora se mide y se desplaza (§6.12); `document.scrollWidth`
  iguala el viewport de 320 a 1440 en Palette y en Preview.
- **Contraste de la muestra en paletas duras, resuelto.** `HardPalette` usaba
  `--_on-footer`/`--_on-action` = `--sample-page`, lo que daba 2.92:1 en los
  enlaces del footer y dejaba la píldora inversa casi invisible. Ahora se usan
  los roles calculados `--sample-on-buttons`/`--sample-on-footer` (con
  `--sample-page` de reserva) y la píldora inversa se pinta con
  `--sample-page` + `--sample-text`. Las 6 stories de `SamplePage` pasan axe
  sin violaciones.
- **Lint de las stories nuevas, resuelto.** `ColorInput` y `EditColorDialog`
  llamaban a `useState` dentro de un `render` anónimo; ahora cada demo es un
  componente con nombre. El aviso `react/refs` de `CopyPaletteMenu` se silencia
  en la línea donde el callback todavía no lee la ref (solo la lee al abrirse),
  y el `setState` en efecto de `EditColorDialog` desapareció usando `draft:
  string | null` (`null` = sin editar) en vez de sincronizar el borrador con un
  efecto.
