// 12-Bed Harvest — game data: 8 crops, 4 seasons, 6 quests, shop prices.
// All numbers are the game's own balance; nothing is fetched from a network.
export const BED_COUNT = 12;
export const DAYS_PER_SEASON = 10;
export const SEASONS_PER_YEAR = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASONS_PER_YEAR; // 40
export const START_COINS = 40;
export const CAN_MAX = 5; // watering-can charges before a refill at the pond
export const XP_PER_LEVEL = 100;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7cc46a', dark: '#3e7d32', sky: '#bfe8c9' },
  { id: 'summer', name: 'Summer', color: '#f2c14e', dark: '#9c7a12', sky: '#fde9a8' },
  { id: 'autumn', name: 'Autumn', color: '#e08a4c', dark: '#8d4f1d', sky: '#f6cf9f' },
  { id: 'winter', name: 'Winter', color: '#8fc3dd', dark: '#2f6b8a', sky: '#d3e9f4' },
];

// Each crop: days to mature at rate 1.0, seed price, sale price, best season.
// In-season growth is 1.5x; every other season is 1.0x.
export const CROPS = [
  { id: 'lettuce',    name: 'Lettuce',    season: 0, days: 3, seed: 2, sell: 6,  leaf: '#69b34c', fruit: '#a8d94e', shape: 'leaf' },
  { id: 'strawberry', name: 'Strawberry', season: 0, days: 5, seed: 4, sell: 12, leaf: '#3f8f3a', fruit: '#e5484d', shape: 'berry' },
  { id: 'tomato',     name: 'Tomato',     season: 1, days: 5, seed: 5, sell: 14, leaf: '#2f7d32', fruit: '#e03131', shape: 'round' },
  { id: 'corn',       name: 'Corn',       season: 1, days: 6, seed: 6, sell: 18, leaf: '#4c9a2a', fruit: '#ffd23f', shape: 'tall' },
  { id: 'pumpkin',    name: 'Pumpkin',    season: 2, days: 6, seed: 7, sell: 22, leaf: '#2e7d32', fruit: '#ef7d1a', shape: 'round' },
  { id: 'carrot',     name: 'Carrot',     season: 2, days: 4, seed: 3, sell: 9,  leaf: '#43a047', fruit: '#fb8c00', shape: 'root' },
  { id: 'kale',       name: 'Kale',       season: 3, days: 4, seed: 3, sell: 10, leaf: '#2e7d32', fruit: '#66bb6a', shape: 'leaf' },
  { id: 'garlic',     name: 'Garlic',     season: 3, days: 5, seed: 4, sell: 13, leaf: '#7cb342', fruit: '#f5f0e1', shape: 'bulb' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Flowering', 'Ready'];
export const WEATHERS = ['sunny', 'cloudy', 'rain'];
export const WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rain: 'Rain' };

export const TOOLS = [
  { id: 'can',  name: 'Watering Can', key: 'W', hint: 'Click a bed to water it (+60 moisture)' },
  { id: 'hand', name: 'Harvest Hand', key: 'H', hint: 'Click a ready crop to harvest it' },
  { id: 'hoe',  name: 'Hoe',          key: 'E', hint: 'Click a bed to clear weeds or a withered crop' },
  { id: 'fert', name: 'Fertilizer',   key: 'F', hint: 'Click a planted bed: +50% growth (Level 2+)' },
];

export const FERTILIZER_COST = 5;
export const SCARECROW_COST = 30;
export const SCARECROW_LEVEL = 3;
export const FERTILIZER_LEVEL = 2;

export const QUESTS = [
  { id: 'first-sprout',    name: 'First Sprout',    desc: 'Plant your first seed',            target: 1,   stat: 'planted',     reward: 10 },
  { id: 'green-thumb',     name: 'Green Thumb',     desc: 'Harvest 12 crops',                target: 12,  stat: 'harvested',   reward: 25 },
  { id: 'market-seller',   name: 'Market Seller',   desc: 'Earn 200 coins from sales',       target: 200, stat: 'earned',      reward: 30 },
  { id: 'full-basket',     name: 'Full Basket',     desc: 'Plant all 8 crop types',          target: 8,   stat: 'typesPlanted', reward: 40 },
  { id: 'seasoned-grower', name: 'Seasoned Grower', desc: 'Reach garden level 3',            target: 3,   stat: 'level',       reward: 35 },
  { id: 'year-in-bloom',   name: 'Year in Bloom',   desc: 'Finish all 40 days of the year',  target: 40,  stat: 'day',         reward: 50 },
];

export function seasonOfDay(day) {
  return Math.min(SEASONS_PER_YEAR - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
}
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}
export function growthRate(crop, day) {
  return crop.season === seasonOfDay(day) ? 1.5 : 1.0;
}
export function levelOf(xp) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}
export function xpIntoLevel(xp) {
  return xp % XP_PER_LEVEL;
}
