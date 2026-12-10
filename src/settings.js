
//nombre con el que se guardan en el navegador
const STORAGE_KEY = "identitySettings";

//valores default
const DEFAULTS = {
    music: 0.7, //volumen musica
    effects: 0.7, //volumen efectos
    shake: true, //temblor pantall
    flash: true //destellos 
}

export class Settings extends Phaser.Events.EventEmitter {
    #values;

    constructor() {
        super();
        let saved = {};
        try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch (e) {}
        this.#values = { ...DEFAULTS, ...saved };
        for (let key in DEFAULTS) {   // la misma validación que ya teníais
            if (typeof this.#values[key] !== typeof DEFAULTS[key] || Number.isNaN(this.#values[key])) {
                this.#values[key] = DEFAULTS[key];
            }
        }
    }

    get music()   { return this.#values.music; }
    get effects() { return this.#values.effects; }
    get shake()   { return this.#values.shake; }
    get flash()   { return this.#values.flash; }

    set(key, value) {
        if (!(key in DEFAULTS)) return;  
        this.#values[key] = value;
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.#values)); } catch (e) {}
        this.emit("changed", key, value);
    }

    toggle(key) { this.set(key, !this.#values[key]); }
}

export function getSettings(scene) {
    return scene.registry.get("settings");
}

//pitido cortito para comprobar volumen
export function playBeep(scene, volume, frequency = 660){
    let ctx = scene.sound.context; //solo existe si el navegador usa webaudio
    let level = volume * 0.15; 
    if (!ctx || level < 0.001) return;

    let oscillator = ctx.createOscillator();
    let gain = ctx.createGain();
    oscillator.type = "square";
    oscillator.frequency.value = frequency;

    //empieza al volumen elegido y ya depsues baja
    gain.gain.setValueAtTime(level, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);

    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + 0.12);
}

//pantalla comppleta
export function setupFullscreen(scale){
    scale.on(Phaser.Scale.Events.ENTER_FULLSCREEN, () => {
        scale.scaleMode = Phaser.Scale.FIT;
        scale.displaySize.setAspectMode(Phaser.Scale.FIT); //i¡sin esto el juego se estira
        scale.autoCenter = Phaser.Scale.CENTER_BOTH; //centrado tb en verticsl
        scale.refresh();
    });
    scale.on(Phaser.Scale.Events.LEAVE_FULLSCREEN, () => {
        scale.scaleMode = Phaser.Scale.NONE;
        scale.displaySize.setAspectMode(Phaser.Scale.NONE); //i¡sin esto el juego se estira
        scale.autoCenter = Phaser.Scale.CENTER_HORIZONTALLY; //centrado tb en verticsl
        scale.setZoom(1); //lo devuelve al tamaño pequeñito
    })
}