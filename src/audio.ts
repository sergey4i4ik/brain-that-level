import Phaser from 'phaser';
import { prefs } from './storage';

// Port of the audio part of GameManager.cs: looping music at 0.1 volume + one-shot sounds.
let game: Phaser.Game;
let music: Phaser.Sound.BaseSound | undefined;
let musicLoading = false;

export function initAudio(g: Phaser.Game) {
  game = g;
}

/**
 * Start background music if enabled. The 3 MB track is loaded in the background on first
 * use (so it does not delay the splash), and waits for the first tap if audio is locked.
 */
export function startMusic(scene?: Phaser.Scene) {
  if (!prefs.music) return;
  if (!game.cache.audio.exists('bg')) {
    if (!scene || musicLoading) return;
    musicLoading = true;
    scene.load.audio('bg', 'assets/sounds/bg.mp3');
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => startMusic());
    scene.load.start();
    return;
  }
  const play = () => {
    if (!prefs.music) return;
    music ??= game.sound.add('bg', { loop: true, volume: 0.1 });
    if (!music.isPlaying) music.play();
  };
  if (game.sound.locked) game.sound.once(Phaser.Sound.Events.UNLOCKED, play);
  else play();
}

export function setMusic(on: boolean, scene?: Phaser.Scene) {
  prefs.music = on;
  if (on) startMusic(scene);
  else music?.stop();
}

export function setSounds(on: boolean) {
  prefs.sounds = on;
}

export function playSound(key: string) {
  if (prefs.sounds) game.sound.play(key);
}

export const playClick = () => playSound('click');

// GameManager.PlayStopWalkingSound: a looping footsteps track while the boy walks on the ground.
let walking: Phaser.Sound.BaseSound | undefined;

export function setWalkingSound(on: boolean) {
  const play = on && prefs.sounds && game.cache.audio.exists('walking');
  if (play && !walking?.isPlaying) {
    walking ??= game.sound.add('walking', { loop: true });
    walking.play();
  } else if (!play && walking?.isPlaying) {
    walking.stop();
  }
}
