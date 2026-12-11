import LEVEL_DATA from "../levelData.js";
import { getProgress } from "../progress.js";
import { STICKER_COUNT } from "../stickers.js";
import { playSfx } from "../audio.js";

const STAR_COLOR = 0xffd23f;

// Pantalla final cuando se han completado todas las mentes.
// Se abre encima del parque (que queda pausado).
export default class CompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: "complete" });
    }

    create() {
        this.progress = getProgress(this);

        // fondo oscuro encima del parque
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6);
        this.add.nineslice(400, 300, "buttons", 0, 230, 185, 5, 5, 5, 5).setScale(3);

        this.add.text(400, 65, "¡TRABAJO COMPLETADO!", { font: "bold 30px monospace", fill: "#7fd6ff" }).setOrigin(0.5);

        // personaje principal a la izquierda (frame 1 = quieto mirando abajo)
        this.add.sprite(150, 260, "player", 1).setScale(4);

        this.createLevelList(270, 115);
        this.createFinalResult(400, 425);

        this.createButton(260, 540, "Seguir en el parque", () => this.backToPark());
        this.createButton(540, 540, "Volver al título", () => this.backToTitle());
    }

    // lista de mentes: icono, nombre y sus estrellas
    createLevelList(x, y) {
        const ROW_H = 27;
        for (let i = 0; i < LEVEL_DATA.length; i++) {
            let id = i + 1;
            let rowY = y + i * ROW_H;

            this.add.sprite(x, rowY, "people", i).setScale(0.55);
            this.add.text(x + 20, rowY, LEVEL_DATA[i].title, { font: "bold 15px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
            this.drawStars(x + 230, rowY, this.progress.getStars(id), 20, 24, false);
        }
    }

    // resultado del trabajo con las 3 estrellas grandes
    createFinalResult(x, y) {
        this.add.text(x, y, "RESULTADO DEL TRABAJO:", { font: "bold 20px monospace", fill: "#f4a8d9" }).setOrigin(0.5);

        let stars = this.calculateFinalStars();
        this.drawStars(x, y + 40, stars, 40, 52, true);

        // pista de lo que falta para la siguiente estrella
        let hint = "";
        if (!this.allLevelsAboveOneStar()) hint = "Consigue más de 1 estrella en todas las mentes";
        else if (this.progress.stickerCount < STICKER_COUNT) hint = "Compra todas las pegatinas en la tienda";
        if (hint) {
            this.add.text(x, y + 72, hint, { font: "bold 12px monospace", fill: "#b8a9a3" }).setOrigin(0.5);
        }
    }

    
    calculateFinalStars() {
        // 1: completar todas las mentes (si estas aqui, ya la tienes)
        // 2: todas las mentes con mas de 1 estrella
        // 3: todas las pegatinas compradas
        let stars = 1;
        if (this.allLevelsAboveOneStar()) stars++;
        if (this.progress.stickerCount === STICKER_COUNT) stars++;
        return stars;
    }

    allLevelsAboveOneStar() {
        for (let id = 1; id <= LEVEL_DATA.length; id++) {
            if (this.progress.getStars(id) <= 1) return false;
        }
        return true;
    }

    // dibuja 3 estrellas centradas en x. las primeras 'count' doradas, el resto apagadas
    drawStars(x, y, count, size, gap, animate) {
        for (let i = 0; i < 3; i++) {
            let star = this.add.image(x + (i - 1) * gap, y, "star", 0);
            star.setDisplaySize(size, size);
            let finalScale = star.scaleX;

            if (i < count) {
                star.setTint(STAR_COLOR);
                if (animate) {
                    star.setScale(0);
                    this.tweens.add({ targets: star, scale: finalScale, duration: 300, delay: 400 + i * 250, ease: "Back.Out" });
                }
            } else {
                star.setAlpha(0.25);
            }
        }
    }

    // cierra esta pantalla y deja jugar en el parque (p.ej. para ir a la tienda)
    backToPark() {
        this.scene.resume("park");
        this.scene.stop();
    }

    backToTitle() {
        this.scene.stop("park");   // el parque estaba pausado, hay que cerrarlo tambien
        this.scene.start("title");
    }

    createButton(x, y, label, onClick) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        this.add.text(x, y - 2, label, { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
        bg.setInteractive({ useHandCursor: true });
        bg.on("pointerover", () => bg.setTint(0xffc9e8));
        bg.on("pointerout", () => bg.clearTint());
        bg.on("pointerup", () => {
            playSfx(this, "click");
            onClick();
        });
    }
}