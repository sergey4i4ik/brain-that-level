import Phaser from 'phaser';
import { PX_PER_UNIT } from './world';

// Level physics run on Matter (rigid bodies with mass, friction and rotation, much like Unity's
// Box2D-based 2D physics). Matter 0.20 steps at a fixed 60 Hz; velocities are in px per step
// (1/60 s), gravity in units of 0.001 px/ms².

interface MatterQuery {
  /** Every body the given one overlaps, and how deep (px). */
  collides(body: MatterJS.BodyType, bodies: MatterJS.BodyType[]): { depth: number }[];
}

// The bundled matter-js library (present at runtime, missing from Phaser's typings).
const lib = (Phaser.Physics.Matter as unknown as {
  Matter: { Body: typeof MatterJS.Body; Bodies: typeof MatterJS.Bodies; Vertices: typeof MatterJS.Vertices; Query: typeof MatterJS.Query & MatterQuery };
}).Matter;
export const { Body, Bodies, Vertices, Query } = lib;
export type MBody = MatterJS.BodyType;

const STEPS_PER_S = 60;

/** Physics2DSettings gravity: 9.81 units/s². */
export const GRAVITY = 9.81;
/** Matter's gravity.y for GRAVITY (Matter's gravity scale is 0.001 px/ms²). */
export const MATTER_GRAVITY_Y = (GRAVITY * PX_PER_UNIT) / 1000;

/** Units/s to Matter velocity (px per step). */
export const mv = (unitsPerSecond: number) => (unitsPerSecond * PX_PER_UNIT) / STEPS_PER_S;
/** Matter velocity (px per step) to units/s. */
export const unitsPerSecond = (v: number) => (v * STEPS_PER_S) / PX_PER_UNIT;

/** Unity's default PhysicsMaterial2D: friction 0.4, no bounce. */
export const DEFAULT_MATERIAL = { friction: 0.4, frictionStatic: 0.5, restitution: 0, frictionAir: 0 };

/** A static box (px, centre and size), like a BoxCollider2D on a scenery piece. */
export function staticRect(scene: Phaser.Scene, x: number, y: number, w: number, h: number, label = 'solid'): MBody {
  return scene.matter.add.rectangle(x, y, w, h, { isStatic: true, label, ...DEFAULT_MATERIAL });
}

/** A static polygon with its corners at these screen points (a PolygonCollider2D). */
export function staticPolygon(scene: Phaser.Scene, points: { x: number; y: number }[], label = 'solid'): MBody {
  // Matter centres a polygon on its centroid; placing it there keeps the corners where given.
  const c = Vertices.centre(points as MatterJS.Vector[]);
  const body = Bodies.fromVertices(c.x, c.y, [points as MatterJS.Vector[]], { isStatic: true, label, ...DEFAULT_MATERIAL });
  scene.matter.world.add(body);
  return body;
}

/** Axis-aligned bounds of a body, as a rectangle. */
export function boundsOf(body: MBody) {
  const b = body.bounds;
  return new Phaser.Geom.Rectangle(b.min.x, b.min.y, b.max.x - b.min.x, b.max.y - b.min.y);
}

export interface Contact {
  other: MBody;
  /** Unit normal pointing from the body towards the other one. */
  nx: number;
  ny: number;
}

/** Everything the body is touching right now (after the last step). */
export function contactsOf(scene: Phaser.Scene, body: MBody): Contact[] {
  const out: Contact[] = [];
  for (const pair of scene.matter.world.engine.pairs.list) {
    if (!pair.isActive) continue;
    const a = pair.bodyA.parent;
    const b = pair.bodyB.parent;
    if (a !== body && b !== body) continue;
    const other = a === body ? b : a;
    let { x: nx, y: ny } = pair.collision.normal;
    // Point it from the body to the other one.
    if (nx * (other.position.x - body.position.x) + ny * (other.position.y - body.position.y) < 0) {
      nx = -nx;
      ny = -ny;
    }
    out.push({ other, nx, ny });
  }
  return out;
}

/**
 * What the body stands on: contacts whose normal points (nearly) straight down from it
 * (BoyScript.ChechColliding: normal.y > 0.85 and |normal.x| < 0.55).
 */
export function standingOn(scene: Phaser.Scene, body: MBody): MBody[] {
  return contactsOf(scene, body)
    .filter((c) => c.ny > 0.85 && Math.abs(c.nx) < 0.55)
    .map((c) => c.other);
}
