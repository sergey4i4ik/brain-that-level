const FONTS: Record<string, string> = {
  RubikDistressed: 'assets/fonts/RubikDistressed.ttf',
  Rubik: 'assets/fonts/Rubik.ttf',
  NotoSans: 'assets/fonts/NotoSans.ttf',
  NotoSansKR: 'assets/fonts/NotoSansKR.ttf',
  MaShanZheng: 'assets/fonts/MaShanZheng-Regular.ttf',
};

/** Load the fonts the first screens need; the rest load in the background. */
export async function loadFonts(required: string[] = ['RubikDistressed']): Promise<void> {
  const load = (name: string) => {
    const face = new FontFace(name, `url(${FONTS[name]})`);
    document.fonts.add(face);
    return face.load().catch((e) => console.warn(`Font ${name} failed`, e));
  };
  const others = Object.keys(FONTS).filter((n) => !required.includes(n));
  others.forEach(load);
  await Promise.all(required.map(load));
}
