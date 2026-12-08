// Pantalla de inicio
import { hasSave, loadGame, newGame } from "../saveGame.js";
import { playMusic, playSfx } from "../audio.js";

export default class TitleScene extends Phaser.Scene{
    constructor() {
        super({ key: "title" });
    }

 create() {
        this.cameras.main.setBackgroundColor("#fdfafb");

        // Fondo
        //this.add.image(400, 300, ).setDisplaySize(900, 633);

        let bg = this.add.image(800, 300, "titleImage").setOrigin(1, 0.5);
        bg.setScale(600 / bg.height);



        // Título
        this.add.text(60, 60, "IDENTITY", { font: "bold 64px monospace", fill: "#3a2a33" });
        //this.add.text(64, 132, "(título pendiente de cambio)", { font: "bold 14px monospace", fill: "#9a7f8c" });

        // Protagonista 
        //this.add.sprite(620, 330, "player", 1).setScale(6).play("player_down");


        //musica
        playMusic(this,"musicCalm");

       // Botones. continuar solo funciona si hay partida guardada
        this.createButton(190, 230, "Continuar", () => {
            playSfx(this, "click");
            loadGame(this.registry);
            this.scene.start("loading", { next: "house", text: "Recuperando tus recuerdos" });
        }, !hasSave());
        this.createButton(190, 290, "Nueva partida", () => {
            playSfx(this, "click");
            newGame(this.registry);
            this.scene.start("loading", { next: "house", text: "Despertando" });
        });
        // {} para que los ajustes sepan que vienen del título 
        this.createButton(190, 350, "Ajustes", () => {
            playSfx(this, "click");
            this.scene.start("settings", {});
        });
        
        this.createButton(190, 410, "Créditos", () => {
            playSfx(this, "click");
            this.scene.start("credits");
        });
    }
   
    // Botón
    // nineslice(x, y, clave, frame, ancho, alto, bordeIzq, bordeDer, bordeArriba, bordeAbajo)
   createButton(x, y, label, onClick, disabled = false) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        let text = this.add.text(x, y - 2, label, { font: "bold 18px monospace", fill: "#f3e9e4" }).setOrigin(0.5);

        if (disabled) {
            bg.setAlpha(0.35);
            text.setAlpha(0.35);
            return;
        }
        bg.setInteractive();
        bg.on("pointerover", () => bg.setTint(0xffc9e8));      // ratón encima, se ilumina
        bg.on("pointerout", () => bg.clearTint());
        bg.on("pointerup", onClick);
    }
}


