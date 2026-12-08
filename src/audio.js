import { getVolume } from "./settings.js";

//codigo para hacer musica 

//mini diccionario pa no perderme:
//hz, cuantas veces vibra el sonido por segundo, mas hz, mas agudo
//onda, la forma q tiene el sonido
//compas, trocito de la cancion, cada 1 8 pasos


//22050 es justo la mitat de un cd, por lo q solo puede sonar hata ciertos hz, 
//asi q se oye mas apagado, como una consola antigua, retro
const SAMPLE_RATE = 22050;

 //con el mismo numero la musica siempre suena mas baja que los efectos
const MUSIC_LEVEL = 0.5;

//tiempo min entre dos sonidos iguales
const MIN_GAP = 40;

// as formas de onda. cada una recibe por donde va la onda (de 0 a 1) 
// devuelve un numero entre -1 y 1
const WAVES = {
    sine: (p) => Math.sin(p * 2 * Math.PI), 
    square: (p) => (p < 0.5 ? 1 : -1), 
    pulse: (p) => (p < 0.25 ? 1 : -1), 
    triangle: (p) => 4 * Math.abs(p - 0.5) - 1, 
    saw: (p) => 2 * p - 1 
}; 
// el ruido, noise, no esta aqui, xq es random, numeros al azar, eso con addtone


//cuants teclas hay desde el do hasta cad nota, do es 0, re 2 y asi. 
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };


//esto son los efetos
//cada uno es como una lista de tonos que suenan a la vez, o uno detras de otro, start
//from y to, son secuencia inicial y final, hz o el nombre de la nota
//curve es lo rapido q se apaga
const SFX = {
    shoot: [{ wave: "square", from: 900, to: 250, duration: 0.11, volume: 0.22, curve: 2 }],
    enemyShoot: [{ wave: "pulse", from: 520, to: 300, duration: 0.14, volume: 0.14, curve: 2 }],
    hit: [
        { wave: "noise", from: 5000, to: 2000, duration: 0.08, volume: 0.25, curve: 2 },
        { wave: "square", from: 320, to: 140, duration: 0.09, volume: 0.18, curve: 2 }
    ],
    enemyDie: [
        { wave: "noise", from: 3500, to: 300, duration: 0.4, volume: 0.3, curve: 1.5 },
        { wave: "triangle", from: 440, to: 60, duration: 0.4, volume: 0.4, curve: 1.5 }
    ],
    hurt: [
        { wave: "saw", from: 330, to: 70, duration: 0.3, volume: 0.28, curve: 1.5 },
        { wave: "noise", from: 2000, to: 500, duration: 0.2, volume: 0.22, curve: 2 }
    ],
    shield: [
        { wave: "triangle", from: 1320, to: 1980, duration: 0.25, volume: 0.3, curve: 2 },
        { wave: "sine", from: 2640, duration: 0.3, start: 0.03, volume: 0.12, curve: 2 }
    ],
    //candy y buy son 2 o 4 noras seguidas subiendo, pa q suene a premio
    candy: [
        { wave: "square", from: "B5", duration: 0.07, volume: 0.16, curve: 0.5 },
        { wave: "square", from: "E6", duration: 0.16, start: 0.07, volume: 0.16, curve: 1.5 }
    ],
    buy: [
        { wave: "square", from: "C6", duration: 0.07, volume: 0.16, curve: 0.5 },
        { wave: "square", from: "E6", duration: 0.07, start: 0.07, volume: 0.16, curve: 0.5 },
        { wave: "square", from: "G6", duration: 0.07, start: 0.14, volume: 0.16, curve: 0.5 },
        { wave: "square", from: "C7", duration: 0.25, start: 0.21, volume: 0.16, curve: 1.5 }
    ],
    //deny es lo contrario, 2 nots bajando, pa q suene a, nana no puedes
    deny: [
        { wave: "square", from: 220, duration: 0.1, volume: 0.2, curve: 0.5 },
        { wave: "square", from: 165, duration: 0.16, start: 0.1, volume: 0.2, curve: 1.5 }
    ],
    click: [{ wave: "pulse", from: 1400, to: 1000, duration: 0.04, volume: 0.18, curve: 1.5 }],
    heal: [
        { wave: "triangle", from: "C5", duration: 0.1, volume: 0.3, curve: 0.5 },
        { wave: "triangle", from: "E5", duration: 0.1, start: 0.1, volume: 0.3, curve: 0.5 },
        { wave: "triangle", from: "G5", duration: 0.25, start: 0.2, volume: 0.3, curve: 1.5 }
    ],
    unlock: [
        { wave: "square", from: "G5", duration: 0.08, volume: 0.16, curve: 0.5 },
        { wave: "square", from: "C6", duration: 0.22, start: 0.08, volume: 0.16, curve: 1.5 }
    ],
    //el aura sube de grave a agudo cuando se activa, y al revez al desastivarse
    auraOn: [
        { wave: "sine", from: 150, to: 900, duration: 0.55, volume: 0.4, curve: 1 },
        { wave: "triangle", from: 300, to: 1800, duration: 0.55, volume: 0.15, curve: 1.5 }
    ],
    auraOff: [{ wave: "sine", from: 700, to: 110, duration: 0.45, volume: 0.4, curve: 1.5 }],
    win: [
        { wave: "triangle", from: "C5", duration: 0.14, volume: 0.3, curve: 0.5 },
        { wave: "triangle", from: "E5", duration: 0.14, start: 0.12, volume: 0.3, curve: 0.5 },
        { wave: "triangle", from: "G5", duration: 0.14, start: 0.24, volume: 0.3, curve: 0.5 },
        { wave: "triangle", from: "C6", duration: 0.7, start: 0.36, volume: 0.3, curve: 1.5 },
        { wave: "square", from: "E6", duration: 0.7, start: 0.36, volume: 0.07, curve: 1.5 }
    ],
    //pa perder notas graves q bajan, suena triste
    lose: [
        { wave: "saw", from: "E4", duration: 0.22, volume: 0.2, curve: 0.5 },
        { wave: "saw", from: "D#4", duration: 0.22, start: 0.22, volume: 0.2, curve: 0.5 },
        { wave: "saw", from: "D4", duration: 0.22, start: 0.44, volume: 0.2, curve: 0.5 },
        { wave: "saw", from: "C4", duration: 0.7, start: 0.66, volume: 0.2, curve: 1.5 }
    ],
    bossStart: [
        { wave: "saw", from: 90, to: 45, duration: 1, volume: 0.35, curve: 1 },
        { wave: "noise", from: 800, to: 100, duration: 1, volume: 0.3, curve: 1 }
    ],
    phase2: [
        { wave: "noise", from: 6000, to: 300, duration: 0.6, volume: 0.3, curve: 1 },
        { wave: "saw", from: 600, to: 80, duration: 0.6, volume: 0.3, curve: 1.5 }
    ]
};

