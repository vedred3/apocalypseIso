import type { TileCoord } from "../game/types";

/** Unscaled tile half-width / half-height (2:1 isometric base). */
export const BASE_HALF_TILE_W = 32;
export const BASE_HALF_TILE_H = 16;
export const BASE_TILE_DEPTH = 14;

export const ZOOM_MIN = 0.55;
export const ZOOM_MAX = 3.25;
const DEFAULT_ZOOM = 1.5;

let viewZoom = DEFAULT_ZOOM;

export function getViewZoom(): number {
  return viewZoom;
}

export function setViewZoom(z: number): void {
  viewZoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
}

export function getHalfTileW(): number {
  return BASE_HALF_TILE_W * viewZoom;
}

export function getHalfTileH(): number {
  return BASE_HALF_TILE_H * viewZoom;
}

export function getTileDepth(): number {
  return BASE_TILE_DEPTH * viewZoom;
}

/**
 * Continuous grid coordinates (row/col as floats) from a screen point and origin.
 */
export function screenToGridFloat(
  px: number,
  py: number,
  originX: number,
  originY: number,
  zoom: number,
): { u: number; v: number } {
  const hw = BASE_HALF_TILE_W * zoom;
  const hh = BASE_HALF_TILE_H * zoom;
  const X = px - originX;
  const Y = py - originY;
  return {
    u: (Y / hh - X / hw) / 2,
    v: (Y / hh + X / hw) / 2,
  };
}

/** Screen offset from origin for a continuous grid point at the given zoom. */
export function gridFloatToScreenOffset(u: number, v: number, zoom: number): { x: number; y: number } {
  return {
    x: (v - u) * BASE_HALF_TILE_W * zoom,
    y: (u + v) * BASE_HALF_TILE_H * zoom,
  };
}

/**
 * Top vertex of the diamond for tile (row, col) in screen space (before canvas DPR scale).
 */
export function tileTopVertex(row: number, col: number): { x: number; y: number } {
  const hw = getHalfTileW();
  const hh = getHalfTileH();
  const x = (col - row) * hw;
  const y = (row + col) * hh;
  return { x, y };
}

function pointInConvexQuad(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const cross = (ox: number, oy: number, vx: number, vy: number) => ox * vy - oy * vx;
  const sign = (
    p0x: number,
    p0y: number,
    p1x: number,
    p1y: number,
    p2x: number,
    p2y: number,
  ) => cross(p1x - p0x, p1y - p0y, p2x - p0x, p2y - p0y);

  const s0 = sign(ax, ay, bx, by, px, py);
  const s1 = sign(bx, by, cx, cy, px, py);
  const s2 = sign(cx, cy, dx, dy, px, py);
  const s3 = sign(dx, dy, ax, ay, px, py);

  const pos = s0 >= 0 && s1 >= 0 && s2 >= 0 && s3 >= 0;
  const neg = s0 <= 0 && s1 <= 0 && s2 <= 0 && s3 <= 0;
  return pos || neg;
}

function tileFootprintOrigin(
  row: number,
  col: number,
  originX: number,
  originY: number,
): { ox: number; oy: number } {
  const { x: tx, y: ty } = tileTopVertex(row, col);
  return { ox: tx + originX, oy: ty + originY };
}

function pointInTopFace(
  px: number,
  py: number,
  ox: number,
  oy: number,
  depth: number,
  hw: number,
  hh: number,
): boolean {
  const topX = ox;
  const topY = oy - depth;
  const rightX = ox + hw;
  const rightY = oy + hh - depth;
  const botX = ox;
  const botY = oy + 2 * hh - depth;
  const leftX = ox - hw;
  const leftY = oy + hh - depth;
  return pointInConvexQuad(px, py, topX, topY, rightX, rightY, botX, botY, leftX, leftY);
}

function pointInRightWall(
  px: number,
  py: number,
  ox: number,
  oy: number,
  depth: number,
  hw: number,
  hh: number,
): boolean {
  const r1x = ox + hw;
  const r1y = oy + hh - depth;
  const b1x = ox;
  const b1y = oy + 2 * hh - depth;
  const b0x = ox;
  const b0y = oy + 2 * hh;
  const r0x = ox + hw;
  const r0y = oy + hh;
  return pointInConvexQuad(px, py, r1x, r1y, b1x, b1y, b0x, b0y, r0x, r0y);
}

function pointInLeftWall(
  px: number,
  py: number,
  ox: number,
  oy: number,
  depth: number,
  hw: number,
  hh: number,
): boolean {
  const l1x = ox - hw;
  const l1y = oy + hh - depth;
  const t1x = ox;
  const t1y = oy - depth;
  const t0x = ox;
  const t0y = oy;
  const l0x = ox - hw;
  const l0y = oy + hh;
  return pointInConvexQuad(px, py, l1x, l1y, t1x, t1y, t0x, t0y, l0x, l0y);
}

export function pointInExtrudedTile(
  px: number,
  py: number,
  row: number,
  col: number,
  originX: number,
  originY: number,
  depth: number,
): boolean {
  const hw = getHalfTileW();
  const hh = getHalfTileH();
  const { ox, oy } = tileFootprintOrigin(row, col, originX, originY);
  return (
    pointInTopFace(px, py, ox, oy, depth, hw, hh) ||
    pointInRightWall(px, py, ox, oy, depth, hw, hh) ||
    pointInLeftWall(px, py, ox, oy, depth, hw, hh)
  );
}

/**
 * Map pointer position to a tile using the extruded block (top + visible walls).
 */
export function pickTile(
  px: number,
  py: number,
  gridSize: number,
  originX: number,
  originY: number,
  depth: number,
): TileCoord | null {
  const hw = getHalfTileW();
  const hh = getHalfTileH();
  const X = px - originX;
  const Y = py - originY;
  const iFloat = (Y / hh - X / hw) / 2;
  const jFloat = (Y / hh + X / hw) / 2;

  const i0 = Math.floor(iFloat);
  const j0 = Math.floor(jFloat);

  for (let di = -2; di <= 2; di++) {
    for (let dj = -2; dj <= 2; dj++) {
      const row = i0 + di;
      const col = j0 + dj;
      if (row < 0 || col < 0 || row >= gridSize || col >= gridSize) continue;
      if (pointInExtrudedTile(px, py, row, col, originX, originY, depth)) {
        return { row, col };
      }
    }
  }
  return null;
}
