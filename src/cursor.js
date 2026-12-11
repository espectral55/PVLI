const CURSOR = "url(assets/cursor.png) 32 32, auto";
const CURSOR_CLICK = "url(assets/cursorclick.png) 32 32, auto";

export function setupCursor(game) {
    // cursor normal
    game.input.setDefaultCursor(CURSOR);

    // al pulsar dentro del juego cambia al de click
    game.canvas.addEventListener("pointerdown", () => {
        game.input.setDefaultCursor(CURSOR_CLICK);
    });

    // al soltar vuelve al normal
    window.addEventListener("pointerup", () => {
        game.input.setDefaultCursor(CURSOR);
    });
}