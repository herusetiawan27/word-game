// The Exiled Letter — all DOM rendering and feedback animation.
import { streakTier, totalRounds } from "./game.js";
import { titleForScore } from "./rounds.js";

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const id of ["screen-start", "screen-play", "screen-round", "screen-end"]) {
    $(id).classList.toggle("hidden", id !== `screen-${name}`);
  }
}

export function feedbackFor(result, exiled) {
  if (!result) return { text: "Make a word without the exiled letter.", cls: "" };
  if (result.ok) {
    let text = `✓ ${result.word} +${result.points} (×${result.tier} streak)`;
    if (result.timeBonus) text += ` · +${result.timeBonus}s bonus time!`;
    return { text, cls: "good" };
  }
  switch (result.reason) {
    case "exiled":
      return { text: `✗ '${result.word}' contains the exiled letter ${exiled}`, cls: "bad" };
    case "unknown":
      return { text: `✗ '${result.word}' is not in the dictionary`, cls: "bad" };
    case "repeat":
      return { text: `✗ '${result.word}' is already banked this round`, cls: "bad" };
    case "short":
      return { text: `✗ Too short — words need 3 or more letters`, cls: "bad" };
    default:
      return { text: `✗ Refused`, cls: "bad" };
  }
}

export function buildTiles(exiled, onTile) {
  const wrap = $("tiles");
  wrap.innerHTML = "";
  for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "tile" + (ch === exiled ? " exiled" : "");
    b.textContent = ch;
    b.disabled = ch === exiled;
    b.addEventListener("click", () => onTile(ch));
    wrap.appendChild(b);
  }
}

export function renderPlay(state, buffer, feedback, animate) {
  $("hudScore").textContent = String(state.score);
  $("hudRound").textContent = `${state.roundIndex + 1} / ${totalRounds()}`;
  $("hudStreak").textContent = `🔥 ${state.streak} · ×${streakTier(state.streak)}`;
  $("hudExiled").textContent = state.exiled;
  $("exiledTile").textContent = state.exiled;
  const pct = Math.max(0, (state.timeLeft / state.roundSeconds) * 100);
  const fill = $("timerFill");
  fill.style.width = pct + "%";
  fill.classList.toggle("low", state.timeLeft <= 10);
  $("timerText").textContent = `${Math.ceil(state.timeLeft)}s`;
  const buf = $("buffer");
  buf.textContent = buffer || "\u00A0";
  buf.classList.remove("shake", "pop");
  if (animate) { void buf.offsetWidth; buf.classList.add(animate); }
  const fb = $("feedback");
  fb.textContent = feedback.text;
  fb.className = "feedback " + (feedback.cls || "");
  const list = $("hoardList");
  list.innerHTML = "";
  state.banked.forEach((entry, i) => {
    const li = document.createElement("li");
    if (i === state.banked.length - 1 && animate === "pop") li.className = "fly-in";
    li.innerHTML = `<span>${entry.word}</span><span class="chip">+${entry.points}</span>`;
    list.appendChild(li);
  });
}

export function renderRoundEnd(state) {
  const r = state.roundResults[state.roundResults.length - 1];
  $("roundTitle").textContent = `Round ${state.roundIndex + 1} Complete`;
  $("roundScore").textContent = String(r.score);
  $("roundCount").textContent = String(r.count);
  $("roundBest").textContent = r.count ? `${r.bestWord} · ${r.bestPoints}` : "—";
  const list = $("gotawayList");
  list.innerHTML = "";
  for (const m of state.missed) {
    const li = document.createElement("li");
    li.innerHTML = `<span>${m.word}</span><span class="chip">+${m.points}</span>`;
    list.appendChild(li);
  }
  $("nextRoundBtn").textContent =
    state.roundIndex >= totalRounds() - 1 ? "See Final Results →" : "Next Round →";
}

export function renderEnd(state) {
  $("finalScore").textContent = String(state.score);
  $("courtTitle").textContent = titleForScore(state.score);
  const exiledByRound = ["E", "A", "S"];
  const list = $("recapList");
  list.innerHTML = "";
  state.roundResults.forEach((r, i) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>Round ${i + 1} · ${exiledByRound[i]} exiled · ${r.count} words · best ${r.bestWord}</span><strong>${r.score} pts</strong>`;
    list.appendChild(li);
  });
}
