import Phaser from 'phaser';

// What slides along a track, pictures only (the bodies are in Booster and Magnet): the triangles'
// rail, two polished rods between brackets, and the magnet, a crane's round one on two cables
// under a lattice girder. Drawn once on canvases, in canvas px. New in the port: Unity had plain
// red and black strips.

type Ctx = CanvasRenderingContext2D;
type Fill = string | CanvasGradient;

const BLACK = '#060607';
/** Texture px per canvas px. */
const RES = 2;

/** A picture drawn once, w x h around its middle. */
function picture(scene: Phaser.Scene, name: string, w: number, h: number, paint: (c: Ctx) => void) {
  const key = `rails-${name}`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, Math.ceil(w * RES), Math.ceil(h * RES))!;
    const c = texture.getContext();
    c.scale(RES, RES);
    c.translate(w / 2, h / 2);
    paint(c);
    texture.refresh();
  }
  return new Phaser.GameObjects.Image(scene, 0, 0, key).setDisplaySize(w, h);
}

/** Lit from above, from y0 down to y1. */
function shaded(c: Ctx, y0: number, y1: number, [light, middle, dark]: string[]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, light);
  g.addColorStop(0.35, middle);
  g.addColorStop(1, dark);
  return g;
}
const steel = (c: Ctx, y0: number, y1: number) => shaded(c, y0, y1, ['#d2d4d8', '#8f9196', '#35363a']);
const red = (c: Ctx, y0: number, y1: number) => shaded(c, y0, y1, ['#ff5a3c', '#d01a08', '#5c0500']);

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: Fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}

function disc(c: Ctx, x: number, y: number, r: number, fill: Fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}

function bolt(c: Ctx, x: number, y: number, r: number) {
  disc(c, x, y, r + 1.2, BLACK);
  disc(c, x, y, r, steel(c, y - r, y + r));
}

function wheel(c: Ctx, x: number, y: number, r: number) {
  disc(c, x, y, r + 2, BLACK);
  disc(c, x, y, r, steel(c, y - r, y + r));
  disc(c, x, y, r * 0.5, BLACK);
  disc(c, x, y, r * 0.2, '#c8cace');
}

/** Half the way between the rail's two rods. */
const ROD = 7;
/** The rail's picture goes this much past its line at either end, so that the slider stops inside the bracket. */
const SPARE = 14;

function paintRail(c: Ctx, length: number) {
  const left = -length / 2;
  for (const y of [-ROD, ROD]) {
    box(c, left + 4, y - 3.5, length - 8, 7, 3, BLACK);
    box(c, left + 4, y - 2, length - 8, 4, 1.5, steel(c, y - 2, y + 2));
  }
}

/** The brackets with their red stops, over the slider and under the triangle. */
function paintRailEnds(c: Ctx, length: number) {
  for (const s of [-1, 1]) {
    const x = s * (length / 2 - 8);
    box(c, x - 8, -17, 16, 34, 4, BLACK);
    bolt(c, x, -9, 3);
    bolt(c, x, 9, 3);
    box(c, s * (length / 2 - 19) - 3, -12, 6, 24, 2, red(c, -12, 12));
  }
}

/** Carries the triangle along the rods, behind it. */
function paintSlider(c: Ctx) {
  box(c, -34, -15, 68, 30, 5, BLACK);
  for (const x of [-34, 26]) for (const y of [-ROD, ROD]) box(c, x, y - 5.5, 8, 11, 2, steel(c, y - 5.5, y + 5.5));
}

/** The rail a triangle slides along, with what carries it. Made before the triangle's picture, which goes over it all. */
export class Rail {
  private slider: Phaser.GameObjects.Image;
  private middle: number;

  /** (x, y): its middle. */
  constructor(scene: Phaser.Scene, x: number, y: number, length: number) {
    this.middle = x;
    const long = length + SPARE * 2;
    const part = (name: string, paint: typeof paintRail) => picture(scene, `${name}-${Math.round(long)}`, long + 4, 38, (c) => paint(c, long));
    this.slider = picture(scene, 'slider', 72, 34, paintSlider);
    scene.add.container(x, y, [part('rail', paintRail), this.slider, part('rail-ends', paintRailEnds)]);
  }

