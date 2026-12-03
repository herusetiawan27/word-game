// The Exiled Letter — boot & game controller.
import { createGame, submitWord, tick, advance } from "./game.js";
import { showScreen, buildTiles, renderPlay, renderRoundEnd, renderEnd, feedbackFor } from "./render.js";
import { initKeyboard } from "./input.js";
import { buildShot } from "./shots.js";

const params = new URLSearchParams(location.search);
const shotName = params.get("shot");
const seedParam = Number(params.get("seed") || "1");

// --- tiny WebAudio bleeps (generated, no audio files) ---
let audioCtx = null;
let muted = false;
function tone(freq, dur = 0.09, type = "sine", when = 0) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t = audioCtx.currentTime + when;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(t); osc.stop(t + dur);
  } catch { /* audio unavailable — stay silent */ }
}
const sfx = {
  accept: () => { tone(660, 0.08); tone(880, 0.1, "sine", 0.07); },
  refuse: () => tone(140, 0.16, "sawtooth"),
  roundEnd: () => { tone(523, 0.1); tone(659, 0.1, "sine", 0.1); tone(784, 0.16, "sine", 0.2); },
};
document.getElementById("muteBtn").addEventListener("click", () => {
  muted = !muted;
  document.getElementById("muteBtn").textContent = muted ? "♪ Sound: Off" : "♪ Sound: On";
});

// --- live game controller ---
let state = null;
let buffer = "";
let feedback = feedbackFor(null, "E");
let timerId = null;

function draw(animate) {
  renderPlay(state, buffer, feedback, animate);
}

function startRound() {
  buffer = "";
  feedback = feedbackFor(null, state.exiled);
  buildTiles(state.exiled, (ch) => { if (ch !== state.exiled && buffer.length < 12) { buffer += ch; draw(); } });
  showScreen("play");
  draw();
  stopTimer();
  timerId = setInterval(() => {
    tick(state, 0.25);
    if (state.phase === "roundEnd") {
      stopTimer();
      sfx.roundEnd();
      renderRoundEnd(state);
      showScreen("round");
    } else {
      draw();
    }
  }, 250);
}
function stopTimer() { if (timerId) { clearInterval(timerId); timerId = null; } }

function newGame(seed) {
  state = createGame(seed);
  startRound();
}

function doSubmit() {
  if (!state || state.phase !== "play") return;
  const result = submitWord(state, buffer);
  feedback = feedbackFor(result, state.exiled);
  if (result.ok) { sfx.accept(); buffer = ""; draw("pop"); }
  else { sfx.refuse(); draw("shake"); }
}

initKeyboard({
  isActive: () => !!state && state.phase === "play" && !shotName,
  // The keyboard accepts every letter — typing the exiled one is how the
  // player meets the "contains the exiled letter" refusal. Only the
  // on-screen exiled tile is disabled.
  onLetter: (ch) => { if (buffer.length < 12) { buffer += ch; draw(); } },
  onBackspace: () => { buffer = buffer.slice(0, -1); draw(); },
  onClear: () => { buffer = ""; draw(); },
  onEnter: doSubmit,
});

document.getElementById("startBtn").addEventListener("click", () => {
  newGame((Date.now() % 100000) + 1);
});
document.getElementById("nextRoundBtn").addEventListener("click", () => {
  advance(state);
  if (state.phase === "gameEnd") { renderEnd(state); showScreen("end"); }
  else startRound();
});
document.getElementById("againBtn").addEventListener("click", () => {
  newGame((Date.now() % 100000) + 7);
});

// --- boot: screenshot mode or the start screen ---
const shot = shotName ? buildShot(shotName) : null;
if (shot) {
  if (shot.screen === "start") {
    showScreen("start");
  } else if (shot.screen === "play") {
    state = shot.state;
    buildTiles(state.exiled, () => {});
    showScreen("play");
    renderPlay(state, shot.buffer, shot.feedback, null);
  } else if (shot.screen === "round") {
    renderRoundEnd(shot.state);
    showScreen("round");
  } else if (shot.screen === "end") {
    renderEnd(shot.state);
    showScreen("end");
  }
} else {
  showScreen("start");
}
