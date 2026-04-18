import type { TileCoord } from "../game/types";

/** Canvas layout and camera in CSS pixel space (matches ctx user space after DPR transform). */
export const viewState = {
  baseOriginX: 0,
  baseOriginY: 0,
  cameraX: 0,
  cameraY: 0,
  cssWidth: 1200,
  cssHeight: 800,
  hover: null as TileCoord | null,
};

export function effectiveOrigin(): { x: number; y: number } {
  return {
    x: viewState.baseOriginX + viewState.cameraX,
    y: viewState.baseOriginY + viewState.cameraY,
  };
}
