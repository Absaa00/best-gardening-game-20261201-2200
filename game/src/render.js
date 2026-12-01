// Canvas rendering for 12-Bed Harvest (1280x720, all drawn, no image assets).
import {
  BED_COUNT, CROPS, CROP_BY_ID, SEASONS, STAGE_NAMES, WEATHER_LABEL,
  QUESTS, TOOLS, FERTILIZER_COST, SCARECROW_COST, SCARECROW_LEVEL,
  FERTILIZER_LEVEL, CAN_MAX, TOTAL_DAYS, DAYS_PER_SEASON,
  seasonOfDay, dayInSeason, levelOf, xpIntoLevel,
} from './data.js';
import { stageOf, questProgress } from './state.js';

export const W = 1280;
export const H = 720;

const PANEL = '#fff8e7';
const PANEL_EDGE = '#8d6e3f';
const INK = '#3a2c18';
const SOIL = '#7a5230';
const SOIL_DARK = '#5f3f24';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 10);
  ctx.fillStyle = PANEL;
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color || INK;
  ctx.font = `${weight || '600'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function button(ctx, x, y, w, h, label, enabled, accent, size) {
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = enabled ? (accent || '#4c9a2a') : '#b9b2a4';
  ctx.fill();
  ctx.strokeStyle = '#2f5d1e';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size || 14, '#ffffff', '700', 'center');
}

// --- layout ---------------------------------------------------------------
export const LAYOUT = {
  hud: { x: 8, y: 8, w: 1264, h: 48 },
  tools: { x: 8, y: 64, w: 116, h: 480 },
  garden: { x: 136, y: 64, w: 740, h: 536 },
  bedW: 176, bedH: 148, bedGap: 12,
  pond: { x: 136, y: 556, w: 240, h: 44 },
  log: { x: 392, y: 556, w: 320, h: 44 },
  shop: { x: 888, y: 64, w: 384, h: 190 },
  inv: { x: 888, y: 262, w: 384, h: 138 },
  quests: { x: 888, y: 408, w: 384, h: 192 },
  cal: { x: 8, y: 608, w: 868, h: 104 },
  nextDay: { x: 892, y: 608, w: 380, h: 104 },
};

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  const x = LAYOUT.garden.x + col * (LAYOUT.bedW + LAYOUT.bedGap);
  const y = LAYOUT.garden.y + row * (LAYOUT.bedH + LAYOUT.bedGap);
  return { x, y, w: LAYOUT.bedW, h: LAYOUT.bedH };
}

// --- crop drawing ---------------------------------------------------------
function drawCrop(ctx, crop, stage, cx, baseY, s) {
  // s = scale for the plant; baseY = soil line.
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    ctx.fillStyle = '#d9c08a';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 4, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    return;
  }
  const hgt = [0, 16, 30, 42, 52][stage] * s;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hgt); ctx.stroke();
  const leaf = (dx, dy, rx, ry, rot) => {
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(rot);
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  if (stage === 1) {
    leaf(-8, -10 * s, 9 * s, 4 * s, -0.6);
    leaf(8, -12 * s, 9 * s, 4 * s, 0.6);
  } else if (stage === 2) {
    leaf(-14, -16 * s, 13 * s, 6 * s, -0.7);
    leaf(14, -20 * s, 13 * s, 6 * s, 0.7);
    leaf(0, -28 * s, 11 * s, 5 * s, 0);
  } else {
    leaf(-18, -18 * s, 16 * s, 7 * s, -0.7);
    leaf(18, -24 * s, 16 * s, 7 * s, 0.7);
    leaf(-8, -34 * s, 13 * s, 6 * s, -0.3);
    leaf(10, -36 * s, 13 * s, 6 * s, 0.3);
    if (stage === 3) {
      ctx.fillStyle = '#ffffff';
      for (const [fx, fy] of [[-12, -40], [10, -44], [0, -30]]) {
        ctx.beginPath(); ctx.arc(fx * s, fy * s, 4 * s, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (stage === 4) {
      ctx.fillStyle = crop.fruit;
      const fruits = crop.shape === 'tall'
        ? [[0, -46]]
        : crop.shape === 'root'
          ? [[-10, -8], [8, -6]]
          : [[-16, -34], [12, -40], [0, -24]];
      for (const [fx, fy] of fruits) {
        ctx.beginPath(); ctx.arc(fx * s, fy * s, crop.shape === 'tall' ? 9 * s : 7 * s, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#00000033';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (crop.shape === 'tall') {
        ctx.fillStyle = crop.fruit;
        rr(ctx, -6 * s, -52 * s, 12 * s, 22 * s, 5 * s);
        ctx.fill();
      }
      if (crop.shape === 'root') {
        ctx.fillStyle = crop.fruit;
        ctx.beginPath(); ctx.moveTo(-9 * s, -2); ctx.lineTo(9 * s, -2); ctx.lineTo(0, 14 * s); ctx.closePath(); ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawWeatherIcon(ctx, weather, x, y) {
  ctx.save();
  ctx.translate(x, y);
  if (weather === 'sunny') {
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffb703';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
      ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
      ctx.stroke();
    }
  } else if (weather === 'cloudy') {
    ctx.fillStyle = '#9db3c0';
    ctx.beginPath(); ctx.arc(-6, 2, 8, 0, Math.PI * 2); ctx.arc(5, -2, 9, 0, Math.PI * 2); ctx.arc(10, 3, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#7d9bb0';
    ctx.beginPath(); ctx.arc(-6, -2, 8, 0, Math.PI * 2); ctx.arc(5, -5, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#4a90d9';
    ctx.lineWidth = 2;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.moveTo(dx, 6); ctx.lineTo(dx - 2, 14); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5b8dd9';
  rr(ctx, -16, -12, 30, 22, 5);
  ctx.fill();
  ctx.strokeStyle = '#2f5d8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath(); ctx.moveTo(14, -6); ctx.lineTo(26, -14); ctx.lineTo(30, -8); ctx.lineTo(16, 2); ctx.closePath();
  ctx.fillStyle = '#5b8dd9';
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#7db3e8';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(30 + i * 3, -6 + i * 2); ctx.lineTo(34 + i * 3, 6 + i * 2); ctx.stroke();
  }
  ctx.restore();
}

// --- main render ----------------------------------------------------------
export function render(ctx, state, hover, cursorBed) {
  const season = SEASONS[seasonOfDay(state.day)];
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, W, H);
  // grass
  ctx.fillStyle = season.color;
  ctx.fillRect(0, 56, W, H - 56);

  renderHud(ctx, state, season);
  renderTools(ctx, state);
  renderGarden(ctx, state, hover, cursorBed);
  renderPondLog(ctx, state);
  renderShop(ctx, state);
  renderInventory(ctx, state);
  renderQuests(ctx, state);
  renderCalendar(ctx, state);
  renderNextDay(ctx, state);
  if (state.over) renderGameOver(ctx, state);
}

function renderHud(ctx, state, season) {
  const { x, y, w, h } = LAYOUT.hud;
  panel(ctx, x, y, w, h);
  text(ctx, '12-BED HARVEST', x + 16, y + 25, 19, '#2f5d1e', '800');
  text(ctx, `Day ${state.day}/${TOTAL_DAYS}`, x + 250, y + 25, 15, INK, '700');
  text(ctx, `${season.name} ${dayInSeason(state.day)}/10`, x + 360, y + 25, 15, season.dark, '700');
  drawWeatherIcon(ctx, state.weather, x + 500, y + 24);
  text(ctx, WEATHER_LABEL[state.weather], x + 522, y + 25, 14, INK);
  text(ctx, `Coins: ${state.coins}`, x + 640, y + 25, 15, '#8d6e00', '800');
  text(ctx, `Level ${state.level}`, x + 780, y + 25, 15, '#6a3fb5', '800');
  const xp = xpIntoLevel(state.xp);
  ctx.fillStyle = '#e0d6c2';
  rr(ctx, x + 870, y + 17, 120, 14, 7); ctx.fill();
  ctx.fillStyle = '#6a3fb5';
  rr(ctx, x + 870, y + 17, Math.max(8, 120 * (xp / 100)), 14, 7); ctx.fill();
  text(ctx, `${xp}/100 XP`, x + 1000, y + 25, 13, INK);
  const score = state.coins + state.stats.harvested * 5 + state.level * 20;
  text(ctx, `Score ${score}`, x + 1100, y + 25, 15, INK, '800');
}

function renderTools(ctx, state) {
  const { x, y, w } = LAYOUT.tools;
  panel(ctx, x, y, w, 480);
  text(ctx, 'TOOLS', x + 14, y + 18, 13, '#6a5a3a', '800');
  let ty = y + 34;
  for (const tool of TOOLS) {
    const active = state.tool === tool.id;
    rr(ctx, x + 8, ty, w - 16, 52, 8);
    ctx.fillStyle = active ? '#2f7d32' : '#e8dfc8';
    ctx.fill();
    ctx.strokeStyle = active ? '#1b4d1e' : PANEL_EDGE;
    ctx.lineWidth = active ? 3 : 1.5;
    ctx.stroke();
    const cx = x + w / 2;
    if (tool.id === 'can') drawCan(ctx, cx, ty + 15, 0.7);
    else text(ctx, tool.id === 'hand' ? 'HAND' : tool.id === 'hoe' ? 'HOE' : 'FERT', cx, ty + 15, 12, active ? '#fff' : INK, '800', 'center');
    text(ctx, `${tool.name} [${tool.key}]`, cx, ty + 40, 11, active ? '#ffffff' : INK, '700', 'center');
    ty += 60;
  }
  // can charges
  text(ctx, `Can: ${state.can}/${CAN_MAX}`, x + 12, ty + 8, 13, INK, '700');
  ty += 30;
  const fertOk = state.level >= FERTILIZER_LEVEL;
  button(ctx, x + 8, ty, w - 16, 34, `Fert x${state.fertilizer} — ${FERTILIZER_COST}c`, fertOk, '#8d6e00', 12);
  ty += 42;
  const crowOk = state.level >= SCARECROW_LEVEL && !state.scarecrow;
  button(ctx, x + 8, ty, w - 16, 34, state.scarecrow ? 'Scarecrow: ON' : `Scarecrow — ${SCARECROW_COST}c`, crowOk || state.scarecrow, '#7a4a21', 12);
  ty += 50;
  text(ctx, 'Keys: 1-8 seeds', x + 12, ty, 12, '#6a5a3a');
  text(ctx, 'Space: next day', x + 12, ty + 18, 12, '#6a5a3a');
  text(ctx, 'Arrows: move', x + 12, ty + 36, 12, '#6a5a3a');
  text(ctx, 'Enter: use tool', x + 12, ty + 54, 12, '#6a5a3a');
}

function renderGarden(ctx, state, hover, cursorBed) {
  const { x, y, w, h } = LAYOUT.garden;
  panel(ctx, x, y, w, h);
  text(ctx, `GARDEN — ${BED_COUNT} beds`, x + 14, y + 20, 13, '#6a5a3a', '800');
  if (state.scarecrow) text(ctx, 'Scarecrow guarding the beds', x + w - 14, y + 20, 12, '#7a4a21', '700', 'right');
  for (let i = 0; i < BED_COUNT; i++) {
    const bed = state.beds[i];
    const r = bedRect(i);
    const isHover = hover && hover.kind === 'bed' && hover.index === i;
    const isCursor = cursorBed === i;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fillStyle = bed.moisture > 20 ? SOIL : '#8a6a45';
    ctx.fill();
    ctx.strokeStyle = isCursor ? '#ffb703' : isHover ? '#ffffff' : SOIL_DARK;
    ctx.lineWidth = isCursor ? 4 : isHover ? 3 : 2;
    ctx.stroke();
    text(ctx, `${i + 1}`, r.x + 8, r.y + 13, 11, '#d9c08a', '700');
    // moisture bar
    ctx.fillStyle = '#00000044';
    rr(ctx, r.x + 10, r.y + r.h - 16, r.w - 20, 8, 4); ctx.fill();
    ctx.fillStyle = bed.moisture > 20 ? '#4a90d9' : '#c98f2e';
    rr(ctx, r.x + 10, r.y + r.h - 16, Math.max(4, (r.w - 20) * (bed.moisture / 100)), 8, 4); ctx.fill();
    if (bed.weed) {
      ctx.strokeStyle = '#2e7d32';
      ctx.lineWidth = 2;
      for (const [wx, wy] of [[30, 30], [60, 22], [120, 28], [150, 20]]) {
        ctx.beginPath(); ctx.moveTo(r.x + wx, r.y + r.h - 24);
        ctx.lineTo(r.x + wx - 4, r.y + r.h - 24 - wy);
        ctx.moveTo(r.x + wx, r.y + r.h - 24);
        ctx.lineTo(r.x + wx + 4, r.y + r.h - 24 - wy);
        ctx.stroke();
      }
      text(ctx, 'WEEDS — hoe it!', r.x + r.w / 2, r.y + 30, 11, '#d8f3c0', '700', 'center');
    }
    if (bed.crop) {
      const crop = CROP_BY_ID[bed.crop];
      const stage = stageOf(bed);
      if (bed.withered) {
        ctx.strokeStyle = '#8d6e3f';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y + r.h - 30);
        ctx.lineTo(r.x + r.w / 2 - 12, r.y + r.h - 70); ctx.stroke();
        text(ctx, 'WITHERED', r.x + r.w / 2, r.y + 34, 12, '#fff3d6', '800', 'center');
        text(ctx, 'water or hoe', r.x + r.w / 2, r.y + 52, 11, '#ffe9b0', '700', 'center');
      } else {
        drawCrop(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, 1.15);
        if (stage === 4) {
          rr(ctx, r.x + r.w / 2 - 34, r.y + 14, 68, 20, 10);
          ctx.fillStyle = '#ffd23f';
          ctx.fill();
          text(ctx, 'READY', r.x + r.w / 2, r.y + 25, 12, '#5a3a00', '800', 'center');
        } else {
          text(ctx, `${crop.name} ${Math.floor(bed.growth)}%`, r.x + r.w / 2, r.y + 22, 12, '#fff3d6', '700', 'center');
          text(ctx, STAGE_NAMES[stage], r.x + r.w / 2, r.y + 38, 11, '#e8dfc8', '600', 'center');
        }
        if (bed.fertilized) text(ctx, '+fert', r.x + r.w - 10, r.y + r.h - 26, 11, '#ffe082', '800', 'right');
      }
    } else if (!bed.weed) {
      text(ctx, 'empty — plant a seed', r.x + r.w / 2, r.y + r.h / 2, 12, '#d9c08a', '600', 'center');
    }
  }
  drawGardener(ctx, state);
}

function drawGardener(ctx, state) {
  // The gardener stands at the garden's lower edge, watering can in hand.
  const gx = LAYOUT.garden.x + 690;
  const gy = LAYOUT.garden.y + LAYOUT.garden.h - 4;
  ctx.save();
  ctx.translate(gx, gy);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(-14, -34, 28, 34); // overalls
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-14, -34, 28, 10); // shirt
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath(); ctx.arc(0, -46, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath(); ctx.arc(0, -50, 13, Math.PI, 0); ctx.fill(); // hat
  ctx.fillRect(-15, -52, 30, 4);
  // arm + tool in hand
  ctx.strokeStyle = '#ffdbac';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(10, -28); ctx.lineTo(26, -18); ctx.stroke();
  if (state.tool === 'can') drawCan(ctx, 40, -14, 0.9);
  else if (state.tool === 'hoe') {
    ctx.strokeStyle = '#8d6e3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(26, -30); ctx.lineTo(40, -6); ctx.stroke();
    ctx.strokeStyle = '#5f3f24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, -12); ctx.lineTo(48, -6); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffdbac';
    ctx.beginPath(); ctx.arc(30, -14, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  text(ctx, state.tool === 'can' ? 'can in hand' : '', gx + 8, gy - 58, 11, '#2f5d1e', '700', 'center');
}

function renderPondLog(ctx, state) {
  const p = LAYOUT.pond;
  rr(ctx, p.x, p.y, p.w, p.h, 10);
  ctx.fillStyle = '#7db3e8';
  ctx.fill();
  ctx.strokeStyle = '#2f5d8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'POND — click to refill can', p.x + p.w / 2, p.y + 15, 12, '#123a5c', '700', 'center');
  text(ctx, `can ${state.can}/${CAN_MAX} charges`, p.x + p.w / 2, p.y + 31, 11, '#123a5c');
  const l = LAYOUT.log;
  panel(ctx, l.x, l.y, l.w, l.h);
  state.log.slice(-2).forEach((msg, i) => text(ctx, msg, l.x + 10, l.y + 14 + i * 18, 12, INK));
}

function renderShop(ctx, state) {
  const { x, y, w, h } = LAYOUT.shop;
  panel(ctx, x, y, w, h);
  text(ctx, 'SEED SHOP — click to buy 1 + select it', x + 14, y + 16, 13, '#6a5a3a', '800');
  let sy = y + 30;
  CROPS.forEach((crop, i) => {
    const rowY = sy + i * 20;
    const affordable = state.coins >= crop.seed;
    ctx.fillStyle = i % 2 ? '#f3ead0' : '#fff8e7';
    rr(ctx, x + 8, rowY, w - 16, 19, 5);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x + 22, rowY + 9, 5, 0, Math.PI * 2); ctx.fill();
    text(ctx, `${i + 1}. ${crop.name}`, x + 34, rowY + 10, 11, affordable ? INK : '#a08a6a', '700');
    text(ctx, `${SEASONS[crop.season].name} ${crop.days}d`, x + 180, rowY + 10, 10, '#6a5a3a');
    text(ctx, `${crop.seed}c → ${crop.sell}c`, x + w - 14, rowY + 10, 11, affordable ? '#2f7d32' : '#a08a6a', '700', 'right');
    if (state.selectedSeed === crop.id) {
      ctx.strokeStyle = '#2f7d32';
      ctx.lineWidth = 2;
      rr(ctx, x + 8, rowY, w - 16, 19, 5);
      ctx.stroke();
    }
  });
}

function renderInventory(ctx, state) {
  const { x, y, w, h } = LAYOUT.inv;
  panel(ctx, x, y, w, h);
  text(ctx, 'INVENTORY', x + 14, y + 16, 13, '#6a5a3a', '800');
  const half = CROPS.slice(0, 4);
  const rest = CROPS.slice(4);
  const seedLine = (list) => list.map((c) => `${c.name} ${state.seeds[c.id]}`).join(' · ');
  const prodLine = (list) => list.map((c) => `${c.name} ${state.produce[c.id]}`).join(' · ');
  text(ctx, 'Seeds:', x + 14, y + 36, 11, INK, '700');
  text(ctx, seedLine(half), x + 64, y + 36, 11, INK);
  text(ctx, seedLine(rest), x + 64, y + 52, 11, INK);
  text(ctx, 'Harvest:', x + 14, y + 70, 11, INK, '700');
  text(ctx, prodLine(half), x + 64, y + 70, 11, INK);
  text(ctx, prodLine(rest), x + 64, y + 86, 11, INK);
  const totalProduce = CROPS.reduce((n, c) => n + (state.produce[c.id] || 0), 0);
  const value = CROPS.reduce((n, c) => n + (state.produce[c.id] || 0) * c.sell, 0);
  button(ctx, x + 14, y + 96, w - 28, 26, totalProduce > 0 ? `SELL ALL ${totalProduce} produce → ${value} coins` : 'SELL ALL — nothing harvested yet', totalProduce > 0, '#8d6e00');
  text(ctx, `Planted ${state.stats.planted} · Harvested ${state.stats.harvested} · Watered ${state.stats.watered}`, x + 14, y + 130, 11, '#6a5a3a');
}

function renderQuests(ctx, state) {
  const { x, y, w, h } = LAYOUT.quests;
  panel(ctx, x, y, w, h);
  text(ctx, 'QUESTS — 6 goals, coin rewards', x + 14, y + 16, 13, '#6a5a3a', '800');
  let qy = y + 30;
  QUESTS.forEach((q) => {
    const slot = state.quests.find((s) => s.id === q.id);
    const prog = questProgress(state, q);
    const done = slot && slot.done;
    ctx.fillStyle = done ? '#2f7d32' : '#e8dfc8';
    rr(ctx, x + 10, qy, 16, 16, 4);
    ctx.fill();
    if (done) text(ctx, '✓', x + 18, qy + 9, 12, '#ffffff', '800', 'center');
    text(ctx, q.name, x + 32, qy + 8, 12, done ? '#2f7d32' : INK, '700');
    text(ctx, `${Math.min(prog, q.target)}/${q.target}  +${q.reward}c`, x + w - 12, qy + 8, 11, '#6a5a3a', '600', 'right');
    text(ctx, q.desc, x + 32, qy + 22, 10, '#8a7a5a');
    qy += 27;
  });
}

function renderCalendar(ctx, state) {
  const { x, y, w, h } = LAYOUT.cal;
  panel(ctx, x, y, w, h);
  text(ctx, 'SEASON CALENDAR — 4 seasons × 10 days', x + 14, y + 14, 13, '#6a5a3a', '800');
  const cellW = 30;
  const cellH = 17;
  SEASONS.forEach((season, si) => {
    const rowY = y + 28 + si * 19;
    text(ctx, season.name, x + 14, rowY + 9, 12, season.dark, '700');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = si * DAYS_PER_SEASON + d + 1;
      const cx = x + 90 + d * (cellW + 3);
      const isCurrent = day === state.day;
      const isPast = day < state.day;
      rr(ctx, cx, rowY, cellW, cellH, 4);
      ctx.fillStyle = isCurrent ? '#ffb703' : isPast ? season.color : '#efe6cf';
      ctx.fill();
      ctx.strokeStyle = isCurrent ? '#8d6e00' : '#b9a67e';
      ctx.lineWidth = isCurrent ? 2.5 : 1;
      ctx.stroke();
      text(ctx, `${d + 1}`, cx + cellW / 2, rowY + cellH / 2 + 1, 10, isCurrent ? '#5a3a00' : INK, isCurrent ? '800' : '600', 'center');
    }
  });
}

function renderNextDay(ctx, state) {
  const { x, y, w, h } = LAYOUT.nextDay;
  panel(ctx, x, y, w, h);
  text(ctx, state.over ? 'Year complete!' : 'End the day: crops grow, weather rolls,', x + 16, y + 24, 13, INK, '600');
  text(ctx, state.over ? 'See your final grade above.' : 'weeds and crows may appear.', x + 16, y + 42, 13, INK, '600');
  button(ctx, x + 16, y + 56, w - 32, 36, state.over ? 'PLAY AGAIN' : 'NEXT DAY  →  (Space)', !state.over, '#2f7d32');
}

function renderGameOver(ctx, state) {
  ctx.fillStyle = '#00000088';
  ctx.fillRect(0, 0, W, H);
  const w = 560;
  const h = 340;
  const x = (W - w) / 2;
  const y = (H - h) / 2;
  panel(ctx, x, y, w, h);
  text(ctx, 'YEAR IN BLOOM — COMPLETE!', x + w / 2, y + 36, 22, '#2f5d1e', '800', 'center');
  text(ctx, `Final grade: ${state.grade}`, x + w / 2, y + 78, 26, '#8d6e00', '800', 'center');
  text(ctx, `Score ${state.score}  ·  Coins ${state.coins}  ·  Level ${state.level}`, x + w / 2, y + 116, 15, INK, '700', 'center');
  text(ctx, `Planted ${state.stats.planted}  ·  Harvested ${state.stats.harvested}  ·  Sold ${state.stats.sold}`, x + w / 2, y + 144, 15, INK, '700', 'center');
  text(ctx, `Earned ${state.stats.earned} coins from sales  ·  ${state.stats.typesPlanted.size}/8 crop types grown`, x + w / 2, y + 172, 15, INK, '700', 'center');
  const done = state.quests.filter((q) => q.done).length;
  text(ctx, `Quests complete: ${done}/6`, x + w / 2, y + 200, 15, INK, '700', 'center');
  button(ctx, x + w / 2 - 110, y + 240, 220, 44, 'PLAY AGAIN', true, '#2f7d32');
  text(ctx, 'or press Space', x + w / 2, y + 306, 12, '#6a5a3a', '600', 'center');
}

// --- hit regions ----------------------------------------------------------
export function hitRegions(state) {
  const regions = [];
  // tools
  const t = LAYOUT.tools;
  let ty = t.y + 34;
  for (const tool of TOOLS) {
    regions.push({ x: t.x + 8, y: ty, w: t.w - 16, h: 52, kind: 'tool', id: tool.id });
    ty += 60;
  }
  regions.push({ x: t.x + 8, y: ty + 30, w: t.w - 16, h: 34, kind: 'buy-fert' });
  regions.push({ x: t.x + 8, y: ty + 72, w: t.w - 16, h: 34, kind: 'buy-scarecrow' });
  // beds
  for (let i = 0; i < BED_COUNT; i++) {
    const r = bedRect(i);
    regions.push({ ...r, kind: 'bed', index: i });
  }
  // pond
  regions.push({ ...LAYOUT.pond, kind: 'pond' });
  // shop rows: buy + select
  const s = LAYOUT.shop;
  CROPS.forEach((crop, i) => {
    regions.push({ x: s.x + 8, y: s.y + 30 + i * 20, w: s.w - 16, h: 19, kind: 'buy-seed', id: crop.id });
  });
  // sell all
  regions.push({ x: LAYOUT.inv.x + 14, y: LAYOUT.inv.y + 96, w: LAYOUT.inv.w - 28, h: 26, kind: 'sell-all' });
  // next day / play again
  regions.push({ x: LAYOUT.nextDay.x + 16, y: LAYOUT.nextDay.y + 56, w: LAYOUT.nextDay.w - 32, h: 36, kind: 'next-day' });
  if (state.over) {
    regions.push({ x: (W - 560) / 2 + 170, y: (H - 340) / 2 + 240, w: 220, h: 44, kind: 'next-day' });
  }
  return regions;
}

export function pickRegion(state, px, py) {
  return hitRegions(state).find((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) || null;
}
