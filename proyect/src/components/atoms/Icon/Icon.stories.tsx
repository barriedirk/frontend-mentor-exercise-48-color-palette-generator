import preview from "../../../../.storybook/preview";
import { expect } from "storybook/test";
import { Icon, type IconProps } from "./Icon";
import { ICON_NAMES } from "./icons";
import "./Icon.stories.css";

const meta = preview.meta({
  component: Icon,
  args: { name: "palette" },
  tags: ["ai-generated"],
  parameters: { layout: "centered" },
});

function IconGallery() {
  return (
    <ul className="icon-gallery">
      {ICON_NAMES.map((name) => (
        <li key={name} className="icon-gallery__item">
          <Icon name={name} />
          <code className="icon-gallery__label">{name}</code>
        </li>
      ))}
    </ul>
  );
}

/**
 * Icons are decorative by default: the button or link that owns them carries
 * the label. That is the contract worth asserting, not "it rendered".
 */
export const Default = meta.story({
  play: async ({ canvasElement }) => {
    const glyph = canvasElement.querySelector('[data-icon="palette"]');
    await expect(glyph?.getAttribute("aria-hidden")).toBe("true");
    await expect(glyph?.getAttribute("role")).toBeNull();
  },
});

/** With a name, the same icon exposes a single `img` node for assistive tech. */
export const Labelled = meta.story({
  args: { label: "Colour palette" },
});

/** 20px is the UI default; mode diagrams default to 32. */
export const Sizes = meta.story({
  render: (args: IconProps) => (
    <div className="icon-gallery icon-gallery--row">
      {[16, 20, 24, 32].map((size) => (
        <Icon key={size} {...args} size={size} />
      ))}
    </div>
  ),
});

/** Every name in the registry, so a broken path import cannot hide in a corner. */
export const AllIcons = meta.story({
  render: () => <IconGallery />,
});

/**
 * The SVG strokes are `currentColor`, so the theme flips them with no icon
 * variant and no second file. Asserting the resolved stroke proves it, since
 * a broken token would still render *some* colour.
 */
export const Dark = meta.story({
  globals: { theme: "dark" },
  render: () => <IconGallery />,
  play: async ({ canvasElement }) => {
    const glyph = canvasElement.querySelector('[data-icon="palette"] path');
    await expect(
      getComputedStyle(glyph as Element).getPropertyValue("stroke"),
    ).toBe("rgb(238, 240, 238)");
  },
});
