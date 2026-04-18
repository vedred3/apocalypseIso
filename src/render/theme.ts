export const PALETTE_TOP = [
  "#e63946",
  "#2a9d8f",
  "#457b9d",
  "#d4a84b",
  "#8fbc55",
] as const;

export const HOVER_OUTLINE = "#f4d35e";
export const BG = "#151a24";

/** Multiply sRGB channels (hex #rrggbb) by factor `m` (0..1 darkens). */
export function shadeRgb(hex: string, m: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.round(((n >> 16) & 255) * m));
  const g = Math.min(255, Math.round(((n >> 8) & 255) * m));
  const b = Math.min(255, Math.round((n & 255) * m));
  return `rgb(${r},${g},${b})`;
}

/** Precomputed top / wall fills per tile kind — avoids parseInt + string work per tile per frame. */
export const TILE_FACE_FILL: readonly { top: string; right: string; left: string }[] = PALETTE_TOP.map(
  (top) => ({
    top,
    right: shadeRgb(top, 0.72),
    left: shadeRgb(top, 0.55),
  }),
);
