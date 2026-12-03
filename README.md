# The Exiled Letter

**One letter is banished each round. Every word you make must live without it.**

A lipogram word game with a royal-court theme, built for make.fun.

[![make.fun · Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/herusetiawan27/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/herusetiawan27/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

## How to play

1. Each round one letter is **EXILED** — any word containing it is refused.
2. Type a word of 3+ letters from the built-in dictionary (2,100+ words) and press **Enter** to bank it. Longer words and rarer letters score more (letter values 1–8, +5 length bonus at 6+ letters, +12 at 8+).
3. Streaks raise your score multiplier (×2 at a 3-word streak, ×3 at 6, ×4 at 9+); every 5-word streak adds **+4 seconds**. A refused word resets your streak and clears what you typed.
4. Three rounds — **E** is exiled first, then **A**, then **S** — and the clock shrinks each round (60s → 55s → 50s). After each round, see the high-value legal words that "got away", and at the end earn a court title from *Apprentice Page* to *Legend of the Exiled Court*.

**Controls:** type on the keyboard or click the letter tiles · **Backspace** deletes · **Enter** banks the word · a refused word clears itself, so you start fresh. The exiled tile is slashed and disabled.

## Run locally

```sh
node serve.ts
# → http://localhost:8080
```

No build step and no dependencies: `game/` is plain HTML/CSS/JS (ES modules) with a hand-authored dictionary, seeded RNG, pure game logic in `game/src/game.js`, and tiny WebAudio bleeps generated in code. Deterministic screenshot scenes are available at `?shot=start|play|reveal|end&seed=1`.

## License

MIT — see [LICENSE](LICENSE).
