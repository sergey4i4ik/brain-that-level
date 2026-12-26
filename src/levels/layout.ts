import type { FloorButton } from '../objects/FloorButton';
import type { Key } from '../objects/Key';
import type { BranchName, BranchPlacement } from '../objects/Branch';
import type { Beam, BeamPlacement, Mirror, MirrorPlacement, ReceiverPlacement } from '../objects/Optics';
import type { RockPlacement } from '../objects/Rock';
import type { Rope, RopePlacement } from '../objects/Rope';
import type { SeesawPlacement } from '../objects/Seesaw';
import type { Scales, ScalesPlacement } from '../objects/Scales';
import type { ControlsScene } from '../scenes/ControlsScene';
import type { BoosterPlacement } from '../objects/Booster';
import type { CarryKey, CarryKeyPlacement } from '../objects/CarryKey';
import type { Crate, CratePlacement } from '../objects/Crate';
import type { BombPlacement, CrackedPlacement } from '../objects/Bomb';
import type { Boy } from '../objects/Boy';
import type { Fan, FanPlacement } from '../objects/Fan';
import type { FloatingDeck, FloatingDeckPlacement } from '../objects/FloatingDeck';
import type { JumperPlacement } from '../objects/Jumper';
import type { Magnet, MagnetPlacement } from '../objects/Magnet';
import type { ArrowGun, ArrowGunPlacement } from '../objects/ArrowGun';
import type { HiddingWoodPlacement } from '../objects/HiddingWood';
import type { Laser, LaserPlacement } from '../objects/Laser';
import type { LooseKeyPlacement } from '../objects/LooseKey';
import type { Shuriken, ShurikenPlacement } from '../objects/Shuriken';
import type { Spike, SpikePlacement } from '../objects/Spike';
import type { Switcher, SwitcherPlacement } from '../objects/Switcher';
import type { Teleport, TeleportPlacement } from '../objects/Teleport';
import type { WoodName, WoodPlacement } from '../objects/wood';

/** What a level contains, in Unity world units (y up, origin at the screen centre). */
/** A Bg sprite: its position and localScale (Bg is 0.86 x 0.7 in a usual room). */
export interface ScrollBg {
  x: number;
  scaleX: number;
  y?: number;
  scaleY?: number;
  /** Upside down: light at the bottom. */
  flipY?: boolean;
}

/** Which on-screen controls a level starts with. */
export interface ControlsConfig {
  left: boolean;
  right: boolean;
  jump: boolean;
  special: boolean;
}

