
//nombre con el que se guardan en el navegador
const STORAGE_KEY = "identitySettings";

//valores default
const DEFAULTS = {
    music: 0.7, //volumen musica
    effects: 0.7, //volumen efectos
    shake: true, //temblor pantall
    flash: true //destellos 
}

export function getSettings(registry){
    if(!registry.has("settings")){
        let saved = {};
        try {
            saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch (error){
            saved = {}; //si el navegador no deja leer usar lso defauñt
        }
        //lso dedault primero y encima lo guardado, si algo falta usar o defaukt
        registry.set("settings", {...DEFAULTS, ...saved});
    }
     // seguro: si falta algún ajuste o trae un valor raro, vuelve el de por defecto
    let settings = registry.get("settings");
    for (let key in DEFAULTS) {
        if (typeof settings[key] !== typeof DEFAULTS[key] || Number.isNaN(settings[key])) {
            settings[key] = DEFAULTS[key];
        }
    }
    return settings;
}

//cambia ajuste y guarda en navegador
export function setSettings(registry, key, value){
    let settings = getSettings(registry);
    settings[key] = value;
    try{
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }catch (error){
        //no se guarda,el ajuste vale mientras no se recargue la pagina
    }
}

export function getVolume(registry, kind){
    return getSettings(registry)[kind];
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