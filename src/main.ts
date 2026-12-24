import Phaser from 'phaser';
import './style.css';
import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { BootScene } from './scenes/BootScene';
import { SplashScene } from './scenes/SplashScene';
import { MenuScene } from './scenes/MenuScene';
import { setupOrientation } from './orientation';
import { LevelsScene } from './scenes/LevelsScene';
import { SettingsScene } from './scenes/SettingsScene';
import { LanguagesScene } from './scenes/LanguagesScene';
import { PurchasesScene } from './scenes/PurchasesScene';
import { LevelScene } from './scenes/LevelScene';
import { PauseScene } from './scenes/PauseScene';

new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#000000',
  scale: {
    mode: Phaser.Scale.EXPAND,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [BootScene, SplashScene, MenuScene, LevelsScene, SettingsScene, LanguagesScene, PurchasesScene, LevelScene, PauseScene],
});

setupOrientation();
