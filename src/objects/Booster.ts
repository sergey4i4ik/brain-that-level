import Phaser from 'phaser';
import { boundsOf, contactsOf, type MBody, staticPolygon } from '../physics';
import { wu, wx, wy } from '../world';
import type { Boy } from './Boy';
import { JoystickPanel } from './Joystick';
import { addWood } from './wood';

// woods/Booster.prefab: a black right triangle (wood_38, 0.82 x 0.84), solid (its polygon
// collider below), tag Booster: a bouncing ball hitting it is thrown up (Bouncing). It slides
// along a thin red line under it (0.15 short of either end): pushed by the boy walking into it
// (moveable), or driven from a joystick (left / right; the middle button turns it 10° clockwise).

const TRIANGLE = [
  [-0.4, 0.42],
  [-0.4, -0.38],
  [0.42, -0.38],
];
// DOMoveX by 1 every 0.83 s.
const SPEED = 1 / 0.83;
const LINE = { h: 0.1, color: 0xa40f00, alpha: 0.78, inset: 0.15 };
// OnCollisionExit2D: stops 0.1 s after the boy lets go of it.
const LET_GO_MS = 100;
const TURN = 10;
const PUNCH = { size: 0.075, ms: 200 };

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
  private angle: number;
  private x: number;
  private readonly y: number;
  private min: number;
  private max: number;
  private dir = 0;
  private moveable: boolean;
  private letGo?: Phaser.Time.TimerEvent;
  private controls?: JoystickPanel;
  private size: { w: number; h: number };

  constructor(scene: Phaser.Scene, ox: number, oy: number, p: BoosterPlacement) {
    this.scene = scene;
    this.moveable = !!p.moveable;
    this.angle = p.angle;
    const [lx, ly, lw] = p.line;
    scene.add.rectangle(ox + wx(lx), oy + wy(ly), wu(lw), wu(LINE.h), LINE.color, LINE.alpha);
    const half = lw / 2 - LINE.inset;
    this.min = ox + wx(lx - half);
    this.max = ox + wx(lx + half);
    this.image = addWood(scene, ox, oy, 'wood_38', { x: p.x, y: p.y, angle: p.angle });
    this.size = { w: this.image.displayWidth, h: this.image.displayHeight };
    this.x = this.image.x;
    this.y = this.image.y;
    this.body = this.build();
    if (p.joystick) {
      const j = p.joystick;
      this.controls = new JoystickPanel(scene, ox + wx(j.x), oy + wy(j.y), ox + wx(j.panel.x), oy + wy(j.panel.y), {
        side: (dir) => (this.dir = dir),
        stop: () => (this.dir = 0),
        middle: () => this.turn(),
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

  /** Booster.MoveDown: turned 10° clockwise. */
  private turn() {
    this.angle -= TURN;
    this.rebuild();
  }

  /** The ball bounced off it: a quick punch of its size (DOPunchScale). */
  punch() {
    const { w, h } = this.size;
    this.scene.tweens.killTweensOf(this.image);
    this.image.setDisplaySize(w, h);
    this.scene.tweens.add({
      targets: this.image,
      displayWidth: w * (1 + PUNCH.size),
      displayHeight: h * (1 + PUNCH.size),
      duration: PUNCH.ms / 4,
      yoyo: true,
      repeat: 1,
      onComplete: () => this.image.setDisplaySize(w, h),
    });
  }

  /** Called every frame: pushed by the boy or driven, it slides along its line. */
  update(delta: number, boy: Boy | undefined, boyRect: Phaser.Geom.Rectangle | undefined) {
    this.controls?.update(boyRect);
    if (this.moveable && boy?.alive) this.push(boy);
    if (!this.dir) return;
    const x = Phaser.Math.Clamp(this.x + this.dir * wu(SPEED) * (delta / 1000), this.min, this.max);
    if (x === this.min || x === this.max) this.dir = 0;
    if (x === this.x) return;
    this.x = x;
    this.rebuild();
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
