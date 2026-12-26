import type { MBody } from '../physics';

// A ball striking a fixed polygon, worked out the way Unity's Box2D does it: at the very point it
// touches, with the bounce along the surface's normal and the friction that sets the ball turning.
// Matter only notices the hit once the ball is already inside, so off a slope it flew wrong.

interface Point {
  x: number;
  y: number;
}

export interface Motion extends Point {
  /** Velocity, px per step. */
  vx: number;
  vy: number;
  /** Turning, radians per step. */
  spin: number;
}

/** Steps along the ball's way when looking for the touch. */
const SWEEP = 40;

/** The polygon's nearest point to p: how far, and the direction from it to p. */
function nearest(poly: Point[], p: Point) {
  let best = { d: Infinity, nx: 0, ny: -1 };
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const k = Math.min(1, Math.max(0, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey)));
    const dx = p.x - a.x - k * ex;
    const dy = p.y - a.y - k * ey;
    const d = Math.hypot(dx, dy);
    if (d > 0 && d < best.d) best = { d, nx: dx / d, ny: dy / d };
  });
  return best;
}

/**
 * The ball after the hit. `from` is where it was before this step, with this step's velocity; if
 * it does not reach the polygon on its way, there is nothing to work out.
 */
export function bounceOff(from: Motion, radius: number, target: MBody, bounce: number, friction: number): Motion | undefined {
  for (let i = 0; i <= SWEEP; i++) {
    const t = i / SWEEP;
    const at = { x: from.x + from.vx * t, y: from.y + from.vy * t };
    const { d, nx, ny } = nearest(target.vertices as Point[], at);
    if (d > radius) continue;
    const into = from.vx * nx + from.vy * ny;
    if (into >= 0) return undefined;
    const push = -(1 + bounce) * into;
    // Along the surface: how fast the ball's rim slides over it. A disc stops sliding at a third.
    const slide = -from.vx * ny + from.vy * nx - from.spin * radius;
    const rub = Math.min(friction * push, Math.max(-friction * push, -slide / 3));
    return {
      x: at.x + nx * (radius - d),
      y: at.y + ny * (radius - d),
      vx: from.vx + push * nx - rub * ny,
      vy: from.vy + push * ny + rub * nx,
      spin: from.spin - (2 * rub) / radius,
    };
  }
  return undefined;
}
