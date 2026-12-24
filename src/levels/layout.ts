import type { FloorButton } from '../objects/FloorButton';
import type { Key } from '../objects/Key';
import type { CarryKeyPlacement } from '../objects/CarryKey';
import type { CratePlacement } from '../objects/Crate';
import type { FloatingDeck, FloatingDeckPlacement } from '../objects/FloatingDeck';
import type { JumperPlacement } from '../objects/Jumper';
import type { MagnetPlacement } from '../objects/Magnet';
import type { LaserPlacement } from '../objects/Laser';
import type { LooseKeyPlacement } from '../objects/LooseKey';
import type { ShurikenPlacement } from '../objects/Shuriken';
import type { SpikePlacement } from '../objects/Spike';
import type { Switcher, SwitcherPlacement } from '../objects/Switcher';
import type { TeleportPlacement } from '../objects/Teleport';
import type { WoodName, WoodPlacement } from '../objects/wood';

/** What a level contains, in Unity world units (y up, origin at the screen centre). */
export interface LevelLayout {
  /** Decoration and platforms (objects/wood SVGs), in drawing order. */
  woods: [WoodName, WoodPlacement][];
  /** allButtons: opens only while every floor button is pressed (DoorScript.checkAllButtonsPressed). */
  door?: { x: number; y: number; allButtons?: boolean };
  /** Planks gliding back and forth (wood_27_floating): they carry the boy. */
  floating?: FloatingDeckPlacement[];
  /** Boxes that fall and can be pushed (wood_17, MovingObject). */
  crates?: CratePlacement[];
  /** Springs that throw the boy up (Jumper prefab); he can push them along. */
  jumpers?: JumperPlacement[];
  /**
   * A tube under the ceiling dropping boxes the special key can carry (Tube prefab, Level30):
   * one every `every` s, at most `limit`, at box scale `scale`. Without `every` it drops nothing
   * (Level34: the ball starts inside it).
   */
  tube?: { x: number; y: number; every?: number; limit?: number; scale?: number };
  /** The special key puts the ball (crates[0]) back where it started (Level34.SpecialKey). */
  specialResetsBall?: boolean;
  /** A magnet on a track under the ceiling, driven from a joystick (Magnet, Joystick, LevelControls). */
  magnet?: MagnetPlacement;
  /** Spikes (Peak / PeakV prefabs): touching one kills the boy. */
  spikes?: SpikePlacement[];
  /** Keys to collect (Key prefab): floor buttons only work once every key is picked up. */
  keys?: { x: number; y: number }[];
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
  /** Blocks that appear one after another for a while (Level11.disapearWoods): prefab and times. */
  appearingWoods?: { wood: WoodName; at: number[]; places: { x: number; y: number }[] };
  /** Spinning shurikens (Lance prefab): touching one kills the boy. */
  shurikens?: ShurikenPlacement[];
  /**
   * A level wider than the screen (MovingLevel): the camera follows the boy along x between 0
   * and maxX (MovingEndPosition), and the background is this wide, centred at bg.x.
   */
  scroll?: { maxX: number; bg: { x: number; scaleX: number } };
  /** The boy's own walking speed, jump and gravity scale (BoyScript / Rigidbody2D, units/s). */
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
  buttons?: { x: number; y: number; action: LevelAction; /** restrictedTags Boy: only things press it, not the boy. */ noBoy?: boolean }[];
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
  frame?: Partial<Record<FramePart, [number, number, number, number]>>;
  /**
   * More rooms beside the main one (MultiLevel: MainZone (1) and on), each with its own
   * background and frame, x world units to the right. Everything in them is placed in world
   * units too (x + room x). The camera shows the room the boy is in, jumping there when a
   * teleport takes him over; only the main room's finish wall ends the level.
   */
  rooms?: { x: number; frame?: Partial<Record<FramePart, [number, number, number, number]>> }[];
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
  moreBoys?: { x: number; y: number }[];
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
  switchers: Switcher[];
  buttons: FloorButton[];
  keys: Key[];
}

/** A named action, or a level's own function (Level21.Swtich4OnOff and the like). */
export type LevelAction = ActionName | ((lv: LevelApi) => void);

export type ActionName = 'openDoor' | 'hidePeaks' | 'disableLasers' | 'pressInOrder' | 'showItems1' | 'showItems2' | 'openSideDoor';

/** The Frame prefab's parts: [centre x, centre y, width, height]. */
export type FramePart = 'ceil' | 'leftWall' | 'leftOver' | 'rightWall' | 'rightOver' | 'startWall' | 'finishWall' | 'floor';
