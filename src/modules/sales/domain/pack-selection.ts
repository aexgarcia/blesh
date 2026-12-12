/** Selección de «Arma tu pack»: una fila por prenda, con color y talla opcionales. Puro. */

export type PackRow = { color: string | null; variantId: string | null };
type SelectableColor = { code: string; sizes: readonly { soldOut: boolean }[] };

export const EMPTY_PACK_ROW: PackRow = { color: null, variantId: null };

/** Primer color con alguna talla disponible; si todo está agotado, el primero. */
export function defaultPackColor(colors: readonly SelectableColor[]): string | null {
  return (colors.find((c) => c.sizes.some((s) => !s.soldOut)) ?? colors[0])?.code ?? null;
}

/**
 * Deja exactamente `count` prendas: conserva lo ya elegido, completa con el color inicial las
 * que falten y vacía las últimas que sobren. La talla siempre la elige la persona.
 */
export function selectPackTier(rows: readonly PackRow[], count: number, color: string | null): PackRow[] {
  let missing = Math.max(0, count - rows.filter((r) => r.color).length);
  let kept = 0;
  return rows.map((row) => {
    if (row.color) return kept++ < count ? row : EMPTY_PACK_ROW;
    return missing-- > 0 ? { color, variantId: null } : row;
  });
}
