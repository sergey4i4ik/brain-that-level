import Phaser from 'phaser';
import { initSfx, synthJump, synthSpecial, synthButton, synthClick, synthDie, synthDoor, synthFinish, synthKey, synthTeleport, synthWalking, synthMagnet, type MagnetSound } from './sfx';
import { prefs } from './storage';

// Port of the audio part of GameManager.cs: looping music at 0.1 volume + one-shot sounds.
let game: Phaser.Game;
let music: Phaser.Sound.BaseSound | undefined;
let musicLoading = false;

export function initAudio(g: Phaser.Game) {
  game = g;
  initSfx(g);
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
  if (!prefs.sounds) return;
  // Made in code (they were button, door, die, teleport, key, finish, jump and special .mp3).
  if (key === 'button') synthButton();
  else if (key === 'door') synthDoor();
  else if (key === 'die') synthDie();
  else if (key === 'teleport') synthTeleport();
  else if (key === 'key') synthKey();
  else if (key === 'finish') synthFinish();
  else if (key === 'jump') synthJump();
  // The special key: rising when it turns something on (picks up), lower when off (puts down).
  else if (key === 'special' || key === 'special-up') synthSpecial(true);
  else if (key === 'special-down') synthSpecial(false);
  else game.sound.play(key);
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

// The magnet moving (level 33 on): trolley sideways, belt while the rope drops and winds up.
let magnetOn: MagnetSound | undefined;

export function setMagnetSound(kind: MagnetSound | undefined) {
  const play = prefs.sounds ? kind : undefined;
  if (play === magnetOn) return;
  if (magnetOn) synthMagnet(false, magnetOn);
  magnetOn = play;
  if (play) synthMagnet(true, play);
}
