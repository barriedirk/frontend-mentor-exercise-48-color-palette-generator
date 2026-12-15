import type { CSSProperties } from "react";
import type { OnRoles, PaletteRoles } from "../../../lib/palette/roles";
import { luminosityStops, onRoles, samplePageLabel } from "../../../lib/palette/roles";
import HeroLandscape from "../../../assets/images/illustration-hero.svg?react";
import WalkBrackenfoldEdge from "../../../assets/images/illustration-brackenfold-edge.svg?react";
import WalkMirefootWater from "../../../assets/images/illustration-mirefoot-water.svg?react";
import WalkHazelClough from "../../../assets/images/illustration-hazel-clough.svg?react";
import FellsideMark from "../../../assets/images/logo-fellside.svg?react";
import "./SamplePage.css";

export interface SamplePageProps {
  /**
   * The five palette colors in strip order. The component derives display roles
   * and luminosity stops from them so illustrations stay stable in dark preview.
   */
  palette: readonly string[];
  /** The five resolved display roles (page/cards/buttons/footer/text). */
  roles: PaletteRoles;
  /** Whether the dark-preview inversion is active (affects the aria label). */
  dark?: boolean;
  className?: string;
}

interface Walk {
  name: string;
  meta: string;
  tag: string;
  Illustration: typeof WalkBrackenfoldEdge;
}

const WALKS: readonly Walk[] = [
  {
    name: "Brackenfold Edge",
    meta: "11.2\u00A0km\u00A0\u00B7 4\u00A0hours\u00A0\u00B7 circular",
    tag: "Hilly",
    Illustration: WalkBrackenfoldEdge,
  },
  {
    name: "Mirefoot Water",
    meta: "6.5\u00A0km\u00A0\u00B7 2\u00A0hours\u00A0\u00B7 circular",
    tag: "Easy",
    Illustration: WalkMirefootWater,
  },
  {
    name: "Hazel Clough",
    meta: "8.4\u00A0km\u00A0\u00B7 3\u00A0hours\u00A0\u00B7 there\u00A0and\u00A0back",
    tag: "Shady in summer",
    Illustration: WalkHazelClough,
  },
];

/**
 * A static sample web page ("Fellside") painted with the palette.
 *
 * It is a picture, not a live page: links and buttons do not respond, and the
 * whole thing is exposed to assistive tech as one image with the spec's
 * sentence. Roles drive the UI chrome; luminosity stops drive the illustrations
 * so they keep their structure when dark preview inverts page/text.
 */
export function SamplePage({ palette, roles, dark = false, className }: SamplePageProps) {
  const [lightest, light, mid, darkTone, darkest] = luminosityStops(palette);
  const on: OnRoles = onRoles(roles);

  const style = {
    "--sample-page": roles.page,
    "--sample-cards": roles.cards,
    "--sample-buttons": roles.buttons,
    "--sample-footer": roles.footer,
    "--sample-text": roles.text,
    "--sample-on-cards": on.onCards,
    "--sample-on-buttons": on.onButtons,
    "--sample-on-footer": on.onFooter,
    // Positional stops for the starter illustrations (stable across dark preview).
    "--lightest": lightest,
    "--light": light,
    "--mid": mid,
    "--dark": darkTone,
    "--darkest": darkest,
    // Fellside mark follows role accents (matches Figma dark-preview frame).
    "--fellside-sun": roles.buttons,
    "--fellside-peak": roles.text,
  } as CSSProperties;

  return (
    <div
      className={className ? `sample-page ${className}` : "sample-page"}
      style={style}
      role="img"
      aria-label={samplePageLabel(roles, dark)}
    >
      <div className="sample-page__surface" aria-hidden="true">
        <nav className="sample-page__nav">
          <div className="sample-page__brand">
            <span className="sample-page__mark">
              <FellsideMark />
            </span>
            <span className="sample-page__wordmark">Fellside</span>
          </div>
          <div className="sample-page__nav-actions">
            <div className="sample-page__links">
              <span>Routes</span>
              <span>Maps</span>
              <span>Journal</span>
            </div>
            <span className="sample-page__pill sample-page__pill--outline sample-page__pill--nav">
              Get the app
            </span>
          </div>
        </nav>

        <section className="sample-page__hero">
          <div className="sample-page__intro">
            <p className="sample-page__eyebrow">Find a walk worth the whole weekend</p>
            <p className="sample-page__lede">
              Fellside plans routes that fit your legs, the weather and the time
              you&rsquo;ve got, with a caf&eacute; or a pub along the way.
            </p>
            <div className="sample-page__buttons">
              <span className="sample-page__pill sample-page__pill--solid">Plan a walk</span>
              <span className="sample-page__pill sample-page__pill--outline">See the routes</span>
            </div>
          </div>
          <div className="sample-page__hero-art">
            <HeroLandscape />
          </div>
        </section>

        <section className="sample-page__walks">
          <div className="sample-page__walks-heading">
            <p className="sample-page__walks-title">Walks near you this weekend</p>
            <p className="sample-page__walks-all">See all 240 walks</p>
          </div>
          <div className="sample-page__cards">
            {WALKS.map((walk) => (
              <article className="sample-page__card" key={walk.name}>
                <div className="sample-page__card-art">
                  <walk.Illustration />
                </div>
                <div className="sample-page__card-body">
                  <p className="sample-page__card-name">{walk.name}</p>
                  <p className="sample-page__card-meta">{walk.meta}</p>
                  <p className="sample-page__tag">
                    <span>{walk.tag}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <footer className="sample-page__footer">
          <div className="sample-page__footer-cta">
            <p className="sample-page__footer-title">
              Your next walk starts at the front door
            </p>
            <span className="sample-page__pill sample-page__pill--inverse">Plan a walk</span>
          </div>
          <div className="sample-page__footer-links">
            <div className="sample-page__footer-brand">
              <div className="sample-page__brand">
                <span className="sample-page__mark">
                  <FellsideMark />
                </span>
                <span className="sample-page__wordmark">Fellside</span>
              </div>
              <p className="sample-page__footer-note">
                Walks planned around your legs, the weather and the pub.
              </p>
            </div>
            <div className="sample-page__footer-col">
              <p className="sample-page__footer-head">Walks</p>
              <p>Near you</p>
              <p>Circular</p>
              <p>Family days out</p>
            </div>
            <div className="sample-page__footer-col">
              <p className="sample-page__footer-head">Company</p>
              <p>About us</p>
              <p>Journal</p>
              <p>Careers</p>
            </div>
            <div className="sample-page__footer-col">
              <p className="sample-page__footer-head">Help</p>
              <p>Walking safely</p>
              <p>Contact</p>
              <p>Get the app</p>
            </div>
          </div>
          <p className="sample-page__legal">© 2026 Fellside · Privacy · Terms</p>
        </footer>
      </div>
    </div>
  );
}
