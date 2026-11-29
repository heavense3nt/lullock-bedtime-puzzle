// Lullock — input: mouse and keyboard, both slow on purpose.
// Drag a ring to turn it; or click a ring to select it and nudge it
// with the arrow keys. R starts over, M mutes. A click on the good-night
// screen starts a new session. Nothing here is fast.

import { KEY_TURN_SPEED, MOON } from './config.js';
import { ringAtPoint, turnRing } from './rings.js';

// Angle of a canvas point around the moon.
function pointerAngle(x, y) {
  return Math.atan2(y - MOON.y, x - MOON.x);
}

export function createInput(canvas, getWorld, actions) {
  const input = {
    dragging: null, // the ring being dragged, or null
    lastAngle: 0,
    keys: new Set(),
  };

  function canvasPoint(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    actions.onGesture();
    const p = canvasPoint(e);
    const world = getWorld();
    if (world.state.phase === 'done') {
      actions.restart();
      return;
    }
    if (world.state.phase !== 'play') return;
    const ring = ringAtPoint(world.rings, p.x, p.y, MOON.x, MOON.y);
    if (ring && !ring.locked) {
      input.dragging = ring;
      input.lastAngle = pointerAngle(p.x, p.y);
      world.selected = ring.index;
      canvas.setPointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!input.dragging) return;
    const p = canvasPoint(e);
    const a = pointerAngle(p.x, p.y);
    let delta = a - input.lastAngle;
    // Take the short way around the circle.
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    input.lastAngle = a;
    actions.turnRing(input.dragging, delta);
  });

  function endDrag() {
    input.dragging = null;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    actions.onGesture();
    if (e.key === 'm' || e.key === 'M') {
      actions.toggleMute();
      return;
    }
    if (e.key === 'r' || e.key === 'R') {
      actions.restart();
      return;
    }
    if (getWorld().state.phase !== 'play') return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      input.keys.add(e.key);
      // Arrow keys turn the selected ring; with none selected, the
      // outermost unlocked ring turns.
      const live = getWorld();
      const ring = live.selected != null
        ? live.rings[live.selected]
        : [...live.rings].reverse().find((r) => !r.locked);
      if (ring && !ring.locked) {
        live.selected = ring.index;
        input.keyRing = ring;
      }
    }
    if (e.key >= '1' && e.key <= '3') {
      const live = getWorld();
      const ring = live.rings[Number(e.key) - 1];
      if (ring && !ring.locked) live.selected = ring.index;
    }
  });

  window.addEventListener('keyup', (e) => {
    input.keys.delete(e.key);
    if (input.keys.size === 0) input.keyRing = null;
  });

  return input;
}

// Held arrow keys turn their ring a little each frame — slowly.
export function updateInput(input, dt, actions) {
  if (!input.keyRing || input.keys.size === 0) return;
  const dir = input.keys.has('ArrowRight') ? 1 : -1;
  actions.turnRing(input.keyRing, dir * KEY_TURN_SPEED * dt, dt);
}