export interface LevelLayout {
  /** On-screen buttons that differ from the usual: arrows and jump shown, special hidden. */
  controls?: Partial<ControlsConfig>;
  /** Walls and floor drawn as rock, with stones and hollows (a picture only). */
  rock?: RockPlacement;
  /** Branches, roots and vines on the ceiling and walls, behind everything else. */
  branches?: [BranchName, BranchPlacement][];
  /** Decoration and platforms (objects/wood SVGs), in drawing order. */
  woods: [WoodName, WoodPlacement][];
  /** allButtons: opens only while every floor button is pressed (DoorScript.checkAllButtonsPressed). */
  door?: { x: number; y: number; allButtons?: boolean };
  /** Planks gliding back and forth (wood_27_floating): they carry the boy. */
  floating?: FloatingDeckPlacement[];
  /** Ropes under the ceiling: caught in the air, rocked with the arrows, let go of with jump. */
  ropes?: RopePlacement[];
  /** Boards on a stand, tipped by whoever and whatever is on them. */
  seesaws?: SeesawPlacement[];
  /** Fans that carry the boy up or blow him back. */
  fans?: FanPlacement[];
  /** Bombs for the special key to carry (controls: special), and what they can break. */
  bombs?: BombPlacement[];
  cracked?: CrackedPlacement<LevelAction>[];
  /** Boxes that fall and can be pushed (wood_17, MovingObject). */
  crates?: CratePlacement[];
  /** Triangles that throw a bouncing ball up, sliding along their lines (Booster prefab). */
  boosters?: BoosterPlacement[];
  /** A bouncing ball (crates[i]) thrown up by boosters with this impulse (Bouncing.boosterForce). */
  bouncing?: { crate: number; force: number };
  /** Hanging scales that sink under boxes and slide a wood along (Scales prefab). */
  scales?: ScalesPlacement[];
  /** Springs that throw the boy up (Jumper prefab); he can push them along. */
  jumpers?: JumperPlacement[];
  /**
   * A tube under the ceiling dropping boxes the special key can carry (Tube prefab, Level30):
   * one every `every` s, at most `limit`, at box scale `scale`. Without `every` it drops nothing
   * (Level34: the ball starts inside it).
   */
  tube?: { x: number; y: number; every?: number; limit?: number; scale?: number };
  /** The special key turns the boy's gravity over (LevelScript.canToggleBoyGravity). */
  gravityToggle?: boolean;
  /** A move key pressed or let go (LevelScript.SetBoyMove): -1, 0 or 1. */
  onMove?: (lv: LevelApi, dir: number) => void;
  /** The jump key pressed while the boy stands (LevelScript.CheckBoyJump). */
  onJump?: (lv: LevelApi) => void;
  /** Or runs the level's own special (LevelScript.SpecialKey overridden). */
  special?: (lv: LevelApi) => void;
  /** The special key puts the ball (crates[0]) back where it started (Level34.SpecialKey). */
  specialResetsBall?: boolean;
  /** A magnet on a track under the ceiling, driven from a joystick (Magnet, Joystick, LevelControls). */
  magnet?: MagnetPlacement;
  /** Spikes (Peak / PeakV prefabs): touching one kills the boy. */
  spikes?: SpikePlacement[];
  /** Keys to collect (Key prefab): floor buttons only work once every key is picked up. */
  keys?: { x: number; y: number }[];
  /**
   * Solid pieces a level script shows and hides (SetActive): lv.toggles[i].set(on). Shown at
   * the start unless `hidden`.
   */
  toggleWoods?: { wood: [WoodName, WoodPlacement]; hidden?: boolean }[];
  /** Guns on the walls shooting arrows (ArrowGun prefab). */
  arrowGuns?: ArrowGunPlacement[];
  /** Blocks that appear for a while and fade (Hidding: Level39). */
  hiddingWoods?: HiddingWoodPlacement[];
  /** The camera turned upside down (Level38.Prepare: rotation 180°). */
  upsideDown?: boolean;
  /** Keys that fall and get pushed about, opening the door at a touch (Level37). */
  looseKeys?: LooseKeyPlacement[];
  /**
   * Solid pieces a level action slides along x by dx units in `duration` s (Level37.MoveDeck);
   * the action calls lv.slides[i]().
   */
  slidingWoods?: { wood: [WoodName, WoodPlacement]; dx: number; duration: number }[];
  /** Keys carried to the door with the special key (KeyScript canPickUp): only the correct one opens it. */
  carryKeys?: CarryKeyPlacement[];
  /** Lasers (Lazer prefab): touching the ray kills the boy. */
  lasers?: LaserPlacement[];
  /** Lasers that turn at mirrors, and what they have to reach (its action runs once). */
  beams?: BeamPlacement[];
  /** Mirrors on rods; a box may carry one too (crates: mirror), after these in LevelApi.mirrors. */
  mirrors?: MirrorPlacement[];
  receivers?: ReceiverPlacement<LevelAction>[];
  /** Blocks that appear one after another for a while (Level11.disapearWoods): prefab and times. */
  appearingWoods?: { wood: WoodName; at: number[]; places: { x: number; y: number }[] };
  /** Spinning shurikens (Lance prefab): touching one kills the boy. */
  shurikens?: ShurikenPlacement[];
  /**
   * A level wider than the screen (MovingLevel): the camera follows the boy along x between 0
   * and maxX (MovingEndPosition), and the background is this wide, centred at bg.x.
   */
  scroll?: { maxX: number; maxY?: number; bg: ScrollBg | ScrollBg[] };
  /** Planks that grow spikes when the boy lands on them, unless locked (PicksWood). */
  picksWoods?: { x: number; y: number; wood: 'wood_40' | 'wood_42'; locked?: boolean }[];
  /** The boy's own walking speed, jump and gravity scale (BoyScript / Rigidbody2D, units/s). */
  /** The controls mixed up (Level75): left arrow walks right, right arrow jumps, jump walks left. */
  swapControls?: boolean;
  /** The boy jumps in the air as well (canBoyMultiJump). */
  multiJump?: boolean;
  boyTune?: { speed?: number; jump?: number; gravity?: number };
  /** The camera zoomed in this many times, following the boy (Level27: orthographicSize / 4). */
  zoom?: number;
  /** A dark room lit only by a light the boy carries (Level20). */
  dark?: boolean;
  /** Run once everything is built (the level script's Reset). */
  onStart?: (lv: LevelApi) => void;
  /** Teleports (Teleport prefab), each sending to the one its target names. */
  teleports?: TeleportPlacement[];
  /** Floor buttons: Button.prefab positions and what a full press does. */
  buttons?: { x: number; y: number; action: LevelAction; /** restrictedTags Boy: only things press it, not the boy. */ noBoy?: boolean;
    /** Hung from the ceiling (localScale.y -1): y is then the prefab's y - 2.29, the cap at y + 2.29. */ flip?: boolean }[];
  /** For pressInOrder: indices into buttons, in the order they must be pressed (Level10.buttonsOrder). */
  buttonOrder?: number[];
  /** Wall levers (Switcher prefab): bumping one switches it on and runs its action. */
  switchers?: SwitcherPlacement<LevelAction>[];
  /**
   * Pieces hidden at the start that a lever shows (Level12.firstSwitcherItems /
   * secondSwitcherItems): showItems1 / showItems2 show the pieces of group 1 / 2.
   */
  hiddenWoods?: { group: 1 | 2; wood: [WoodName, WoodPlacement] }[];
  /** Frame parts moved or resized in this level (Frame prefab overrides), world units. */
  frame?: Partial<Record<FramePart, [number, number, number, number] | null>>;
  /**
   * More rooms beside the main one (MultiLevel: MainZone (1) and on), each with its own
   * background and frame, x world units to the right. Everything in them is placed in world
   * units too (x + room x). The camera shows the room the boy is in, jumping there when a
   * teleport takes him over; only the main room's finish wall ends the level.
   */
  rooms?: { x: number; frame?: Partial<Record<FramePart, [number, number, number, number] | null>> }[];
  /** More solid black blocks drawn with the frame: [centre x, centre y, width, height]. */
  extraFrame?: [number, number, number, number][];
  /** The boy fades out and back in, over and over (Level14: 0.3 s fades, 2 s each way). */
  blinkingBoy?: boolean;
  /** Spawn point (BoyStartPosition). He walks in from here unless walkIn is false. */
  boy: { x: number; y: number; walkIn?: boolean };
  /**
   * More boys (LevelScript.multiBoys Sync, boysPositions): they stand still at the start and
   * then all obey the same controls; any of them reaching the exit finishes the level.
   */
  moreBoys?: {
    x: number;
    y: number;
    /** Upside down (BoyScript.ToggleGravity at the start). */
    antigravity?: boolean;
    /** Not moved by the controls (multiBoys None: only the level script moves him). */
    independent?: boolean;
  }[];
  /** The other boys go the opposite way (multiBoys Async). */
  mirrorBoys?: boolean;
  /**
   * More boys taking turns (multiBoys Switching): idle at the start; the special button hands
   * the controls to the next one (LevelScript.ToggleBoys).
   */
  switchBoys?: { x: number; y: number }[];
  /** A second door, not in the way out (Level17's boy door): openSideDoor opens it. */
  sideDoor?: { x: number; y: number };
}

