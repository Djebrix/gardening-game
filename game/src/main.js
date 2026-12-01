// Petalbrook Garden — the entry point.
// One job: wire the canvas, the loop and the events together. It owns the
// animation frame, the canvas scaling, the day-end flow and the message
// line, and delegates the world to garden.js, the drawing to render.js, the
// input to input.js and the sounds to audio.js.

import { currentSeason, endDay, newGardenState, seasonGoal } from './garden.js';
import { drawGame, VIEW_HEIGHT, VIEW_WIDTH } from './render.js';
import { handleClick, handleKey, handleMouseMove } from './input.js';
import {
  ensureAudio,
  isMuted,
  playCoin,
  playDaybreak,
  playError,
  playHarvest,
  playPlant,
  playWater,
  toggleMute,
} from './audio.js';
import { applyShot } from './scenes.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

const state = newGardenState();
const ui = {
  screen: 'title',
  tool: 'seed:sunpetal',
  cursorBed: 0,
  cursorPlot: 0,
  hoverBed: -1,
  hoverPlot: -1,
  message: '',
  messageUntil: 0,
  summary: null,
  summaryUntil: 0,
  muted: false,
  endDayButton: null,
  muteButton: null,
  seedButtons: [],
  canButton: null,
  wellButton: null,
  basketButton: null,
};

/** Show a message on the bottom line for a few seconds. */
function showMessage(message, ms = 3500) {
  ui.message = message;
  ui.messageUntil = Date.now() + ms;
}

/** Play the sound an input event asks for. */
function playEventSound(sound) {
  if (sound === 'plant') playPlant();
  else if (sound === 'water') playWater();
  else if (sound === 'harvest') {
    playHarvest();
    playCoin();
  } else if (sound === 'error') playError();
}

/** Handle one event from input.js: a sound, a message, or a screen action. */
function handleEvent(event) {
  if (!event) return;
  if (event.action === 'start') {
    ui.screen = 'play';
    ensureAudio();
    playDaybreak();
    showMessage('Welcome to Petalbrook! Plant a seed, then water it.');
    return;
  }
  if (event.action === 'end-day') {
    endTheDay();
    return;
  }
  if (event.action === 'mute') {
    ui.muted = toggleMute();
    showMessage(ui.muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (event.sound) playEventSound(event.sound);
  if (event.message) showMessage(event.message);
}

/** End the day: grow the watered crops, move the calendar, report the night. */
function endTheDay() {
  const result = endDay(state);
  playDaybreak();
  const season = currentSeason(state);
  const goal = seasonGoal(state);
  ui.summary = {
    line1: `${result.grown} crop${result.grown === 1 ? '' : 's'} grew overnight · ${result.stalled} stalled, thirsty.`,
    line2: result.seasonChanged
      ? `The season turns — welcome to ${season}, Year ${state.year}.`
      : `Day ${state.daysPlayed + 1} of Year ${state.year} · ${season}.`,
    line3: state.earnedThisSeason >= goal
      ? `Season goal met: ${state.earnedThisSeason}/${goal} coins earned!`
      : `Season goal: ${state.earnedThisSeason}/${goal} coins earned so far.`,
  };
  ui.summaryUntil = Date.now() + 4200;
  showMessage(`Night falls — ${result.grown} crops grew.`, 4200);
}

// ---- input wiring: canvas coordinates, scaled to the 1280x800 view ----

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
  };
}

canvas.addEventListener('click', (event) => {
  const point = canvasPoint(event);
  handleEvent(handleClick(state, ui, point.x, point.y));
});

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  handleMouseMove(state, ui, point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  handleEvent(handleKey(state, ui, event.key));
});

// ---- a screenshot scene straight from the URL, for the maker's own shots ----

const shotName = new URLSearchParams(window.location.search).get('shot');
if (shotName && applyShot(state, ui, shotName)) {
  ui.screen = 'play';
  document.title = `Petalbrook Garden — ${shotName}`;
}

// ---- the loop: one frame, drawn fresh each time ----

function frame(timeMs) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawGame(ctx, state, ui, timeMs);
  // Signal the maker's screenshot driver that the first frame is painted.
  window.__petalReady = true;
  requestAnimationFrame(frame);
}

// Expose the live world to the maker's play-test driver (not part of the game).
window.__petal = { state, ui };

requestAnimationFrame(frame);
void isMuted;
