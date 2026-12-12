import { describe, expect, it } from "vitest";

import { defaultPackColor, EMPTY_PACK_ROW as empty, selectPackTier } from "@/modules/sales/domain/pack-selection";

const negro = { color: "negro", variantId: null };
const perlaM = { color: "perla", variantId: "perla-m" };

describe("selección por cantidad del pack", () => {
  it("completa las prendas que faltan con el color inicial y sin talla", () => {
    expect(selectPackTier([empty, empty, empty], 2, "negro")).toEqual([negro, negro, empty]);
    expect(selectPackTier([negro, empty, empty], 3, "negro")).toEqual([negro, negro, negro]);
  });
  it("conserva lo elegido, aunque haya huecos", () => {
    expect(selectPackTier([empty, perlaM, empty], 2, "negro")).toEqual([negro, perlaM, empty]);
    expect(selectPackTier([empty, perlaM, empty], 1, "negro")).toEqual([empty, perlaM, empty]);
  });
  it("al reducir vacía las últimas", () => {
    expect(selectPackTier([perlaM, negro, negro], 1, "negro")).toEqual([perlaM, empty, empty]);
  });
  it("el color inicial es el primero con stock", () => {
    const agotado = { code: "negro", sizes: [{ soldOut: true }] };
    expect(defaultPackColor([agotado, { code: "perla", sizes: [{ soldOut: true }, { soldOut: false }] }])).toBe("perla");
    expect(defaultPackColor([agotado])).toBe("negro");
    expect(defaultPackColor([])).toBeNull();
  });
});
