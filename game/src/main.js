// 12-Bed Harvest — bootstrap: URL params, save/load, render loop.
// ?seed=<n> replays the same weather/events. ?shot=start|play|harvest|seasons
// stages a fixed garden state for screenshots. No network is used anywhere.
import { newGame, loadGame, saveGame } from './state.js';
import { render, W, H } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';
import { hashSeed } from './rng.js';

const params = new URLSearchParams(window.location.search);
const seedText = params.get('seed') || 'harvest-1';
const seed = hashSeed(seedText);
const shot = params.get('shot');

let state;
if (shot) {
  state = newGame(seed);
  applyShot(state, shot);
} else {
  state = loadGame();
  if (!state || state.over) state = newGame(seed);
}

const canvas = document.getElementById('game');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const input = createInput(canvas, state, draw);

function draw() {
  render(ctx, state, input.hover, input.cursorBed);
}

window.addEventListener('garden:restart', () => {
  // Mutate in place: input handlers close over this same object.
  Object.assign(state, newGame(seed));
  saveGame(state);
  draw();
});

window.addEventListener('beforeunload', () => saveGame(state));
document.getElementById('reset').addEventListener('click', () => {
  Object.assign(state, newGame(seed));
  saveGame(state);
  draw();
});

draw();
// Exposed for headless play-testing: state snapshot + counts.
window.__garden = {
  state: () => state,
  counts: () => ({
    beds: state.beds.length,
    planted: state.beds.filter((b) => b.crop).length,
    ready: state.beds.filter((b) => b.crop && b.growth >= 100).length,
    day: state.day,
    coins: state.coins,
  }),
};
