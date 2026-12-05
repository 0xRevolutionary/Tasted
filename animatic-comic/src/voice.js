import { CAST } from "./villagers.js";

let ctx = null;
let master = null;
let enabled = false;

function ensureContext() {
  if (!ctx) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume();
}

export function setVoiceEnabled(value) {
  enabled = value;
  if (enabled) ensureContext();
}

export function isVoiceEnabled() {
  return enabled;
}

/* ------------------------------------------------------------------ */
/* Animalese-style placeholder                                         */
/* ------------------------------------------------------------------ */
// Rough vowel formants give each letter its own colour; consonants are
// shorter and noisier. Each speaker has a base pitch from the cast sheet.
const VOWELS = { a: [730, 1090], e: [530, 1840], i: [300, 2200], o: [570, 840], u: [440, 1020], y: [300, 2200] };
const BASE_HZ = 260;

/**
 * One syllable blip per visible character. Replace the body with the real
 * Animalese samples later; the typewriter already calls it per character.
 */
export function playAnimalese(char, speaker) {
  if (!enabled) return;
  ensureContext();
  if (!ctx || !/[a-z0-9]/i.test(char)) return;

  const lower = char.toLowerCase();
  const pitch = (CAST[speaker]?.pitch ?? 1) * BASE_HZ * (1 + (Math.random() - 0.5) * 0.08);
  const vowel = VOWELS[lower];
  const t = ctx.currentTime;
  const dur = vowel ? 0.075 : 0.05;

  const osc = ctx.createOscillator();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(pitch * (vowel ? 1.08 : 1), t);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.92, t + dur);

  const formant = (vowel || [400 + (lower.charCodeAt(0) % 10) * 140, 1500])[0];
  const f1 = ctx.createBiquadFilter();
  f1.type = "bandpass";
  f1.frequency.value = formant;
  f1.Q.value = 4;
  const f2 = ctx.createBiquadFilter();
  f2.type = "bandpass";
  f2.frequency.value = (vowel || [0, 1700 + (lower.charCodeAt(0) % 7) * 120])[1];
  f2.Q.value = 6;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vowel ? 0.5 : 0.28, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  osc.connect(f1);
  osc.connect(f2);
  f1.connect(gain);
  f2.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/* ------------------------------------------------------------------ */
/* Comic sound effects (synthesized, no samples)                       */
/* ------------------------------------------------------------------ */
function noiseBuffer(seconds) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function tone(freq, { type = "sine", start = 0, dur = 0.15, vol = 0.2, to } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise({ start = 0, dur = 0.4, from = 600, to = 3000, vol = 0.25, q = 0.8 } = {}) {
  const t = ctx.currentTime + start;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur + 0.05);
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t);
  src.stop(t + dur + 0.05);
}

const SFX = {
  page: () => {
    noise({ dur: 0.5, from: 500, to: 4200, vol: 0.22, q: 0.6 });
    noise({ start: 0.32, dur: 0.18, from: 2600, to: 900, vol: 0.12, q: 1.2 });
  },
  pop: () => tone(520, { to: 880, dur: 0.09, vol: 0.12, type: "triangle" }),
  panel: () => noise({ dur: 0.16, from: 1800, to: 5200, vol: 0.06, q: 1.4 }),
  ping: () => {
    tone(1320, { dur: 0.35, vol: 0.16 });
    tone(1760, { start: 0.09, dur: 0.45, vol: 0.12 });
  },
  thud: () => {
    tone(140, { to: 50, dur: 0.35, vol: 0.4 });
    noise({ dur: 0.12, from: 300, to: 120, vol: 0.2 });
  },
  sad: () => {
    tone(392, { dur: 0.4, vol: 0.12, type: "triangle" });
    tone(370, { start: 0.38, dur: 0.4, vol: 0.12, type: "triangle" });
    tone(349, { start: 0.76, dur: 0.4, vol: 0.12, type: "triangle" });
    tone(330, { start: 1.14, dur: 0.9, vol: 0.12, type: "triangle" });
  },
  tada: () => {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { start: i * 0.09, dur: 0.35, vol: 0.12, type: "triangle" }));
  },
  whoosh: () => noise({ dur: 0.35, from: 300, to: 2400, vol: 0.14, q: 0.7 }),
  tap: () => tone(900, { to: 600, dur: 0.06, vol: 0.18, type: "square" }),
};

export function playSfx(name) {
  if (!enabled) return;
  ensureContext();
  if (!ctx) return;
  SFX[name]?.();
}
