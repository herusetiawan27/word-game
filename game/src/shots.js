// The Exiled Letter — deterministic screenshot scenes (?shot=...&seed=1).
// Each scene fabricates the exact state the renderer should draw; no
// timers run in shot mode.
import { createGame } from "./game.js";

export function buildShot(name) {
  if (name === "start") return { screen: "start" };

  if (name === "play") {
    const state = createGame(1);
    state.score = 61;
    state.roundScore = 61;
    state.streak = 4;
    state.timeLeft = 34;
    state.banked = [
      { word: "STAR", points: 8 },
      { word: "GRAIN", points: 11 },
      { word: "MOON", points: 9 },
      { word: "CLOUD", points: 13 },
      { word: "WIT", points: 7 },
    ];
    state.used = new Set(state.banked.map((b) => b.word));
    return {
      screen: "play",
      state,
      buffer: "TRAI",
      feedback: { text: "✓ WIT +7 (×2 streak)", cls: "good" },
    };
  }

  if (name === "reveal") {
    const state = createGame(1);
    state.score = 61;
    state.roundScore = 61;
    state.phase = "roundEnd";
    state.banked = [
      { word: "STAR", points: 8 },
      { word: "GRAIN", points: 11 },
      { word: "MOON", points: 9 },
      { word: "CLOUD", points: 13 },
      { word: "WIT", points: 7 },
    ];
    state.used = new Set(state.banked.map((b) => b.word));
    state.roundResults = [{ score: 61, count: 5, bestWord: "CLOUD", bestPoints: 13 }];
    state.missed = [
      { word: "OUTLAW", points: 12 },
      { word: "VALOR", points: 10 },
      { word: "HARBOR", points: 13 },
    ];
    return { screen: "round", state };
  }

  if (name === "end") {
    const state = createGame(1);
    state.score = 214;
    state.phase = "gameEnd";
    state.roundResults = [
      { score: 61, count: 5, bestWord: "CLOUD", bestPoints: 13 },
      { score: 88, count: 7, bestWord: "JOURNEY", bestPoints: 21 },
      { score: 65, count: 6, bestWord: "QUICK", bestPoints: 17 },
    ];
    return { screen: "end", state };
  }

  return null;
}
