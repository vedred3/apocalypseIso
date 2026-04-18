import type { GameState } from "../game/types";
import { renderScene } from "../render/scene";
import { computeBaseOrigin } from "../view/layout";
import { effectiveOrigin, viewState } from "./viewState";

export type CanvasBundle = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
};

export function resizeCanvasToWindow(bundle: CanvasBundle, game: GameState, render: () => void): void {
  const { canvas, ctx } = bundle;
  const dpr = Math.min(window.devicePixelRatio ?? 1, 2);
  viewState.cssWidth = Math.min(1200, window.innerWidth - 32);
  viewState.cssHeight = Math.min(800, Math.max(480, window.innerHeight - 160));
  canvas.style.width = `${viewState.cssWidth}px`;
  canvas.style.height = `${viewState.cssHeight}px`;
  canvas.width = Math.floor(viewState.cssWidth * dpr);
  canvas.height = Math.floor(viewState.cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const base = computeBaseOrigin(viewState.cssWidth, viewState.cssHeight, game.gridSize);
  viewState.baseOriginX = base.x;
  viewState.baseOriginY = base.y;

  render();
}

export function renderWorld(bundle: CanvasBundle, game: GameState): void {
  renderScene(bundle.ctx, game, viewState.hover, effectiveOrigin(), {
    w: viewState.cssWidth,
    h: viewState.cssHeight,
  });
}
