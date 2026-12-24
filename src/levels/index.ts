import type { LevelLayout } from './layout';
import { level1 } from './level1';
import { level2 } from './level2';
import { level3 } from './level3';
import { level4 } from './level4';
import { level5 } from './level5';
import { level6 } from './level6';
import { level7 } from './level7';
import { level8 } from './level8';
import { level9 } from './level9';
import { level10 } from './level10';
import { level11 } from './level11';
import { level15 } from './level15';
import { level16 } from './level16';
import { level22 } from './level22';
import { level31 } from './level31';

/** Level layouts ported so far, by level number. */
const LAYOUTS: Record<number, LevelLayout> = { 1: level1, 2: level2, 3: level3, 4: level4, 5: level5, 6: level6, 7: level7, 8: level8, 9: level9, 10: level10, 11: level11, 15: level15, 16: level16, 22: level22, 31: level31 };

export function layoutFor(level: number): LevelLayout | undefined {
  return LAYOUTS[level];
}
