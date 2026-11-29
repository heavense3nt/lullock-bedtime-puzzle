// Lullock — drawing: one quiet night, painted fresh every frame.
// The scene is a window at night: stars, a crescent moon, three rings
// turning around it, a sleeping cat on the sill, a small lamp. As rings
// settle the room dims, so the palette stays low-contrast and readable
// even at the darkest step.

import {
  BEAM_ANGLE,
  CANVAS_H,
  CANVAS_W,
  DIM_STEPS,
  MOON,
  PALETTE,
  RING_DEFS,
  STAR_COUNT,
} from './config.js';
import { breathPhase, breathRadius } from './breathing.js';
import { dotAngles } from './rings.js';

// Seeded stars, so every session opens on the same calm sky.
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

export function createSky(seed) {
  const random = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: random() * CANVAS_W,
      y: random() * 560,
      r: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
      speed: 0.25 + random() * 0.4,
    });
  }
  return { stars };
}

function drawSky(ctx, sky, time, dim) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Stars twinkle slowly; none blinks, nothing flashes.
  for (const s of sky.stars) {
    const tw = 0.45 + 0.35 * Math.sin(time * s.speed + s.phase);
    ctx.globalAlpha = tw * (1 - dim * 0.5);
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, dim) {
  const { x, y, r } = MOON;
  // Soft halo.
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 2.4);
  halo.addColorStop(0, 'rgba(246, 234, 208, 0.20)');
  halo.addColorStop(1, 'rgba(246, 234, 208, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Crescent: a full disc with a bite taken out of it.
  ctx.fillStyle = PALETTE.moon;
  ctx.globalAlpha = 1 - dim * 0.25;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skyBottom;
  ctx.beginPath();
  ctx.arc(x + r * 0.52, y - r * 0.22, r * 0.92, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBeam(ctx, dim) {
  // The moonbeam: a soft column of light the guide dots must meet.
  const { x, y, r } = MOON;
  const top = y - r - 300;
  const g = ctx.createLinearGradient(0, top, 0, y - r);
  g.addColorStop(0, 'rgba(255, 233, 184, 0)');
  g.addColorStop(1, `rgba(255, 233, 184, ${0.34 * (1 - dim * 0.5)})`);
  ctx.fillStyle = g;
  ctx.fillRect(x - 7, top, 14, 300);
}

function drawRings(ctx, rings, selected, time) {
  for (const ring of rings) {
    const def = RING_DEFS[ring.index];
    const { x, y } = MOON;

    // The ring itself: a faint circle, a touch brighter when selected.
    ctx.strokeStyle = PALETTE.ringLine;
    ctx.globalAlpha = ring.locked ? 0.55 : 0.35;
    if (selected === ring.index && !ring.locked) ctx.globalAlpha = 0.7;
    ctx.lineWidth = selected === ring.index && !ring.locked ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(x, y, def.radius, 0, Math.PI * 2);
    ctx.stroke();

    // The dots: small fireflies riding the ring. The first is the guide
    // dot — bigger and brighter, the one that must meet the beam.
    const angles = dotAngles(ring);
    angles.forEach((a, i) => {
      const px = x + Math.cos(a) * def.radius;
      const py = y + Math.sin(a) * def.radius;
      const guide = i === 0;
      const pulse = guide ? 0.75 + 0.25 * Math.sin(time * 1.4) : 0.8;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(px, py, guide ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
      if (guide) {
        ctx.globalAlpha = 0.25 * pulse;
        ctx.beginPath();
        ctx.arc(px, py, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // A settled ring wears a small star above the moon.
    if (ring.locked) {
      drawSmallStar(ctx, x, y - def.radius - 26, 10, def.color);
    }
    ctx.globalAlpha = 1;
  }
}

function drawSmallStar(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.42;
    const px = x + Math.cos(a) * rr;
    const py = y + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawCat(ctx) {
  // A cat asleep on the windowsill: body, head, ears, tail — one silhouette.
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.ellipse(180, 668, 86, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(258, 648, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(238, 630);
  ctx.lineTo(244, 606);
  ctx.lineTo(256, 626);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(264, 626);
  ctx.lineTo(274, 604);
  ctx.lineTo(280, 630);
  ctx.closePath();
  ctx.fill();
  // Tail curled around the body.
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(100, 672);
  ctx.quadraticCurveTo(70, 690, 96, 700);
  ctx.stroke();
}

function drawLamp(ctx, dim) {
  // A small lamp on the right; its glow fades as the room dims.
  const glow = DIM_STEPS[dim].lampGlow;
  const x = 1120;
  const y = 640;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 90);
  g.addColorStop(0, `rgba(255, 207, 138, ${0.35 * glow})`);
  g.addColorStop(1, 'rgba(255, 207, 138, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.lamp;
  ctx.globalAlpha = 0.35 + 0.65 * glow;
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#3a4066';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + 10);
  ctx.lineTo(x, y + 52);
  ctx.stroke();
}

function drawSill(ctx) {
  ctx.fillStyle = PALETTE.sill;
  ctx.fillRect(0, 688, CANVAS_W, 32);
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  ctx.fillRect(0, 688, CANVAS_W, 2);
}

function drawHud(ctx, state) {
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.globalAlpha = state.phase === 'play' ? 0.85 : 0;
  ctx.font = '28px Georgia, "Times New Roman", serif';
  ctx.fillText('Lullock', 36, 52);
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('turn the rings, slowly — guide each bright dot to the moonbeam', 36, 80);

  // Three small stars: one lights for each ring that settles.
  for (let i = 0; i < 3; i++) {
    const sx = 44 + i * 30;
    const sy = 116;
    if (i < state.settled) {
      drawSmallStar(ctx, sx, sy, 9, '#ffd9a0');
    } else {
      ctx.strokeStyle = PALETTE.textDim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // The hint, fading away as the session deepens.
  ctx.globalAlpha = state.phase === 'play' ? Math.max(0, 0.7 - state.settled * 0.25) : 0;
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '15px Georgia, "Times New Roman", serif';
  ctx.fillText('drag a ring · or click it, then use the arrow keys · M mute · R start over', 36, CANVAS_H - 24);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
}

function drawBreathing(ctx, breathing, time) {
  // Near-dark room, one soft circle breathing with the player.
  ctx.fillStyle = 'rgba(8, 10, 26, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const r = breathRadius(breathing);
  const { kind } = breathPhase(breathing);
  const cx = CANVAS_W / 2;
  const cy = CANVAS_H / 2 - 30;

  const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 1.5);
  g.addColorStop(0, 'rgba(168, 216, 255, 0.16)');
  g.addColorStop(1, 'rgba(168, 216, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(223, 228, 245, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = PALETTE.text;
  ctx.font = '30px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(kind === 'inhale' ? 'breathe in…' : 'breathe out…', cx, cy + 8);
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText(
    `breath ${Math.min(breathing.cycle + 1, 3)} of 3`,
    cx,
    cy + r + 44,
  );
}

function drawGoodNight(ctx) {
  ctx.fillStyle = 'rgba(8, 10, 26, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Good night.', CANVAS_W / 2, CANVAS_H / 2 - 20);
  ctx.font = '18px Georgia, "Times New Roman", serif';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('sleep well — press R, or click, to drift again', CANVAS_W / 2, CANVAS_H / 2 + 24);
}

// The whole scene, in order: sky, beam, moon, rings, cat, lamp, sill,
// the dimming veil, then the phase text.
export function drawScene(ctx, world) {
  const { sky, rings, selected, time, state, breathing } = world;
  const dim = DIM_STEPS[state.settled].overlayAlpha;

  drawSky(ctx, sky, time, dim);
  drawBeam(ctx, dim);
  drawMoon(ctx, dim);
  drawRings(ctx, rings, selected, time);
  drawCat(ctx);
  drawLamp(ctx, state.settled);
  drawSill(ctx);

  // The dimming veil: the room itself getting darker, step by step.
  if (dim > 0) {
    ctx.fillStyle = `rgba(6, 8, 20, ${dim})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }

  if (state.phase === 'breath' || state.phase === 'done') {
    if (state.phase === 'breath') drawBreathing(ctx, breathing, time);
    else drawGoodNight(ctx);
  } else {
    drawHud(ctx, state);
  }
}
