// Ajustes
import { getSettings, setSettings, playBeep } from "../settings.js";
import {shake, screenFlash} from "../vfx.js";

//columnas panel
const LABEL_X = 150;
const MINUS_X = 345;
const BAR_X = 380; //donde empieza barra volumen
const PLUS_X = 595;
const VALUE_X = 632; 
const TOGGLE_X = 590; //dentro del interructor

//barra volumen
const SEGMENTS = 10;
const SEG_W = 14;
const SEG_H = 22;
const SEG_GAP = 4;

const COLOR_MUSIC = 0xe643aa;     // rosa
const COLOR_EFFECTS = 0x4a9fd0;   // azul
const COLOR_OFF = 0x4a3a52;
const STYLE = { font: "bold 18px monospace", fill: "#f3e9e4" };



export default class SettingsScene extends Phaser.Scene {
    constructor() {
        super({ key: "settings" });
    }

    create() {
        this.cameras.main.setBackgroundColor("#14111a");
        this.settings = getSettings(this.registry);

        // Panel 
        this.add.nineslice(400, 290, "buttons", 0, 187, 140, 5, 5, 5, 5).setScale(3);
        this.add.text(400, 118, "AJUSTES", { font: "bold 32px monospace", fill: "#f3e9e4" }).setOrigin(0.5);

        this.createVolumenRow("Música", "music" , 175, COLOR_MUSIC, 440);
        this.createVolumenRow("Efectos", "effects", 230, COLOR_EFFECTS, 660);

        this.createToggleRow("Temblor de pantalla", 285, () => this.settings.shake, () => {
            setSettings(this.registry, "shake" , !this.settings.shake);
            shake(this, 200, 0.006); //se ve al momento si se acaba de activar
        });
        this.createToggleRow("Destellos", 240, ()  => this.settings.flash, () => {
            setSettings(this.registry, "flash" , !this.registry.flash);
            screenFlash(this, 0xffffff, 0.15, 250);
        });

        //pantalla completa
        

        let style = { font: "bold 18px monospace", fill: "#f3e9e4" };

        // Música
        // menos, barra, más 
        this.add.text(170, 198, "Música", style);
        this.add.image(330, 210, "icons", 18).setScale(3);
        this.add.image(460, 210, "auraBars", 41).setScale(4.5);   // barra rosa
        this.add.image(590, 210, "icons", 8).setScale(3);

        // Efectos
        this.add.text(170, 278, "Efectos", style);
        this.add.image(330, 290, "icons", 18).setScale(3);
        this.add.image(460, 290, "auraBars", 9).setScale(4.5);    // barra azul
        this.add.image(590, 290, "icons", 8).setScale(3);

        // Pantalla completa
        this.add.text(170, 358, "Pantalla completa", style);
        this.add.image(590, 370, "icons", 10).setScale(3);

        this.createButton(400, 470, "Volver", "title");
    }

    // Igual que en el título
    createButton(x, y, label, sceneKey) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        this.add.text(x, y - 2, label, { font: "bold 18px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
        bg.setInteractive();
        bg.on("pointerover", () => bg.setTint(0xffc9e8));
        bg.on("pointerout", () => bg.clearTint());
        bg.on("pointerup", () => this.scene.start(sceneKey));
    }
}