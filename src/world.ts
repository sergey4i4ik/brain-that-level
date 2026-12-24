// Level scenes in Unity use an orthographic camera of size 3.69: the screen is
// 7.38 world units tall = 1080 canvas units. Convert Unity world coordinates
// (origin at screen centre, y up) to canvas offsets from the centre (y down).
export const PX_PER_UNIT = 1080 / (3.69 * 2);

export const wx = (x: number) => x * PX_PER_UNIT;
export const wy = (y: number) => -y * PX_PER_UNIT;
export const wu = (units: number) => units * PX_PER_UNIT;
