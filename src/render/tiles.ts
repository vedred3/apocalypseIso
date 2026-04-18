import type { GameState } from "../game/types";
import { tileTopVertex } from "../view/isometric";
import { HOVER_OUTLINE, TILE_FACE_FILL } from "./theme";

function tileIndex(game: GameState, row: number, col: number): number {
  return row * game.gridSize + col;
}

export function drawExtrudedTile(
  ctx: CanvasRenderingContext2D,
  game: GameState,
  row: number,
  col: number,
  origin: { x: number; y: number },
  hw: number,
  hh: number,
  d: number,
): void {
  const { x: tx, y: ty } = tileTopVertex(row, col);
  const ox = tx + origin.x;
  const oy = ty + origin.y;
  const raw = game.tileKinds[tileIndex(game, row, col)];
  const k = Math.min(raw, TILE_FACE_FILL.length - 1);
  const { top: topHex, right: rightHex, left: leftHex } = TILE_FACE_FILL[k]!;

  const r1x = ox + hw;
  const r1y = oy + hh - d;
  const b1x = ox;
  const b1y = oy + 2 * hh - d;
  const b0x = ox;
  const b0y = oy + 2 * hh;
  const r0x = ox + hw;
  const r0y = oy + hh;

  ctx.beginPath();
  ctx.moveTo(r1x, r1y);
  ctx.lineTo(b1x, b1y);
  ctx.lineTo(b0x, b0y);
  ctx.lineTo(r0x, r0y);
  ctx.closePath();
  ctx.fillStyle = rightHex;
  ctx.fill();

  const l1x = ox - hw;
  const l1y = oy + hh - d;
  const t1x = ox;
  const t1y = oy - d;
  const t0x = ox;
  const t0y = oy;
  const l0x = ox - hw;
  const l0y = oy + hh;

  ctx.beginPath();
  ctx.moveTo(l1x, l1y);
  ctx.lineTo(t1x, t1y);
  ctx.lineTo(t0x, t0y);
  ctx.lineTo(l0x, l0y);
  ctx.closePath();
  ctx.fillStyle = leftHex;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(t1x, t1y);
  ctx.lineTo(r1x, r1y);
  ctx.lineTo(b1x, b1y);
  ctx.lineTo(l1x, l1y);
  ctx.closePath();
  ctx.fillStyle = topHex;
  ctx.fill();
}

export function drawHoverOutline(
  ctx: CanvasRenderingContext2D,
  row: number,
  col: number,
  origin: { x: number; y: number },
  hw: number,
  hh: number,
  d: number,
): void {
  const { x: tx, y: ty } = tileTopVertex(row, col);
  const ox = tx + origin.x;
  const oy = ty + origin.y;
  const t1x = ox;
  const t1y = oy - d;
  const r1x = ox + hw;
  const r1y = oy + hh - d;
  const b1x = ox;
  const b1y = oy + 2 * hh - d;
  const l1x = ox - hw;
  const l1y = oy + hh - d;

  ctx.beginPath();
  ctx.moveTo(t1x, t1y);
  ctx.lineTo(r1x, r1y);
  ctx.lineTo(b1x, b1y);
  ctx.lineTo(l1x, l1y);
  ctx.closePath();
  ctx.strokeStyle = HOVER_OUTLINE;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();
}
