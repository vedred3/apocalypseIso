/** Core domain types for the grid simulation. */

export const GRID_SIZE = 501;

export type TileCoord = { row: number; col: number };

/** 0 red, 1 green, 2 blue, 3 city, 4 farm */
export type TileKind = 0 | 1 | 2 | 3 | 4;

export const TILE_RED = 0;
export const TILE_GREEN = 1;
export const TILE_BLUE = 2;
export const TILE_CITY = 3;
export const TILE_FARM = 4;

export interface GameState {
  gridSize: number;
  /** row-major: tileKinds[row * gridSize + col] — TileKind (0–4) */
  tileKinds: Uint8Array;
}

/** Integer row/col of the map center (odd-sized grids). */
export function centerCellIndex(gridSize: number): number {
  return (gridSize - 1) >> 1;
}
