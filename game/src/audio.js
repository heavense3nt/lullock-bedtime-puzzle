// Lullock — sound, all procedural, no audio files.
// A soft pad hums underneath the whole session; a gentle chime marks a
// ring settling; the pad quiets a little with every ring, so the session
// ends almost silent. Nothing here ever startles: slow attacks, soft
// releases, low volume throughout.

import { DIM_STEPS } from './config.js';

// A tiny deterministic random, so the pad's slow drift is steady.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createAudio() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    padNodes: [],
    muted: false,
    baseGain: 0.16,
    random: mulberry32(20261129),
  };
}

// Start the audio on the player's first gesture (browsers block
// autoplay). Safe to call repeatedly; it only starts once.
export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  audio.ctx = ctx;
  audio.master = ctx.createGain();
  audio.master.gain.value = audio.muted ? 0 : 1;
  audio.master.connect(ctx.destination);
  startPad(audio);
}

// The pad: two low triangles a fifth apart, through a soft lowpass,
// breathing almost imperceptibly on a slow LFO.
function startPad(audio) {
  const ctx = audio.ctx;
  audio.padGain = ctx.createGain();
  audio.padGain.gain.value = audio.baseGain;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 620;
  filter.Q.value = 0.4;
  audio.padGain.connect(filter);
  filter.connect(audio.master);

  const notes = [110.0, 164.81, 220.0]; // A2, E3, A3 — a calm open fifth
  for (const freq of notes) {
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = (audio.random() - 0.5) * 6;
    const g = ctx.createGain();
    g.gain.value = freq === 110 ? 0.5 : 0.3;
    osc.connect(g);
    g.connect(audio.padGain);
    osc.start();
    audio.padNodes.push(osc);
  }

  // Slow swell: the pad breathes on its own, 12 seconds a cycle.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 1 / 12;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = audio.baseGain * 0.25;
  lfo.connect(lfoGain);
  lfoGain.connect(audio.padGain.gain);
  lfo.start();
  audio.padNodes.push(lfo);
}

// Quiet the pad to the level of a dim step, over two slow seconds.
export function setDimLevel(audio, stepIndex) {
  if (!audio.ctx || !audio.padGain) return;
  const target = audio.baseGain * DIM_STEPS[stepIndex].musicGain;
  audio.padGain.gain.cancelScheduledValues(audio.ctx.currentTime);
  audio.padGain.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.7);
}

// A soft chime when a ring settles: a sine and its fifth, long decay.
export function playChime(audio, stepIndex) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const base = [523.25, 659.25, 783.99][stepIndex] || 523.25;
  for (const [freq, vol] of [[base, 0.22], [base * 1.5, 0.1]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(t);
    osc.stop(t + 3);
  }
}

// A faint breath of air for the closing cue, barely there.
export function playBreath(audio) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 480;
  filter.Q.value = 0.6;
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.9);
  g.gain.linearRampToValueAtTime(0, t + 2);
  src.connect(filter);
  filter.connect(g);
  g.connect(audio.master);
  src.start(t);
  src.stop(t + 2.1);
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) {
    audio.master.gain.setTargetAtTime(audio.muted ? 0 : 1, audio.ctx.currentTime, 0.1);
  }
  return audio.muted;
}
