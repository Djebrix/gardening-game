// Petalbrook Garden — sound.
// One job: every sound the game makes, synthesized live with WebAudio, so
// the game ships no audio files and plays the same offline. Nothing here
// touches the canvas or the state; main.js calls these on game events.

let audioContext = null;
let muted = false;

/** The shared AudioContext, created on the first user gesture that needs sound. */
export function ensureAudio() {
  if (audioContext) return audioContext;
  const Ctor = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctor) return null;
  audioContext = new Ctor();
  return audioContext;
}

/** Is the game currently muted? */
export function isMuted() {
  return muted;
}

/** Flip the mute; returns the new state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/**
 * One short synthesized note: an oscillator that slides from `fromHz` to
 * `toHz` over `seconds`, through a gain envelope that fades out. All the
 * game's sounds are built from this one helper.
 */
function blip(fromHz, toHz, seconds, type, volume, delay = 0) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(fromHz, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, toHz), start + seconds);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

/** A soft thud as a seed goes into the soil. */
export function playPlant() {
  blip(220, 90, 0.16, 'sine', 0.22);
  blip(440, 330, 0.1, 'triangle', 0.1, 0.05);
}

/** Falling droplets as the can waters a plot. */
export function playWater() {
  blip(900, 300, 0.22, 'sine', 0.14);
  blip(1200, 500, 0.18, 'sine', 0.1, 0.09);
  blip(700, 260, 0.2, 'sine', 0.1, 0.18);
}

/** A bright little arpeggio when a ripe crop is picked. */
export function playHarvest() {
  blip(523, 523, 0.12, 'triangle', 0.18);
  blip(659, 659, 0.12, 'triangle', 0.18, 0.08);
  blip(784, 784, 0.2, 'triangle', 0.2, 0.16);
}

/** Two coin chimes when a harvest sells. */
export function playCoin() {
  blip(988, 988, 0.1, 'sine', 0.14);
  blip(1319, 1319, 0.16, 'sine', 0.14, 0.07);
}

/** A low wooden knock when an action cannot happen. */
export function playError() {
  blip(160, 110, 0.14, 'square', 0.08);
}

/** The morning chime as a new day begins. */
export function playDaybreak() {
  blip(392, 392, 0.14, 'sine', 0.14);
  blip(523, 523, 0.14, 'sine', 0.14, 0.12);
  blip(659, 659, 0.26, 'sine', 0.16, 0.24);
}
