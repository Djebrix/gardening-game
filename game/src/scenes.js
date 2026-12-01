// Petalbrook Garden — screenshot scenes.
// One job: set up a real, playable garden state for a screenshot, from a
// ?shot= name in the page URL. Each scene only writes state through the same
// fields a player could reach — planted crops at honest growth stages, real
// coins and inventories — so the frame is what a short game really looks
// like, and the same name always gives the same frame.

import { cropById } from './crops.js';

/** Put one crop in a plot at an exact growth and moisture. */
function plantAt(state, bed, plot, cropId, growth, moisture) {
  const cell = state.beds[bed][plot];
  cell.cropId = cropId;
  cell.growth = growth;
  cell.moisture = moisture;
  void cropById;
}

/** Fill every plot with the same crop at the same growth, for a tidy scene. */
function fillBed(state, bed, cropId, growth, moisture) {
  for (let plot = 0; plot < 5; plot += 1) plantAt(state, bed, plot, cropId, growth, moisture);
}

function setCounts(state, seeds, harvest) {
  Object.assign(state.seeds, seeds);
  Object.assign(state.harvest, harvest);
}

const SCENES = {
  // The cover: Spring day 4, every stage on show, the can in hand, a basket
  // already filling, and the calendar mid-Spring.
  cover(state, ui) {
    state.dayIndex = 3;
    state.daysPlayed = 3;
    state.coins = 86;
    state.canWater = 6;
    state.earnedThisSeason = 34;
    setCounts(state, { sunpetal: 4, embercarrot: 3, moonberry: 2, starmelon: 1, frostturnip: 2 },
      { sunpetal: 3, embercarrot: 1, moonberry: 0, starmelon: 0, frostturnip: 2 });
    plantAt(state, 0, 0, 'sunpetal', 1, 0.8);
    plantAt(state, 0, 1, 'sunpetal', 0.75, 0.9);
    plantAt(state, 0, 2, 'sunpetal', 0.4, 0.4);
    plantAt(state, 0, 3, 'sunpetal', 0.15, 0.9);
    plantAt(state, 0, 4, 'sunpetal', 0, 0.6);
    plantAt(state, 1, 0, 'embercarrot', 1, 0.7);
    plantAt(state, 1, 1, 'embercarrot', 0.6, 0.9);
    plantAt(state, 1, 2, 'embercarrot', 0.3, 0.2);
    plantAt(state, 1, 3, 'moonberry', 0.85, 0.9);
    plantAt(state, 1, 4, 'moonberry', 0.45, 0.5);
    plantAt(state, 2, 0, 'starmelon', 0.55, 0.9);
    plantAt(state, 2, 1, 'starmelon', 0.25, 0.4);
    plantAt(state, 2, 2, 'frostturnip', 1, 0.6);
    plantAt(state, 2, 3, 'frostturnip', 0.5, 0.9);
    plantAt(state, 2, 4, 'sunpetal', 0.9, 0.8);
    plantAt(state, 3, 0, 'moonberry', 1, 0.7);
    plantAt(state, 3, 1, 'embercarrot', 0.8, 0.9);
    plantAt(state, 3, 2, 'sunpetal', 0.2, 0.3);
    ui.tool = 'can';
    ui.cursorBed = 0;
    ui.cursorPlot = 0;
    ui.message = 'Spring, day 4 — the Sunpetals are ripe!';
    ui.messageUntil = Date.now() + 600000;
  },
  // Planting morning: Spring day 1, fresh seeds and first sprouts, the can
  // in hand and the packets full.
  planting(state, ui) {
    state.dayIndex = 0;
    state.coins = 40;
    state.canWater = 10;
    state.earnedThisSeason = 0;
    setCounts(state, { sunpetal: 5, embercarrot: 4, moonberry: 3, starmelon: 2, frostturnip: 3 },
      { sunpetal: 0, embercarrot: 0, moonberry: 0, starmelon: 0, frostturnip: 0 });
    plantAt(state, 0, 0, 'sunpetal', 0, 1);
    plantAt(state, 0, 1, 'sunpetal', 0, 1);
    plantAt(state, 0, 2, 'sunpetal', 0.1, 0.9);
    plantAt(state, 0, 3, 'embercarrot', 0, 1);
    plantAt(state, 1, 0, 'embercarrot', 0.15, 0.8);
    plantAt(state, 1, 1, 'moonberry', 0, 1);
    plantAt(state, 1, 2, 'frostturnip', 0.2, 0.9);
    plantAt(state, 2, 4, 'starmelon', 0, 1);
    ui.tool = 'seed:sunpetal';
    ui.cursorBed = 0;
    ui.cursorPlot = 4;
    ui.message = 'Day 1 — plant your first seeds, then water them.';
    ui.messageUntil = Date.now() + 600000;
  },
  // Harvest afternoon: Summer day 6, beds full of ripe gold, the basket in
  // hand and the harvest already piling up.
  harvest(state, ui) {
    state.dayIndex = 13;
    state.daysPlayed = 13;
    state.coins = 154;
    state.canWater = 3;
    state.earnedThisSeason = 92;
    setCounts(state, { sunpetal: 2, embercarrot: 1, moonberry: 2, starmelon: 0, frostturnip: 1 },
      { sunpetal: 6, embercarrot: 4, moonberry: 3, starmelon: 1, frostturnip: 2 });
    fillBed(state, 0, 'sunpetal', 1, 0.6);
    fillBed(state, 1, 'embercarrot', 1, 0.5);
    plantAt(state, 2, 0, 'starmelon', 1, 0.7);
    plantAt(state, 2, 1, 'starmelon', 1, 0.6);
    plantAt(state, 2, 2, 'starmelon', 0.8, 0.9);
    plantAt(state, 2, 3, 'moonberry', 1, 0.5);
    plantAt(state, 2, 4, 'moonberry', 1, 0.6);
    plantAt(state, 3, 0, 'moonberry', 0.7, 0.9);
    plantAt(state, 3, 1, 'frostturnip', 1, 0.4);
    plantAt(state, 3, 2, 'sunpetal', 1, 0.7);
    plantAt(state, 3, 3, 'embercarrot', 0.9, 0.8);
    plantAt(state, 3, 4, 'sunpetal', 0.5, 0.3);
    ui.tool = 'basket';
    ui.cursorBed = 1;
    ui.cursorPlot = 2;
    ui.message = 'Summer, day 6 — everything is ripe! Pick it before the season turns.';
    ui.messageUntil = Date.now() + 600000;
  },
  // Autumn: Moonberries at every stage, the can in hand, the year turning.
  autumn(state, ui) {
    state.dayIndex = 16;
    state.daysPlayed = 16;
    state.coins = 71;
    state.canWater = 8;
    state.earnedThisSeason = 41;
    setCounts(state, { sunpetal: 1, embercarrot: 2, moonberry: 4, starmelon: 0, frostturnip: 3 },
      { sunpetal: 2, embercarrot: 2, moonberry: 1, starmelon: 1, frostturnip: 0 });
    plantAt(state, 0, 0, 'moonberry', 1, 0.8);
    plantAt(state, 0, 1, 'moonberry', 0.65, 0.9);
    plantAt(state, 0, 2, 'moonberry', 0.3, 0.4);
    plantAt(state, 0, 3, 'moonberry', 0, 0.7);
    plantAt(state, 0, 4, 'embercarrot', 0.9, 0.8);
    plantAt(state, 1, 0, 'frostturnip', 0.5, 0.9);
    plantAt(state, 1, 1, 'frostturnip', 0.15, 0.5);
    plantAt(state, 1, 2, 'moonberry', 0.85, 0.9);
    plantAt(state, 1, 3, 'sunpetal', 0.6, 0.3);
    plantAt(state, 1, 4, 'sunpetal', 1, 0.6);
    plantAt(state, 2, 0, 'embercarrot', 0.4, 0.9);
    plantAt(state, 2, 1, 'embercarrot', 1, 0.7);
    plantAt(state, 2, 2, 'moonberry', 0.5, 0.4);
    plantAt(state, 3, 3, 'frostturnip', 0.8, 0.9);
    plantAt(state, 3, 4, 'moonberry', 0.2, 0.6);
    ui.tool = 'can';
    ui.cursorBed = 0;
    ui.cursorPlot = 1;
    ui.message = 'Autumn — Moonberries hurry now. Water the young ones!';
    ui.messageUntil = Date.now() + 600000;
  },
};

/**
 * Apply the named scene to a fresh state. Returns true when the name is a
 * known scene; unknown names leave the fresh state alone.
 */
export function applyShot(state, ui, name) {
  const scene = SCENES[name];
  if (!scene) return false;
  scene(state, ui);
  // Screenshots show the bare game: no message pill over the tool bar.
  ui.message = '';
  ui.messageUntil = 0;
  return true;
}
