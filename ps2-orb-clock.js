// The seven orbs of the PlayStation 2's system clock, on a canvas.
// No dependencies. MIT License, (c) 2026 Christian Giangreco.
//
//   import { orbClock } from "./ps2-orb-clock.js";
//   orbClock(document.querySelector("canvas"));
//
// The numbers were measured from a recording of a console. The orbs circle
// one ring at 21, 22, 23... 27 laps a minute, so all seven meet at :00, drift
// apart, and line up by themselves into six groups at :10, five at :12, four
// at :15, three at :20 and two at :30, then back again. Meanwhile the ring
// turns over and over about a slanted axis, seen a little in perspective.

const ORBS = 7,
  SLOWEST = 21, // laps a minute; each further orb does one more
  TURN = -1.8133, // how fast the ring turns over, radians a second
  SLANT = 0.676, // the slant of the axis it turns about, radians
  DEPTH = 0.113, // strength of the perspective
  TAIL = 1.1, // how long a tail lingers, seconds
  STEPS = 11, // steps in which a tail fades
  POINTS = 6; // points along each step

// Sizes, as parts of the ring's radius.
const ORB_SIZE = 0.38,
  TAIL_WIDTH = 0.032;

const ORB_GLOW = [
  [0, "#ffffff"],
  [0.2, "#f2fdff"],
  [0.32, "#8fdcffc8"],
  [0.55, "#3a9cff55"],
  [0.8, "#1f6bff18"],
  [1, "#1a5cff00"],
];
// A tail is stroked three times, adding up to a bloom: width, strength, colour.
const TAIL_GLOW = [
  [7, 0.13, "40,110,255"],
  [3.4, 0.28, "70,155,255"],
  [1.5, 1, "135,205,255"],
];

// Where orb `i` (0 to 6) is at `ms` (milliseconds since 1970): x and y from
// the middle of the ring, whose radius is 1 (y points down), and z, how near
// it is, from -1 to 1. It depends on the time alone.
export function orbAt(i, ms) {
  const s = ms / 1000,
    lap = (2 * Math.PI * (SLOWEST + i) * (s % 60)) / 60,
    turn = (TURN * s) % (2 * Math.PI),
    x = Math.cos(lap),
    y = Math.sin(lap) * Math.cos(turn),
    z = Math.sin(lap) * Math.sin(turn),
    near = 1 / (1 - DEPTH * z),
    c = Math.cos(SLANT),
    d = Math.sin(SLANT);
  return [near * (x * c - y * d), near * (x * d + y * c), z];
}

// Draws the clock as it is at `ms` onto a 2D context, its middle at `x`, `y`
// and its ring `radius` pixels in radius. Use it to put the clock into a
// canvas of your own.
export function drawOrbClock(ctx, x, y, radius, ms) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter"; // light adds up
  ctx.lineJoin = "round";
  ctx.lineCap = "butt";
  for (let i = 0; i < ORBS; i++) {
    // Point `k` of the tail is where the orb was that much earlier.
    const point = (k) => {
      const [px, py] = orbAt(i, ms - (1000 * TAIL * k) / (STEPS * POINTS));
      return [x + radius * px, y + radius * py];
    };
    for (let n = 0; n < STEPS; n++) {
      const fade = 1 - (n + 0.5) / STEPS;
      ctx.beginPath();
      for (let k = 0; k <= POINTS; k++) ctx.lineTo(...point(n * POINTS + k));
      for (const [width, strength, color] of TAIL_GLOW) {
        ctx.strokeStyle = `rgba(${color},${0.4 * strength * fade ** 1.5})`;
        ctx.lineWidth = radius * TAIL_WIDTH * width * (0.5 + 0.5 * fade);
        ctx.stroke();
      }
    }
  }
  const r = radius * ORB_SIZE;
  for (let i = 0; i < ORBS; i++) {
    const [px, py] = orbAt(i, ms),
      ox = x + radius * px,
      oy = y + radius * py,
      glow = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
    for (const [at, color] of ORB_GLOW) glow.addColorStop(at, color);
    ctx.fillStyle = glow;
    ctx.fillRect(ox - r, oy - r, 2 * r, 2 * r);
  }
  ctx.restore();
}

// Runs the clock on a canvas, which keeps whatever size CSS gives it.
//   radius  the ring's radius, as a part of the canvas's shorter side
//   now     returns the time to show, in milliseconds since 1970
// Returns a function that stops it.
export function orbClock(canvas, { radius = 0.22, now = Date.now } = {}) {
  const ctx = canvas.getContext("2d");
  let frame;
  const draw = () => {
    frame = requestAnimationFrame(draw);
    const scale = window.devicePixelRatio || 1,
      w = Math.round(canvas.clientWidth * scale),
      h = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    drawOrbClock(ctx, w / 2, h / 2, radius * Math.min(w, h), +now());
  };
  draw();
  return () => cancelAnimationFrame(frame);
}
