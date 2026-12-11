import { playMusic, playSfx } from "../audio.js";
import { getProgress } from "../progress.js";

const SECONDS_PER_ROOM = 15; // para la 3a estrella
const STAR_SIZE = 48;
// Final de una incursión
// Game Over -aura rota ç
//  mente completada -ecuerdo esencial
// Recibe { win: true/false, levelId: número } desde la sala
export default class ResultScene extends Phaser.Scene {
    constructor() {
        super({ key: "result" });
    }

    // init recibe los datos que se pasan en this.scene.start y eso
    init(data) {
        this.win = data.win || false;
        this.levelId = data.levelId || 1;

        this.enemiesKilled = data.enemiesKilled || 0;
        this.candiesCollected = data.candiesCollected || 0;
        this.levelTime = data.levelTime || 0;   // <- nueva

        this.candiesMissed = data.candiesMissed || 0;
        this.totalRooms = data.totalRooms || 1;

        this.stars = 0;
        // guardamos el nivel completado
        if (this.win) {
            getProgress(this).completeLevel(this.levelId);
            this.stars = this.calculateStars();
            getProgress(this).setStars(this.levelId, this.stars);
        }

        
        
    }

    create() {
        this.cameras.main.setBackgroundColor(this.win ? "#1b1626" : "#1a0f14");
        this.add.nineslice(400, 300, "buttons", 0, 173, 157, 5, 5, 5, 5).setScale(3);

        //musica
        playMusic(this, "musicCalm");
        playSfx(this, this.win ? "win" : "lose");   // usa tu variable de victoria

        // Título distinto si gana o pierde 
        let title = this.win ? "MENTE COMPLETADA" : "TU AURA SE HA ROTO";
        let color = this.win ? "#7fd6ff" : "#ff6b81";
        this.add.text(400, 105, title, { font: "bold 30px monospace", fill: color }).setOrigin(0.5);

        // La persona del nivel 
        // frame levelId - 1, como en el parque
        //this.add.sprite(400, 175, "people", this.levelId - 1).setScale(2);

        if (this.win) {
            // personaje y estrellas
            this.add.sprite(285, 170, "people", this.levelId - 1).setScale(2);
            this.showStars(455, 170);

            // Recuerdo esencial
            // cofre dorado y texto random por ahora
            this.add.image(255, 262, "dungeon", 367).setScale(2.5);
            this.add.text(285, 250, "Recuerdo esencial", { font: "bold 16px monospace", fill: "#f4a8d9" });
            this.add.text(285, 272, "Borramos los recuerdos que nos impiden avanzar.", { font: "bold 13px monospace", fill: "#b8a9a3" });
        } else {
            // al perder no hay estrellas, el personaje va centrado
            this.add.sprite(400, 170, "people", this.levelId - 1).setScale(2);
            this.add.text(400, 255, "Vuelves al parque", { font: "bold 16px monospace", fill: "#b8a9a3" }).setOrigin(0.5);
        }


        // Resumen de la incursión
        this.add.image(285, 330, "candy").setScale(1.5);
        this.add.text(305, 330, "Caramelos obtenidos: " + this.candiesCollected, { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
        this.add.text(275, 362, "Enemigos derrotados: " + this.enemiesKilled, { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);

        // tiempo en formato mm:ss 
        let totalSec = Math.floor(this.levelTime / 1000);
        let timeText = String(Math.floor(totalSec / 60)).padStart(2, "0") + ":" + String(totalSec % 60).padStart(2, "0");
        this.add.text(275, 394, "Tiempo: " + timeText, { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);

        //this.showStars(400, 300);

        this.createButton(400, 445, "Volver al parque", "park");
        if (!this.win) {
            this.createButton(400, 503, "Reintentar", "room");
        }
    }

    createButton(x, y, label, sceneKey) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        this.add.text(x, y - 2, label, { font: "bold 18px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
        bg.setInteractive();
        bg.on("pointerover", () => bg.setTint(0xffc9e8));
        bg.on("pointerout", () => bg.clearTint());
        // Al reintentar se vuelve a pasar el nivel para que la sala sepa cuál es
        bg.on("pointerup", () => {
            playSfx(this, "click");
            this.scene.start(sceneKey, { levelId: this.levelId });
    });
    }

    calculateStars() {
        let stars = 1;
        if (this.candiesMissed === 0) stars++;
        if (this.levelTime < SECONDS_PER_ROOM * 1000 * this.totalRooms) stars++;
        return stars;
    }

    showStars(x, y) {
        let gap = STAR_SIZE + 12;   
        for (let i = 0; i < 3; i++) {
            let star = this.add.image(x + (i - 1) * gap, y, "star", 0);
            star.setDisplaySize(STAR_SIZE, STAR_SIZE);  
            let finalScale = star.scaleX;

            if (i < this.stars) {
                star.setTint(0xffd23f); // dorada
                star.setScale(0); // salen una detras de otra
                this.tweens.add({ targets: star, scale: finalScale, duration: 300, delay: 300 + i * 250, ease: "Back.Out" });
            } else {
                star.setAlpha(0.25); // apagada
            }
        }
    }
}