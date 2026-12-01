// Petalbrook Garden — input.
// One job: turn mouse clicks and key presses into game actions. It owns the
// tool selection and the cursor, calls garden.js to change the world, and
// hands main.js a small event ({ sound, message }) to play and show. It
// draws nothing.

import { CROPS, cropById } from './crops.js';
import {
  CAN_CAPACITY,
  harvestPlot,
  plantSeed,
  plotIsRipe,
  refillCan,
  waterPlot,
} from './garden.js';
import { layoutGeometry, plotAtPoint } from './render.js';

function pointInRect(x, y, rect) {
  return rect && x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
}

/** The tool the gardener is holding: 'seed:<id>', 'can' or 'basket'. */
export function toolName(ui) {
  if (ui.tool === 'can') return 'Watering Can';
  if (ui.tool === 'basket') return 'Harvest Basket';
  return `${cropById(ui.tool.slice(5)).name} seeds`;
}

/**
 * Use the held tool on one plot. Returns what happened, as a sound to play
 * and a message to show, so main.js stays the only place that touches audio
 * and the message line.
 */
export function applyTool(state, ui, bed, plotIndex) {
  const cell = state.beds[bed][plotIndex];
  if (ui.tool === 'can') {
    const result = waterPlot(state, bed, plotIndex);
    if (result === 'watered') return { sound: 'water', message: 'Splish — the soil drinks it in.' };
    if (result === 'empty-can') return { sound: 'error', message: 'The can is empty — refill at the well (R).' };
    return { sound: 'error', message: 'That soil is already soaked.' };
  }
  if (ui.tool === 'basket') {
    if (!plotIsRipe(cell)) {
      if (!cell.cropId) return { sound: 'error', message: 'Nothing grows here yet — plant a seed first.' };
      return { sound: 'error', message: 'Not ripe yet — give it another watered day.' };
    }
    const crop = harvestPlot(state, bed, plotIndex);
    return { sound: 'harvest', message: `Picked a ${crop.name}! +${crop.harvestValue} coins.` };
  }
  const cropId = ui.tool.slice(5);
  const crop = cropById(cropId);
  const result = plantSeed(state, bed, plotIndex, cropId);
  if (result === 'planted') return { sound: 'plant', message: `Planted ${crop.name}. Water it!` };
  if (result === 'bought') return { sound: 'plant', message: `Bought a ${crop.name} seed for ${crop.seedCost}c and planted it.` };
  if (result === 'occupied') return { sound: 'error', message: 'Something already grows there.' };
  return { sound: 'error', message: `Not enough coins for a ${crop.name} seed (${crop.seedCost}c).` };
}

/** Move the keyboard cursor one plot, staying inside the beds. */
function moveCursor(ui, dBed, dPlot) {
  ui.cursorBed = Math.min(3, Math.max(0, ui.cursorBed + dBed));
  ui.cursorPlot = Math.min(4, Math.max(0, ui.cursorPlot + dPlot));
  ui.hoverBed = ui.cursorBed;
  ui.hoverPlot = ui.cursorPlot;
}

/** Pick a seed tool by its number key (1..5). */
function selectSeedByIndex(ui, index) {
  const crop = CROPS[index];
  if (!crop) return null;
  ui.tool = `seed:${crop.id}`;
  return { sound: null, message: `${crop.name} seeds in hand — ${crop.blurb}` };
}

/**
 * A key press. Returns an event for main.js: { sound, message } for a small
 * action, or { action: 'start' | 'end-day' | 'mute' } for a screen-level one.
 */
export function handleKey(state, ui, key) {
  if (ui.screen === 'title') {
    if (key === 'Enter' || key === ' ') return { action: 'start' };
    return null;
  }
  switch (key) {
    case 'ArrowUp':
    case 'w':
    case 'W':
      moveCursor(ui, -1, 0);
      return null;
    case 'ArrowDown':
    case 's':
    case 'S':
      moveCursor(ui, 1, 0);
      return null;
    case 'ArrowLeft':
    case 'a':
    case 'A':
      moveCursor(ui, 0, -1);
      return null;
    case 'ArrowRight':
    case 'd':
    case 'D':
      moveCursor(ui, 0, 1);
      return null;
    case '1':
    case '2':
    case '3':
    case '4':
    case '5':
      return selectSeedByIndex(ui, Number(key) - 1);
    case '6':
      ui.tool = 'can';
      return { sound: null, message: 'Watering can in hand — click a plot to water it.' };
    case '7':
      ui.tool = 'basket';
      return { sound: null, message: 'Basket in hand — click a glowing ripe crop to pick it.' };
    case ' ':
    case 'Enter':
      return applyTool(state, ui, ui.cursorBed, ui.cursorPlot);
    case 'n':
    case 'N':
      return { action: 'end-day' };
    case 'r':
    case 'R': {
      if (state.canWater >= CAN_CAPACITY) return { sound: 'error', message: 'The can is already full.' };
      refillCan(state);
      return { sound: 'water', message: 'Can refilled at the well — 10/10 water.' };
    }
    case 'm':
    case 'M':
      return { action: 'mute' };
    default:
      return null;
  }
}

/**
 * A mouse click at canvas coordinates. Returns an event for main.js, as
 * handleKey does. Clicking a plot applies the held tool; clicking the tool
 * bar, the well or the End Day button does that button's job.
 */
export function handleClick(state, ui, x, y) {
  if (ui.screen === 'title') return { action: 'start' };
  const geometry = layoutGeometry();
  if (pointInRect(x, y, ui.endDayButton)) return { action: 'end-day' };
  if (pointInRect(x, y, ui.muteButton)) return { action: 'mute' };
  if (ui.seedButtons) {
    for (const button of ui.seedButtons) {
      if (pointInRect(x, y, button)) {
        ui.tool = `seed:${button.cropId}`;
        const crop = cropById(button.cropId);
        return { sound: null, message: `${crop.name} seeds in hand — ${crop.blurb}` };
      }
    }
  }
  if (pointInRect(x, y, ui.canButton)) {
    ui.tool = 'can';
    return { sound: null, message: 'Watering can in hand — click a plot to water it.' };
  }
  if (pointInRect(x, y, ui.wellButton)) {
    if (state.canWater >= CAN_CAPACITY) return { sound: 'error', message: 'The can is already full.' };
    refillCan(state);
    return { sound: 'water', message: 'Can refilled at the well — 10/10 water.' };
  }
  if (pointInRect(x, y, ui.basketButton)) {
    ui.tool = 'basket';
    return { sound: null, message: 'Basket in hand — click a glowing ripe crop to pick it.' };
  }
  const plot = plotAtPoint(geometry, x, y);
  if (plot) {
    ui.cursorBed = plot.bed;
    ui.cursorPlot = plot.plot;
    return applyTool(state, ui, plot.bed, plot.plot);
  }
  return null;
}

/** A mouse move: the hover — and the gardener — follow the pointer. */
export function handleMouseMove(state, ui, x, y) {
  void state;
  const geometry = layoutGeometry();
  const plot = plotAtPoint(geometry, x, y);
  if (plot) {
    ui.hoverBed = plot.bed;
    ui.hoverPlot = plot.plot;
    ui.cursorBed = plot.bed;
    ui.cursorPlot = plot.plot;
  } else {
    ui.hoverBed = -1;
    ui.hoverPlot = -1;
  }
}
