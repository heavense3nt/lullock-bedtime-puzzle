// Lullock — shared constants for the whole session.
// One slow night: three rings turn around the moon, the room dims a
// little with every ring that settles, and the session ends on slow breaths.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The moon the rings turn around.
export const MOON = { x: 640, y: 330, r: 74 };

// One ring per entry: radius, how many firefly dots it carries, the
// angular offset of its first dot, and the soft colour of its glow.
export const RING_DEFS = [
  { radius: 150, dots: 3, offset: 0.9, color: '#ffd9a0' },
  { radius: 208, dots: 4, offset: 2.4, color: '#a8d8ff' },
  { radius: 266, dots: 5, offset: 4.1, color: '#ffc4d6' },
];

// The moonbeam the dots must meet: straight up from the moon.
export const BEAM_ANGLE = -Math.PI / 2;

// A ring counts as settled when every dot sits this close to the beam.
export const ALIGN_TOLERANCE = 0.07; // radians, about 4 degrees

// Gentle pace, enforced: nothing in the game may turn faster than this.
export const MAX_TURN_SPEED = 0.5; // radians per second
export const KEY_TURN_SPEED = 0.35; // radians per second

// How the room dims and quiets as rings settle: one step per locked ring.
// overlayAlpha darkens the canvas, lampGlow fades the lamp, musicGain
// scales the pad volume. The last step leaves the room almost dark.
export const DIM_STEPS = [
  { overlayAlpha: 0.0, lampGlow: 1.0, musicGain: 1.0 },
  { overlayAlpha: 0.2, lampGlow: 0.66, musicGain: 0.75 },
  { overlayAlpha: 0.4, lampGlow: 0.38, musicGain: 0.5 },
  { overlayAlpha: 0.6, lampGlow: 0.14, musicGain: 0.28 },
];

// The closing breathing cue: three slow breaths, then good night.
export const BREATH = {
  inhaleSeconds: 4,
  exhaleSeconds: 6,
  cycles: 3,
  circleMin: 56,
  circleMax: 150,
};

// Night palette: low contrast on purpose, readable even at full dim.
export const PALETTE = {
  skyTop: '#1b2340',
  skyBottom: '#0d1126',
  star: '#e8ecff',
  moon: '#f6ead0',
  moonGlow: '#f6ead0',
  ringLine: '#8b93b8',
  beam: '#ffe9b8',
  cat: '#0a0d1d',
  sill: '#2a2f4d',
  lamp: '#ffcf8a',
  text: '#dfe4f5',
  textDim: '#9aa3c2',
};

export const STAR_COUNT = 110;
