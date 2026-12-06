import "./tokens-preview.css";

const PRIMITIVES = [
  "neutral-0",
  "neutral-50",
  "neutral-75",
  "neutral-100",
  "neutral-200",
  "neutral-400",
  "neutral-500",
  "neutral-550",
  "neutral-600",
  "neutral-750",
  "neutral-800",
  "neutral-850",
  "neutral-900",
  "neutral-950",
  "violet-300",
  "violet-600",
  "green-400",
  "green-700",
] as const;

const SEMANTIC = [
  "color-background",
  "color-surface",
  "color-surface-alt",
  "color-text",
  "color-text-muted",
  "color-divider",
  "color-border",
  "color-focus",
  "color-pending",
] as const;

const SPACING = [
  "0",
  "050",
  "100",
  "150",
  "200",
  "250",
  "300",
  "400",
  "500",
  "600",
  "800",
  "1000",
] as const;

const RADIUS = ["0", "8", "12", "16", "20", "full"] as const;

const TYPE_PRESETS = [
  {
    token: "--text-hero",
    family: "--type-family-sans",
    weight: 700,
    leading: "--leading-hero",
    tracking: "--tracking-tight",
    note: "preset 1 · 28→44",
  },
  {
    token: "--text-display",
    family: "--type-family-sans",
    weight: 700,
    leading: "--leading-display",
    tracking: "--tracking-tight",
    note: "preset 2 · 24→32",
  },
  {
    token: "--text-heading",
    family: "--type-family-display",
    weight: 600,
    leading: "--leading-heading",
    tracking: "--tracking-normal",
    note: "preset 3 · 24→28",
  },
  {
    token: "--text-subheading",
    family: "--type-family-display",
    weight: 600,
    leading: "--leading-solid",
    tracking: "--tracking-wide",
    note: "preset 4 · 28",
  },
  {
    token: "--text-label-lg",
    family: "--type-family-display",
    weight: 700,
    leading: "--leading-solid",
    tracking: "--tracking-wide",
    note: "preset 5 · 22",
  },
  {
    token: "--text-body-lg",
    family: "--type-family-sans",
    weight: 400,
    leading: "--leading-body-lg",
    tracking: "--tracking-normal",
    note: "preset 6 · 19",
  },
  {
    token: "--text-body",
    family: "--type-family-sans",
    weight: 400,
    leading: "--leading-body",
    tracking: "--tracking-normal",
    note: "preset 7 · 16",
  },
  {
    token: "--text-body-sm",
    family: "--type-family-sans",
    weight: 400,
    leading: "--leading-body-sm",
    tracking: "--tracking-normal",
    note: "preset 8 · 14",
  },
  {
    token: "--text-caption",
    family: "--type-family-sans",
    weight: 700,
    leading: "--leading-caption",
    tracking: "--tracking-wide",
    note: "preset 9 · 13",
  },
] as const;

function Swatch({ token, label }: { token: string; label: string }) {
  return (
    <li className="tp-swatch">
      <span
        className="tp-swatch__chip"
        style={{ background: `var(--${token})` }}
        aria-hidden="true"
      />
      <span className="tp-swatch__name">--{token}</span>
      <span className="tp-swatch__value">{label}</span>
    </li>
  );
}

/**
 * Dev-only smoke test for the token layer.
 *
 * It exists so a wrong variable name, a missing @font-face or a broken
 * cascade layer fails visibly on first load instead of silently falling back
 * to the browser default. Delete it once the real screens exist.
 */
export function TokensPreview() {
  return (
    <div className="tp">
      <header className="tp__header">
        <h1>paintbox tokens</h1>
        <p className="tp__lede">
          Light theme by default. Add <code>data-theme="dark"</code> to the{" "}
          <code>&lt;html&gt;</code> element to flip the semantic layer.
        </p>
      </header>

      <section className="tp__section">
        <h2>Primitives</h2>
        <ul className="tp__grid">
          {PRIMITIVES.map((token) => (
            <Swatch key={token} token={token} label={`var(--${token})`} />
          ))}
        </ul>
      </section>

      <section className="tp__section">
        <h2>Semantic</h2>
        <ul className="tp__grid">
          {SEMANTIC.map((token) => (
            <Swatch key={token} token={token} label={`var(--${token})`} />
          ))}
        </ul>
      </section>

      <section className="tp__section">
        <h2>Type scale</h2>
        <ul className="tp__type">
          {TYPE_PRESETS.map((preset) => (
            <li key={preset.token} className="tp__type-row">
              <span className="tp__meta">{preset.note}</span>
              <span
                className="tp__specimen"
                style={{
                  fontSize: `var(${preset.token})`,
                  fontFamily: `var(${preset.family})`,
                  fontWeight: preset.weight,
                  lineHeight: `var(${preset.leading})`,
                  letterSpacing: `var(${preset.tracking})`,
                }}
              >
                The quick brown fox
              </span>
              <code className="tp__meta">{preset.token}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="tp__section">
        <h2>Spacing</h2>
        <ul className="tp__stack">
          {SPACING.map((step) => (
            <li key={step} className="tp__spacing-row">
              <code className="tp__meta">--spacing-{step}</code>
              <span
                className="tp__spacing-bar"
                style={{ inlineSize: `var(--spacing-${step})` }}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="tp__section">
        <h2>Radius</h2>
        <ul className="tp__radii">
          {RADIUS.map((step) => (
            <li key={step} className="tp__radius-item">
              <span
                className="tp__radius-box"
                style={{ borderRadius: `var(--corner-radius-${step})` }}
                aria-hidden="true"
              />
              <code className="tp__meta">--corner-radius-{step}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="tp__section">
        <h2>Elevation</h2>
        <ul className="tp__radii">
          <li className="tp__radius-item">
            <span
              className="tp__radius-box tp__radius-box--square"
              style={{ boxShadow: "var(--shadow-md)" }}
              aria-hidden="true"
            />
            <code className="tp__meta">--shadow-md</code>
          </li>
          <li className="tp__radius-item">
            <span
              className="tp__radius-box tp__radius-box--square"
              style={{ boxShadow: "var(--shadow-lg)" }}
              aria-hidden="true"
            />
            <code className="tp__meta">--shadow-lg</code>
          </li>
        </ul>
      </section>
    </div>
  );
}
