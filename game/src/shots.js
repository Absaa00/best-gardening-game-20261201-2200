// Screenshot staging: ?shot=start|play|harvest|seasons&seed=1 sets up a fixed,
// deterministic garden state so each screenshot shows the game at its best.
// Normal play (no ?shot=) always starts a fresh Day 1 garden.
import { CROPS } from './data.js';
import { stageOf } from './state.js';

function plantAt(state, bed, cropId, growth, moisture) {
  const b = state.beds[bed];
  b.crop = cropId;
  b.growth = growth;
  b.moisture = moisture;
  b.withered = false;
  b.fertilized = false;
  b.weed = false;
}

export function applyShot(state, shot) {
  if (shot === 'start') {
    state.day = 1;
    state.weather = 'sunny';
    state.tool = 'can';
    state.selectedSeed = 'lettuce';
    state.log = ['Welcome! Plant seeds, water them, harvest, sell.'];
    return;
  }
  if (shot === 'play') {
    state.day = 14; // Summer, day 4
    state.weather = 'sunny';
    state.coins = 132;
    state.xp = 130;
    state.level = 2;
    state.can = 3;
    state.fertilizer = 1;
    state.tool = 'can';
    state.selectedSeed = 'tomato';
    state.seeds.lettuce = 3;
    state.seeds.tomato = 2;
    state.seeds.corn = 1;
    state.produce.strawberry = 4;
    state.produce.lettuce = 2;
    state.stats.planted = 9;
    state.stats.harvested = 6;
    state.stats.watered = 18;
    state.stats.earned = 48;
    state.stats.typesPlanted = new Set(['lettuce', 'strawberry', 'tomato', 'corn']);
    plantAt(state, 0, 'lettuce', 8, 80);    // seed
    plantAt(state, 1, 'strawberry', 35, 65); // sprout
    plantAt(state, 2, 'tomato', 60, 70);     // growing
    plantAt(state, 3, 'corn', 82, 55);       // flowering
    plantAt(state, 4, 'lettuce', 100, 45);   // ready
    plantAt(state, 5, 'tomato', 100, 60);    // ready
    plantAt(state, 6, 'strawberry', 55, 75);
    state.beds[6].fertilized = true;
    plantAt(state, 7, 'corn', 22, 40);
    state.beds[8].weed = true;
    plantAt(state, 9, 'carrot', 45, 65);
    state.log = ['Day 14: summer sun — tomatoes love it.', 'Watered bed 3 (+60 moisture).'];
    return;
  }
  if (shot === 'harvest') {
    state.day = 26; // Autumn, day 6
    state.weather = 'cloudy';
    state.coins = 248;
    state.xp = 260;
    state.level = 3;
    state.can = 5;
    state.scarecrow = true;
    state.tool = 'hand';
    state.selectedSeed = 'pumpkin';
    state.seeds.pumpkin = 2;
    state.seeds.carrot = 3;
    state.produce.pumpkin = 5;
    state.produce.carrot = 8;
    state.produce.tomato = 6;
    state.produce.corn = 4;
    state.stats.planted = 24;
    state.stats.harvested = 23;
    state.stats.watered = 41;
    state.stats.earned = 186;
    state.stats.sold = 19;
    state.stats.typesPlanted = new Set(CROPS.map((c) => c.id));
    plantAt(state, 0, 'pumpkin', 100, 50);
    plantAt(state, 1, 'pumpkin', 100, 55);
    plantAt(state, 2, 'carrot', 100, 40);
    plantAt(state, 3, 'carrot', 100, 60);
    plantAt(state, 4, 'tomato', 100, 45);
    plantAt(state, 5, 'corn', 88, 50);
    plantAt(state, 6, 'pumpkin', 70, 65);
    plantAt(state, 7, 'kale', 30, 70);
    state.quests[0].done = true;
    state.quests[1].done = true;
    state.quests[3].done = true;
    state.quests[4].done = true;
    state.log = ['Day 26: autumn harvest — 5 beds ready!', 'Sold 19 produce for 186 coins so far.'];
    return;
  }
  if (shot === 'seasons') {
    state.day = 33; // Winter, day 3
    state.weather = 'rain';
    state.coins = 310;
    state.xp = 380;
    state.level = 4;
    state.can = 4;
    state.scarecrow = true;
    state.tool = 'can';
    state.selectedSeed = 'kale';
    state.seeds.kale = 4;
    state.seeds.garlic = 2;
    state.produce.kale = 7;
    state.produce.garlic = 5;
    state.stats.planted = 31;
    state.stats.harvested = 29;
    state.stats.watered = 52;
    state.stats.earned = 244;
    state.stats.typesPlanted = new Set(CROPS.map((c) => c.id));
    plantAt(state, 0, 'kale', 100, 85);
    plantAt(state, 1, 'garlic', 72, 80);
    plantAt(state, 2, 'kale', 55, 90);
    plantAt(state, 3, 'garlic', 100, 75);
    plantAt(state, 4, 'kale', 28, 88);
    state.quests[0].done = true;
    state.quests[1].done = true;
    state.quests[2].done = true;
    state.quests[3].done = true;
    state.quests[4].done = true;
    state.log = ['Day 33: winter rain watered every bed (+40).', 'Kale and garlic thrive in the cold.'];
    return;
  }
  // Unknown shot name: leave the fresh garden alone.
  void stageOf;
}