//musiquita
//bpm, lo rapida q es, pulsos por minuto
//chords, 1 acorde x compas, la cancion dura tantos compas como acordes, 
//   Am, La menos, suena triste. C, do mayor, suena alegre
//bass, notas graves de abajo, style: long, notas largas. pulse, nota corta
//arp, arpegio, osea tocar notes de acorde una a una, patter te dice cual tocar en cad paso
//lead es la melodia, lo q canta entiendo yo. 
//   simbolo por paso, 1 la nota, - es q sigue sonando, · es silencio. 8 simbolos x acorde
//drums, la bateria. null es q no hay, rock o double, es con bombo de mas
// Am,F, C y G es una de las comb de acordes mas usadas del pop, datazo
const TRACKS = {
    // tranquilita, pa titulo,casa y parque
    musicCalm: {
        bpm: 84,
        chords: ["Am","Am", "F", "F","C", "C", "G", "G"],
        bass: { wave: "triangle", volume:0.34, style:"long" },
        arp: { wave: "triangle", volume: 0.12, pattern: [0,1,2,3,2,1,2,1], octave: 12 },
        lead: {
            wave: "triangle", volume:0.2,
            notes: [
                "E5 - - - D5 - C5 - A4 - - - - - . .",
                "C5 - - - A4 - C5 - D5 - - - - - . .",
                "E5 - G5 - E5 - D5 - C5 - - - - - . .",
                "D5 - - - B4 - D5 - G4 - - - - - - -"
            ].join(" ")
        },
        drums: null
    },
    // movidita, pa las salas
    musicBattle: {
        bpm: 150,
        chords:["Em", "Em", "C", "D", "Em", "Em", "C", "B"],
        bass: { wave: "square", volume:0.16, style: "pulse" },
        arp: { wave: "pulse", volume:0.06, pattern: [0,1,2,1, 2,3,2,1], octave: 12 },
        lead:{
            wave: "square", volume:0.1,
            notes: [
                "E5 . G5 . B5 . A5 G5",
                "E5 . G5 . F#5 - E5 .",
                "C5 . E5 . G5 . E5 .",
                "D5 . F#5 . A5 . F#5 D5",
                "E5 . G5 . B5 . A5 G5",
                "B5 - A5 - G5 - F#5 -",
                "G5 . E5 . C5 . E5 G5",
                "F#5 - D#5 - B4 - . ."
            ].join(" ")
        },
        drums: "rock"
    },
    // agresiva, paal el jefe
    musicBoss: {
        bpm: 170,
        chords:["Dm", "Dm", "Bb", "A", "Dm", "Gm", "Bb", "A"],
        bass:{ wave: "saw", volume:0.14, style: "pulse" },
        arp:{ wave: "saw", volume:0.05, pattern:[0,2,1,2,0,2,3,2], octave: 12 },
        lead: {
            wave: "square", volume: 0.1,
            notes: [
                "D5 . D5 F5 . A5 . F5",
                "D5 . F5 A5 . G5 F5 .",
                "Bb4 . D5 F5 . D5 . Bb4",
                "C#5 . E5 A5 . G5 E5 .",
                "D5 . D5 F5 . A5 . D6",
                "D6 - C6 - Bb5 - A5 -",
                "Bb5 . A5 F5 . D5 . F5",
                "E5 - C#5 - A4 - . ."
            ].join(" ")
        },
        drums: "double"
    }
};



