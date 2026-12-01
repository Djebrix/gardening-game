// Petalbrook Garden — drawing.
// One job: paint every frame on the canvas — the top bar, the season
// calendar, the beds and their crops at each growth stage, the gardener with
// the tool in hand, the seed and harvest inventories, and the overlays. It
// never changes state; main.js and input.js own that. All art is drawn in
// code: no image files, no copied art.

import { CROPS, SEASONS, cropById } from './crops.js';
import {
  BED_COUNT,
  PLOTS_PER_BED,
  currentSeason,
  dayOfSeason,
  plotStage,
  plotIsRipe,
  seasonGoal,
  totalHarvest,
} from './garden.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// ---- geometry: one place where every rect lives, so input.js can share it ----

export function layoutGeometry() {
  const topBar = { x: 0, y: 0, w: VIEW_WIDTH, h: 56 };
  const calendar = { x: 20, y: 62, w: VIEW_WIDTH - 40, h: 42 };
  const garden = { x: 20, y: 112, w: VIEW_WIDTH - 40, h: 486 };
  const bedGap = 14;
  const plotGap = 12;
  const bedH = (garden.h - (BED_COUNT - 1) * bedGap) / BED_COUNT;
  const plotW = (garden.w - (PLOTS_PER_BED - 1) * plotGap) / PLOTS_PER_BED;
  const beds = [];
  for (let bed = 0; bed < BED_COUNT; bed += 1) {
    const plots = [];
    for (let plot = 0; plot < PLOTS_PER_BED; plot += 1) {
      plots.push({
        x: garden.x + plot * (plotW + plotGap),
        y: garden.y + bed * (bedH + bedGap),
        w: plotW,
        h: bedH,
      });
    }
    beds.push(plots);
  }
  const bottomBar = { x: 0, y: 610, w: VIEW_WIDTH, h: 190 };
  return { topBar, calendar, garden, beds, bottomBar };
}

/** Which plot, if any, sits under canvas point (x, y). */
export function plotAtPoint(geometry, x, y) {
  for (let bed = 0; bed < geometry.beds.length; bed += 1) {
    for (let plot = 0; plot < geometry.beds[bed].length; plot += 1) {
      const r = geometry.beds[bed][plot];
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { bed, plot };
    }
  }
  return null;
}

