import { useState } from "react";
import { expect, fireEvent, fn, userEvent } from "storybook/test";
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

/**
 * Escape and a backdrop click both reach the dialog as `cancel`/`close` (the
 * hook adds `closedby="any"` and routes both to `onClose`). The browser owns
 * those native gestures and a synthetic key event does not trigger them, so the
 * story fires the event the platform would send.
 */
export const Dismissible = meta.story({
  render: () => <DialogDemo />,
  play: async ({ canvas }) => {
    const dialog = canvas.getByRole("dialog", { name: "Edit colour 2" });
    await expect(dialog).toHaveAttribute("closedby", "any");

    fireEvent(dialog, new Event("cancel", { bubbles: true, cancelable: true }));

    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(
      canvas.getByRole("button", { name: "Open dialog" }),
    ).toBeVisible();
  },
});

/**
 * The draft is announced through `<output>` (implicit `status`) and reaches the
 * page only on Save; Save stays disabled while the value is unchanged.
 */
export const Save = meta.story({
  render: () => <DialogDemo />,
  play: async ({ canvas }) => {
    const save = canvas.getByRole("button", { name: "Save" });
    await expect(save).toBeDisabled();

    await fireEvent.input(canvas.getByLabelText("Pick colour 2"), {
      target: { value: "#123456" },
    });

    await expect(canvas.getByRole("status")).toHaveTextContent("#123456");
    await expect(save).toBeEnabled();

    await userEvent.click(save);

    await expect(canvas.queryByRole("dialog")).not.toBeInTheDocument();
    await expect(canvas.getByText("Current: #123456")).toBeVisible();
  },
});
