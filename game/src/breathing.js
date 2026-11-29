// Lullock — the closing breathing cue.
// After the last ring settles, the room is almost dark and one soft
// circle breathes with the player: in for four slow seconds, out for
// six. Three breaths, then good night. Nothing to win, nothing to lose.

import { BREATH } from './config.js';

export function createBreathing() {
  return {
    active: false,
    time: 0, // seconds since the cue began
    cycle: 0, // breaths completed
    done: false,
    breathPlayed: -1, // which breath's sound already played
  };
}

export function startBreathing(breathing) {
  breathing.active = true;
  breathing.time = 0;
  breathing.cycle = 0;
  breathing.done = false;
  breathing.breathPlayed = -1;
}

export function totalBreathSeconds() {
  return BREATH.cycles * (BREATH.inhaleSeconds + BREATH.exhaleSeconds);
}

// Advance the cue; returns 'inhale' | 'exhale' | 'done' for the sound.
export function updateBreathing(breathing, dt) {
  if (!breathing.active || breathing.done) return 'done';
  breathing.time += dt;
  const per = BREATH.inhaleSeconds + BREATH.exhaleSeconds;
  breathing.cycle = Math.floor(breathing.time / per);
  if (breathing.time >= totalBreathSeconds()) {
    breathing.done = true;
    return 'done';
  }
  const inCycle = breathing.time % per;
  return inCycle < BREATH.inhaleSeconds ? 'inhale' : 'exhale';
}

// 0..1 through the current breath phase, and which phase it is.
export function breathPhase(breathing) {
  const per = BREATH.inhaleSeconds + BREATH.exhaleSeconds;
  const inCycle = breathing.time % per;
  if (inCycle < BREATH.inhaleSeconds) {
    return { kind: 'inhale', t: inCycle / BREATH.inhaleSeconds };
  }
  return {
    kind: 'exhale',
    t: (inCycle - BREATH.inhaleSeconds) / BREATH.exhaleSeconds,
  };
}

// The circle's radius right now: grows on the inhale, shrinks on the exhale.
export function breathRadius(breathing) {
  const { kind, t } = breathPhase(breathing);
  const smooth = t * t * (3 - 2 * t); // smoothstep, no sudden moves
  if (kind === 'inhale') {
    return BREATH.circleMin + (BREATH.circleMax - BREATH.circleMin) * smooth;
  }
  return BREATH.circleMax - (BREATH.circleMax - BREATH.circleMin) * smooth;
}
