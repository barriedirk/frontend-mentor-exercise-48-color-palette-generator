# paintbox — progreso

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
| Lógica de dominio (`src/lib`) | ⏳ |
| Átomos / moléculas / organismos | ⏳ |
| Pantalla `Palette` (desktop) | ⏳ |
| Pantalla `Preview` / Sample page | ⏳ |
| Variantes tablet / mobile | ⏳ |

## 2. Stack

- **React 19 + TypeScript 7 + Vite 8**, scaffold con `npm create vite@latest proyect -- --template react-ts`.
- **CSS plano** con custom properties y **cascade layers** (`reset → tokens → base → components → utilities`).
- **Sin framework de CSS ni librería de componentes.** El diseño ya trae su propio sistema de tokens; una capa de utilidades encima solo añadiría una segunda fuente de verdad.
- `strict` + `noUncheckedIndexedAccess` activados en `tsconfig.app.json`.
- Linter: `oxlint` (el que trae la plantilla de Vite 8).

### Comandos

```bash
cd proyect
npm run dev        # http://localhost:5173
npm run build      # tsc -b + vite build
npm run typecheck  # solo tipos
npm run lint
```

## 3. Estructura

```
proyect/
├── public/favicon-32x32.png
├── src/
│   ├── assets/
│   │   ├── fonts/{funnel-sans,funnel-display}/   # estáticas 400/700 y 600/700
│   │   └── images/                               # 18 iconos + logo + 4 ilustraciones
│   ├── components/
│   │   ├── atoms/ molecules/ organisms/ templates/ pages/   # vacías, por ahora
│   ├── dev/                 # TokensPreview: smoke test del token layer
│   ├── lib/                 # lógica pura (pendiente)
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
└── index.html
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

## 5. Nombres reservados

Estos prefijos pertenecen a la paleta en runtime y **no deben usarse para otra
cosa**:

- `--swatch-1 … --swatch-5` → color de cada pozo, en orden.
- `--lightest / --light / --mid / --dark / --darkest` → roles de la paleta; los
  usan las ilustraciones del Sample page.
- `--fellside-sun`, `--fellside-peak` → marca "Fellside" del Sample page.
- `--color-1 … --color-5` → formato de salida de "copy as CSS variables".
  **No** es un token de diseño; es el contrato del export.

## 6. Inventario del `.fig` (para no repetir la lectura)

- **Sin imágenes bitmap.** Todo es vector + texto → el pipeline de assets es
  solo SVG.
- **15 component sets**: `Swatch`, `Lock`, `Copy hex`, `Tab`, `Header button`,
  `Header button labelled`, `Generate`, `Palette type`, `Palette type button`,
  `Palette type menu`, `Copy palette menu`, `Copy option`, `Role label`,
  `Toast`, `Sample page`.
- **23 sueltos**: `Tooltip`, 18 iconos, 3 logos, `cursor-pointer`.
- Pantalla principal: `Desktop - Palette - Default` (`19:225`), 1440×900.
- Hay pantallas hermanas para tablet 768×1024 y mobile 375×812, preview,
  menús, toast, tooltip y mobile landscape 667×375.

## 7. Pendiente / siguiente tanda

1. `src/lib/color.ts` — conversión hex↔HSL, luminancia/contraste para decidir
   `--color-on-swatch-*`, y el clamp de saturación/luz de cada banda.
2. `src/lib/palette.ts` — los 5 modos y los offsets de tono (20 / 180 / 120).
3. `src/lib/history.ts` — pila de undo/redo con tope de 50.
4. `src/lib/share.ts` — serializar/deserializar el estado en la URL.
5. `src/state/` — reducer único: colores, locks, modo, historial, preview.
6. Tokens de runtime: escribir `--swatch-N` y los 5 roles en el `<html>` o en el
   contenedor de la paleta según cambie el estado.
7. Átomos → moléculas → organismos → `PalettePage`.
8. Export: confirmar `vite-plugin-svgr` (decisión abierta) o un componente
   `Icon` que lea del sprite, para que los iconos hereden `currentColor`.

## 8. Notas y decisiones abiertas

- **Iconos:** los SVG del starter traen `stroke="#1b1f24"` fijo. Antes de usarlos
  hay que normalizarlos a `currentColor`; los `icon-mode-*` son la excepción
  (aro en `--color-border` + 5 puntos con colores fijos, no monocromos).
- **Logo:** no se exporta. El wordmark "paintbox" es texto (Funnel Display
  28/600) y al exportar saldría como contornos; los 5 dots se pintan con
  `--swatch-1…5`.
- **`starter-code/AGENTS.md`** es un duplicado sin trackear del `AGENTS.md` de la
  raíz; conviene borrarlo, pero no se ha hecho sin confirmación.
- **`AGENTS.md`** tiene cambios sin commitear (sección de Atomic Design añadida
  por el usuario) más la actualización acordada pendiente de escribir.
