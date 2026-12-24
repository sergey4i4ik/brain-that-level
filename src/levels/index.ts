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
import { level12 } from './level12';
import { level13 } from './level13';
import { level14 } from './level14';
import { level15 } from './level15';
import { level16 } from './level16';
import { level17 } from './level17';
import { level18 } from './level18';
import { level19 } from './level19';
import { level20 } from './level20';
import { level21 } from './level21';
import { level22 } from './level22';
import { level23 } from './level23';
import { level24 } from './level24';
import { level25 } from './level25';
import { level26 } from './level26';
import { level27 } from './level27';
import { level28 } from './level28';
import { level29 } from './level29';
import { level30 } from './level30';
import { level31 } from './level31';
import { level32 } from './level32';
import { level33 } from './level33';
import { level34 } from './level34';
import { level35 } from './level35';
import { level36 } from './level36';
import { level37 } from './level37';

/** Level layouts ported so far, by level number. */
const LAYOUTS: Record<number, LevelLayout> = { 1: level1, 2: level2, 3: level3, 4: level4, 5: level5, 6: level6, 7: level7, 8: level8, 9: level9, 10: level10, 11: level11, 12: level12, 13: level13, 14: level14, 15: level15, 16: level16, 17: level17, 18: level18, 19: level19, 20: level20, 21: level21, 22: level22, 23: level23, 24: level24, 25: level25, 26: level26, 27: level27, 28: level28, 29: level29, 30: level30, 31: level31, 32: level32, 33: level33, 34: level34, 35: level35, 36: level36, 37: level37 };

export function layoutFor(level: number): LevelLayout | undefined {
  return LAYOUTS[level];
}
