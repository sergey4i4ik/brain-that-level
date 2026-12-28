import Phaser from 'phaser';
import './style.css';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { SplashScene } from './scenes/SplashScene';
import { MenuScene } from './scenes/MenuScene';
import { setupGamepad } from './gamepad';
import { setupOrientation } from './orientation';
import { LevelsScene } from './scenes/LevelsScene';
import { SettingsScene } from './scenes/SettingsScene';
import { LanguagesScene } from './scenes/LanguagesScene';
import { SupportScene } from './scenes/SupportScene';
import { LevelScene } from './scenes/LevelScene';
import { EndingScene } from './scenes/EndingScene';
import { PauseScene } from './scenes/PauseScene';
import { HelpScene } from './scenes/HelpScene';
import { ControlsScene } from './scenes/ControlsScene';
import { WarmupScene } from './scenes/WarmupScene';
import { DevPickerScene } from './scenes/DevPickerScene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000000',
  input: { activePointers: 3 }, // hold an arrow and jump at the same time
  scale: {
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [BootScene, WarmupScene, SplashScene, MenuScene, LevelsScene, SettingsScene, LanguagesScene, SupportScene, LevelScene, ControlsScene, PauseScene, HelpScene, EndingScene, ...(import.meta.env.DEV ? [DevPickerScene] : [])],
});

setupOrientation();
setupGamepad(game);

// Dev only: lets the browser console and test scripts reach the game.
if (import.meta.env.DEV) (window as unknown as { __game: Phaser.Game }).__game = game;
