// Lullock — the rings: one slow rotating puzzle.
// Each ring carries a few firefly dots, the first of them bright: the
// guide dot. The player turns the ring until the guide dot meets the
// moonbeam above the moon; then the ring settles, locks, and the room
// dims a little. No score, no timer, no fail state.

import {
  ALIGN_TOLERANCE,
  BEAM_ANGLE,
  MAX_TURN_SPEED,
  RING_DEFS,
} from './config.js';

const TAU = Math.PI * 2;

// Wrap an angle into [-PI, PI).
function wrapAngle(a) {
  let v = a % TAU;
  if (v >= Math.PI) v -= TAU;
  if (v < -Math.PI) v += TAU;
  return v;
}

// A ring's dots, spaced evenly from its offset angle.
export function dotAngles(ring) {
  const def = RING_DEFS[ring.index];
  const out = [];
  for (let i = 0; i < def.dots; i++) {
    out.push(wrapAngle(ring.angle + def.offset + (i * TAU) / def.dots));
  }
  return out;
}

// Is this ring aligned — its bright guide dot (the first dot) on the moonbeam?
// The other dots are fireflies riding along; only the guide dot must meet the beam.
export function isAligned(ring) {
  return Math.abs(wrapAngle(dotAngles(ring)[0] - BEAM_ANGLE)) < ALIGN_TOLERANCE;
}

// Fresh rings: angles start wherever the seed puts them, never aligned.
export function createRings(random) {
  return RING_DEFS.map((def, index) => {
    let angle = random() * TAU;
    // Keep the start clearly unaligned so the first turn is the player's.
    while (Math.abs(wrapAngle(angle + def.offset - BEAM_ANGLE)) < 0.5) {
      angle = random() * TAU;
    }
    return { index, angle, locked: false, settling: 0, targetSpeed: 0 };
  });
}

// Turn a ring by a delta angle. Speed is capped so the motion stays
// slow and gentle; a locked ring does not move at all.
export function turnRing(ring, deltaAngle, dt) {
  if (ring.locked) return;
  const maxStep = MAX_TURN_SPEED * dt;
  const step = Math.max(-maxStep, Math.min(maxStep, deltaAngle));
  ring.angle = wrapAngle(ring.angle + step);
}

// Ease a newly aligned ring onto the beam, then lock it for good.
export function updateRing(ring, dt, onSettled) {
  if (ring.locked) return;
  if (ring.settling > 0) {
    ring.settling += dt;
    const t = Math.min(1, ring.settling / 0.9);
    const ease = 1 - (1 - t) * (1 - t);
    const target = wrapAngle(BEAM_ANGLE - RING_DEFS[ring.index].offset);
    ring.angle = wrapAngle(ring.angle + wrapAngle(target - ring.angle) * ease * 0.25);
    if (t >= 1) {
      ring.locked = true;
      ring.settling = 0;
      ring.angle = wrapAngle(BEAM_ANGLE - RING_DEFS[ring.index].offset);
      onSettled(ring.index);
    }
    return;
  }
  if (isAligned(ring)) ring.settling = dt;
}

// How many rings have settled so far.
export function settledCount(rings) {
  return rings.filter((r) => r.locked).length;
}

// The ring under a point, if any (within the ring's band).
export function ringAtPoint(rings, x, y, cx, cy) {
  const dx = x - cx;
  const dy = y - cy;
  const d = Math.sqrt(dx * dx + dy * dy);
  for (const ring of rings) {
    const r = RING_DEFS[ring.index].radius;
    if (Math.abs(d - r) < 26) return ring;
  }
  return null;
}
