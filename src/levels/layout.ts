import type { CratePlacement } from '../objects/Crate';
import type { FloatingDeckPlacement } from '../objects/FloatingDeck';
import type { LaserPlacement } from '../objects/Laser';
import type { ShurikenPlacement } from '../objects/Shuriken';
import type { SpikePlacement } from '../objects/Spike';
import type { SwitcherPlacement } from '../objects/Switcher';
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
  /** Spikes (Peak / PeakV prefabs): touching one kills the boy. */
  spikes?: SpikePlacement[];
  /** Keys to collect (Key prefab): floor buttons only work once every key is picked up. */
  keys?: { x: number; y: number }[];
  /** Lasers (Lazer prefab): touching the ray kills the boy. */
  lasers?: LaserPlacement[];
  /** Blocks that appear one after another for a while (Level11.disapearWoods): prefab and times. */
  appearingWoods?: { wood: WoodName; at: number[]; places: { x: number; y: number }[] };
  /** Spinning shurikens (Lance prefab): touching one kills the boy. */
  shurikens?: ShurikenPlacement[];
  /** Floor buttons: Button.prefab positions and what a full press does. */
  buttons?: { x: number; y: number; action: LevelAction }[];
  /** For pressInOrder: indices into buttons, in the order they must be pressed (Level10.buttonsOrder). */
  buttonOrder?: number[];
  /** Wall levers (Switcher prefab): bumping one switches it on and runs its action. */
  switchers?: SwitcherPlacement<LevelAction>[];
  /** Spawn point (BoyStartPosition). He walks in from here unless walkIn is false. */
  boy: { x: number; y: number; walkIn?: boolean };
}

/**
 * What a floor button (fully pushed down) or a switcher does: the GameManager / level function
 * named in its gameManagerFunction. openDoor: OpenDoor; hidePeaks: lv:ForeHideHiddingPeaks
 * (every hiding spike sinks and stays down); disableLasers: lv:DisableLazers; pressInOrder:
 * Level10.OnButtonPressed (buttons stay down; pressing out of order lets the others back up;
 * all of them in order opens the door).
 */
export type LevelAction = 'openDoor' | 'hidePeaks' | 'disableLasers' | 'pressInOrder';
