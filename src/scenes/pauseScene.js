
import { saveGame } from "../saveGame.js";
import { playSfx } from "../audio.js";


const HINT_DEFAULT = "Lo no guardado se pierde al salir";

// Menú de pausa
//  se abre ENCIMA de la sala con ESC 
export default class PauseScene extends Phaser.Scene {
    constructor() {
        super({ key: "pause" });
    }

    init (data){
        this.from = data.from || "room";
        this.canSave = data.canSave;
    }

    create() {
        // Oscurece la sala que se ve detrás
        this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6);
        this.add.nineslice(400, 300, "buttons", 0, 113, 110, 5, 5, 5, 5).setScale(3);
        this.add.text(400, 185, "PAUSA", { font: "bold 30px monospace", fill: "#f3e9e4" }).setOrigin(0.5);

       // los botones cambian según desde dónde se abre
        let options = [{ label: "Continuar", onClick: () => this.closePause() }];
        if (this.canSave !== undefined) {
            options.push({ label: "Guardar partida", onClick: () => this.save(), disabled: !this.canSave });
        }
        options.push({ label: "Ajustes", onClick: () => this.openSettings() });
        if (this.from === "room") {
            options.push({ label: "Salir al parque", onClick: () => this.leaveTo("park") });
            options.push({ label: "Salir al título", onClick: () => this.leaveTo("title") });
        } else {
            options.push({ label: "Menú principal", onClick: () => this.leaveTo("title") });
        }
        options.forEach((option, i) => this.createButton(400, 230 + i * 60, option.label, option.onClick, option.disabled));

        // avisa de si se ha guardado, o xq no puede
        if (this.canSave !== undefined) {
            this.hint = this.add.text(400, 450, this.canSave ? HINT_DEFAULT : "Solo se puede guardar en casa", { font: "bold 13px monospace", fill: "#b8a9a3" }).setOrigin(0.5);
        }

        // ESC otra vez quita pausa
        this.input.keyboard.on("keydown-ESC", () => this.closePause());
    }

    closePause() {
        this.scene.resume(this.from);
        this.scene.stop();
    }

    //uarda partida y avisa
    save() {
        let saved = saveGame(this.registry);
        this.hint.setText(saved ? "¡Partida guardada!" : "No se ha podido guardar");
        this.hint.setColor(saved ? "#7fd6ff" : "#ff6b81");
        // a los 1.5 s vuelve el texto de siempre
        this.time.delayedCall(1500, () => {
            this.hint.setText(HINT_DEFAULT);
            this.hint.setColor("#b8a9a3");
        });
    }

    //abre ajustes 
     openSettings() {
        this.scene.pause();
        this.scene.launch("settings", { from: "pause" });
    }

    // Cierra la sala y va a otra escena
    leaveTo(sceneKey) {
        this.scene.stop(this.from);
        this.scene.start(sceneKey);
    }

    // Igual que en el título, pero en vez de una escena recibe la función que hace el botón
    createButton(x, y, label, onClick, disabled = false) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        let text = this.add.text(x, y - 2, label, { font: "bold 18px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
        if (disabled) {
            bg.setAlpha(0.35);
            text.setAlpha(0.35);
            return;
        }
        bg.setInteractive();
        bg.on("pointerover", () => bg.setTint(0xffc9e8));
        bg.on("pointerout", () => bg.clearTint());
        bg.on("pointerup", ()=> {
            playSfx(this, "click");
            onClick();
        });
    }
}