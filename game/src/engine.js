// Game rules: planting, watering, growth, weather, pests, shop, day tick.
import {
  CROPS, CROP_BY_ID, FERTILIZER_COST, SCARECROW_COST, SCARECROW_LEVEL,
  FERTILIZER_LEVEL, CAN_MAX, TOTAL_DAYS, WEATHERS, growthRate, seasonOfDay,
} from './data.js';
import { stageOf, pushLog, refreshLevel, checkQuests } from './state.js';
import { pick } from './rng.js';

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.selectedSeed;
  if (!bed || bed.crop) return 'Bed is already planted.';
  if ((state.seeds[cropId] || 0) <= 0) return `No ${CROP_BY_ID[cropId].name} seeds — buy some in the shop.`;
  if (bed.weed) return 'Clear the weeds with the Hoe first.';
  state.seeds[cropId] -= 1;
  bed.crop = cropId;
  bed.growth = 0;
  bed.withered = false;
  bed.fertilized = false;
  bed.dryDays = 0;
  state.stats.planted += 1;
  state.stats.typesPlanted.add(cropId);
  pushLog(state, `Planted ${CROP_BY_ID[cropId].name} in bed ${bedIndex + 1}.`);
  checkQuests(state);
  return null;
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'No bed there.';
  if (state.can <= 0) return 'Can is empty — click the Pond to refill.';
  if (bed.moisture >= 100) return 'That bed is already soaked.';
  state.can -= 1;
  bed.moisture = Math.min(100, bed.moisture + 60);
  bed.dryDays = 0;
  if (bed.withered && bed.crop) {
    bed.withered = false;
    pushLog(state, `Revived the withered ${CROP_BY_ID[bed.crop].name}!`);
  }
  state.stats.watered += 1;
  return null;
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bed.crop) return 'Nothing to harvest here.';
  if (stageOf(bed) !== 4) return `${CROP_BY_ID[bed.crop].name} is not ready yet (${Math.floor(bed.growth)}% grown).`;
  const crop = CROP_BY_ID[bed.crop];
  state.produce[crop.id] = (state.produce[crop.id] || 0) + 1;
  state.stats.harvested += 1;
  state.xp += 10;
  bed.crop = null;
  bed.growth = 0;
  bed.fertilized = false;
  pushLog(state, `Harvested ${crop.name}! +10 XP. Sell it in the shop.`);
  refreshLevel(state);
  checkQuests(state);
  return null;
}

export function hoeBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return 'No bed there.';
  if (bed.weed) {
    bed.weed = false;
    pushLog(state, `Cleared weeds from bed ${bedIndex + 1}.`);
    return null;
  }
  if (bed.withered && bed.crop) {
    const name = CROP_BY_ID[bed.crop].name;
    bed.crop = null;
    bed.growth = 0;
    bed.withered = false;
    pushLog(state, `Cleared the withered ${name}.`);
    return null;
  }
  return 'Nothing to clear here.';
}

export function fertilizeBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.level < FERTILIZER_LEVEL) return `Fertilizer unlocks at Level ${FERTILIZER_LEVEL}.`;
  if (!bed || !bed.crop) return 'Fertilizer needs a planted crop.';
  if (bed.fertilized) return 'This bed is already fertilized.';
  if (state.fertilizer <= 0) return `No fertilizer left — buy it in the shop (${FERTILIZER_COST} coins).`;
  state.fertilizer -= 1;
  bed.fertilized = true;
  pushLog(state, `Fertilized bed ${bedIndex + 1}: +50% growth.`);
  return null;
}

export function refillCan(state) {
  if (state.can >= CAN_MAX) return 'The can is already full.';
  state.can = CAN_MAX;
  pushLog(state, 'Refilled the watering can at the pond.');
  return null;
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (state.coins < crop.seed) return `Need ${crop.seed} coins for ${crop.name} seeds.`;
  state.coins -= crop.seed;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return null;
}

export function buyFertilizer(state) {
  if (state.level < FERTILIZER_LEVEL) return `Fertilizer unlocks at Level ${FERTILIZER_LEVEL}.`;
  if (state.coins < FERTILIZER_COST) return `Need ${FERTILIZER_COST} coins for fertilizer.`;
  state.coins -= FERTILIZER_COST;
  state.fertilizer += 1;
  return null;
}

