import { centerCellIndex, TILE_CITY, TILE_FARM, type GameState } from "./types";
import { fillTileKindsWithPatchNoise } from "./world/patchNoise";

export function placeCityAtCenter(tileKinds: Uint8Array, gridSize: number): void {
  const c = centerCellIndex(gridSize);
  tileKinds[c * gridSize + c] = TILE_CITY;
}

export function createPatchyGameState(gridSize: number): GameState {
  const tileKinds = new Uint8Array(gridSize * gridSize);
  const seed = (Math.random() * 0x1_0000_0000) | 0;
  fillTileKindsWithPatchNoise(tileKinds, gridSize, seed);
  placeCityAtCenter(tileKinds, gridSize);
  return { gridSize, tileKinds };
}

/** New random patch noise + city center; same noise rules as `createPatchyGameState`. */
export function regeneratePatchyMap(game: GameState): void {
  const seed = (Math.random() * 0x1_0000_0000) | 0;
  fillTileKindsWithPatchNoise(game.tileKinds, game.gridSize, seed);
  placeCityAtCenter(game.tileKinds, game.gridSize);
}

export function countFarmTiles(game: GameState): number {
  let n = 0;
  for (let i = 0; i < game.tileKinds.length; i++) {
    if (game.tileKinds[i] === TILE_FARM) n += 1;
  }
  return n;
}
