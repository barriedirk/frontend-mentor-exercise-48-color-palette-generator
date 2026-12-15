import { useState } from "react";
import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { ColorInput } from "./ColorInput";

const meta = preview.meta({
  title: "Atoms/ColorInput",
  component: ColorInput,
  args: {
    value: "#B6363F",
    "aria-label": "Edit colour #B6363F",
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 240, padding: 16 }}>
        <Story />
      </div>
    ),
  ],
});

export default meta;

export const Default = meta.story({});

export const Controlled = meta.story({
  render: () => {
    const [value, setValue] = useState("#B6363F");
    return <ColorInput aria-label="Edit colour #B6363F" value={value} onChange={setValue} />;
  },
});
