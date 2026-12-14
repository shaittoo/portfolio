"use client";

// Small UI sounds made with the Web Audio API, so there are no audio files to load.
// Browsers only allow sound after the visitor's first click or key press,
// so hover sounds start working once they have interacted with the page once.

const KEY = "sound";
export const SOUND_EVENT = "sound-change";

let ctx: AudioContext | null = null;

export function isSoundOn() {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundOn(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage can be blocked. The choice still applies until reload.
  }
  window.dispatchEvent(new CustomEvent(SOUND_EVENT, { detail: on }));
}

/** Creates the audio context. Call this inside a click or key handler. */
export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function blip(freqStart: number, freqEnd: number, duration: number, volume: number, type: OscillatorType) {
  if (!ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, t);
  osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

/** A soft, quiet tick for hovering. */
export function playHover() {
  blip(1800, 1400, 0.035, 0.015, "sine");
}

/** A short wooden "tock" for clicks. */
export function playClick() {
  blip(700, 260, 0.08, 0.07, "triangle");
}

// ---- Sticker sounds -------------------------------------------------------
// Made from filtered noise, so they sound like paper and adhesive, not beeps.

let noiseBuffer: AudioBuffer | null = null;
function noise(c: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  return src;
}

/** A crackly peel: noise through a rising band filter, with the level jittering like adhesive letting go. */
export function playPeel() {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const c = ctx;
  const t = c.currentTime + 0.01;
  const dur = 0.32;
  const src = noise(c);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 0.9;
  band.frequency.setValueAtTime(700, t);
  band.frequency.exponentialRampToValueAtTime(4200, t + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  for (let s = 0; s < dur; s += 0.012) {
    const level = 0.05 + Math.random() * 0.09 * (1 - s / dur);
    gain.gain.setValueAtTime(level, t + s);
  }
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
  src.connect(band).connect(gain).connect(c.destination);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.06);
}

/** A soft pat when a sticker is pressed back down. */
export function playStick() {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const c = ctx;
  const t = c.currentTime + 0.01;
  const src = noise(c);
  const low = c.createBiquadFilter();
  low.type = "lowpass";
  low.frequency.value = 900;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.18, t + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  src.connect(low).connect(gain).connect(c.destination);
  src.start(t, Math.random() * 0.5);
  src.stop(t + 0.12);
}

// ---- Hero scene sounds ----------------------------------------------------

/** One short burst of filtered noise, the building block for paper and sip sounds. */
function hiss(c: AudioContext, at: number, dur: number, from: number, to: number, level: number, q = 1) {
  const src = noise(c);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = q;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(to, at + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(level, at + dur * 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(band).connect(gain).connect(c.destination);
  src.start(at, Math.random() * 0.5);
  src.stop(at + dur + 0.02);
}

/** A sheet of paper being flipped open: a quick swish, then a crisp snap. */
export function playPaperFlip() {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const t = ctx.currentTime + 0.01;
  hiss(ctx, t, 0.16, 1200, 3800, 0.12, 0.7);
  hiss(ctx, t + 0.14, 0.12, 2600, 5200, 0.1, 0.8);
  hiss(ctx, t + 0.25, 0.05, 1800, 900, 0.16, 1.2);
}

/** A short "meow": a voice-like tone that rises then falls, shaped by a vowel filter. */
export function playMeow() {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const c = ctx;
  const t = c.currentTime + 0.01;
  const dur = 0.62;
  const osc = c.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(520, t);
  osc.frequency.exponentialRampToValueAtTime(880, t + 0.18);
  osc.frequency.exponentialRampToValueAtTime(620, t + dur);
  // A little wobble so it sounds alive.
  const lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 7;
  lfoGain.gain.value = 14;
  lfo.connect(lfoGain).connect(osc.frequency);
  // "ee" opening to "ow".
  const vowel = c.createBiquadFilter();
  vowel.type = "bandpass";
  vowel.Q.value = 4;
  vowel.frequency.setValueAtTime(2400, t);
  vowel.frequency.exponentialRampToValueAtTime(1100, t + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.14, t + 0.06);
  gain.gain.setValueAtTime(0.14, t + dur * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(vowel).connect(gain).connect(c.destination);
  osc.start(t);
  lfo.start(t);
  osc.stop(t + dur + 0.02);
  lfo.stop(t + dur + 0.02);
}

/**
 * A sip of hot coffee: a bubbly slurp (air pulled over the surface, so the level flutters),
 * then a soft swallow.
 */
export function playSip() {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const c = ctx;
  const t = c.currentTime + 0.01;
  const dur = 0.42;
  const src = noise(c);
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 1.8;
  band.frequency.setValueAtTime(1500, t);
  band.frequency.exponentialRampToValueAtTime(3400, t + dur);
  const high = c.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 700;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  // Quick random flutter, like liquid bubbling up with the air.
  for (let s = 0; s < dur; s += 0.018) {
    const swell = Math.sin((s / dur) * Math.PI);
    gain.gain.setValueAtTime(0.02 + Math.random() * 0.11 * swell, t + s);
  }
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.03);
  src.connect(high).connect(band).connect(gain).connect(c.destination);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.05);

  // The swallow: a low, short "gulp".
  const g0 = t + dur + 0.16;
  const osc = c.createOscillator();
  osc.type = "sine";
  osc.frequency.setValueAtTime(220, g0);
  osc.frequency.exponentialRampToValueAtTime(95, g0 + 0.11);
  const og = c.createGain();
  og.gain.setValueAtTime(0.0001, g0);
  og.gain.exponentialRampToValueAtTime(0.16, g0 + 0.015);
  og.gain.exponentialRampToValueAtTime(0.0001, g0 + 0.13);
  osc.connect(og).connect(c.destination);
  osc.start(g0);
  osc.stop(g0 + 0.15);
}

/**
 * Coffee pouring into a mug, starting after `delay` seconds. The tone rises as the mug
 * fills, the way a pour sounds higher near the top.
 */
export function playPour(delay = 0, dur = 1.4) {
  if (!isSoundOn() || !ctx || ctx.state === "closed") return;
  const c = ctx;
  const t = c.currentTime + 0.01 + delay;
  const src = noise(c);
  src.loop = true;
  const band = c.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = 3;
  band.frequency.setValueAtTime(500, t);
  band.frequency.exponentialRampToValueAtTime(1900, t + dur);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.07, t + 0.08);
  for (let s = 0.08; s < dur - 0.15; s += 0.03) gain.gain.setValueAtTime(0.055 + Math.random() * 0.04, t + s);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(band).connect(gain).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}
