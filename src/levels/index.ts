import type { LevelLayout } from './layout';
import { LEVEL_ORDER } from './order';
import { arrowGuns } from './arrow-guns';
import { arrowRain } from './arrow-rain';
import { autoRun } from './auto-run';
import { ballOnSprings } from './ball-on-springs';
import { blackHoles } from './black-holes';
import { blinkingBoy } from './blinking-boy';
import { bouncingBall } from './bouncing-ball';
import { boxGravity } from './box-gravity';
import { boxTube } from './box-tube';
import { boxesFallUp } from './boxes-fall-up';
import { boysAndWall } from './boys-and-wall';
import { buttonsInOrder } from './buttons-in-order';
import { carryBox } from './carry-box';
import { ceilingBoy } from './ceiling-boy';
import { climbOut } from './climb-out';
import { cloneTeleport } from './clone-teleport';
import { countdown } from './countdown';
import { darkRoom } from './dark-room';
import { fakeDoor } from './fake-door';
import { fallingPlanks } from './falling-planks';
import { firstButton } from './first-button';
import { fiveButtons } from './five-buttons';
import { fleeingKey } from './fleeing-key';
import { fourBalls } from './four-balls';
import { glidingPlank } from './gliding-plank';
import { gravityFlip } from './gravity-flip';
import { gravityShelves } from './gravity-shelves';
import { highButton } from './high-button';
import { highExit } from './high-exit';
import { invisibleWalker } from './invisible-walker';
import { keys } from './keys';
import { laserFloor } from './laser-floor';
import { leverBehindDoor } from './lever-behind-door';
import { leverGuns } from './lever-guns';
import { leverPlanks } from './lever-planks';
import { lightsOut } from './lights-out';
import { longLaser } from './long-laser';
import { longRoom } from './long-room';
import { longRoomLasers } from './long-room-lasers';
import { looseKey } from './loose-key';
import { magnet } from './magnet';
import { magnetBoxes } from './magnet-boxes';
import { magnetPlanks } from './magnet-planks';
import { mines } from './mines';
import { mixedControls } from './mixed-controls';
import { movingLaser } from './moving-laser';
import { multiJump } from './multi-jump';
import { nineTeleports } from './nine-teleports';
import { planksAndLasers } from './planks-and-lasers';
import { pushBox } from './push-box';
import { randomShurikens } from './random-shurikens';
import { recordReplay } from './record-replay';
import { rightKey } from './right-key';
import { risingPlanks } from './rising-planks';
import { rollingBall } from './rolling-ball';
import { scales } from './scales';
import { shaft } from './shaft';
import { shrinkingBoy } from './shrinking-boy';
import { shurikens } from './shurikens';
import { spikedCeiling } from './spiked-ceiling';
import { spring } from './spring';
import { syncedBoys } from './synced-boys';
import { takingTurns } from './taking-turns';
import { teleport } from './teleport';
import { teleportMaze } from './teleport-maze';
import { teleportRooms } from './teleport-rooms';
import { threeBoys } from './three-boys';
import { threeButtons } from './three-buttons';
import { timedKeys } from './timed-keys';
import { trapTower } from './trap-tower';
import { twoButtons } from './two-buttons';
import { twoRoomsLevers } from './two-rooms-levers';
import { twoSpikes } from './two-spikes';
import { upsideDown } from './upside-down';
import { uselessKeys } from './useless-keys';
import { vanishingShurikens } from './vanishing-shurikens';
import { weights } from './weights';
import { zoomedIn } from './zoomed-in';
import { rope } from './rope';
import { seesaw } from './seesaw';
import { mirrors } from './mirrors';
import { wind } from './wind';
import { bomb } from './bomb';

/** Every level by name. The playing order is in order.ts; add one with tools/register-level.mjs. */
const LAYOUTS = {
  'arrow-guns': arrowGuns,
  'arrow-rain': arrowRain,
  'auto-run': autoRun,
  'ball-on-springs': ballOnSprings,
  'black-holes': blackHoles,
  'blinking-boy': blinkingBoy,
  'bouncing-ball': bouncingBall,
  'box-gravity': boxGravity,
  'box-tube': boxTube,
  'boxes-fall-up': boxesFallUp,
  'boys-and-wall': boysAndWall,
  'buttons-in-order': buttonsInOrder,
  'carry-box': carryBox,
  'ceiling-boy': ceilingBoy,
  'climb-out': climbOut,
  'clone-teleport': cloneTeleport,
  countdown,
  'dark-room': darkRoom,
  'fake-door': fakeDoor,
  'falling-planks': fallingPlanks,
  'first-button': firstButton,
  'five-buttons': fiveButtons,
  'fleeing-key': fleeingKey,
  'four-balls': fourBalls,
  'gliding-plank': glidingPlank,
  'gravity-flip': gravityFlip,
  'gravity-shelves': gravityShelves,
  'high-button': highButton,
  'high-exit': highExit,
  'invisible-walker': invisibleWalker,
  keys,
  'laser-floor': laserFloor,
  'lever-behind-door': leverBehindDoor,
  'lever-guns': leverGuns,
  'lever-planks': leverPlanks,
  'lights-out': lightsOut,
  'long-laser': longLaser,
  'long-room': longRoom,
  'long-room-lasers': longRoomLasers,
  'loose-key': looseKey,
  magnet,
  'magnet-boxes': magnetBoxes,
  'magnet-planks': magnetPlanks,
  mines,
  'mixed-controls': mixedControls,
  'moving-laser': movingLaser,
  'multi-jump': multiJump,
  'nine-teleports': nineTeleports,
  'planks-and-lasers': planksAndLasers,
  'push-box': pushBox,
  'random-shurikens': randomShurikens,
  'record-replay': recordReplay,
  'right-key': rightKey,
  'rising-planks': risingPlanks,
  'rolling-ball': rollingBall,
  scales,
  shaft,
  'shrinking-boy': shrinkingBoy,
  shurikens,
  'spiked-ceiling': spikedCeiling,
  spring,
  'synced-boys': syncedBoys,
  'taking-turns': takingTurns,
  teleport,
  'teleport-maze': teleportMaze,
  'teleport-rooms': teleportRooms,
  'three-boys': threeBoys,
  'three-buttons': threeButtons,
  'timed-keys': timedKeys,
  'trap-tower': trapTower,
  'two-buttons': twoButtons,
  'two-rooms-levers': twoRoomsLevers,
  'two-spikes': twoSpikes,
  'upside-down': upsideDown,
  'useless-keys': uselessKeys,
  'vanishing-shurikens': vanishingShurikens,
  weights,
  'zoomed-in': zoomedIn,
  rope,
  seesaw,
  mirrors,
  wind,
  bomb,
} satisfies Record<string, LevelLayout>;

export type LevelName = keyof typeof LAYOUTS;

export const TOTAL_LEVELS = LEVEL_ORDER.length;

/** The layout of the level at this place (from 1). */
export function layoutFor(level: number): LevelLayout | undefined {
  const name = LEVEL_ORDER[level - 1] as LevelName | undefined;
  return name && LAYOUTS[name];
}

/** The place of a level given by its number or name; 0 when there is none. */
export function findLevel(query: string): number {
  const n = Number(query);
  if (Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS) return n;
  return LEVEL_ORDER.findIndex((name) => name === query) + 1;
}