export function buyScarecrow(state) {
  if (state.level < SCARECROW_LEVEL) return `Scarecrow unlocks at Level ${SCARECROW_LEVEL}.`;
  if (state.scarecrow) return 'You already have a scarecrow.';
  if (state.coins < SCARECROW_COST) return `Need ${SCARECROW_COST} coins for a scarecrow.`;
  state.coins -= SCARECROW_COST;
  state.scarecrow = true;
  pushLog(state, 'Scarecrow built! Crows will stay away.');
  return null;
}

export function sellAll(state) {
  let total = 0;
  let count = 0;
  for (const crop of CROPS) {
    const n = state.produce[crop.id] || 0;
    if (n > 0) {
      total += n * crop.sell;
      count += n;
      state.produce[crop.id] = 0;
    }
  }
  if (count === 0) return 'Nothing to sell — harvest something first.';
  state.coins += total;
  state.stats.earned += total;
  state.stats.sold += count;
  pushLog(state, `Sold ${count} produce for ${total} coins.`);
  checkQuests(state);
  return null;
}

function rollWeather(state) {
  const r = state._rng();
  if (r < 0.2) return 'rain';
  if (r < 0.3) return 'cloudy';
  return 'sunny';
}

export function nextDay(state) {
  if (state.over) return;
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.day = TOTAL_DAYS;
    finishYear(state);
    return;
  }
  const weather = rollWeather(state);
  state.weather = weather;
  const season = seasonOfDay(state.day);
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (weather === 'rain') bed.moisture = Math.min(100, bed.moisture + 40);
    if (bed.crop && !bed.withered) {
      const crop = CROP_BY_ID[bed.crop];
      let rate = growthRate(crop, state.day);
      if (bed.fertilized) rate *= 1.5;
      if (bed.weed) rate *= 0.5;
      if (bed.moisture > 20) {
        bed.growth = Math.min(100, bed.growth + (100 / crop.days) * rate);
        bed.dryDays = 0;
      } else {
        bed.dryDays += 1;
        if (bed.dryDays >= 2) {
          bed.withered = true;
          pushLog(state, `${crop.name} in bed ${i + 1} withered from thirst!`);
        }
      }
    }
    bed.moisture = Math.max(0, bed.moisture - (weather === 'sunny' ? 20 : 12));
  }
  // Weeds: 8% per bed each morning.
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (!bed.weed && state._rng() < 0.08) bed.weed = true;
  }
  // Crows: 12% each morning when a mature crop is out and no scarecrow stands.
  const mature = state.beds.findIndex((b) => b.crop && stageOf(b) === 4);
  if (mature >= 0 && !state.scarecrow && state._rng() < 0.12) {
    const name = CROP_BY_ID[state.beds[mature].crop].name;
    state.beds[mature].crop = null;
    state.beds[mature].growth = 0;
    pushLog(state, `A crow ate the ripe ${name} in bed ${mature + 1}!`);
  }
  if (weather === 'rain') pushLog(state, `Day ${state.day}: rain watered every bed (+40).`);
  else pushLog(state, `Day ${state.day} — ${WEATHERS.includes(weather) ? weather : 'sunny'}.`);
  checkQuests(state);
  if (state.day === TOTAL_DAYS) finishYear(state);
}

function finishYear(state) {
  state.over = true;
  const score = state.coins + state.stats.harvested * 5 + state.level * 20;
  let grade = 'C';
  if (score >= 500) grade = 'S';
  else if (score >= 350) grade = 'A';
  else if (score >= 200) grade = 'B';
  state.grade = grade;
  state.score = score;
  pushLog(state, `Year complete! Score ${score} — Grade ${grade}.`);
  checkQuests(state);
}

export function applyBedAction(state, bedIndex) {
  switch (state.tool) {
    case 'can': return waterBed(state, bedIndex);
    case 'hand': return harvestBed(state, bedIndex);
    case 'hoe': return hoeBed(state, bedIndex);
    case 'fert': return fertilizeBed(state, bedIndex);
    default:
      if (state.tool.startsWith('seed:')) return plantSeed(state, bedIndex);
      return null;
  }
}