/**
 * What a floor button (fully pushed down) or a switcher does: the GameManager / level function
 * named in its gameManagerFunction. openDoor: OpenDoor; hidePeaks: lv:ForeHideHiddingPeaks
 * (every hiding spike sinks and stays down); disableLasers: lv:DisableLazers; pressInOrder:
 * Level10.OnButtonPressed (buttons stay down; pressing out of order lets the others back up;
 * all of them in order opens the door); showItems1 / showItems2: Level12.ShowFirstSwitcherItems /
 * ShowSecondSwitcherItems; openSideDoor: Level17.OpenBoyDoor.
 */
/** What a level's own script can reach (LevelScript subclasses' fields), in layout order. */
export interface LevelApi {
  decks: FloatingDeck[];
  /** Starts slidingWoods[i] on its way. */
  slides: (() => void)[];
  /** toggleWoods: show or hide each. */
  toggles: { set(on: boolean): void; readonly visible: boolean }[];
  lasers: Laser[];
  beams: Beam[];
  mirrors: Mirror[];
  fans: Fan[];
  ropes: Rope[];
  /** For level scripts that need more (timers, text). */
  scene: Phaser.Scene;
  /** A key to collect, added during play (Level41); removeKey takes one away unpicked. */
  addKey(x: number, y: number): Key;
  removeKey(key: Key): void;
  teleports: Teleport[];
  arrowGuns: ArrowGun[];
  /** GameManager.RestartLevel: straight back to the start (time ran out). */
  restart(): void;
  /** The level is over (won or lost): timers should stop. */
  readonly over: boolean;
  shurikens: Shuriken[];
  /** A shuriken added during play (Level58), and taken away. */
  addShuriken(p: ShurikenPlacement): Shuriken;
  removeShuriken(s: Shuriken): void;
  boys: Boy[];
  carryKeys: CarryKey[];
  /** LevelScript.CheckPickPut: the special key's usual pick up / put down. */
  pickPut(): void;
  magnet?: Magnet;
  spikes: Spike[];
  crates: Crate[];
  scales: Scales[];
  /** The on-screen controls (Level71 hides and recolours them). */
  controls: ControlsScene;
  boy?: Boy;
  /** LevelScript.ToggleBoyGravity: the special sound and the boy turned over. */
  toggleGravity(): void;
  openDoor(): void;
  openSideDoor(): void;
  switchers: Switcher[];
  buttons: FloorButton[];
  keys: Key[];
}

/** A named action, or a level's own function (Level21.Swtich4OnOff and the like). */
export type LevelAction = ActionName | ((lv: LevelApi) => void);

export type ActionName = 'openDoor' | 'hidePeaks' | 'disableLasers' | 'pressInOrder' | 'showItems1' | 'showItems2' | 'openSideDoor';

/** The Frame prefab's parts: [centre x, centre y, width, height]. */
export type FramePart = 'ceil' | 'leftWall' | 'leftOver' | 'rightWall' | 'rightOver' | 'startWall' | 'finishWall' | 'floor';
