// Lullock — the session: one slow rotating puzzle that dims you to sleep.
// Phases: play (turn the rings) → breath (three slow breaths) → done
// (good night). No score, no timer, no fail state, no fast action.

import {
  createAudio,
  ensureAudio,
  playBreath,
  playChime,
  setDimLevel,
  toggleMute,
} from './audio.js';
import {
  createBreathing,
  startBreathing,
  updateBreathing,
} from './breathing.js';
import { createInput, updateInput } from './input.js';
import { createRings, settledCount, turnRing, updateRing } from './rings.js';
import { createSky, drawScene } from './render.js';
import { applyShot, readShotParams } from './shots.js';

// The same seeded shuffle every session, so the sky is always the same
// calm sky. A shot's &seed= picks a different one.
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

function newWorld(seed) {
  const random = mulberry32(seed);
  return {
    seed,
    sky: createSky(seed),
    rings: createRings(random),
    selected: null,
    time: 0,
    audio: createAudio(),
    breathing: createBreathing(),
    state: { phase: 'play', settled: 0 },
  };
}

function start() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const { shot, seed } = readShotParams();

  // The live world, in a holder: a restart swaps the world, and the
  // input handlers read it through here, so no listener ever goes stale.
  const worldRef = { current: newWorld(seed) };
  if (shot !== 'start') applyShot(worldRef.current, shot);

  // What a ring settling does: chime, dim one step, quiet the pad, and
  // — on the third — hand the session to the breathing cue.
  function onRingSettled() {
    const world = worldRef.current;
    world.state.settled = settledCount(world.rings);
    playChime(world.audio, world.state.settled - 1);
    setDimLevel(world.audio, world.state.settled);
    if (world.state.settled >= 3) {
      world.state.phase = 'breath';
      startBreathing(world.breathing);
      playBreath(world.audio);
    }
  }

  const actions = {
    onGesture() {
      ensureAudio(worldRef.current.audio);
    },
    turnRing(ring, delta, dt = 1 / 60) {
      ensureAudio(worldRef.current.audio);
      turnRing(ring, delta, dt);
    },
    toggleMute() {
      ensureAudio(worldRef.current.audio);
      toggleMute(worldRef.current.audio);
    },
    restart() {
      worldRef.current = newWorld(worldRef.current.seed);
      input.dragging = null;
      input.keyRing = null;
      input.keys.clear();
    },
  };

  const input = createInput(canvas, () => worldRef.current, actions);

  // A frame: advance rings, the breathing cue, and the clock; then paint.
  let last = performance.now();
  function frame(now) {
    const world = worldRef.current;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    world.time += dt;

    if (world.state.phase === 'play') {
      for (const ring of world.rings) updateRing(ring, dt, onRingSettled);
      updateInput(input, dt, actions);
    } else if (world.state.phase === 'breath') {
      const phase = updateBreathing(world.breathing, dt);
      if (phase === 'inhale' && world.breathing.breathPlayed !== world.breathing.cycle) {
        world.breathing.breathPlayed = world.breathing.cycle;
        playBreath(world.audio);
      }
      if (world.breathing.done) world.state.phase = 'done';
    }

    drawScene(ctx, world);
    requestAnimationFrame(frame);
  }

  // A small debug hook for play-tests: the state, the rings, the phase.
  window.LULLOCK = {
    get world() {
      return worldRef.current;
    },
    get state() {
      return worldRef.current.state;
    },
    get rings() {
      return worldRef.current.rings;
    },
  };

  requestAnimationFrame(frame);
}

start();
