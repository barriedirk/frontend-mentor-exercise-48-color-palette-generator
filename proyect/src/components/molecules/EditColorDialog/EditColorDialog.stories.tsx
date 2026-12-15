import { useState } from "react";
import { fn } from "storybook/test";
import preview from "../../../../.storybook/preview";
import { Button } from "../../atoms/Button/Button";
import { EditColorDialog } from "./EditColorDialog";

const meta = preview.meta({
  component: EditColorDialog,
  args: {
    colorNumber: 2,
    hex: "#B6363F",
    open: true,
    onClose: fn(),
    onSave: fn(),
  },
});

export default meta;

function DialogDemo() {
  const [open, setOpen] = useState(true);
  const [hex, setHex] = useState("#B6363F");

  return (
    <div style={{ padding: 24 }}>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <p style={{ marginTop: 16 }}>Current: {hex}</p>
      <EditColorDialog
        colorNumber={2}
        open={open}
        hex={hex}
        onClose={() => setOpen(false)}
        onSave={(next) => {
          setHex(next);
          setOpen(false);
        }}
      />
    </div>
  );
}

/** Open, with the native picker and the draft/Save flow. */
export const Open = meta.story({
  render: () => <DialogDemo />,
});
