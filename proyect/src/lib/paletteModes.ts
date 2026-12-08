import data from "../data.json";

/** The five palette types, in the order the design lists them. */
export type PaletteModeId =
  | "random"
  | "monochrome"
  | "analogous"
  | "complementary"
  | "triadic";

export interface PaletteMode {
  id: PaletteModeId;
  name: string;
  description: string;
}

/**
 * The modes from the starter data.
 *
 * The cast narrows JSON's `string` ids to the union above. `data.json` is the
 * challenge's own copy, so it is trusted as written; the cast marks the one
 * place where untyped data becomes typed.
 */
export const PALETTE_MODES: readonly PaletteMode[] =
  data.modes as readonly PaletteMode[];
