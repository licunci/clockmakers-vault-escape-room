# The Clockmaker's Vault

[![make.fun competition](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/licunci/clockmakers-vault-escape-room/rank.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/licunci/clockmakers-vault-escape-room/reward.svg)](https://make.fun/c/best-escape-room-game-20261221-1600)

An original escape-room game for the make.fun bounty
“Make the best escape room game”.

One room, three locks — a keypad, three dial rings, and a brass keyhole —
and every clue hidden in plain sight: a torn note in the keeper's coat,
a painting that keeps the keeper's hour, a stopped clock hiding a gear,
a music box that sings the keypad code, stained glass that wears the
dial order, and a rug that hides what the vent needs.

## Play

Serve `game/` with any static file server and open `game/index.html`
in desktop Chrome. No network, no build step, no dependencies.
Click to examine, select inventory items to use them, `H` for a hint,
`Esc` to step back, number keys on the keypad.

## Layout

- `game/index.html` — page shell and HUD
- `game/src/room.js` — the room drawn as one SVG frame, with hotspots
- `game/src/panels.js` — close-ups: note, painting, clock, music box, keypad, dials
- `game/src/state.js` — inventory, locks, the hint ladder, rating
- `game/src/audio.js` — WebAudio clicks, tune and locks (no audio files)
- `game/src/main.js` — the puzzle chain wiring it all together
- `main.ts` — copies `game/` and `screenshots/` out and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's library, unchanged

MIT licensed. All art is drawn in code; all sound is synthesized.