//a partir de aqui, esto es lo q convierte los datos de arriba en sonido

//pasa cada nota a un numero midi, nota pasada a un numero, 
// C4 es 60, y cada tecla a la derecha suma 1
//cada octava es 12  teclas
// +12 es la misma nota una mas aguda, -12 pues mas baja 
//el +1 es pq midi empieza a contar antes, C4 = 5 * 12 = 60
function noteToMidi(name){
    let letter = name[0]; 
    let octave = Number(name[name.length - 1]); 
    let midi = (octave + 1) * 12 + SEMITONES[letter]; 
    if (name.includes("#")) midi += 1;                 // # sube una tecla
    if (name.includes("b")) midi -= 1;                 // b baja una tecla
    return midi;
}

//pasa n de nota a hz, la onda lo necesita pa sonar
//si subes 12 teclas, los hz se duplican, por eso es dos elevado
function midiToHz(midi){
    //detallito, el La, 69 lol jijiji,  de 440hz es afinacion estandar dese 1939
    return 440 * Math.pow(2, (midi - 69)/12);
}

//acepta hz o una nota, y decuelve hz
//asi en los efectos puedo poner las dos cosas
function toHz(value){
    if (typeof value === "string") return midiToHz(noteToMidi(value));
    return value;
}

//convierte acorde, Am, en 4 notas, base, otras 2 y base pero 1 octava mas aaguda
function parseChord(name){
    let root = 48 + SEMITONES[name[0]];
    if(name.includes("#")) root +=1;
     if(name.includes("b")) root -=1;
     let isMinor = name.endsWith("m"); //las menores acaban en m
     let second = isMinor ? root + 3 : root + 4; //3 teclas, triste. 4, alegre
     return [root, second, root+7, root+12 ]; //3º siempre a 7 de la base
}

//lee melodia como texto, y saca cada nota con lo q dura
function parseNotes(text){
    let symbols = text.split(" ");
    let notes = [];
    for (let i = 0; i< symbols.length; i++){
        if(symbols[i] === "." || symbols[i] === "-") continue; //aqui no empieza nota
        let length = 1;
        while(symbols[i+length] === "-")length++; //cuentas los- que alargan nota
        notes.push({step:i, midi: noteToMidi(symbols[i]), length: length});
    }
    return notes;
}


