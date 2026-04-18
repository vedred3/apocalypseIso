import { getHalfTileH, getHalfTileW, tileTopVertex } from "./isometric";

/** Centers the full grid in CSS pixel space (before camera pan is applied). */
export function computeBaseOrigin(cssW: number, cssH: number, gridSize: number): { x: number; y: number } {
  const maxRow = gridSize - 1;
  const maxCol = gridSize - 1;
  const topLeft = tileTopVertex(0, 0);
  const topRight = tileTopVertex(0, maxCol);
  const botLeft = tileTopVertex(maxRow, 0);
  const botRight = tileTopVertex(maxRow, maxCol);

  const minX = Math.min(topLeft.x, topRight.x, botLeft.x, botRight.x);
  const maxX = Math.max(topLeft.x, topRight.x, botLeft.x, botRight.x);
  const minY = Math.min(topLeft.y, topRight.y, botLeft.y, botRight.y);
  const maxY = Math.max(topLeft.y, topRight.y, botLeft.y, botRight.y);

  const hw = getHalfTileW();
  const hh = getHalfTileH();
  const gridW = maxX - minX + 2 * hw;
  const gridH = maxY - minY + 2 * hh;
  return {
    x: (cssW - gridW) / 2 - minX,
    y: (cssH - gridH) / 2 - minY + hh,
  };
}