  /** x: where the triangle is. */
  update(x: number) {
    this.slider.x = x - this.middle;
  }
}

const GIRDER = 29;
/** The girder's picture goes this much past the track at either end: the carriage stops right before the red end. */
const GIRDER_SPARE = 6;
/** The magnet's flat underside, below its head's centre: where what it carries touches it. */
const UNDERSIDE = 28;
/** Where the cables are tied, above the head's centre. */
const TIE = 13;

function paintGirder(c: Ctx, length: number) {
  const left = -length / 2;
  const top = -GIRDER / 2;
  box(c, left, top, length, 6, 1, BLACK);
  box(c, left, top + 21, length, 8, 2, BLACK);
  c.lineWidth = 3.5;
  c.strokeStyle = BLACK;
  c.beginPath();
  const free = length - 12;
  const n = Math.round(free / 26);
  for (let i = 0; i <= n; i++) c.lineTo(-free / 2 + (free * i) / n, top + (i % 2 ? 22 : 4));
  c.stroke();
  box(c, left + 3, top + 24, length - 6, 2.4, 1, steel(c, top + 23, top + 27));
}

/** Its red ends, over the carriage. */
function paintGirderEnds(c: Ctx, length: number) {
  const top = -GIRDER / 2;
  for (const s of [-1, 1]) box(c, s * (length / 2 - 5) - 5, top, 10, GIRDER, 2, red(c, top + 6, top + GIRDER));
}

function paintCarriage(c: Ctx) {
  box(c, -24, 1, 48, 16, 4, BLACK);
  for (const x of [-15, 0, 15]) wheel(c, x, 8, 4.5);
}

function paintHead(c: Ctx) {
  box(c, -7, -16, 14, 14, 3, BLACK);
  c.fillStyle = BLACK;
  c.beginPath();
  for (const [x, y] of [[-14, -5], [14, -5], [27, 10], [27, 22], [-27, 22], [-27, 10]]) c.lineTo(x, y);
  c.fill();
  box(c, -24.5, 11, 49, 3, 1.5, steel(c, 11, 14));
  c.lineWidth = 1.6;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(225,226,230,0.5)';
  c.beginPath();
  c.moveTo(-12.5, -2);
  c.lineTo(-21.5, 8.5);
  c.stroke();
  box(c, -27, 18, 54, UNDERSIDE - 18, 3, BLACK);
  box(c, -26, 19.5, 52, UNDERSIDE - 21, 2.5, red(c, 18, UNDERSIDE + 3));
}

/** The magnet's girder under the ceiling, its carriage, cables and head. */
export class Crane {
  private at: { x: number; y: number };
  private cables: Phaser.GameObjects.Graphics;
  private head: Phaser.GameObjects.Image;
  private carriage: Phaser.GameObjects.Image;

  /** (x, y): the girder's middle. */
  constructor(scene: Phaser.Scene, x: number, y: number, length: number) {
    this.at = { x, y };
    this.cables = new Phaser.GameObjects.Graphics(scene);
    this.head = picture(scene, 'magnet', 60, 60, paintHead);
    this.carriage = picture(scene, 'carriage', 52, 38, paintCarriage);
    const long = length + GIRDER_SPARE * 2;
    const part = (name: string, paint: typeof paintGirder) =>
      picture(scene, `${name}-${Math.round(long)}`, long + 4, GIRDER + 4, (c) => paint(c, long));
    scene.add.container(x, y, [this.cables, this.head, part('girder', paintGirder), this.carriage, part('girder-ends', paintGirderEnds)]);
  }

  /** (x, y): the head's centre. */
  update(x: number, y: number) {
    const dx = x - this.at.x;
    const dy = y - this.at.y;
    this.carriage.x = dx;
    this.head.setPosition(dx, dy);
    this.cables.clear().setPosition(dx, 0);
    for (const side of [-5, 5]) {
      this.cables.fillStyle(0x060607).fillRect(side - 2, 0, 4, dy - TIE);
      this.cables.fillStyle(0x9a9ca2).fillRect(side - 0.9, 0, 1.4, dy - TIE);
    }
  }
}
