// The Exiled Letter — keyboard input wiring. Tile clicks are wired in
// render.buildTiles; this module owns the physical keyboard.
export function initKeyboard(handlers) {
  document.addEventListener("keydown", (ev) => {
    if (!handlers.isActive()) return;
    if (ev.key === "Enter") { ev.preventDefault(); handlers.onEnter(); return; }
    if (ev.key === "Backspace") { ev.preventDefault(); handlers.onBackspace(); return; }
    if (ev.key === "Escape") { handlers.onClear(); return; }
    if (/^[a-zA-Z]$/.test(ev.key)) handlers.onLetter(ev.key.toUpperCase());
  });
}
