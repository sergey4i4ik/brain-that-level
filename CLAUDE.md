# Brain That Level — Phaser port

A port of the owner's Unity mobile puzzle-platformer "Brain That Level" to **Phaser 4.3 (Matter physics) + Capacitor 9 + Vite 8 + TypeScript**, built for Android. The goal is the released game first, all 78 levels of it (done, being play-tested), then new levels up to about 100.

- The Unity project is in `TicTacToe/`. It is **gitignored and must never be committed**, and it will be deleted once the port is finished.
- Recordings of the original game are in `TicTacToe/VideosPreview/`.

## Working with the owner

- **Language.** The owner writes in Russian (often by voice, from a phone). Reply in Russian. Code, comments and commit messages stay in English.
- **Git.** Commit and push **only when asked**. Commits go on `main`. End every commit message with the co-author line the session gives you.
- **Fidelity.** Follow the released game where it differs from the Unity source. Recordings of the original settle the question. When the owner sends a video, pull frames with `node_modules/ffmpeg-static/ffmpeg.exe` (for example `-vf "fps=2,scale=480:-1,tile=4x4"`).
- **Assets.** Replace PNG and MP3 files from Unity with code, SVG or synthesized sounds.
  - A copied Unity asset may be deleted without asking once its replacement is in use and approved. Mention it when you do.
  - Never delete anything in `TicTacToe/`.
