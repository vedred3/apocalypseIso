import { TILE_FARM, TILE_GREEN, type GameState, type TileCoord } from "../game/types";
import {
  getTileDepth,
  getViewZoom,
  gridFloatToScreenOffset,
  pickTile,
  screenToGridFloat,
  setViewZoom,
} from "../view/isometric";
import { computeBaseOrigin } from "../view/layout";
import { closePause, getPaused, openPause } from "./hud";
import type { CanvasBundle } from "./surface";
import { effectiveOrigin, viewState } from "./viewState";

const PAN_BASE = 9;

const keys = { w: false, a: false, s: false, d: false };

function sameTile(a: TileCoord | null, b: TileCoord | null): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return a.row === b.row && a.col === b.col;
}

export function attachWorldInteractions(bundle: CanvasBundle, game: GameState, render: () => void): void {
  const { canvas } = bundle;

  function logicalFromClient(clientX: number, clientY: number): { x: number; y: number } {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * viewState.cssWidth,
      y: ((clientY - rect.top) / rect.height) * viewState.cssHeight,
    };
  }

  let rafHover = 0;
  let pendingClientX = 0;
  let pendingClientY = 0;

  function flushHoverPick(): void {
    rafHover = 0;
    if (getPaused()) return;
    const { x, y } = logicalFromClient(pendingClientX, pendingClientY);
    const o = effectiveOrigin();
    const next = pickTile(x, y, game.gridSize, o.x, o.y, getTileDepth());
    if (sameTile(viewState.hover, next)) return;
    viewState.hover = next;
    render();
  }

  function scheduleHoverPick(clientX: number, clientY: number): void {
    pendingClientX = clientX;
    pendingClientY = clientY;
    if (rafHover) return;
    rafHover = requestAnimationFrame(flushHoverPick);
  }

  canvas.addEventListener("pointermove", (e) => {
    if (getPaused()) return;
    scheduleHoverPick(e.clientX, e.clientY);
  });

  canvas.addEventListener("pointerleave", () => {
    if (rafHover) {
      cancelAnimationFrame(rafHover);
      rafHover = 0;
    }
    if (viewState.hover !== null) {
      viewState.hover = null;
      render();
    }
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (getPaused()) return;
    if (e.button !== 0) return;
    const { x, y } = logicalFromClient(e.clientX, e.clientY);
    const o = effectiveOrigin();
    const hit = pickTile(x, y, game.gridSize, o.x, o.y, getTileDepth());
    if (!hit) return;
    const idx = hit.row * game.gridSize + hit.col;
    if (game.tileKinds[idx] === TILE_GREEN) {
      game.tileKinds[idx] = TILE_FARM;
      render();
    }
  });

  let wheelRenderRaf = 0;
  function scheduleWheelRender(): void {
    if (wheelRenderRaf) return;
    wheelRenderRaf = requestAnimationFrame(() => {
      wheelRenderRaf = 0;
      render();
    });
  }

  canvas.addEventListener(
    "wheel",
    (e) => {
      if (getPaused()) return;
      e.preventDefault();
      const { x: lx, y: ly } = logicalFromClient(e.clientX, e.clientY);
      const z0 = getViewZoom();
      const ox = viewState.baseOriginX + viewState.cameraX;
      const oy = viewState.baseOriginY + viewState.cameraY;
      const { u, v } = screenToGridFloat(lx, ly, ox, oy, z0);
      const factor = Math.exp(-e.deltaY * 0.0011);
      setViewZoom(z0 * factor);
      const base = computeBaseOrigin(viewState.cssWidth, viewState.cssHeight, game.gridSize);
      viewState.baseOriginX = base.x;
      viewState.baseOriginY = base.y;
      const z1 = getViewZoom();
      const off = gridFloatToScreenOffset(u, v, z1);
      viewState.cameraX = lx - off.x - viewState.baseOriginX;
      viewState.cameraY = ly - off.y - viewState.baseOriginY;
      scheduleWheelRender();
    },
    { passive: false },
  );

  function anyPanKey(): boolean {
    return keys.w || keys.a || keys.s || keys.d;
  }

  let rafPan = 0;

  function panFrame(): void {
    rafPan = 0;
    if (getPaused()) return;
    const panSpeed = PAN_BASE * getViewZoom();
    let moved = false;
    if (keys.w) {
      viewState.cameraY += panSpeed;
      moved = true;
    }
    if (keys.s) {
      viewState.cameraY -= panSpeed;
      moved = true;
    }
    if (keys.a) {
      viewState.cameraX += panSpeed;
      moved = true;
    }
    if (keys.d) {
      viewState.cameraX -= panSpeed;
      moved = true;
    }
    if (moved) {
      render();
      if (anyPanKey()) rafPan = requestAnimationFrame(panFrame);
    }
  }

  function ensurePanLoop(): void {
    if (!rafPan && anyPanKey()) rafPan = requestAnimationFrame(panFrame);
  }

  function isTypingTarget(t: EventTarget | null): boolean {
    if (!(t instanceof HTMLElement)) return false;
    return t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (isTypingTarget(e.target)) return;
      e.preventDefault();
      if (getPaused()) closePause();
      else openPause();
      return;
    }

    const k = e.key.toLowerCase();
    if (k !== "w" && k !== "a" && k !== "s" && k !== "d") return;
    if (getPaused()) return;
    if (isTypingTarget(e.target)) return;
    e.preventDefault();
    if (k === "w") keys.w = true;
    if (k === "a") keys.a = true;
    if (k === "s") keys.s = true;
    if (k === "d") keys.d = true;
    ensurePanLoop();
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "w") keys.w = false;
    if (k === "a") keys.a = false;
    if (k === "s") keys.s = false;
    if (k === "d") keys.d = false;
  });

  window.addEventListener("blur", () => {
    keys.w = keys.a = keys.s = keys.d = false;
  });
}
