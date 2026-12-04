# SHRINKWORD

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tigapandax/word-game-1204-akun1/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Tigapandax/word-game-1204-akun1/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game where the hidden word fights back: guess a 7-letter word in 8 tries,
but every guess that lands **zero** letters in the right spot makes the hidden
word **shrink** — a new word one letter shorter (7 → 6 → 5 → 4) takes its place,
worth fewer points. Land at least one green letter to hold the word still.
Win by guessing the word that is active right now; lose if it shrinks below
4 letters or your guesses run out.

Built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## Play

Serve `game/` with any static file server and open `index.html` in desktop
Chrome — no install, no network, no build step:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

Type on your keyboard or click the on-screen keys. Enter = guess,
Backspace = erase, R = next round. The in-game Word bank lists every legal
guess for the current length; hints reveal one exact letter for −50 points.

## Structure

- `game/index.html` — the whole game: word bank (717 words), pure game logic
  (`createGame`, `applyGuess`, `evaluateGuess`, `useHint`) and the browser UI.
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `buildDossier`.
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged
  from the bounty kit starter.
- `screenshots/` — real renders of the game (how-to-play, mid-game, win, lose).
- `tools/test-logic.mjs` — node test: simulates win, shrink 7→6→5, and both
  losing paths against the pure logic in `game/index.html`.

```sh
node tools/test-logic.mjs
MAKEFUN_OUTPUT_DIR=/tmp/wordgame-out node main.ts
```

MIT licensed — see `LICENSE`.
