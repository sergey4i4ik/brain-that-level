import Phaser from 'phaser';
import { boundsOf, contactsOf, type MBody, staticPolygon } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { JoystickPanel, panelX } from './Joystick';
import { Rail } from './Rails';
import { addWood } from './wood';

// woods/Booster.prefab: a black right triangle (wood_38, 0.82 x 0.84), solid (its polygon
// collider below), tag Booster: a bouncing ball hitting it is thrown up (Bouncing). It slides
// along a rail behind it (Rails.ts; 0.15 short of either end): pushed by the boy walking into it
// (moveable), or driven from a joystick (left / right; the middle button turns it 10° clockwise,
// and on and on while it is kept pressed: new in the port).

const TRIANGLE = [
  [-0.4, 0.42],
  [-0.4, -0.38],
  [0.42, -0.38],
];
// DOMoveX by 1 every 0.83 s.
const SPEED = 1 / 0.83;
const LINE = { inset: 0.15 };
// OnCollisionExit2D: stops 0.1 s after the boy lets go of it.
const LET_GO_MS = 100;
const TURN = 10;
// Degrees a second; it always stops on a whole step, so tapping and holding reach the same angles.
const TURN_SPEED = 120;
// Swells and shivers like a spring when the ball hits it (Unity: 0.075 for 0.2 s, hard to see).
const PUNCH = { size: 0.14, ms: 320, swings: 2.5 };

export interface BoosterPlacement {
  x: number;
  y: number;
  /** Unity rotation, degrees counter-clockwise. */
  angle: number;
  /** The line it slides along: centre x, y and width. */
  line: [number, number, number];
  /** The boy can push it along. */
  moveable?: boolean;
  /** Driven from a joystick, with its panel. */
  joystick?: { x: number; y: number; panel: { x: number; y: number } };
}

export class Booster {
  body: MBody;
  private scene: Phaser.Scene;
  private image: Phaser.GameObjects.Image;
  private rail: Rail;
  private angle: number;
  /** The angle it is turning to, and whether it goes on from there. */
  private goal: number;
  private spinning = false;
  private x: number;
  private readonly y: number;
  private min: number;
  private max: number;
  private dir = 0;
  private moveable: boolean;
  private letGo?: Phaser.Time.TimerEvent;
  readonly controls?: JoystickPanel;
  private size: { w: number; h: number };
  private punching?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: BoosterPlacement) {
    this.scene = scene;
    this.moveable = !!p.moveable;
    this.angle = this.goal = p.angle;
    const [lx, ly, lw] = p.line;
    this.rail = new Rail(scene, ox + wx(lx), oy + wy(ly), wu(lw));
    const half = lw / 2 - LINE.inset;
    this.min = ox + wx(lx - half);
    this.max = ox + wx(lx + half);
    this.image = addWood(scene, ox, oy, 'wood_38', { x: p.x, y: p.y, angle: p.angle });
    this.size = { w: this.image.displayWidth, h: this.image.displayHeight };
    this.x = this.image.x;
    this.y = this.image.y;
    this.body = this.build();
    this.rail.update(this.x);
    if (p.joystick) {
      const j = p.joystick;
      this.controls = new JoystickPanel(scene, ox + wx(j.x), oy + wy(j.y), ox + wx(panelX(j.panel.x)), oy + wy(j.panel.y), {
        side: (dir) => (this.dir = dir),
        stop: () => (this.dir = 0),
        middle: () => (this.goal -= TURN),
        hold: (on) => (this.spinning = on),
      });
    }
  }

  /** The triangle where the picture is now. */
  private build() {
    const a = Phaser.Math.DegToRad(this.angle);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const pts = TRIANGLE.map(([px, py]) => ({ x: this.x + wx(px * cos - py * sin), y: this.y + wy(px * sin + py * cos) }));
    const body = staticPolygon(this.scene, pts, 'booster');
    return body;
  }

  private rebuild() {
    this.scene.matter.world.remove(this.body);
    this.body = this.build();
    this.image.setPosition(this.x, this.y).setAngle(-this.angle);
  }

  /** Booster.MoveDown: turned clockwise by whole steps of 10°. */
  private turn(delta: number) {
    const next = this.angle - TURN_SPEED * (delta / 1000);
    if (this.spinning) while (this.goal > next) this.goal -= TURN;
    if (this.angle === this.goal) return;
    this.angle = Math.max(next, this.goal);
    this.rebuild();
  }

  /** The ball bounced off it: it swells, shrinks and swells again, less each time (DOPunchScale). */
  punch() {
    const { w, h } = this.size;
    this.punching?.stop();
    this.punching = this.scene.tweens.addCounter({
      from: 0,
      to: 1,
      duration: PUNCH.ms,
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1;
        const k = 1 + PUNCH.size * (1 - t) * Math.sin(t * PUNCH.swings * 2 * Math.PI);
        this.image.setDisplaySize(w * k, h * k);
      },
      onComplete: () => this.image.setDisplaySize(w, h),
    });
  }

  /** Called every frame: pushed by the boy or driven, it slides along its line. */
  update(delta: number, boy: Boy | undefined, boyRect: Phaser.Geom.Rectangle | undefined) {
    this.controls?.update(boyRect);
    this.rail.update(this.x);
    this.turn(delta);
    if (this.moveable && boy?.alive) this.push(boy);
    if (!this.dir) return;
    const x = Phaser.Math.Clamp(this.x + this.dir * wu(SPEED) * (delta / 1000), this.min, this.max);
    if (x === this.min || x === this.max) this.dir = 0;
    if (x === this.x) return;
    this.x = x;
    this.rebuild();
    this.rail.update(x);
  }

  /** Booster.OnCollisionStay2D: the boy, standing, walking into its side, shoves it his way. */
  private push(boy: Boy) {
    const touch = contactsOf(this.scene, boy.body).find((c) => c.other === this.body);
    if (!touch) {
      if (this.dir && !this.letGo) this.letGo = this.scene.time.delayedCall(LET_GO_MS, () => ((this.dir = 0), (this.letGo = undefined)));
      return;
    }
    this.letGo?.remove();
    this.letGo = undefined;
    const dir = boy.moving;
    const onIt = boy.ground.includes(this.body) || boundsOf(boy.body).bottom < this.body.bounds.min.y + 4;
    if (!boy.isGrounded || !dir || onIt || Math.sign(touch.nx) !== dir) this.dir = 0;
    else this.dir = dir;
  }
}