//sua un sonido, una nota o ruido, a la lista de n del sonido final
//un sonido en el portatil es una lista de numeros entre -1 y 1 y cads froma de onda
// es una forma distinta de subir o bajarlos
//si el sonido se pasa del final, sigue por el principio, para q no se corte
function addTone(data, tone){
    //si no pongo algo, pues pasa al valor default
    let {
        wave = "square", 
        volume = 0.3, 
        curve =1, 
        attack = 0.004, 
        start =  0
    } = tone;
    
    let from = toHz(tone.from);
    let to = tone.to ? toHz(tone.to) : from; //si no hay to, el tono no cambia
   
    let startSample = Math.floor(start* SAMPLE_RATE); //en q n de la lista empieza
    let count = Math.floor(tone.duration* SAMPLE_RATE); //cuantos n ocupa
    
    //lo q tarda en subir al principio, si no haria clik
    let attackSamples = Math.max(1,Math.floor(attack* SAMPLE_RATE)); 

    let phase = 0; //donde va ka oonda dentro de su vuelta
    let held = 0; //el ruido guarda un n al azar hasta q la onda da otra vuelta

    for (let i = 0; i< count; i++){
        let progress = i / count; 

        //hz cambian de poco en poco de from a to, asi se avanza en la onda
        let freq = from * Math.pow(to/from, progress);
        phase += freq/SAMPLE_RATE;
        let newLap = phase >=1; //true cuando acaba una vuelta de la onda
        if(newLap) phase -= Math.floor(phase);

        let sample;
        if (wave === "noise"){
            if (newLap) held = Math.random() *2-1; //ruido son n random
            sample = held;
        }else{
            sample = WAVES[wave](phase);
        }

        //sube rapido al principio y ya se va disminuyendo hasat el final
        let envelope = Math.min(1,i/attackSamples) * Math.pow(1- progress, curve);

        //% hace q si nos pasamos del final de la lista siga por el principio
        data[(startSample+i) % data.length] += sample *envelope * volume;
    }

}


//crea efecto de sonido juntando todos los sonidos
function renderSfx(tones){
    //el efecto dura lo mismo que el sonido q acaba mas tarde
    let seconds = 0;
    for (let tone of tones){
        let end= (tone.start || 0) + tone.duration;
        if (end > seconds) seconds = end;
    }
    let data = new Float32Array(Math.ceil((seconds+0.03) *SAMPLE_RATE));

    for (let tone of tones) addTone(data, tone);
    return data;
}

//el bajo, las notas graves del fondo
//long, notas largas osea musica tranquila
//pulse, nota corta en cada paso, movida lit como un latido
function addBass(data, bass, chord, s, start, stepSec){
    if(bass.style === "long"){
        if (s !== 0 && s !==4) return; //solo suena a mitad del compas, pasos 0 y 4
        let note = (s === 0 ? chord[0]: chord[2]) -12; //-12 una octava mas grave, q es lo q es un bajo al final del dia supongo
        addTone(data,{
            wave:bass.wave,
            from: midiToHz(note),
            start:start, 
            duration:stepSec*3.8,
            volume:bass.volume,
            curve:0.8
        });
    }else{
        let note = chord[0]-12;
        if(s== 3 || s=== 7) note += 12; //en los pasos 3 y 7 sube una octava, pa pnerle alegria y diversidad al asunto
        addTone(data,{
            wave:bass.wave,
            from: midiToHz(note),
            start:start, 
            duration:stepSec*0.9,
            volume:bass.volume
        });
    }
}


//la bateria, 
// el bombo es como un sonido grave q baja fleje rapido 
// la caja y el charles son ruido
function addDrums(data, style, s, start){
    let kickSteps = style === "double" ?[0,3,4] : [0,4]; //en q pasos suena el bombo
    if(kickSteps.includes(s)){
         addTone(data,{
            wave:"sine",
            from: 170,
            to:45,
            start:start, 
            duration:0.16,
            volume:0.55,
            curve:1.5
        });
    }
    if (s=== 2 || s===6) { //la caja
        addTone(data,{
            wave:"noise",
            from: 6000,
            to:2000,
            start:start, 
            duration:0.12,
            volume:0.25,
            curve:2
        });
        addTone(data,{
            wave:"triangle",
            from: 220,
            to:120,
            start:start, 
            duration:0.08,
            volume:0.2,
            curve:2
        });
    }

    //el charles, es el tss tss sabes, los platillos esos
    //eso suena siempre, aunque en los n pares mas flojito
    let hatVolume = s%2 === 0? 0.05: 0.09;
    addTone(data,{
            wave:"noise",
            from: 9000,
            start:start, 
            duration:0.03,
            volume:hatVolume
        });
}


//hace una cancion entera juntando pues las cosas anteriores
//la melodia, bajo, arpegio y bateria
function renderTrack(def){
    //lo q dura un paso, bpm es pulsos por min y cada pulso son 2 pasos
    let stepSec = 60 / def.bpm / 2; 
    let totalSteps = def.chords.length *8;
    let data = new Float32Array(Math.round(totalSteps*stepSec*SAMPLE_RATE));

    //melodia, lo q canta
    for (let note of parseNotes(def.lead.notes)){
        addTone(data,{
            wave:def.lead.wave,
            from: midiToHz(note.midi),
            start:note.step*stepSec, 
            duration:note.length*stepSec*0.95,
            volume:def.lead.volume,
            curve:0.7,
            attack:0.01
        });
    }

    //lo demas compas a compas, un acorde x compas
    for(let bar = 0; bar< def.chords.length; bar++){
        let chord = parseChord(def.chords[bar]);

        for(let s=0; s<8; s++){
            let start= (bar*8+s)*stepSec; //en q s cae este paso
            addBass(data, def.bass, chord, s, start, stepSec);

            //arpegio, el pattern es el q dice cual de las 4 notas del acorde toca
            let arpNote = chord[def.arp.pattern[s]] + def.arp.octave;
            addTone(data,{
            wave:def.arp.wave,
            from: midiToHz(arpNote),
            start:start, 
            duration:stepSec*2,
            volume:def.arp.volume,
            curve:3
        });

        if(def.drums) addDrums(data, def.drums, s, start);
        }
    }

    return data;
}

