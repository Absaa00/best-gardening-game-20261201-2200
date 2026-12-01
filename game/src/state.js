// Game state: one plain object, saved to localStorage, restorable for screenshots.
import {
  BED_COUNT, CROPS, CROP_BY_ID, QUESTS, START_COINS, CAN_MAX,
  seasonOfDay, levelOf,
} from './data.js';
import { mulberry32 } from './rng.js';

export const SAVE_KEY = 'twelve-bed-harvest-save-v1';

export function emptyBed() {
  return { crop: null, growth: 0, moisture: 40, weed: false, withered: false, fertilized: false, dryDays: 0 };
}

export function newGame(seed) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    day: 1,
    coins: START_COINS,
    xp: 0,
    level: 1,
    can: CAN_MAX,
    scarecrow: false,
    fertilizer: 0,
    tool: 'can',
    selectedSeed: 'lettuce',
    weather: 'sunny',
    beds: Array.from({ length: BED_COUNT }, () => emptyBed()),
    seeds: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    produce: Object.fromEntries(CROPS.map((c) => [c.id, 0])),
    quests: QUESTS.map((q) => ({ id: q.id, done: false })),
    log: ['Welcome! Plant seeds, water them, harvest, sell.'],
    stats: { planted: 0, harvested: 0, watered: 0, earned: 0, sold: 0, typesPlanted: new Set() },
    over: false,
    grade: null,
    rngState: 0,
  };
  state.seeds.lettuce = 2;
  state.seeds.strawberry = 2;
  state._rng = rng;
  return state;
}

export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.withered) return 5;
  const g = bed.growth;
  if (g >= 100) return 4;
  if (g >= 75) return 3;
  if (g >= 50) return 2;
  if (g >= 25) return 1;
  return 0;
}

export function cropName(id) {
  return CROP_BY_ID[id] ? CROP_BY_ID[id].name : id;
}

export function seasonNow(state) {
  return seasonOfDay(state.day);
}

export function refreshLevel(state) {
  const lv = levelOf(state.xp);
  if (lv > state.level) {
    const gained = lv - state.level;
    state.level = lv;
    state.coins += 20 * gained;
    pushLog(state, `Level ${lv}! Bonus +${20 * gained} coins.`);
  }
}

export function pushLog(state, msg) {
  state.log.push(msg);
  if (state.log.length > 3) state.log.shift();
}

export function questProgress(state, q) {
  const s = state.stats;
  switch (q.stat) {
    case 'planted': return s.planted;
    case 'harvested': return s.harvested;
    case 'earned': return s.earned;
    case 'typesPlanted': return s.typesPlanted.size;
    case 'level': return state.level;
    case 'day': return state.day;
    default: return 0;
  }
}

export function checkQuests(state) {
  for (const q of QUESTS) {
    const slot = state.quests.find((x) => x.id === q.id);
    if (!slot || slot.done) continue;
    if (questProgress(state, q) >= q.target) {
      slot.done = true;
      state.coins += q.reward;
      pushLog(state, `Quest done: ${q.name} (+${q.reward} coins)`);
    }
  }
}

export function serialize(state) {
  const copy = { ...state, _rng: undefined, stats: { ...state.stats, typesPlanted: [...state.stats.typesPlanted] } };
  return JSON.stringify(copy);
}

export function deserialize(json) {
  const data = JSON.parse(json);
  data.stats.typesPlanted = new Set(data.stats.typesPlanted || []);
  data._rng = mulberry32(data.seed || 1);
  return data;
}

export function saveGame(state) {
  try { localStorage.setItem(SAVE_KEY, serialize(state)); } catch (e) { /* storage unavailable: keep playing */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? deserialize(raw) : null;
  } catch (e) {
    return null;
  }
}
