import { useState } from "react";
import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { ColorInput } from "./ColorInput";

const meta = preview.meta({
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

function ControlledDemo() {
  const [value, setValue] = useState("#B6363F");
  return (
    <ColorInput
      aria-label="Edit colour #B6363F"
      value={value}
      onChange={setValue}
    />
  );
}

/** The real use: the parent owns the value and the picker reports changes. */
export const Controlled = meta.story({
  render: () => <ControlledDemo />,
});
