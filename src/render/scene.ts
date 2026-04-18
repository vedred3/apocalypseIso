import type { GameState, TileCoord } from "../game/types";
import { getHalfTileH, getHalfTileW, getTileDepth, getViewZoom, screenToGridFloat } from "../view/isometric";
import { BG } from "./theme";
import { drawExtrudedTile, drawHoverOutline } from "./tiles";

function visibleCellBounds(
  origin: { x: number; y: number },
  logicalW: number,
  logicalH: number,
  gridSize: number,
): { rMin: number; rMax: number; cMin: number; cMax: number } {
  const z = getViewZoom();
  const corners: [number, number][] = [
    [0, 0],
    [logicalW, 0],
    [logicalW, logicalH],
    [0, logicalH],
  ];
  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;
  for (const [px, py] of corners) {
    const { u, v } = screenToGridFloat(px, py, origin.x, origin.y, z);
    uMin = Math.min(uMin, u);
    uMax = Math.max(uMax, u);
    vMin = Math.min(vMin, v);
    vMax = Math.max(vMax, v);
  }
  const pad = 8;
  const rMin = Math.max(0, Math.floor(uMin - pad));
  const rMax = Math.min(gridSize - 1, Math.ceil(uMax + pad));
  const cMin = Math.max(0, Math.floor(vMin - pad));
  const cMax = Math.min(gridSize - 1, Math.ceil(vMax + pad));
  return { rMin, rMax, cMin, cMax };
}

export function renderScene(
  ctx: CanvasRenderingContext2D,
  game: GameState,
  hover: TileCoord | null,
  origin: { x: number; y: number },
  logicalSize: { w: number; h: number },
): void {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, logicalSize.w, logicalSize.h);

  const n = game.gridSize;
  const { rMin, rMax, cMin, cMax } = visibleCellBounds(origin, logicalSize.w, logicalSize.h, n);
  const hw = getHalfTileW();
  const hh = getHalfTileH();
  const d = getTileDepth();

  const sumMin = rMin + cMin;
  const sumMax = rMax + cMax;
  for (let sum = sumMin; sum <= sumMax; sum++) {
    const rowMinS = Math.max(0, sum - (n - 1));
    const rowMaxS = Math.min(n - 1, sum);
    const rowStart = Math.max(rowMinS, rMin);
    const rowEnd = Math.min(rowMaxS, rMax);
    for (let row = rowStart; row <= rowEnd; row++) {
      const col = sum - row;
      if (col < cMin || col > cMax) continue;
      drawExtrudedTile(ctx, game, row, col, origin, hw, hh, d);
    }
  }

  if (hover) {
    if (hover.row >= rMin && hover.row <= rMax && hover.col >= cMin && hover.col <= cMax) {
      drawHoverOutline(ctx, hover.row, hover.col, origin, hw, hh, d);
    }
  }
}
