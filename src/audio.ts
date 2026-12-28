import Phaser from 'phaser';
import { initSfx, setSfxGain, synthJump, synthRope, synthThud, synthTick, synthBoom, synthWind, synthSpecial, synthButton, synthClick, synthDie, synthDoor, synthFinish, synthKey, synthTeleport, synthWalking, synthMagnet, type MagnetSound } from './sfx';
import { prefs } from './storage';

// Port of the audio part of GameManager.cs: looping music at 0.1 volume + one-shot sounds.
const MUSIC_GAIN = 0.1;
/** A slider's 0 to 100 as a gain: squared, so that it sounds even all the way. */
const gainOf = (volume: number) => (volume / 100) ** 2;

let game: Phaser.Game;
let music: Phaser.Sound.BaseSound | undefined;
/** Asked for (the menu was opened) and not switched off since. */
let musicWanted = false;
/** Loads the track; set once the pictures are in, see WarmupScene. */
let musicLoader: Phaser.Scene | undefined;
let musicLoading = false;

export function initAudio(g: Phaser.Game) {
  game = g;
  initSfx(g);
  setSfxGain(gainOf(prefs.soundsVolume));
  silenceInBackground();
}

/**
 * Nothing plays while the game is out of sight (another app, the screen locked). Phaser goes
 * silent only when the window loses focus, and a phone does not report that: it only says the
 * page is hidden.
 */
function silenceInBackground() {
  // Phaser's own answer to losing the focus and getting it back; while it is lost, it does not
  // wake the audio on its next frame either.
  const sound = game.sound as Phaser.Sound.WebAudioSoundManager & { onGameBlur(): void; onGameFocus(): void };
  const sync = () => {
    if (document.hidden) sound.onGameBlur();
    else sound.onGameFocus();
  };
  document.addEventListener('visibilitychange', sync);
  // Woken by something else while still hidden (Phaser does it shortly after coming back, which
  // may be too late if the game was hidden again at once): silent again.
  sound.context?.addEventListener('statechange', () => {
    if (document.hidden && sound.context.state === 'running') sync();
  });
}

/**
 * Start background music if enabled. The 1.6 MB track is loaded in the background after all the
 * pictures, and waits for the first tap if audio is locked.
 */
export function startMusic() {
  if (!prefs.music) return;
  musicWanted = true;
  if (!game.cache.audio.exists('bg')) {
    if (!musicLoader || musicLoading) return;
    musicLoading = true;
    musicLoader.load.audio('bg', 'assets/data/bg.mp3');
    musicLoader.load.once(Phaser.Loader.Events.COMPLETE, () => {
      if (game.cache.audio.exists('bg')) startMusic();
    });
    musicLoader.load.start();
    return;
  }
  const play = () => {
    if (!prefs.music) return;
    music ??= game.sound.add('bg', { loop: true, volume: MUSIC_GAIN * gainOf(prefs.musicVolume) });
    if (!music.isPlaying) music.play();
  };
  if (game.sound.locked) game.sound.once(Phaser.Sound.Events.UNLOCKED, play);
  else play();
}

/** From now on the track may be loaded, through this scene (one that is never stopped). */
export function allowMusicLoading(scene: Phaser.Scene) {
  musicLoader = scene;
  if (musicWanted) startMusic();
}

export function setMusic(on: boolean) {
  prefs.music = on;
  if (on) startMusic();
  else music?.stop();
}

export function setSounds(on: boolean) {
  prefs.sounds = on;
}

/** Switched on again after a slider was taken down to 0. */
const BACK_ON = 50;

/** From the sliders, 0 to 100; 0 switches off. */
export function setMusicVolume(volume: number) {
  prefs.musicVolume = volume || BACK_ON;
  (music as Phaser.Sound.WebAudioSound | undefined)?.setVolume(MUSIC_GAIN * gainOf(prefs.musicVolume));
  if (volume > 0 !== prefs.music) setMusic(volume > 0);
}

export function setSoundsVolume(volume: number) {
  prefs.soundsVolume = volume || BACK_ON;
  setSfxGain(gainOf(prefs.soundsVolume));
  setSounds(volume > 0);
}

export function playSound(key: string) {
  if (!prefs.sounds) return;
  // Made in code (they were button, door, die, teleport, key, finish, jump and special .mp3).
  if (key === 'button') synthButton();
  else if (key === 'door') synthDoor();
  else if (key === 'die') synthDie();
  else if (key === 'teleport') synthTeleport();
  else if (key === 'key') synthKey();
  else if (key === 'finish') synthFinish();
  else if (key === 'jump') synthJump();
  else if (key === 'rope') synthRope();
  else if (key === 'thud') synthThud();
  else if (key === 'tick') synthTick();
  else if (key === 'boom') synthBoom();
  // The special key: rising when it turns something on (picks up), lower when off (puts down).
  else if (key === 'special' || key === 'special-up') synthSpecial(true);
  else if (key === 'special-down') synthSpecial(false);
  else game.sound.play(key, { volume: gainOf(prefs.soundsVolume) });
}

/** The UI click, made in code (it was click.mp3). */
export const playClick = () => {
  if (prefs.sounds) synthClick();
};

// GameManager.PlayStopWalkingSound: footsteps while the boy walks on the ground (made in code;
// it was walking.mp3).
let walkingOn = false;

export function setWalkingSound(on: boolean) {
  const play = on && prefs.sounds;
  if (play === walkingOn) return;
  walkingOn = play;
  synthWalking(play);
}

// Fans running: louder while the boy is in the wind (0 is silence).
let windOn = 0;

export function setWindSound(level: number) {
  const to = prefs.sounds ? level : 0;
  if (to === windOn) return;
  windOn = to;
  synthWind(to);
}

// The magnet moving (the magnet level on): trolley sideways, belt while the rope drops and winds up.
let magnetOn: MagnetSound | undefined;

export function setMagnetSound(kind: MagnetSound | undefined) {
  const play = prefs.sounds ? kind : undefined;
  if (play === magnetOn) return;
  if (magnetOn) synthMagnet(false, magnetOn);
  magnetOn = play;
  if (play) synthMagnet(true, play);
}
