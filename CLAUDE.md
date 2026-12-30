# Brain That Level — Phaser port

A port of the owner's Unity mobile puzzle-platformer "Brain That Level" to **Phaser 4.3 (Matter physics) + Capacitor 9 + Vite 8 + TypeScript**, built for Android. The goal is the released game first, all 78 levels of it (done, being play-tested), then new levels up to about 100.

- The Unity project was in `TicTacToe/` (gitignored, never to be committed). The port is finished and the folder was deleted on 2026-12-28; the owner keeps a full copy on their old laptop and can bring files if something has to be compared.

## Working with the owner

- **Language.** The owner writes in Russian (often by voice, from a phone). Reply in Russian. Code, comments and commit messages stay in English.
- **Git.** Commit and push **only when asked**. Commits go on `main`. End every commit message with the co-author line the session gives you.
- **Fidelity.** Follow the released game where it differs from the Unity source. Recordings of the original settle the question. When the owner sends a video, pull frames with `node_modules/ffmpeg-static/ffmpeg.exe` (for example `-vf "fps=2,scale=480:-1,tile=4x4"`).
- **Assets.** Replace PNG and MP3 files from Unity with code, SVG or synthesized sounds.
  - A copied Unity asset may be deleted without asking once its replacement is in use and approved. Mention it when you do.
- **Product rules.**
  - Landscape only.
  - No text hints about the solution (the plate with the special button's key, `ActionHint.ts`, only names the key). A "skip" icon is in the corner opposite the pause (`addSkip` in `ControlsScene.ts`): the level starts over, the boy plays it by himself from its recording (`src/replay.ts`), it counts as passed and the next one opens. Without a recording it does nothing. A level gone past this way is marked dull red in the level menu until he passes it himself (`prefs.skipped`, by level name). It turns up only after a way of 6 crossings of level 1 walked and jumped, adding up over the tries until he leaves the level (deaths don't matter); on a level already passed it is there at once (`src/tries.ts`).
  - The game is free: no ads, no purchases. The menu's "Support me" (`SupportScene.ts`) thanks the player and opens the owner's PayPal page. It goes to itch.io first (web build and an APK), not to Google Play.

## Dev workflow

- **Dev server.** Run `NO_RELOAD=1 npx vite` in the background. It serves on port 5173 and on the LAN, so the owner tests on the phone over Wi-Fi.
  - Never start a second copy.
  - There is no auto-reload, so tell the owner to press F5 after a change.
  - If the phone shows ERR_ADDRESS_UNREACHABLE, toggling the phone's Wi-Fi fixes it.
- **Start level.** The game always starts with the splash and the menu, as in release. The only shortcut is `?level=N` or `?level=name` (dev only), which opens that level at once. Give the owner that link when working on a level; add no other start redirects.
- **Recording levels.** The skip icon plays `src/replays/<level>.json`. A level that has been changed may need a new recording: delete its file (when the owner asks) and make another with `PLAY_RECORD=src/replays node tools/play/play.mjs solve <level>` from the level's script. The owner's own way of recording (`?record`) was taken out on 2026-12-29 with the rest of the test code; it is in git before that (`src/dev/recorder.ts`).
- **Type check.** Run `npx tsc --noEmit -p .` after every change.
  - It does **not** catch a missing `import Phaser from 'phaser'`: the global `Phaser` namespace type-checks, but it is undefined at runtime. Any file that calls `Phaser.*` at runtime (Geom, Math and so on) must import it.
- **Browser checks.** Drive the running game with puppeteer-core and headless Chrome.
  - Reach the scene with `window.__game.scene.getScene('Level')` (`__game` is there in the dev build only; the tools need it too).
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

**Release APK.** The same steps with `assembleRelease`; the result is `android/app/build/outputs/apk/release/app-release.apk`.
- It is signed with the key in `D:\Keys\brain-that-level\` (`release.p12`, passwords in `signing.properties`; another place: `BTL_SIGNING`). Never copy the key or the passwords into the project (the repository is public) and never print them. Every version must be signed with this key, or it won't install over the one before.
- The version is `version` in `package.json` (0.9.0 gives versionCode 900): raise it for every APK given out (`npm version X.Y.Z --no-git-tag-version`). The full release is 1.0.0.
- A debug APK and a release one don't install over each other: the old one has to be removed, with its progress.

**Installing on the phone.** Run `node tools/apk-serve.cjs` and the phone downloads the APK from `http://<pc-lan-ip>:8080/`.
- Never put the APK in `public/`: everything there ends up inside the next APK.

