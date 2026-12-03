// The three-round plan and the court titles awarded at game's end.
export const ROUNDS = [
  { exiled: "E", seconds: 60 },
  { exiled: "A", seconds: 55 },
  { exiled: "S", seconds: 50 },
];

export function titleForScore(total) {
  if (total < 150) return "Apprentice Page";
  if (total < 300) return "Court Scribe";
  if (total < 450) return "Word Keeper";
  if (total < 650) return "Royal Lipogrammatist";
  return "Legend of the Exiled Court";
}
