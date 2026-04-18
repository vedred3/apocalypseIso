import "./styles/app.css";
import { syncStatsBar, syncTurnDisplay, wireHud } from "./app/hud";
import { attachWorldInteractions } from "./app/worldInput";
import { renderWorld, resizeCanvasToWindow, type CanvasBundle } from "./app/surface";
import { createPatchyGameState } from "./game/state";
import { GRID_SIZE } from "./game/types";
import { requireCanvas, requireContext } from "./render/dom";

const canvas = requireCanvas();
const ctx = requireContext(canvas);
const bundle: CanvasBundle = { canvas, ctx };
const game = createPatchyGameState(GRID_SIZE);

function render(): void {
  renderWorld(bundle, game);
}

attachWorldInteractions(bundle, game, render);
wireHud(game, render);

window.addEventListener("resize", () => {
  resizeCanvasToWindow(bundle, game, render);
});

syncStatsBar();
syncTurnDisplay();
resizeCanvasToWindow(bundle, game, render);
