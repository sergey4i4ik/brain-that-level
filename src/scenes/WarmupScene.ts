import Phaser from 'phaser';
import { allowMusicLoading } from '../audio';
import { loadLanguageFont } from '../fonts';
import { getLocale } from '../i18n';
import { createLevelBackground } from '../levelBackground';
import { preloadArrowGun } from '../objects/ArrowGun';
import { preloadBranches } from '../objects/Branch';
import { createBoyAnimations } from '../objects/boyRig';
import { preloadFloorButton } from '../objects/FloorButton';
import { preloadHangingBoard } from '../objects/HangingBoard';
import { preloadKey } from '../objects/Key';
import { preloadMagnet } from '../objects/Magnet';
import { preloadMenuBoards } from '../objects/MenuBoards';
import { preloadMenuLamp } from '../objects/MenuLamp';
import { preloadOptics } from '../objects/Optics';
import { preloadShuriken } from '../objects/Shuriken';
import { preloadSpike } from '../objects/Spike';
import { preloadSwitcher } from '../objects/Switcher';
import { preloadWood } from '../objects/wood';

type Load = Phaser.Loader.LoaderPlugin;

/**
 * Curved icon glyphs, rasterised at 2x their size in the pause menu. Borders and the simple glyphs
 * (menu, pause, play) are drawn in code, see ui.ts.
 */
const loadIcon = (load: Load, key: string) => load.svg(key, `assets/icons/${key}.svg`, { width: 320, height: 320 });

/** What the scenes need: files, and textures drawn in code that take long to make. */
const GROUPS = {
  menu: {
    files: (load: Load) => {
      preloadMenuBoards(load);
      preloadMenuLamp(load);
      loadIcon(load, 'help');
    },
    art: [],
  },
  level: {
    files: (load: Load) => {
      preloadFloorButton(load);
      preloadMagnet(load);
      preloadArrowGun(load);
      preloadWood(load);
      preloadBranches(load);
      preloadSpike(load);
      preloadShuriken(load);
      preloadKey(load);
      preloadSwitcher(load);
      preloadOptics(load);
      for (const key of ['help', 'music', 'sound', 'restart']) loadIcon(load, key);
    },
    art: [(scene: Phaser.Scene) => createLevelBackground(scene, 'level-bg'), createBoyAnimations],
  },
  screens: {
    files: (load: Load) => {
      preloadHangingBoard(load);
      preloadWood(load, ['wood_1', 'wood_2']); // the grass on the board
    },
    art: [],
  },
} satisfies Record<string, { files: (load: Load) => void; art: ((scene: Phaser.Scene) => void)[] }>;

export type WarmupGroup = keyof typeof GROUPS;

/**
 * Loads everything in the background while the splash and the menu are on: the language's font,
 * then group by group. A level then opens at once. Scenes that need a group call needs() in their preload().
 */
export class WarmupScene extends Phaser.Scene {
  private ready = new Set<WarmupGroup>();
  private waiting: { group: WarmupGroup; done: () => void }[] = [];
  private started = false;

  constructor() {
    super('Warmup');
  }

  init() {
    // Few at a time: each picture goes to the GPU when it arrives, and many at once would make
    // the animations on the screen stutter.
    this.load.maxParallelDownloads = 4;
  }

  /** Starts loading (once), the first group being the one needed soonest. */
  async begin(first: WarmupGroup) {
    if (this.started) return;
    this.started = true;
    const order = [first, ...(Object.keys(GROUPS) as WarmupGroup[]).filter((g) => g !== first)];
    await loadLanguageFont(getLocale());
    for (const group of order) {
      const { files, art } = GROUPS[group];
      files(this.load);
      await new Promise<void>((done) => {
        this.load.once(Phaser.Loader.Events.COMPLETE, () => done());
        this.load.start();
      });
      for (const make of art) {
        await this.nextFrame();
        make(this);
      }
      this.ready.add(group);
      this.waiting = this.waiting.filter((w) => {
        if (w.group === group) w.done();
        return w.group !== group;
      });
    }
    allowMusicLoading(this); // 1.6 MB, so last
  }

  isReady(group: WarmupGroup) {
    return this.ready.has(group);
  }

  whenReady(group: WarmupGroup, done: () => void) {
    this.waiting.push({ group, done });
    void this.begin(group);
  }

  private nextFrame() {
    return new Promise<void>((done) => this.game.events.once(Phaser.Core.Events.POST_RENDER, () => done()));
  }
}

/** A "file" that is loaded when something else is: holds a scene's create() back until then. */
class WaitFile extends Phaser.Loader.File {
  private wait: (done: () => void) => void;

  constructor(loader: Load, key: string, wait: (done: () => void) => void) {
    super(loader, { type: 'wait', key, url: key, cache: false });
    this.wait = wait;
  }

  load() {
    this.state = Phaser.Loader.FILE_LOADING;
    this.wait(() => {
      // Not if the scene was left meanwhile.
      if (this.loader?.inflight?.has(this)) this.loader.nextFile(this, true);
    });
  }

  addToCache() {}
}

/** Call in a scene's preload(): it opens at once if the group is loaded, or as soon as it is. */
export function needs(scene: Phaser.Scene, group: WarmupGroup) {
  const warmup = scene.scene.get('Warmup') as WarmupScene;
  if (!warmup.isReady(group)) scene.load.addFile(new WaitFile(scene.load, group, (done) => warmup.whenReady(group, done)));
}

/** The same for anything else that is loading. */
export function waitFor(scene: Phaser.Scene, key: string, loading: Promise<unknown>) {
  scene.load.addFile(new WaitFile(scene.load, key, (done) => void loading.then(done)));
}
