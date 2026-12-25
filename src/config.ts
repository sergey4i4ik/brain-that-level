// Base resolution taken from the Unity Canvas Scaler (reference 2254x1080).
// Scale.EXPAND keeps this area fully visible and extends it to fill the screen,
// so layout code should position things relative to the camera centre.
export const GAME_WIDTH = 2254;
export const GAME_HEIGHT = 1080;

// The game's font. Texts in other languages need more fonts: see fontFor() in fonts.ts.
export const FONT_MAIN = "'RubikDistressed', sans-serif";
