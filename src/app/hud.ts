/** HUD, pause flow, and placeholder city stats (wire to simulation later). */

import type { GameState } from "../game/types";
import { countFarmTiles, regeneratePatchyMap } from "../game/state";

const pauseOverlay = document.querySelector<HTMLDivElement>("#pause-overlay");
const btnEndTurn = document.querySelector<HTMLButtonElement>("#btn-end-turn");
const btnResetGame = document.querySelector<HTMLButtonElement>("#btn-reset-game");
const btnResume = document.querySelector<HTMLButtonElement>("#btn-resume");
const turnCountEl = document.querySelector<HTMLSpanElement>("#turn-count");

export const cityStats = {
  food: 240,
  population: 1840,
  power: 88,
  happiness: 71,
  expeditions: 2,
};

export let turnNumber = 1;
let paused = false;

export function getPaused(): boolean {
  return paused;
}

export function syncTurnDisplay(): void {
  if (turnCountEl) turnCountEl.textContent = String(turnNumber);
}

export function setPaused(next: boolean): void {
  paused = next;
  if (!pauseOverlay) return;
  pauseOverlay.classList.toggle("is-hidden", !next);
  pauseOverlay.setAttribute("aria-hidden", next ? "false" : "true");
  if (next) btnResume?.focus();
}

export function openPause(): void {
  setPaused(true);
}

export function closePause(): void {
  setPaused(false);
}

export function resetGame(game: GameState, render: () => void): void {
  cityStats.food = 0;
  cityStats.power = 0;
  cityStats.happiness = 0;
  cityStats.population = 1;
  cityStats.expeditions = 1;
  turnNumber = 1;
  regeneratePatchyMap(game);
  syncStatsBar();
  syncTurnDisplay();
  closePause();
  render();
}

export function syncStatsBar(): void {
  const map: [keyof typeof cityStats, string][] = [
    ["food", "stat-food"],
    ["population", "stat-population"],
    ["power", "stat-power"],
    ["happiness", "stat-happiness"],
    ["expeditions", "stat-expeditions"],
  ];
  for (const [key, id] of map) {
    const el = document.getElementById(id);
    if (el) el.textContent = String(cityStats[key]);
  }
}

export function wireHud(game: GameState, render: () => void): void {
  btnEndTurn?.addEventListener("click", () => {
    if (getPaused()) return;
    const farms = countFarmTiles(game);
    cityStats.food += 5 * farms;
    cityStats.population += cityStats.food - cityStats.population;
    turnNumber += 1;
    syncStatsBar();
    syncTurnDisplay();
    render();
  });

  btnResetGame?.addEventListener("click", () => {
    resetGame(game, render);
  });

  btnResume?.addEventListener("click", () => {
    closePause();
  });

  pauseOverlay?.addEventListener("click", (e) => {
    if (e.target === pauseOverlay) closePause();
  });
}
