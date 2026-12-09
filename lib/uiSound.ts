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
