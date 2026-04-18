/** Smoothstep for softer value-noise blends (fewer grid artifacts). */
function smoothstep01(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

/** Deterministic [0, 1) from integer lattice coords + seed. */
function hash01(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix ^ seed, 0x9e3779b1) ^ Math.imul(iy ^ (seed >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(row: number, col: number, scale: number, seed: number): number {
  const u = row / scale;
  const v = col / scale;
  const x0 = Math.floor(u);
  const y0 = Math.floor(v);
  const fx = smoothstep01(u - x0);
  const fy = smoothstep01(v - y0);

  const n00 = hash01(x0, y0, seed);
  const n10 = hash01(x0 + 1, y0, seed);
  const n01 = hash01(x0, y0 + 1, seed);
  const n11 = hash01(x0 + 1, y0 + 1, seed);

  const nx0 = n00 * (1 - fx) + n10 * fx;
  const nx1 = n01 * (1 - fx) + n11 * fx;
  return nx0 * (1 - fy) + nx1 * fy;
}

/** A few octaves at different scales → blobby patches on the grid. */
function patchField(row: number, col: number, seed: number): number {
  const a = valueNoise(row, col, 12, seed);
  const b = valueNoise(row + 19, col - 11, 5.5, seed + 911382323);
  const c = valueNoise(row - 7, col + 3, 2.4, seed + 277707013);
  let t = 0.52 * a + 0.32 * b + 0.16 * c;
  if (t > 1) t = 1;
  if (t < 0) t = 0;
  return t;
}

/**
 * Map scalar field to tile kind: green most common, red and blue split the rest.
 * 0 = red, 1 = green, 2 = blue (matches `TileKind` in types).
 */
function fieldToKind(t: number): 0 | 1 | 2 {
  if (t < 0.56) return 1;
  if (t < 0.78) return 0;
  return 2;
}

export function fillTileKindsWithPatchNoise(
  tileKinds: Uint8Array,
  gridSize: number,
  seed: number,
): void {
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      const t = patchField(row, col, seed);
      tileKinds[row * gridSize + col] = fieldToKind(t);
    }
  }
}
