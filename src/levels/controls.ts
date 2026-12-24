/** Which on-screen controls a level starts with. */
export interface ControlsConfig {
  left: boolean;
  right: boolean;
  jump: boolean;
  special: boolean;
}

// Levels whose LevelScript turns on the special key: useSpecialKey, or canPickBox / canPickKey /
// canToggleBoyGravity / multiBoys = Switching (LevelScript.PrepareSelf), read from the Unity scenes.
const SPECIAL_LEVELS = new Set([17, 19, 23, 26, 28, 30, 34, 40, 42, 45, 49, 52, 53, 56, 57, 61, 68, 69, 71, 74, 76, 77, 79]);

// Per-level exceptions (Level67.cs hides both arrows: the boy runs on his own).
const OVERRIDES: Record<number, Partial<ControlsConfig>> = {
  67: { left: false, right: false },
};

export function controlsFor(level: number): ControlsConfig {
  return { left: true, right: true, jump: true, special: SPECIAL_LEVELS.has(level), ...OVERRIDES[level] };
}
