# Texts and settings of the game's page

What is filled in on itch.io (https://sergey4i4ik.itch.io/brain-that-level, as of 2026-12-30), kept to be used again on other sites. When the page changes, change it here too.

## Texts

- **Title:** Brain That Level
- **Tagline:** 100 small rooms, one door in each, and a trick you did not expect
- **Description:** [description.txt](description.txt). The lines in capitals are headings on the page.
- **Music credit (must be on every page):** Music: "Neon Gaming" by dopestuff (Pixabay), https://pixabay.com/music/synthwave-neon-gaming-128925/

## Classification

| Field | Value |
| --- | --- |
| Genre | Puzzle |
| Tags (10 is the most itch.io takes) | 2d, black-and-white, brain-teaser, difficult, minimalist, physics, platformer, puzzle-platformer, singleplayer, touch-friendly |
| Release status | In development |
| Price | Free, "No payments" |
| Input methods | Keyboard, Gamepad (any), Xbox controller, Touchscreen |
| Average session | A few minutes |
| Players | 1 |
| Languages | English, Russian, Romanian, Chinese (Simplified), Chinese (Traditional), French, Vietnamese, Spanish, Arabic, German, Japanese, Portuguese (Brazil), Hindi, Italian, Korean, Turkish, Polish, Ukrainian, Indonesian, Thai |
| Engine | Phaser |
| AI disclosure | Yes: code, graphics, sounds, text |
| Sensitive content | No |
| Left empty | Multiplayer, accessibility, licenses, release date, publisher, external links, store links, trailer |

itch.io asks not to use the game's or the author's name as a tag.

## Game window

HTML, embedded in the page, 960 x 460, landscape, mobile friendly, fullscreen button. Comments are on. Dark theme.

## Pictures

| File | Use |
| --- | --- |
| cover-630x500.png | Cover |
| wide-cover-2100x900.png | Wide cover, 21:9, without the title: itch.io lays the logo over it |
| social-1200x630.png | Links in social networks |
| logo-1600x300.png | Logo, transparent |
| favicon-512.png | Icon of the browser tab |
| screenshots/ | The screenshots. Order on the page: 3-wind, 4-gravity, 5-mirrors, 2-bomb, 1-rope, 6-ball, 7-teleport |
| lamp-scene.png | Not for the page: the scene the pictures are made from |

The wide cover, the social image, the logo and the favicon are made by `node promo/pictures.mjs` (other sizes: its `PICTURES`; `--scene` takes the scene anew). The screenshots are taken from the levels' recordings by `node promo/screenshots.mjs`: run it after a change in how things look (needs the dev server). Both run from the project root.

## Where things come from

If a site asks for the rights to the music or the pictures. The same is in `public/assets/data/CREDITS.txt`.

- **Music:** "Neon Gaming" by dopestuff, https://pixabay.com/music/synthwave-neon-gaming-128925/ , Pixabay Content License (https://pixabay.com/service/license-summary/).
- **Brain:** redrawn from "Brain Outline", https://purepng.com/photo/28398/clipart-brain-outline : free for commercial use, no attribution required. A similar one, public domain (CC0): https://svgsilh.com/ru/image/2729782.html . How both pages looked on 2026-12-28: [license-proof/](license-proof/) (the browser's tabs and bookmarks are cut off).

## Posts

### Update 1: quieter music, volume sliders, better keyboard play

Thank you to everyone who has played so far! Here is what changed after your first comments:

- **Volume sliders.** Music and sound effects now have their own sliders in the settings. The music also starts quieter than before.
- **Cleaner screen on a computer.** The on-screen arrows and the jump button are gone there: you play on the keyboard. On a phone they are where they were.
- **New keys.** P pauses the game, Backspace goes back in the menus.
- **Full screen.** The browser uses Esc to leave full screen, so the game now pauses when that happens.

The game is still in development. If something breaks or a level drives you mad, tell me in the comments: the level number and your browser or phone help a lot.

### Update 2: new planks and a new joystick

A small update, mostly for the eyes:

- All the wooden planks, blocks, crates and posts are drawn anew, with chips, cracks and nail holes
- The joystick has a new look, with a shiny red knob like the one on the levers

The levels play the same as before, and your progress is kept.

Thank you for playing! If something looks odd or breaks, write in the comments: the level number and your browser or phone help a lot.

### Update 3: gamepad support

You asked, so here it is: the game can now be played with a gamepad.

- Walk with the left stick or the D-pad, jump with the bottom button (A or Cross)
- The menus and the pause work with the gamepad too
- All the buttons are shown in the game: press "?" in the menu and scroll down

Connect the gamepad and press any button on it to wake it up. If something does not work, write in the comments which gamepad and browser you have.

### Update 4: a new magnet and new rails

A small update for the eyes:

- The magnet now looks like a real crane magnet: it rides on wheels under a girder and hangs on two cables.
- The triangles slide along polished steel rails with red stops at the ends.

You will meet them on levels 35, 65, 84 and 90. The puzzles are the same, and your progress is safe.

Found something odd? Write the level number in the comments. Thank you for playing!

### Update 5: four new languages

The game now speaks 20 languages! New in this update:

- 繁體中文 (Traditional Chinese)
- Українська (Ukrainian)
- Bahasa Indonesia (Indonesian)
- ไทย (Thai)

The game picks your language by itself on the first start. You can change it any time: Settings, then Language.

There are not many words in the game, but I want them to be right. If something sounds strange in your language, please tell me in the comments.

The levels are the same, and your progress is safe. Happy New Year, and thank you for playing!

### Update 6: a clearer action key, and a camera on level 38

- **The action key.** On a computer, levels that use the action key now show it for a few seconds when you enter: E / Shift. If you play with a gamepad, you will see its buttons. The lonely round button is gone from the screen. On a phone everything is where it was.
- **Level 38.** You can now see that you are being recorded, and hear the steps and jumps while you play. It should be much easier to understand where you are.
- **Skip button on level 38.** It did not appear there, however long you tried. Fixed.

The other levels are the same, and your progress is safe.

If something looks odd or breaks, write in the comments: the level number and your browser or phone help a lot. Thank you for playing!
