// Mouse + keyboard input: hit-testing, tool selection, bed cursor, shortcuts.
import { CROPS, CROP_BY_ID } from './data.js';
import {
  applyBedAction, plantSeed, buySeed, buyFertilizer, buyScarecrow,
  sellAll, refillCan, nextDay,
} from './engine.js';
import { pickRegion } from './render.js';
import { pushLog, saveGame } from './state.js';

export function createInput(canvas, state, rerender) {
  const input = { hover: null, cursorBed: 0 };

  function canvasPos(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * 1280,
      y: ((ev.clientY - rect.top) / rect.height) * 720,
    };
  }

  function message(err) {
    if (err) pushLog(state, err);
    saveGame(state);
    rerender();
  }

  function clickRegion(region) {
    if (!region) return;
    switch (region.kind) {
      case 'tool':
        state.tool = region.id;
        pushLog(state, `Tool: ${region.id}.`);
        break;
      case 'bed': {
        input.cursorBed = region.index;
        if (state.tool.startsWith('seed:')) message(plantSeed(state, region.index));
        else message(applyBedAction(state, region.index));
        break;
      }
      case 'pond':
        message(refillCan(state));
        break;
      case 'buy-seed': {
        const err = buySeed(state, region.id);
        if (!err) {
          state.selectedSeed = region.id;
          state.tool = `seed:${region.id}`;
          pushLog(state, `Bought 1 ${CROP_BY_ID[region.id].name} seed — planting it now.`);
        }
        message(err);
        break;
      }
      case 'buy-fert':
        message(buyFertilizer(state));
        break;
      case 'buy-scarecrow':
        message(buyScarecrow(state));
        break;
      case 'sell-all':
        message(sellAll(state));
        break;
      case 'next-day': {
        if (state.over) {
          window.dispatchEvent(new CustomEvent('garden:restart'));
        } else {
          nextDay(state);
          saveGame(state);
        }
        break;
      }
      default:
        break;
    }
    rerender();
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPos(ev);
    input.hover = pickRegion(state, p.x, p.y);
    rerender();
  });
  canvas.addEventListener('mouseleave', () => {
    input.hover = null;
    rerender();
  });
  canvas.addEventListener('click', (ev) => {
    const p = canvasPos(ev);
    clickRegion(pickRegion(state, p.x, p.y));
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key >= '1' && ev.key <= '8') {
      const crop = CROPS[Number(ev.key) - 1];
      state.selectedSeed = crop.id;
      state.tool = `seed:${crop.id}`;
      pushLog(state, `Selected ${crop.name} seeds (have ${state.seeds[crop.id]}).`);
      rerender();
      return;
    }
    const k = ev.key.toLowerCase();
    if (k === 'w') { state.tool = 'can'; rerender(); }
    else if (k === 'h') { state.tool = 'hand'; rerender(); }
    else if (k === 'e') { state.tool = 'hoe'; rerender(); }
    else if (k === 'f') { state.tool = 'fert'; rerender(); }
    else if (k === ' ') {
      ev.preventDefault();
      if (state.over) window.dispatchEvent(new CustomEvent('garden:restart'));
      else { nextDay(state); saveGame(state); }
      rerender();
    } else if (k === 'arrowleft' || k === 'a') { input.cursorBed = (input.cursorBed + 11) % 12; rerender(); }
    else if (k === 'arrowright' || k === 'd') { input.cursorBed = (input.cursorBed + 1) % 12; rerender(); }
    else if (k === 'arrowup') { input.cursorBed = (input.cursorBed + 8) % 12; rerender(); }
    else if (k === 'arrowdown') { input.cursorBed = (input.cursorBed + 4) % 12; rerender(); }
    else if (k === 'enter') {
      if (state.tool.startsWith('seed:')) message(plantSeed(state, input.cursorBed));
      else message(applyBedAction(state, input.cursorBed));
    }
  });

  return input;
}