//mete la lista de n en un audiobuffer, q es lo q entiende el navegador
function toBuffer(ctx, data){
    //al mezclar sonidos los numeros se suman y pueden pasar de 1 o menos 1
    //y eso no puede ser xq el altavoz no lo permite, asi q lo q sobra pues se corta de golpe y suena horroroso
    //para arreglarlo se necesita como un amortiguador, pa eso sirve tanh
    //funfact, los pedales de guittarra de distorsion usan lo mismo pero aproposito pa q quede sucio
    for(let i = 0; i<data.length; i++) data[i] = Math.tanh(data[i]);

    //crea el hueco del sonido, 1 canal mono, tantos numeros como haya, y n x s
    let buffer = ctx.createBuffer(1, data.length, SAMPLE_RATE);

    //mete los n dentro de ese hueco
    buffer.copyToChannel(data,0);
    return buffer;
}


//lo q usa el resto del juego


//crea los sonidos y canciones y los mete en la cache de audio de phaser
//asi luego se usan igual q si los hubiera subido con un audio externo, se llama una vez en bootscene
export function createAudio(scene){
    let ctx = scene.sound.context;
    if(!ctx) return; //si el navegador no tiene web aaudio, pues no se oye nada, pero al menos no peta

    for (let[key,tones] of Object.entries(SFX)){
        scene.cache.audio.add(key, toBuffer(ctx,renderSfx(tones)));
    }
   for (let[key,def] of Object.entries(TRACKS)){
        scene.cache.audio.add(key, toBuffer(ctx,renderTrack(def)));
    }
}

//cuando sono cada efecto x ultima vez, pa el mingap
let lastPlayed ={};


//suena un efecto con el volumen seleccionado
export function playSfx(scene, key, options={}){
    if(!scene.cache.audio.exists(key)) return;

    let volume = getVolume(scene.registry, "effects");

    if(volume <= 0) return;

    let now = performance.now();
    //si suena 2veces casi a la vez, solo suena 1, 3 balas de escopeta suenan coo 1
    if(now-(lastPlayed[key] || 0) < MIN_GAP) return; 
    lastPlayed[key] = now;

    //cambia lo agudo, 150 es un poco mas de media tecla
    let detune = options.varied ? Phaser.Math.Between(-150,150) : 0; 
    scene.sound.play(key,{
        volume:volume,
        detune:detune
    });
}


//la cancion q suena ahora
let currentMusic = null;

//volumen real de la musica, el ajuste por musiclevel
function musicVolume(scene){
    return getVolume(scene.registry, "music") * MUSIC_LEVEL;
}

//pone cancion en bucle
//si ya esta sonando esa misma pues no la reinicia, asi varias escena pueden compartir la misma cancion
export function playMusic(scene, key){
    if(!scene.cache.audio.exists(key)) return;
    if(currentMusic && currentMusic.key === key){
        setMusicRate(1); //por si venimos de una sala con en aura puesta, q ralentiza
        return;
    }
    stopMusic();
    let sound = scene.sound.add(key, {
        loop:true,
        volume:musicVolume(scene)
    });
    sound.play();
    currentMusic ={
        key:key,
        sound:sound
    };
}

//para la cancion q suena
export function stopMusic(){
    if(!currentMusic) return;
    currentMusic.sound.stop();
    currentMusic.sound.destroy();
    currentMusic = null;
}

//pone el volumen de ajuste a la cancion q suena
export function applayMusicVolume(scene){
    if(currentMusic) currentMusic.sound.setVolume(musicVolume(scene));
}

//cambia la velocidad de la cancion, si va lenta tmb va mas grave, cual disco frenando sabes
//esto es cuando lleva el aura puesta
export function setMusicRate(rate){
    if(currentMusic) currentMusic.sound.setRate(rate);
}