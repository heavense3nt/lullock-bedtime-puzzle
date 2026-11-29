// Lullock — deterministic shots for screenshots and testing.
// ?shot=start  — the session as it opens: rings unaligned, room bright.
// ?shot=play   — one ring settled, the first star lit, a little dimmer.
// ?shot=dimmed — two rings settled, the room clearly dimmed.
// ?shot=breath — all three settled, the breathing cue mid-inhale.
// &seed=N picks the star field. Without a shot, the game opens fresh.

import { BEAM_ANGLE, RING_DEFS } from './config.js';

export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get('shot') || 'start',
    seed: Number(params.get('seed') || '1'),
  };
}

// Put the world into a shot's state. Angles are exact, so the picture
// is the same every time the shot is taken.
export function applyShot(world, shot) {
  const rings = world.rings;
  const settled = shot === 'play' ? 1 : shot === 'dimmed' ? 2 : shot === 'breath' ? 3 : 0;
  rings.forEach((ring, i) => {
    if (i < settled) {
      // Guide dot exactly on the beam, ring locked.
      ring.angle = BEAM_ANGLE - RING_DEFS[i].offset;
      ring.locked = true;
      ring.settling = 0;
    } else {
      // Clearly unaligned, guide dot far from the beam.
      ring.angle = BEAM_ANGLE - RING_DEFS[i].offset + 1.9 + i * 0.4;
      ring.locked = false;
      ring.settling = 0;
    }
  });
  world.state.settled = settled;
  world.state.phase = shot === 'breath' ? 'breath' : 'play';
  if (shot === 'breath') {
    world.breathing.active = true;
    world.breathing.time = 2.0; // mid-inhale: the circle half grown
    world.breathing.cycle = 0;
    world.breathing.done = false;
  }
}