// ---- small drawing helpers ----

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, angle, length, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(length / 2, 0, length / 2, length / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---- the crop at each stage, drawn at (cx, baseY) with the given size ----

function drawCrop(ctx, crop, stage, cx, baseY, size, timeMs) {
  const s = size / 100;
  if (stage === 0) {
    // Seeds: three dots tucked into the soil.
    for (const dx of [-14, 0, 14]) ellipse(ctx, cx + dx * s, baseY - 4 * s, 4.5 * s, 3.5 * s, '#6b4a2f');
    return;
  }
  // Stem, taller with every stage.
  const stemTop = baseY - (stage === 1 ? 22 : stage === 2 ? 40 : stage === 3 ? 54 : 62) * s;
  ctx.strokeStyle = crop.stem;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + 4 * s, (baseY + stemTop) / 2, cx, stemTop);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx, baseY - 14 * s, -0.7, 22 * s, crop.leaf);
    leaf(ctx, cx, baseY - 14 * s, 0.7, 22 * s, crop.leaf);
    return;
  }
  leaf(ctx, cx, baseY - 16 * s, -0.8, 26 * s, crop.leaf);
  leaf(ctx, cx, baseY - 16 * s, 0.8, 26 * s, crop.leaf);
  leaf(ctx, cx, baseY - 30 * s, -0.5, 24 * s, crop.leaf);
  leaf(ctx, cx, baseY - 30 * s, 0.5, 24 * s, crop.leaf);
  if (stage === 2) {
    // A small bud, not yet open.
    ellipse(ctx, cx, stemTop - 2 * s, 7 * s, 8 * s, crop.bloom);
    return;
  }
  if (stage === 3) {
    // Flowering: open petals around a bright centre.
    for (let petal = 0; petal < 5; petal += 1) {
      const a = (petal / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, cx + Math.cos(a) * 11 * s, stemTop - 4 * s + Math.sin(a) * 11 * s, 8 * s, 8 * s, crop.bloom);
    }
    ellipse(ctx, cx, stemTop - 4 * s, 7 * s, 7 * s, crop.fruit);
    return;
  }
  // Mature: the crop's fruit, big and unmistakable, with a slow sparkle.
  const sway = Math.sin(timeMs / 600 + cx) * 2 * s;
  if (crop.id === 'embercarrot' || crop.id === 'frostturnip') {
    // Root crops show their shoulders above the soil.
    ellipse(ctx, cx - 8 * s, baseY - 8 * s, 9 * s, 11 * s, crop.fruit);
    ellipse(ctx, cx + 8 * s, baseY - 8 * s, 9 * s, 11 * s, crop.fruit);
    ellipse(ctx, cx, baseY - 12 * s, 10 * s, 13 * s, crop.fruit);
  } else if (crop.id === 'starmelon') {
    ellipse(ctx, cx + sway, stemTop + 6 * s, 20 * s, 16 * s, crop.fruit);
    ctx.strokeStyle = '#1b5e20';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.arc(cx + sway, stemTop + 6 * s, 13 * s, 0.3, Math.PI - 0.3);
    ctx.stroke();
  } else {
    // Flower and berry crops: a cluster of fruit.
    for (const [dx, dy] of [[-12, 2], [12, 2], [0, -8], [-6, 8], [7, 8]]) {
      ellipse(ctx, cx + dx * s + sway * 0.4, stemTop + dy * s, 8 * s, 8 * s, crop.fruit);
    }
    ellipse(ctx, cx, stemTop - 4 * s, 7 * s, 7 * s, crop.bloom);
  }
  const twinkle = 0.5 + 0.5 * Math.sin(timeMs / 350 + cx * 0.7);
  ctx.fillStyle = `rgba(255, 255, 200, ${0.35 + 0.45 * twinkle})`;
  ctx.font = `${Math.round(16 * s)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('✦', cx + 24 * s, stemTop - 14 * s);
}

// ---- the gardener, standing at the cursor with the tool in hand ----

function drawGardener(ctx, x, y, tool, timeMs) {
  const bob = Math.sin(timeMs / 500) * 2;
  const gy = y + bob;
  // Shadow.
  ellipse(ctx, x, y + 34, 26, 7, 'rgba(0, 0, 0, 0.25)');
  // Body: green apron over a shirt.
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, x - 13, gy - 6, 26, 34, 9);
  ctx.fill();
  ctx.fillStyle = '#4e7d3a';
  roundRect(ctx, x - 13, gy + 6, 26, 22, 8);
  ctx.fill();
  // Head and straw hat.
  ellipse(ctx, x, gy - 14, 12, 12, '#f2c89b');
  ctx.fillStyle = '#e8c15a';
  ellipse(ctx, x, gy - 20, 20, 6, '#e8c15a');
  ctx.fillStyle = '#c9a227';
  roundRect(ctx, x - 9, gy - 30, 18, 8, 4);
  ctx.fill();
  // The tool in hand: a watering can, a seed packet, or the harvest basket.
  const hx = x + 20;
  const hy = gy + 8;
  if (tool === 'can') {
    ctx.fillStyle = '#3f7fbf';
    roundRect(ctx, hx - 4, hy - 12, 22, 18, 5);
    ctx.fill();
    ctx.strokeStyle = '#2f5f8f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx + 18, hy - 8);
    ctx.lineTo(hx + 30, hy + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx - 4, hy - 8, 7, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    // Droplets falling from the spout.
    ctx.fillStyle = '#7ec8f7';
    for (let drop = 0; drop < 3; drop += 1) {
      const fall = (timeMs / 12 + drop * 14) % 34;
      ellipse(ctx, hx + 30 + drop * 3, hy + 4 + fall, 2.5, 4, '#7ec8f7');
    }
  } else if (tool === 'basket') {
    ctx.fillStyle = '#b07a3e';
    ctx.beginPath();
    ctx.moveTo(hx - 8, hy - 6);
    ctx.lineTo(hx + 16, hy - 6);
    ctx.lineTo(hx + 12, hy + 10);
    ctx.lineTo(hx - 4, hy + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5f2c';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(hx + 4, hy - 6, 10, Math.PI, 0);
    ctx.stroke();
    ellipse(ctx, hx + 2, hy - 6, 5, 5, '#ff9f1c');
    ellipse(ctx, hx + 10, hy - 5, 5, 5, '#7c4dff');
  } else {
    // A seed packet, held up.
    ctx.fillStyle = '#fff8e1';
    roundRect(ctx, hx - 2, hy - 14, 18, 24, 3);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 2;
    ctx.stroke();
    ellipse(ctx, hx + 7, hy - 4, 5, 5, '#ffd23f');
  }
  // Arm reaching toward the tool.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 10, gy + 2);
  ctx.lineTo(hx - 2, hy - 2);
  ctx.stroke();
}

// ---- the frame: top bar, calendar, bottom bar ----

function drawTopBar(ctx, geometry, state, ui, timeMs) {
  const bar = geometry.topBar;
  ctx.fillStyle = '#2e4a22';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = '#3c6130';
  ctx.fillRect(bar.x, bar.y + bar.h - 4, bar.w, 4);
  text(ctx, '🌻 PETALBROOK GARDEN', 20, 36, 24, '#ffe9a8', 'left', '800');
  const season = currentSeason(state);
  text(ctx, `Year ${state.year} · Day ${state.daysPlayed + 1} · ${season} ${dayOfSeason(state)} / 7`, 430, 36, 19, '#eaf5d8');
  text(ctx, `🪙 ${state.coins} coins`, 760, 36, 19, '#ffd23f', 'left', '800');
  const goal = seasonGoal(state);
  const goalMet = state.earnedThisSeason >= goal;
  text(
    ctx,
    `Goal ${state.earnedThisSeason}/${goal}c ${goalMet ? '✓' : ''}`,
    900, 36, 17, goalMet ? '#aeea00' : '#cfe8b8',
  );
  // End Day button.
  const btn = { x: 1130, y: 9, w: 132, h: 38 };
  ctx.fillStyle = '#ff9f1c';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  text(ctx, 'End Day  ⏎', btn.x + btn.w / 2, btn.y + 25, 17, '#3a2200', 'center', '800');
  ui.endDayButton = btn;
  // Mute button.
  const mute = { x: 1088, y: 9, w: 34, h: 38 };
  ctx.fillStyle = '#3c6130';
  roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 9);
  ctx.fill();
  text(ctx, ui.muted ? '🔇' : '🔊', mute.x + 17, mute.y + 26, 18, '#fff', 'center');
  ui.muteButton = mute;
  void timeMs;
}

function drawCalendar(ctx, geometry, state) {
  const cal = geometry.calendar;
  const cellW = cal.w / 28;
  const seasonTints = ['#bfe3a0', '#ffe082', '#ffcc80', '#b3e5fc'];
  const seasonDark = ['#7fb069', '#e6b800', '#d84315', '#4fc3f7'];
  for (let seasonIndex = 0; seasonIndex < SEASONS.length; seasonIndex += 1) {
    const sx = cal.x + seasonIndex * 7 * cellW;
    ctx.fillStyle = seasonTints[seasonIndex];
    roundRect(ctx, sx + 1, cal.y, 7 * cellW - 2, cal.h, 6);
    ctx.fill();
    text(ctx, SEASONS[seasonIndex], sx + (7 * cellW) / 2, cal.y + 13, 11, '#33511f', 'center', '800');
    for (let day = 0; day < 7; day += 1) {
      const index = seasonIndex * 7 + day;
      const cx = cal.x + index * cellW;
      const isToday = index === state.dayIndex;
      const isPast = index < state.dayIndex;
      ctx.fillStyle = isToday ? '#fff8e1' : isPast ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.35)';
      roundRect(ctx, cx + 2, cal.y + 16, cellW - 4, cal.h - 20, 4);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = seasonDark[seasonIndex];
        ctx.lineWidth = 2.5;
        roundRect(ctx, cx + 2, cal.y + 16, cellW - 4, cal.h - 20, 4);
        ctx.stroke();
      }
      text(ctx, String(day + 1), cx + cellW / 2, cal.y + 34, 12, isToday ? '#1b3a0f' : '#4a5d3a', 'center', '700');
    }
  }
}

function drawSeedPacket(ctx, x, y, w, h, crop, count, selected, afford) {
  ctx.fillStyle = selected ? '#fff3c4' : '#fffdf5';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? '#ff9f1c' : '#cbb98a';
  ctx.lineWidth = selected ? 3 : 1.5;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  // Mini flower on the packet.
  ellipse(ctx, x + w / 2, y + 26, 11, 11, crop.bloom);
  ellipse(ctx, x + w / 2, y + 26, 5, 5, crop.fruit);
  text(ctx, crop.name, x + w / 2, y + 52, 14, '#33511f', 'center', '800');
  text(ctx, `${count} seeds · ${crop.seedCost}c`, x + w / 2, y + 72, 12, afford ? '#5a6b4a' : '#c62828', 'center', '700');
  text(ctx, crop.daysToGrow === 1 ? '1 day' : `${crop.daysToGrow} days`, x + w / 2, y + 88, 11, '#8a9a7a', 'center');
  if (crop.favouredSeason) text(ctx, `★ ${crop.favouredSeason}`, x + w / 2, y + 104, 11, '#b8860b', 'center', '700');
}

function drawBottomBar(ctx, geometry, state, ui) {
  const bar = geometry.bottomBar;
  ctx.fillStyle = '#f3ead3';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(bar.x, bar.y, bar.w, 3);
  const y = bar.y + 14;
  text(ctx, 'SEED PACKETS — click to pick, then click a plot  (keys 1–5)', 20, y + 14, 13, '#5a6b4a', 'left', '800');
  ui.seedButtons = [];
  const packetW = 132;
  const packetH = 116;
  CROPS.forEach((crop, i) => {
    const px = 20 + i * (packetW + 10);
    const py = y + 24;
    drawSeedPacket(ctx, px, py, packetW, packetH, crop, state.seeds[crop.id] ?? 0, ui.tool === `seed:${crop.id}`, state.coins >= crop.seedCost || (state.seeds[crop.id] ?? 0) > 0);
    ui.seedButtons.push({ x: px, y: py, w: packetW, h: packetH, cropId: crop.id });
  });
  // Watering can + well.
  const canX = 730;
  const canY = y + 24;
  const canW = 150;
  ctx.fillStyle = ui.tool === 'can' ? '#dcefff' : '#ffffff';
  roundRect(ctx, canX, canY, canW, packetH, 10);
  ctx.fill();
  ctx.strokeStyle = ui.tool === 'can' ? '#3f7fbf' : '#cbb98a';
  ctx.lineWidth = ui.tool === 'can' ? 3 : 1.5;
  roundRect(ctx, canX, canY, canW, packetH, 10);
  ctx.stroke();
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, canX + 18, canY + 16, 40, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#2f5f8f';
  ctx.fillRect(canX + 58, canY + 24, 26, 6);
  text(ctx, 'Watering Can (6)', canX + canW / 2, canY + 66, 14, '#33511f', 'center', '800');
  const waterFrac = state.canWater / 10;
  ctx.fillStyle = '#d7e9f7';
  roundRect(ctx, canX + 14, canY + 78, canW - 28, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, canX + 14, canY + 78, (canW - 28) * waterFrac, 12, 6);
  ctx.fill();
  text(ctx, `${state.canWater}/10 water`, canX + canW / 2, canY + 106, 11, '#5a6b4a', 'center', '700');
  ui.canButton = { x: canX, y: canY, w: canW, h: packetH };
  // Well: refill.
  const wellX = 892;
  ctx.fillStyle = '#eaf6ff';
  roundRect(ctx, wellX, canY, 110, packetH, 10);
  ctx.fill();
  ctx.strokeStyle = '#7fb3d5';
  ctx.lineWidth = 1.5;
  roundRect(ctx, wellX, canY, 110, packetH, 10);
  ctx.stroke();
  text(ctx, '⛲ Well', wellX + 55, canY + 34, 15, '#2f5f8f', 'center', '800');
  text(ctx, 'Refill can', wellX + 55, canY + 56, 12, '#5a6b4a', 'center');
  text(ctx, '(key R)', wellX + 55, canY + 74, 11, '#8a9a7a', 'center');
  ui.wellButton = { x: wellX, y: canY, w: 110, h: packetH };
  // Harvest basket.
  const basX = 1014;
  const basW = 246;
  ctx.fillStyle = ui.tool === 'basket' ? '#ffe9c4' : '#ffffff';
  roundRect(ctx, basX, canY, basW, packetH, 10);
  ctx.fill();
  ctx.strokeStyle = ui.tool === 'basket' ? '#ff9f1c' : '#cbb98a';
  ctx.lineWidth = ui.tool === 'basket' ? 3 : 1.5;
  roundRect(ctx, basX, canY, basW, packetH, 10);
  ctx.stroke();
  text(ctx, `🧺 Harvest — ${totalHarvest(state)} picked`, basX + 12, canY + 24, 14, '#33511f', 'left', '800');
  const picked = CROPS.filter((crop) => (state.harvest[crop.id] ?? 0) > 0);
  if (picked.length === 0) {
    text(ctx, 'Nothing picked yet — harvest ripe crops!', basX + 12, canY + 52, 12, '#8a9a7a');
  } else {
    picked.forEach((crop, i) => {
      const rowY = canY + 46 + i * 17;
      ellipse(ctx, basX + 22, rowY - 4, 6, 6, crop.fruit);
      text(ctx, `${state.harvest[crop.id]} × ${crop.plural}  (+${crop.harvestValue}c each)`, basX + 34, rowY, 11, '#5a6b4a');
    });
  }
  ui.basketButton = { x: basX, y: canY, w: basW, h: packetH };
  // Help + message line.
  const helpY = bar.y + bar.h - 22;
  text(
    ctx,
    'Arrows / WASD move · Space uses the tool · N ends the day · M mutes',
    20, helpY, 13, '#6b7a5a',
  );
  if (ui.message && ui.messageUntil > Date.now()) {
    const mw = ctx.measureText(ui.message).width + 28;
    ctx.fillStyle = 'rgba(27, 58, 15, 0.92)';
    roundRect(ctx, (VIEW_WIDTH - mw) / 2, bar.y + bar.h - 52, mw, 26, 13);
    ctx.fill();
    text(ctx, ui.message, VIEW_WIDTH / 2, bar.y + bar.h - 33, 14, '#fff8e1', 'center', '700');
  }
}

// ---- the garden itself ----

function drawBeds(ctx, geometry, state, ui, timeMs) {
  for (let bed = 0; bed < BED_COUNT; bed += 1) {
    for (let plot = 0; plot < PLOTS_PER_BED; plot += 1) {
      const r = geometry.beds[bed][plot];
      const cell = state.beds[bed][plot];
      const isCursor = ui.cursorBed === bed && ui.cursorPlot === plot;
      const isHover = ui.hoverBed === bed && ui.hoverPlot === plot;
      // Wooden bed frame.
      ctx.fillStyle = '#8a6d4b';
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12);
      ctx.fill();
      // Soil: dark and damp when watered, pale and dry when not.
      const soil = cell.moisture > 0.25 ? '#5d4128' : '#8a6a48';
      ctx.fillStyle = soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 9);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 2;
      for (let furrow = 1; furrow < 4; furrow += 1) {
        ctx.beginPath();
        ctx.moveTo(r.x + 8, r.y + (r.h / 4) * furrow);
        ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * furrow);
        ctx.stroke();
      }
      // Moisture drops.
      if (cell.moisture > 0.25) {
        ctx.fillStyle = '#7ec8f7';
        ellipse(ctx, r.x + r.w - 16, r.y + 14, 4, 6, '#7ec8f7');
        ellipse(ctx, r.x + r.w - 28, r.y + 20, 3, 4.5, '#7ec8f7');
      }
      if (cell.cropId) {
        const crop = cropById(cell.cropId);
        drawCrop(ctx, crop, plotStage(cell), r.x + r.w / 2, r.y + r.h - 16, 92, timeMs);
        if (plotIsRipe(cell)) {
          // Ripe glow, so a ready crop is obvious at a glance.
          ctx.strokeStyle = 'rgba(255, 210, 63, 0.9)';
          ctx.lineWidth = 3;
          roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 9);
          ctx.stroke();
          text(ctx, 'RIPE!', r.x + r.w / 2, r.y + 20, 13, '#ffd23f', 'center', '800');
        } else {
          const growthPct = Math.round(cell.growth * 100);
          text(ctx, `${crop.name} ${growthPct}%`, r.x + r.w / 2, r.y + 18, 11, 'rgba(255,248,225,0.85)', 'center', '700');
        }
      } else {
        text(ctx, 'empty plot', r.x + r.w / 2, r.y + r.h / 2 + 4, 12, 'rgba(255,248,225,0.5)', 'center', '600');
      }
      if (isHover || isCursor) {
        ctx.strokeStyle = isCursor ? '#ffe9a8' : 'rgba(255,255,255,0.65)';
        ctx.lineWidth = isCursor ? 3.5 : 2;
        roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 9);
        ctx.stroke();
      }
    }
  }
}

function drawDaySummary(ctx, ui) {
  if (!ui.summary || ui.summaryUntil <= Date.now()) return;
  const w = 460;
  const h = 150;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 200;
  ctx.fillStyle = 'rgba(27, 58, 15, 0.95)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  text(ctx, '🌅 A new day in Petalbrook', x + w / 2, y + 36, 20, '#ffe9a8', 'center', '800');
  text(ctx, ui.summary.line1, x + w / 2, y + 70, 16, '#eaf5d8', 'center');
  text(ctx, ui.summary.line2, x + w / 2, y + 98, 16, '#eaf5d8', 'center');
  text(ctx, ui.summary.line3, x + w / 2, y + 124, 14, '#aeea00', 'center', '700');
}

function drawTitle(ctx, timeMs) {
  ctx.fillStyle = 'rgba(24, 44, 18, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const w = 760;
  const h = 430;
  const x = (VIEW_WIDTH - w) / 2;
  const y = 150;
  ctx.fillStyle = '#fff8e1';
  roundRect(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#7fb069';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 18);
  ctx.stroke();
  text(ctx, '🌻 PETALBROOK GARDEN', x + w / 2, y + 74, 44, '#33511f', 'center', '800');
  text(ctx, 'A quiet little garden game — plant, water, harvest, and mind the seasons.', x + w / 2, y + 112, 18, '#5a6b4a', 'center');
  const lines = [
    '🌱  Plant seeds from the packets below, then water them with the can.',
    '💧  Watered crops grow overnight; dry crops stall. Refill at the well.',
    '🧺  Ripe crops glow gold — pick them with the basket to earn coins.',
    '📅  Each season lasts 7 days and hurries its own favourite crop.',
    '🎯  Meet the season coin goal, then keep growing into the next year.',
  ];
  lines.forEach((line, i) => text(ctx, line, x + 48, y + 162 + i * 32, 17, '#33511f'));
  const pulse = 0.65 + 0.35 * Math.sin(timeMs / 400);
  ctx.fillStyle = `rgba(255, 159, 28, ${pulse})`;
  roundRect(ctx, x + w / 2 - 170, y + 330, 340, 52, 12);
  ctx.fill();
  text(ctx, 'Click or press Enter to start', x + w / 2, y + 364, 20, '#3a2200', 'center', '800');
}

// ---- the frame itself ----

/** Paint one frame. `ui` carries the transient view state (tool, cursor, messages). */
export function drawGame(ctx, state, ui, timeMs) {
  const geometry = layoutGeometry();
  // Sky-and-grass backdrop.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#bfe3a0');
  sky.addColorStop(0.55, '#cdebb0');
  sky.addColorStop(1, '#a8d18d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  // A few drifting clouds and distant flowers for depth.
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let cloud = 0; cloud < 3; cloud += 1) {
    const cx = ((timeMs / 90 + cloud * 430) % (VIEW_WIDTH + 260)) - 130;
    ellipse(ctx, cx, 34 + cloud * 8, 52, 15, 'rgba(255,255,255,0.55)');
    ellipse(ctx, cx + 34, 40 + cloud * 8, 38, 12, 'rgba(255,255,255,0.55)');
  }
  drawTopBar(ctx, geometry, state, ui, timeMs);
  drawCalendar(ctx, geometry, state);
  drawBeds(ctx, geometry, state, ui, timeMs);
  drawBottomBar(ctx, geometry, state, ui);
  // The gardener stands at the cursor plot, tool in hand.
  if (ui.screen === 'play') {
    const plot = geometry.beds[ui.cursorBed][ui.cursorPlot];
    const toolName = ui.tool === 'can' ? 'can' : ui.tool === 'basket' ? 'basket' : 'seed';
    drawGardener(ctx, plot.x + plot.w - 42, plot.y + plot.h - 52, toolName, timeMs);
  }
  drawDaySummary(ctx, ui);
  if (ui.screen === 'title') drawTitle(ctx, timeMs);
}
