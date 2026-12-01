// Petalbrook Garden — garden state and the rules that move it.
// One job: hold the beds, the calendar, the coins and the inventories, and
// apply planting, watering, harvesting and the overnight step. It draws
// nothing and listens to nothing; render.js and input.js do those jobs.

import { CROPS, SEASONS, cropById, dailyGrowth } from './crops.js';

export const BED_COUNT = 4;
export const PLOTS_PER_BED = 5;
export const DAYS_PER_SEASON = 7;
export const CAN_CAPACITY = 10;
export const STARTING_COINS = 40;

/** A fresh plot: nothing planted, dry soil. */
export function emptyPlot() {
  return { cropId: null, growth: 0, moisture: 0 };
}

/** A fresh game: empty beds, a few starter seeds, Spring day 1. */
export function newGardenState() {
  const beds = [];
  for (let bed = 0; bed < BED_COUNT; bed += 1) {
    const plots = [];
    for (let plot = 0; plot < PLOTS_PER_BED; plot += 1) plots.push(emptyPlot());
    beds.push(plots);
  }
  return {
    beds,
    coins: STARTING_COINS,
    dayIndex: 0, // 0..27 inside the year; season = floor(dayIndex / 7)
    year: 1,
    canWater: CAN_CAPACITY,
    seeds: { sunpetal: 3, embercarrot: 2, moonberry: 1, starmelon: 0, frostturnip: 2 },
    harvest: { sunpetal: 0, embercarrot: 0, moonberry: 0, starmelon: 0, frostturnip: 0 },
    earnedThisSeason: 0,
    totalHarvested: 0,
    daysPlayed: 0,
  };
}

/** The season the calendar is on right now. */
export function currentSeason(state) {
  return SEASONS[Math.floor(state.dayIndex / DAYS_PER_SEASON)];
}

/** Day of the season, 1..7, for the calendar strip. */
export function dayOfSeason(state) {
  return (state.dayIndex % DAYS_PER_SEASON) + 1;
}

/** The season's coin goal: it grows a little every year so later seasons ask more. */
export function seasonGoal(state) {
  return 50 + (state.year - 1) * 25;
}

/** A plot's drawn growth stage, or -1 when nothing is planted. */
export function plotStage(plot) {
  if (!plot.cropId) return -1;
  if (plot.growth >= 1) return 4;
  return Math.min(3, Math.floor(plot.growth * 4));
}

/** Is this plot ripe and ready for the basket? */
export function plotIsRipe(plot) {
  return plot.cropId !== null && plot.growth >= 1;
}

/**
 * Plant a seed in an empty plot. A seed on hand is spent; when none is on
 * hand one is bought on the spot if the coins cover it. Returns a short
 * outcome string the UI can show: 'planted', 'bought', 'no-seeds' or a
 * reason the plot refused the seed.
 */
export function plantSeed(state, bed, plotIndex, cropId) {
  const plot = state.beds[bed][plotIndex];
  if (plot.cropId) return 'occupied';
  const crop = cropById(cropId);
  if (state.seeds[crop.id] > 0) {
    state.seeds[crop.id] -= 1;
  } else {
    if (state.coins < crop.seedCost) return 'too-poor';
    state.coins -= crop.seedCost;
    plot.cropId = crop.id;
    plot.growth = 0;
    return 'bought';
  }
  plot.cropId = crop.id;
  plot.growth = 0;
  return 'planted';
}

/**
 * Water a plot with the can. One unit of water, soil soaked to full.
 * Returns false when the can is empty or the plot needs no water.
 */
export function waterPlot(state, bed, plotIndex) {
  const plot = state.beds[bed][plotIndex];
  if (state.canWater <= 0) return 'empty-can';
  if (plot.moisture >= 1) return 'soaked';
  state.canWater -= 1;
  plot.moisture = 1;
  return 'watered';
}

/** Refill the can at the well. */
export function refillCan(state) {
  state.canWater = CAN_CAPACITY;
}

/**
 * Harvest a ripe plot: the crop joins the harvest inventory, its sale value
 * lands in coins at once, and the plot is empty again. Returns the crop, or
 * null when nothing was ripe there.
 */
export function harvestPlot(state, bed, plotIndex) {
  const plot = state.beds[bed][plotIndex];
  if (!plotIsRipe(plot)) return null;
  const crop = cropById(plot.cropId);
  state.harvest[crop.id] += 1;
  state.coins += crop.harvestValue;
  state.earnedThisSeason += crop.harvestValue;
  state.totalHarvested += 1;
  state.beds[bed][plotIndex] = emptyPlot();
  return crop;
}

/**
 * End the day. Watered crops grow (faster in their favoured season); dry
 * crops stall; every plot dries a little; the calendar moves on and the
 * season turns over when its seventh day ends. Returns what happened
 * overnight, for the morning summary.
 */
export function endDay(state) {
  let grown = 0;
  let stalled = 0;
  const season = currentSeason(state);
  for (const bed of state.beds) {
    for (const plot of bed) {
      if (!plot.cropId) continue;
      if (plot.moisture > 0.25) {
        const before = plot.growth;
        plot.growth = Math.min(1, plot.growth + dailyGrowth(cropById(plot.cropId), season));
        if (plot.growth > before) grown += 1;
      } else {
        stalled += 1;
      }
      plot.moisture = Math.max(0, plot.moisture - 0.55);
    }
  }
  state.dayIndex += 1;
  state.daysPlayed += 1;
  let seasonChanged = false;
  if (state.dayIndex >= DAYS_PER_SEASON * SEASONS.length) {
    state.dayIndex = 0;
    state.year += 1;
    state.earnedThisSeason = 0;
    seasonChanged = true;
  } else if (state.dayIndex % DAYS_PER_SEASON === 0) {
    state.earnedThisSeason = 0;
    seasonChanged = true;
  }
  return { grown, stalled, seasonChanged, season: currentSeason(state) };
}

/** How many seeds of every kind the gardener holds. */
export function totalSeeds(state) {
  return CROPS.reduce((sum, crop) => sum + (state.seeds[crop.id] ?? 0), 0);
}

/** How many crops of every kind sit in the harvest basket. */
export function totalHarvest(state) {
  return CROPS.reduce((sum, crop) => sum + (state.harvest[crop.id] ?? 0), 0);
}