- **Sound choices** go through the dev picker in `src/dev/variants.ts`, so the owner can compare options.
- **Product rules.**
  - Landscape only.
  - No text hints. A "skip" icon is in the corner opposite the pause (`addSkip` in `ControlsScene.ts`): the level starts over, the boy plays it by himself from its recording (`src/replay.ts`), it counts as passed and the next one opens. Without a recording it does nothing. A level gone past this way is marked dull red in the level menu until he passes it himself (`prefs.skipped`, by level name). It turns up only after a way of 6 crossings of level 1 walked and jumped, adding up over the tries until he leaves the level (deaths don't matter); on a level already passed it is there at once (`src/tries.ts`); in the dev build it is always there unless the address has `?tries`, which also shows the count at the top.
  - The game is free: no ads, no purchases. The menu's "Support me" (`SupportScene.ts`) thanks the player and opens the owner's PayPal page. It goes to itch.io first (web build and an APK), not to Google Play.

## Dev workflow

- **Dev server.** Run `NO_RELOAD=1 npx vite` in the background. It serves on port 5173 and on the LAN, so the owner tests on the phone over Wi-Fi.
  - Never start a second copy.
  - There is no auto-reload, so tell the owner to press F5 after a change.
  - If the phone shows ERR_ADDRESS_UNREACHABLE, toggling the phone's Wi-Fi fixes it.
- **Start level.** The game always starts with the splash and the menu, as in release. The only shortcut is `?level=N` or `?level=name` (dev only), which opens that level at once. Give the owner that link when working on a level; add no other start redirects.
- **Recording levels.** With `?record` in the address (`/?record` or `/?level=N&record`) a level played until he touches the finish wall is saved by the dev server as `src/replays/<level>.json`; a mark at the top of the screen tells the state. A death or a restart starts the recording over, dragging the boy spoils it. An existing file is never overwritten: to record a level again, delete its file (when the owner asks). A level that has been changed may need a new recording.
- **Type check.** Run `npx tsc --noEmit -p .` after every change.
  - It does **not** catch a missing `import Phaser from 'phaser'`: the global `Phaser` namespace type-checks, but it is undefined at runtime. Any file that calls `Phaser.*` at runtime (Geom, Math and so on) must import it.
- **Browser checks.** Drive the running game with puppeteer-core and headless Chrome.
  - Reach the scene with `window.__game.scene.getScene('Level')`.
  - Open another scene with `window.__game.scene.getScene('Menu').scene.start('Settings')`.
  - Simulate input with `getScene('Controls').handlers` (`move(dir)`, `jump()`, `special()`).
  - Units are 1 unit = 146.34 px, with the origin at (1127, 540) and y pointing up.
  - Don't place a test boy on a spike by accident.
  - Write test scripts and screenshots in the scratchpad, never in the repo root.

## Android build (debug APK)

**Toolchain.** Installed on D: (C: is short of space). The user environment variables are set.

| Component | Location |
| --- | --- |
| JDK 21 | `D:\Program Files\Java\jdk-21.0.13.1+2` |
| Android SDK | `D:\Program Files\Android\Sdk` (platforms `android-37.0`, build-tools 37.0.0, platform-tools) |
| Gradle cache (`GRADLE_USER_HOME`) | `D:\Program Files\Gradle` |

- Downloads go to `D:\Downloads` and installs to `D:\Program Files`. Android Studio is not installed.
- Run `sdkmanager.bat` from **PowerShell**: from bash it breaks on the space in the path.

**Build the APK only when the owner asks**, not after every change.

**Build steps:**
1. `npm run build`
2. `npx cap sync android`
3. In PowerShell, with `JAVA_HOME` / `ANDROID_HOME` / `GRADLE_USER_HOME` set, run `android\gradlew.bat assembleDebug`.
4. The result is `android/app/build/outputs/apk/debug/app-debug.apk`.

**Installing on the phone.** Run `node tools/apk-serve.cjs` and the phone downloads the APK from `http://<pc-lan-ip>:8080/`.
- Never put the APK in `public/`: everything there ends up inside the next APK.

**Native settings.** `MainActivity.java` sets immersive full screen, keeps the screen on, and uses the display cutout. The manifest sets `sensorLandscape`.

**Not done yet:**
- remove the temporary level switching (not in builds, but still in the code; keys 1 = previous, 2 = next; two-finger swipe right = previous, left = next; `addLevelKeys` in `LevelScene.ts`, dev only) before release;
- **PWA (required by the owner):** the manifest, icons (`public/icons/`, made by `tools/app-icon.mjs`) and meta tags are ready. Left for the release: the service worker (cache and offline play; web build only, not in the APK), `screenshots` in the manifest, and link previews (`og:` tags need the site's address). Don't connect a service worker before that: it would serve old files while everything still changes;
- **the testers' site (pages.dev):** built with `npm run build:testers` into `dist-testers/`, the only build that carries `noindex`. The release is built with `npm run build`: check before publishing that its `index.html` has no `noindex`. Delete the pages.dev project once the tests are over (the owner does it or says so);
- **credit for the music (required by the owner):** the itch.io page must say: Music: "Neon Gaming" by dopestuff (Pixabay), https://pixabay.com/music/synthwave-neon-gaming-128925/ (also in `public/assets/data/CREDITS.txt`, which goes with every build);
- release signing.

## Code map

| Path | What |
| --- | --- |
| `src/config.ts` | Game size 2254×1080 (Unity Canvas reference), fonts |
| `src/world.ts` | `wx`, `wy` (y flipped), `wu`: Unity units → px. `PX_PER_UNIT` 146.34, centre `OX`/`OY` = 1127/540 |
| `src/physics.ts` | Matter helpers: `Body`, `staticRect`, `staticPolygon`, `contactsOf`, `boundsOf`, `mv` (Unity velocity → Matter), `MBody` |
| `src/scenes/WarmupScene.ts` | Boot loads only the splash's font; then this loads the rest in the background while the splash and menu are on: language font, menu, level, screens, music. New pictures go into a group there; scenes call `needs(this, group)` in `preload()` |
| `src/scenes/LevelScene.ts` | Builds a level from its `LevelLayout`, frame, finish, death and restart. `api` (`LevelApi`) is what level scripts use |
| `src/fixedStep.ts`, `src/random.ts`, `src/replay.ts` | What makes a run repeatable, so that a recording plays the same everywhere. The whole level goes in steps of 1/60 s; presses take effect only between steps; chance that matters in play comes from `random()`, never `Math.random`. In level code don't use `game.loop.delta`, `Date.now`, the camera's size or the pointer to decide anything: use `STEP_MS`, `scene.time.now`, `GAME_WIDTH` and `Run.press` |
| `src/scenes/ControlsScene.ts` | On-screen buttons (left/right/jump/special), `setButtonColor`, handlers |
| `src/scenes/EndingScene.ts` | The end after the last level (the owner's choice of four): he walks in from the left, sits down at the end of the land and looks at the brain, the moon. To see it: `?level=100`, then key 2 |
| `src/levels/layout.ts` | `LevelLayout` / `LevelApi` types: every feature a level can declare |
| `src/levels/<name>.ts` | One file per level, named after what it is about (`push-box.ts` exports `pushBox`), never after its number. Its header comment names the Unity scene (`LevelN.unity`) |
| `src/levels/order.ts` | **The playing order**: an array of level names. A level's number is its place there; move a line to move the level |
| `src/levels/index.ts` | All levels by name; `layoutFor(n)`, `findLevel(query)`, `TOTAL_LEVELS` |
| `src/levels/common.ts` | `ROOM_DECOR`, `decorMoved`, `roomDecor(dx, moved)`, `prefab(name, x, y, {scale, angle, flipX, flipY})`, `DOOR`, `BOY_START` |
| `src/levels/keyCounter.ts` | `keyCounter`, `showLeft`, `later(scene, s, fn)`. After the last key the count goes and the traps stop (the owner's rule for the levels with a count) |
| `src/objects/*` | Game objects ported from Unity prefabs and scripts: Boy, Spike, FloatingDeck, Magnet, Booster, ArrowGun, BlackHole, Scales, Teleport, Jumper, Crate and so on |
| `src/objects/Rock.ts` | Draws the frame of every room: chipped walls and ceiling, stones, hollows (`rock` in the layout). Looks only: the physics stays flat, and the boy's picture sinks into a hollow. Edges stay straight near levers, guns and spikes. Every level has a hollow at least (the owner's rule), clear of grass, stones and springs |
| `src/objects/Branch.ts` | The branches, roots and vines (`branches` in the layout), art in `public/assets/objects/branches/`. No kind twice in one level (the owner's rule), above all not side by side; `tools/branches/` holds the small pieces left over |
| `src/objects/Rope.ts` | Rope under the ceiling (`ropes` in the layout), new in the port: caught in the air, rocked with the arrows, jump lets go and he flies on (`Boy.catchRope` / `leaveRope`, clip `hang`). With `slide` he slides down to its end. First used in `src/levels/rope.ts` |
| `src/objects/Optics.ts` | `Beam` (a laser that turns at mirrors), `Mirror` (on a rod, or in a box: crate `mirror`), `Receiver` (the eye it has to reach): `beams`, `mirrors`, `receivers` in the layout, new in the port. First used in `src/levels/mirrors.ts` |
| `src/objects/Fan.ts` | Wind (`fans` in the layout; `off` until a level action starts it, `LevelApi.fans`), new in the port: a fan in the floor lifts the boy, one on its side pushes him back; a box gives shelter, and jams a side fan when pushed against it. It also lifts and rolls bombs, lifts a `light` box and leans a rope. First used in `src/levels/wind.ts` |
| `src/objects/Bomb.ts` | Bomb (`bombs`): taken with the special button, which lights the fuse (5 s), carried and put down; a new one drops from the tube after each blast. It is solid for the boy and too heavy to push. A `cold` bomb is lit only by a laser or another blast. `CrackedWall` (`cracked`, with an `action` for its fall) is what it breaks. A box can be `hung` on a rope that a laser or a blast cuts (`crates`). First used in `src/levels/bomb.ts` |
| `src/objects/bounce.ts` | The bouncing ball off a triangle (Level61.unity), worked out like Unity's Box2D: Matter alone sent it the wrong way off a slope |
| `src/objects/Seesaw.ts` | A board on a stand (`seesaws` in the layout), new in the port: a Matter body that only turns. Boxes weigh on it by contact; the boys pass through it for the engine and are carried by it instead (`Boy.onBoard`). Its level `src/levels/seesaw.ts` is put aside by the owner: finished but not in `order.ts` |
| `src/fonts.ts`, `src/scuffs.ts` | Font per language; scratches drawn on the letters that come from the smooth fallback fonts |
| `src/objects/HangingBoard.ts` | Inner menu screens (levels, settings, languages, support): `boardScreen`, `plate`, `toggle`, `word`. Glow marks only what is on, selected or current (and the coffee button) |
| `src/storage.ts` | Prefs. Progress is kept as a level number |
| `public/assets/` | SVG art (`objects/`, `objects/wood/`). `objects/menu/brain.svg` is the glowing brain of the menu; the app icon (`public/icon.svg` and the Android layers) is built from it by `node tools/app-icon.mjs`. No PNG is left. `fonts/` holds Rubik Distressed plus small fallback fonts with only the characters of the translations: **run `node tools/fonts.mjs` after changing `translates.json` or `languages.json`**, or new letters fall back to a system font |

## Porting a Unity level

**Tools** (run from the project root):

| Command | Purpose |
| --- | --- |
| `bash tools/level-dump.sh N` | Compact dump of `LevelN.unity`: decor diff vs Level1, prefab instances with their overrides, canvas text |
| `node tools/frame-mods.cjs N` | Frame.prefab overrides (moved / resized walls, floor, ceiling) |
| `node tools/frame-removed.cjs TicTacToe/Assets/Scenes/LevelN.unity` | Frame parts removed per room (`m_RemovedGameObjects`) → set them to `null` in the layout |
| `node tools/register-level.mjs <name> [place]` | Adds a level to `index.ts` and to `order.ts` at that place (or at the end) |
| `node tools/shots.mjs <outDir> N...` | Screenshots with the physics outlines on |

- `node tools/play/play.mjs solve <level>...` plays a level to the end without drawing it, from its script in `tools/play/levels/`; `monkey <level> <minutes>` plays at random to find ways round the puzzle. Run both after changing a new level. `replay [<level>...]` plays the recordings (all by default) and tells which no longer reach the finish: run it after changing anything the levels share.
- `tools/unity/` holds the scene parser used by `level-dump.sh`.
- Level logic lives in `TicTacToe/Assets/Scripts/Levels/LevelN.cs` (some levels reuse another level's script: check the `m_Script` guid). The prefab scripts are in `TicTacToe/Assets/Scripts/`.

**Conversion rules learned so far:**
- **Angles.** `angle = 2*asin(qz)` degrees, counter-clockwise.
- **Buttons.** `y` = Unity Top y + 2.29. When Top/Bottom sit at the root, that is root y + 2.29.
- **Spike direction.** PeakV with 90 points up and -90 down (rotation 90 with scale -0.8 also means down). The Peak prefab natively points right, so scale x -0.8 means 180.
- **Hiding spikes.** PeakHidding rotated to point left → `sink: 'right'`. Hanging PeakVHidding → `sink: 'up'`.
- **ArrowGun** shoots right by default. `horizontal=0` makes it vertical.
- **Restricted tags.** Only the first `Array.size` elements count. The prefab default is `[Magnet]`.
- **Parent scales multiply.** An override on a parent transform scales its children. Example: Magnet's `Track` scale 3.5 × Line 3 = a track 10.5 wide.
- **Multi-room levels.** MainZone (1) is at x = 22. Use `rooms: [{ x: 22, frame: {...} }]` and `moreBoys`.
- **Blocks added by hand.** Walls, floors and ceilings like `RightWall (1)` or `Floor (1)` are plain objects added inside the Frame instance; neither `level-dump.sh` nor `frame-mods.cjs` prints them. Search the scene for `BoxCollider2D` and put them in `extraFrame` (world coordinates).
- **Per-frame level scripts.** Use `scene.events.on('update', fn)` and remove the listener on shutdown.
- **Draw order is creation order.** There are no explicit depths in most objects. Match Unity sorting orders by the order you create things, or with `scene.children.moveBelow`. Examples: spikes behind planks; black hole (2) < key (4) < boy (5).
- **Collisions.**
  - The boy passes into spikes (they kill on touch) because spikes have their own collision category, `SPIKE_CATEGORY`, which is left out of the boy's mask.
  - Don't use a shared negative collision group for this: boys must collide with each other (they stand on each other).
  - Hidden solids get `collisionFilter.mask = 0`, and any custom carry or stand logic must check that too.
- **Bodies.** `staticRect` already adds the body to the world. Re-adding it creates an invisible duplicate.

- **Control buttons.** A level that needs the special button, or hides others, says so itself: `controls: { special: true }`.
- The game installed on the owner's phone has 75 levels: Level76-78.unity were made later and never rebuilt, so for them the scenes are the only source.
- Level79.unity is an unfinished draft outside the Unity build.

## Status

- **Levels.** All 78 levels are ported. The last commit with the port is `c251863`. The owner is play-testing on the phone and reporting bugs, which are fixed one at a time.
- **New levels** (not from Unity: `rope`, `mirrors`, `wind`, `bomb` and the 18 that combine these with the old parts) are mixed in among the others. All 100 are ordered by difficulty and variety: short and easy first, long ones with several rooms last, no two alike side by side, and each new part turns up in a simple level (`rope` 13, `wind` 20, `mirrors` 22, `bomb` 33, `laser-fuse` 59) before the ones that build on it. Keep to that when moving a level.
- Level numbers in this file are the Unity ones; find the level by `LevelN.unity` in `src/levels/`.
- **Not yet verified in play:**
  - lever line switching (72);
  - carrying boxes through teleports (69, 76);
  - starting the second boy (76);
  - mines (74);
  - darkness (62);
  - the magnet levels 33/48/54 after the track fix;
  - upside-down level 38.
- **Known deviations, chosen on purpose:**
  - 74: the level restarts when the boy leaves the screen.
  - 69: the scales compare weights rounded to 0.1.
  - 70: the moving key waits 2 frames at each new spot.
