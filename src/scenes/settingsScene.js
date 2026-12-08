// Ajustes
import { getSettings, setSettings } from "../settings.js";
import {shake, screenFlash} from "../vfx.js";
import { playSfx, applayMusicVolume } from "../audio.js";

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

    init(data){
        this.from = data.from || null;
    }

    create() {

if(this.from) this.scene.bringToTop();

        this.cameras.main.setBackgroundColor("#14111a");
        this.settings = getSettings(this.registry);
        //console.log(this.settings);
        // Panel 
        this.add.nineslice(400, 290, "buttons", 0, 187, 140, 5, 5, 5, 5).setScale(3);
        this.add.text(400, 118, "AJUSTES", { font: "bold 32px monospace", fill: "#f3e9e4" }).setOrigin(0.5);

        this.createVolumenRow("Música", "music" , 175, COLOR_MUSIC);
        this.createVolumenRow("Efectos", "effects", 230, COLOR_EFFECTS);

        this.createToggleRow("Temblor de pantalla", 285, () => this.settings.shake, () => {
            setSettings(this.registry, "shake" , !this.settings.shake);
            shake(this, 200, 0.006); //se ve al momento si se acaba de activar
        });
        this.createToggleRow("Destellos", 340, ()  => this.settings.flash, () => {
            setSettings(this.registry, "flash" , !this.settings.flash);
            screenFlash(this, 0xffffff, 0.15, 250);
        });

        //pantalla completa
        let refreshFullscreen = this.createToggleRow("Pantalla completa", 395, () => this.scale.isFullscreen, () => this.scale.toggleFullscreen(), true);
        //con esc se sale de la pantalla completa directamente
        this.scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, refreshFullscreen);
        this.scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, refreshFullscreen);
        //al cerrrar escena dejamos de escuchar
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>{
            this.scale.off(Phaser.Scale.Events.ENTER_FULLSCREEN, refreshFullscreen);
            this.scale.off(Phaser.Scale.Events.LEAVE_FULLSCREEN, refreshFullscreen);
        });

        this.createButton(400, 465, "Volver", () => this.goBack());
    }

    createVolumenRow(label, key, y, color){
        this.add.text(LABEL_X, y, label, STYLE).setOrigin(0,0.5);
        let valueText = this.add.text(VALUE_X, y, "", STYLE).setOrigin(0, 0.5);
        
        //cudrados barra´
        let segments = [];
        for (let i = 0; i < SEGMENTS; i ++){
            let x= BAR_X + i * (SEG_W + SEG_GAP) + SEG_W / 2;
            let segment = this.add.rectangle (x,y, SEG_W, SEG_H, COLOR_OFF);
            segment.setInteractive({useHandCursor: true});
            segment.on("pointerup", () => setVolume((i+1) / SEGMENTS));
            segments.push(segment);
        }

        //cuadrados encendidos
        let redraw = () =>{
            let lit = Math.round(this.settings[key] * SEGMENTS);
            segments.forEach((segment, i) => segment.setFillStyle(i < lit ? color : COLOR_OFF));
            valueText.setText(Math.round(this.settings[key] * 100) + "%");
        };

        let setVolume = (value) => {
            value = Phaser.Math.Clamp(Math.round(value * 10) / 10, 0 ,1); //redondeando
            setSettings(this.registry, key, value);
            redraw();
             if (key === "music") applayMusicVolume(this);
    else playSfx(this, "shoot");
        };

        //botones mas y menos
        let minus = this.add.image(MINUS_X, y, "icons", 18).setScale(3);
        let plus = this.add.image(PLUS_X, y, "icons", 8).setScale(3);
        [[minus, -0.1], [plus, 0.1]].forEach(([button, step]) => {
            button.setInteractive({useHandCursor: true});
            button.on("pointerover", () => button.setTint(0xffc9e8));
            button.on("pointerout", () => button.clearTint());
            button.on("pointerup", () => setVolume(this.settings[key] + step));
        });

        redraw();
    }

    //fila con interruptores
    createToggleRow(label, y, isOn, onClick, refreshLater = false){
        this.add.text(LABEL_X, y, label, STYLE).setOrigin(0, 0.5);
        let track = this.add.rectangle(TOGGLE_X, y, 64, 28, COLOR_OFF).setStrokeStyle(2,0xe2c3d5 );
        let knob = this.add.rectangle(TOGGLE_X - 18, y, 22, 22,  0xf3e9e4);
        let valueText = this.add.text(VALUE_X, y, "", STYLE).setOrigin(0, 0.5);

        let refresh = () => {
            let on = isOn();
            track.setFillStyle(on ? COLOR_MUSIC : COLOR_OFF);
            valueText.setText(on ? "SI" : "NO");
            //desliza bolita
            this.tweens.add({targets: knob, x: TOGGLE_X + (on ? 18 : -18), duration: 120});
        };

        track.setInteractive({useHandCursor: true});
        track.on("pointerup", () => {
            playSfx(this, "click");
            onClick();
            if(!refreshLater)refresh();
        });

        refresh();
        return refresh;
    }

    //cierra los ajustes y vuelve a la escena donde se llamo
    goBack(){
        if(this.from){
            this.scene.resume(this.from);
            this.scene.stop();
        }else{
            this.scene.start("title");
        }
    }

    // Igual que en el título
    createButton(x, y, label, onClick) {
        let bg = this.add.nineslice(x, y, "buttons", 0, 80, 15, 5, 5, 5, 5).setScale(3);
        this.add.text(x, y - 2, label, { font: "bold 18px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
        bg.setInteractive();
        bg.on("pointerover", () => bg.setTint(0xffc9e8));
        bg.on("pointerout", () => bg.clearTint());
        bg.on("pointerup", () => {
            playSfx(this, "click");
            onClick();
        });
    }
}