**Native settings.** `MainActivity.java` sets immersive full screen, keeps the screen on, and uses the display cutout. The manifest sets `sensorLandscape`.

**Not done yet:**
- **PWA (required by the owner):** the manifest, icons (`public/icons/`, made by `tools/app-icon.mjs`) and meta tags are ready. Left for the release: the service worker (cache and offline play; web build only, not in the APK), `screenshots` in the manifest, and link previews (`og:` tags need the site's address). Don't connect a service worker before that: it would serve old files while everything still changes;
- **credit for the music (required by the owner):** the itch.io page must say: Music: "Neon Gaming" by dopestuff (Pixabay), https://pixabay.com/music/synthwave-neon-gaming-128925/ (also in `public/assets/data/CREDITS.txt`, which goes with every build);
- **other platforms (after the release, one by one):** the owner's list with the order, conditions and links is in the memory note `other-platforms.md`. Some portals need a second web build, without "Support me" and external links.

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
| `src/fullscreen.ts` | In full screen the browser keeps Esc for itself: P pauses and Backspace goes back as well, and leaving full screen pauses the level. On a computer the arrows, the jump and the special button are not there at all (`IS_MOBILE` in `src/device.ts`, `MOBILE_ONLY` in `ControlsScene.ts`) |
| `src/gamepad.ts` | A gamepad presses the game's own keys (sends key events), so scenes need nothing for it; only the pause menu listens to `PAD_EVENT` to choose an icon. A new key that matters needs a button here too |
| `src/objects/ActionHint.ts` | On a computer only: the plate "E / Shift — Action" in the middle of the screen on a level with the special button (a gamepad's buttons if he plays with one). Once each time he comes to the level, not after a death (its time is kept in `src/tries.ts`): 4 s, about 1.5 s after his first step, or until he presses the key. The keys are drawn by `src/objects/Keycaps.ts`, shared with the help window |
| `src/objects/UnseenWalk.ts` | `record-replay`: while the presses are recorded the boy stands, but is heard walking and jumping as he will in the replay (walls and the box count; spikes give nothing away). This walk also counts towards the skip icon (`Boy.unseenAt`, `src/tries.ts`) |
| `src/objects/RecSign.ts` | `record-replay`: the picture of a video camera while the presses are recorded (corners, a blinking dot, REC, the time), on a phone too |
| `src/scenes/HelpScene.ts` | The window with all the keys (`SECTIONS`), over the menu or the pause: the "?" icons or H. A key added or changed anywhere must be changed here too |
| `src/scenes/EndingScene.ts` | The end after the last level (the owner's choice of four): he walks in from the left, sits down at the end of the land and looks at the brain, the moon. To see it: `window.__game.scene.getScene('Menu').scene.start('Ending')` |
| `src/levels/layout.ts` | `LevelLayout` / `LevelApi` types: every feature a level can declare |
| `src/levels/<name>.ts` | One file per level, named after what it is about (`push-box.ts` exports `pushBox`), never after its number. Its header comment names the Unity scene (`LevelN.unity`) |
| `src/levels/order.ts` | **The playing order**: an array of level names. A level's number is its place there; move a line to move the level |
| `src/levels/index.ts` | All levels by name; `layoutFor(n)`, `findLevel(query)`, `TOTAL_LEVELS` |
| `src/levels/common.ts` | `ROOM_DECOR`, `decorMoved`, `roomDecor(dx, moved)`, `prefab(name, x, y, {scale, angle, flipX, flipY})`, `DOOR`, `BOY_START` |
| `src/levels/keyCounter.ts` | `keyCounter`, `showLeft`, `later(scene, s, fn)`. After the last key the count goes and the traps stop (the owner's rule for the levels with a count) |
| `src/objects/*` | Game objects ported from Unity prefabs and scripts: Boy, Spike, FloatingDeck, Magnet, Booster, ArrowGun, BlackHole, Scales, Teleport, Jumper, Crate and so on |
| `src/objects/Rock.ts` | Draws the frame of every room: chipped walls and ceiling, stones, hollows (`rock` in the layout). Looks only: the physics stays flat, and the boy's picture sinks into a hollow. Edges stay straight near levers, guns and spikes. Every level has a hollow at least (the owner's rule), clear of grass, stones and springs |
| `src/objects/Branch.ts` | The branches, roots and vines (`branches` in the layout), art in `public/assets/objects/branches/`. No kind twice in one level (the owner's rule), above all not side by side; `tools/branches/` holds the small pieces left over |
| `src/objects/Rails.ts` | Pictures of what slides along a track: the triangles' rail (`Booster.ts`) and the magnet with its girder (`Magnet.ts`). Looks only, chosen by the owner |
| `src/objects/Rope.ts` | Rope under the ceiling (`ropes` in the layout), new in the port: caught in the air, rocked with the arrows, jump lets go and he flies on (`Boy.catchRope` / `leaveRope`, clip `hang`). With `slide` he slides down to its end. First used in `src/levels/rope.ts` |
| `src/objects/Optics.ts` | `Beam` (a laser that turns at mirrors), `Mirror` (on a rod, or in a box: crate `mirror`), `Receiver` (the eye it has to reach): `beams`, `mirrors`, `receivers` in the layout, new in the port. First used in `src/levels/mirrors.ts` |
| `src/objects/Fan.ts` | Wind (`fans` in the layout; `off` until a level action starts it, `LevelApi.fans`), new in the port: a fan in the floor lifts the boy, one on its side pushes him back; a box gives shelter, and jams a side fan when pushed against it. It also lifts and rolls bombs, lifts a `light` box and leans a rope. First used in `src/levels/wind.ts` |
| `src/objects/Bomb.ts` | Bomb (`bombs`): taken with the special button, which lights the fuse (5 s), carried and put down; a new one drops from the tube after each blast. It is solid for the boy and too heavy to push. A `cold` bomb is lit only by a laser or another blast. `CrackedWall` (`cracked`, with an `action` for its fall) is what it breaks. A box can be `hung` on a rope that a laser or a blast cuts (`crates`). First used in `src/levels/bomb.ts` |
| `src/objects/bounce.ts` | The bouncing ball off a triangle (Level61.unity), worked out like Unity's Box2D: Matter alone sent it the wrong way off a slope |
| `src/objects/Seesaw.ts` | A board on a stand (`seesaws` in the layout), new in the port: a Matter body that only turns. Boxes weigh on it by contact; the boys pass through it for the engine and are carried by it instead (`Boy.onBoard`). Its level `src/levels/seesaw.ts` is put aside by the owner: finished but not in `order.ts` |
| `src/ui.ts` | `button`, `iconBox`, `UIScene`: the base of the menu screens, with the keyboard (arrows or WASD choose, Enter or Space presses, Esc goes back). Whatever is made with `button` can be chosen; the corners around it show only after a key press |
| `src/fonts.ts`, `src/scuffs.ts` | Font per language; scratches drawn on the letters that come from the smooth fallback fonts |
| `src/objects/HangingBoard.ts` | Inner menu screens (levels, settings, languages, support): `boardScreen`, `plate`, `toggle`, `word`. Glow marks only what is on, selected or current (and the coffee button) |
| `src/storage.ts` | Prefs. Progress is kept as a level number |
| `public/assets/` | SVG art (`objects/`, `objects/wood/`). `objects/menu/brain.svg` is the glowing brain of the menu; the app icon (`public/icon.svg` and the Android layers) is built from it by `node tools/app-icon.mjs`. No PNG is left. `fonts/` holds Rubik Distressed plus small fallback fonts with only the characters of the translations: **run `node tools/fonts.mjs` after changing `translates.json` or `languages.json`**, or new letters fall back to a system font |

## Level tools and rules

**Tools** (run from the project root):

| Command | Purpose |
| --- | --- |
| `node tools/register-level.mjs <name> [place]` | Adds a level to `index.ts` and to `order.ts` at that place (or at the end) |
| `node promo/pictures.mjs` | Pictures for the game's pages on itch.io and other sites, into `promo/` (wide cover, logo, social image, favicon; not part of the build). Another size is a line in its `PICTURES`. `promo/page.md` keeps all the texts, tags and settings of the itch.io page: change it together with the page |
| `node promo/screenshots.mjs` | Takes the pages' screenshots (`promo/screenshots/`) anew from the levels' recordings, after a change in how things look; `look <level> <out.jpg>` helps to choose another moment. Needs the dev server |

- `node tools/play/play.mjs solve <level>...` plays a level to the end without drawing it, from its script in `tools/play/levels/`; `monkey <level> <minutes>` plays at random to find ways round the puzzle. Run both after changing a new level. `replay [<level>...]` plays the recordings (all by default) and tells which no longer reach the finish: run it after changing anything the levels share.

**Rules learned while porting from Unity** (the port is done; the Unity names explain the numbers in the levels):
- **Angles.** `angle = 2*asin(qz)` degrees, counter-clockwise.
- **Buttons.** `y` = Unity Top y + 2.29. When Top/Bottom sit at the root, that is root y + 2.29.
- **Spike direction.** PeakV with 90 points up and -90 down (rotation 90 with scale -0.8 also means down). The Peak prefab natively points right, so scale x -0.8 means 180.
- **Hiding spikes.** PeakHidding rotated to point left → `sink: 'right'`. Hanging PeakVHidding → `sink: 'up'`.
- **ArrowGun** shoots right by default. `horizontal=0` makes it vertical.
- **Restricted tags.** Only the first `Array.size` elements count. The prefab default is `[Magnet]`.
- **Parent scales multiply.** An override on a parent transform scales its children. Example: Magnet's `Track` scale 3.5 × Line 3 = a track 10.5 wide.
- **Multi-room levels.** MainZone (1) is at x = 22. Use `rooms: [{ x: 22, frame: {...} }]` and `moreBoys`.
- **Per-frame level scripts.** Use `scene.events.on('update', fn)` and remove the listener on shutdown.
- **Draw order is creation order.** There are no explicit depths in most objects. Match Unity sorting orders by the order you create things, or with `scene.children.moveBelow`. Examples: spikes behind planks; black hole (2) < key (4) < boy (5).
- **Collisions.**
  - The boy passes into spikes (they kill on touch) because spikes have their own collision category, `SPIKE_CATEGORY`, which is left out of the boy's mask.
  - Don't use a shared negative collision group for this: boys must collide with each other (they stand on each other).
  - Hidden solids get `collisionFilter.mask = 0`, and any custom carry or stand logic must check that too.
- **Bodies.** `staticRect` already adds the body to the world. Re-adding it creates an invisible duplicate.

- **Control buttons.** A level that needs the special button, or hides others, says so itself: `controls: { special: true }`.

## Status

- **Levels.** All 100 levels (78 from Unity, 22 new) are done, played and approved by the owner, each with its recording. Since 2026-12-28 the game is public on itch.io (https://sergey4i4ik.itch.io/brain-that-level) as "In development"; players' remarks are fixed one at a time.
- **New levels** (not from Unity: `rope`, `mirrors`, `wind`, `bomb` and the 18 that combine these with the old parts) are mixed in among the others. All 100 are ordered by difficulty and variety: short and easy first, long ones with several rooms last, no two alike side by side, and each new part turns up in a simple level (`rope` 13, `wind` 20, `mirrors` 22, `bomb` 33, `laser-fuse` 59) before the ones that build on it. Keep to that when moving a level.
- Level numbers in this file are the Unity ones; find the level by `LevelN.unity` in `src/levels/`.
- **Known deviations, chosen on purpose:**
  - 74: the level restarts when the boy leaves the screen.
  - 69: the scales compare weights rounded to 0.1.
  - 70: the moving key waits 2 frames at each new spot.
