// The Exiled Letter — pure game logic. No DOM, no timers, no I/O.
// Importable in plain Node for testing; the browser layer drives it.
import { DICTIONARY, WORDS, LETTER_VALUES } from "./words.js";
import { ROUNDS } from "./rounds.js";
import { mulberry32 } from "./random.js";

export function scoreWord(word) {
  const w = word.toLowerCase();
  let base = 0;
  for (const ch of w) base += LETTER_VALUES[ch] ?? 0;
  let bonus = 0;
  if (w.length >= 8) bonus = 12;
  else if (w.length >= 6) bonus = 5;
  return base + bonus;
}

export function streakTier(streak) {
  if (streak >= 9) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

export function createGame(seed = 1) {
  const state = {
    seed,
    rng: mulberry32(seed),
    roundIndex: 0,
    phase: "play", // play | roundEnd | gameEnd
    score: 0,
    roundScore: 0,
    streak: 0,
    bestStreak: 0,
    banked: [], // [{ word, points }] for the current round
    used: new Set(),
    timeLeft: ROUNDS[0].seconds,
    roundSeconds: ROUNDS[0].seconds,
    exiled: ROUNDS[0].exiled,
    roundResults: [], // [{ score, count, bestWord, bestPoints }]
    missed: [],
  };
  return state;
}

function refuse(state, reason, word) {
  state.streak = 0;
  return { ok: false, reason, word };
}

export function submitWord(state, rawWord) {
  const word = String(rawWord || "").toUpperCase().trim();
  if (word.length < 3) return refuse(state, "short", word);
  if (word.includes(state.exiled)) return refuse(state, "exiled", word);
  if (!DICTIONARY.has(word.toLowerCase())) return refuse(state, "unknown", word);
  if (state.used.has(word)) return refuse(state, "repeat", word);

  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  const tier = streakTier(state.streak);
  const points = scoreWord(word) * tier;
  let timeBonus = 0;
  if (state.streak % 5 === 0) {
    timeBonus = 4;
    state.timeLeft += timeBonus;
  }
  state.used.add(word);
  state.banked.push({ word, points });
  state.roundScore += points;
  state.score += points;
  return { ok: true, word, points, tier, streak: state.streak, timeBonus };
}

export function tick(state, seconds) {
  if (state.phase !== "play") return state;
  state.timeLeft = Math.max(0, state.timeLeft - seconds);
  if (state.timeLeft <= 0) finishRound(state);
  return state;
}

export function missedWords(state, count = 3) {
  const exiled = state.exiled.toLowerCase();
  const candidates = [];
  for (const w of WORDS) {
    if (w.includes(exiled)) continue;
    if (state.used.has(w.toUpperCase())) continue;
    candidates.push({ word: w.toUpperCase(), points: scoreWord(w) });
  }
  candidates.sort((a, b) => b.points - a.points || (a.word < b.word ? -1 : 1));
  // Light deterministic variety: rotate the top pool by the round index.
  const pool = candidates.slice(0, 12);
  const rot = state.roundIndex * 3;
  const rotated = pool.slice(rot).concat(pool.slice(0, rot));
  return rotated.slice(0, count);
}

export function finishRound(state) {
  if (state.phase !== "play") return state;
  state.missed = missedWords(state, 3);
  const best = state.banked.reduce(
    (acc, b) => (b.points > acc.points ? b : acc),
    { word: "—", points: 0 }
  );
  state.roundResults.push({
    score: state.roundScore,
    count: state.banked.length,
    bestWord: best.word,
    bestPoints: best.points,
  });
  state.phase = "roundEnd";
  return state;
}

export function advance(state) {
  if (state.roundIndex >= ROUNDS.length - 1) {
    state.phase = "gameEnd";
    return state;
  }
  state.roundIndex += 1;
  const plan = ROUNDS[state.roundIndex];
  state.exiled = plan.exiled;
  state.roundSeconds = plan.seconds;
  state.timeLeft = plan.seconds;
  state.roundScore = 0;
  state.streak = 0;
  state.banked = [];
  state.used = new Set();
  state.missed = [];
  state.phase = "play";
  return state;
}

export function totalRounds() {
  return ROUNDS.length;
}
