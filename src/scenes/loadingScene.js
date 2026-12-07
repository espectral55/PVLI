import { burst, ring, screenFlash } from "../vfx.js";

//cuanto dura la pantalla de carga  mentes
const LOAD_TIME = 4100;
const MIND_COUNT = 10;
const CENTER_X = 400;
const CENTER_Y = 270; 
const RADIUS = 170;

const COLOR_PINK = 0xe643aa;
const COLOR_SOFT_PINK = 0xf4a8d9;


//consejos aleatorios
const TIPS = [
    "SHIFT con la barra de aura llena ralentiza el tiempo.",
    "Con el aura activa haces doble de daño, pero un golpe te rompe.",
    "Los caramelos azules, verdes y dorados valen más.",
    "En la tienda puedes comprar pegatinas de mentes ya completadas.",
    "Q usa un botiquín y cura 2 de vida.",
    "Los curanderos protegen a los demás: elimínalos primero."
];


export default class LoadingScene extends Phaser.Scene {
    constructor () {
        super ({key: "loading"});
    }

    //data, lo que manda la escena anterior
    init(data){
        this.nextScene = data.next || "house";
        this.message = data.next || "Cargando";
        this.progress = 0; //de 0 a 1, lo mueve un tween
        this.litCount = 0; //cuantas mentes estan ya encendidas
        this.finished = false;
        this.tipIndex = Phaser.Math.Between(0, TIPS.length - 1);
    }

    create(){
        this.createBackground();
        this.createCenter();
        this.createMinds();
        this.createTexts();

        //entra desde el color de fondo
        this.cameras.main.fadeIn(400, 18, 14, 26); 
        
        //tween contador mas o menos, va de 0 a 1, empieza y acaba suave
        this.tweens.addCounter({
            from: 0,
            to: 1,
            duration: LOAD_TIME,
            ease: "Linear",
            onUpdate: (tween) => {this.progress = tween.getValue()},
            onComplete: () => this.finish()
        });
    }

    createBackground(){
        //degradado vertical
        if (!this.textures.exists("loadingBg")){
            let texture = this.textures.createCanvas("loadingBg", 800, 600);
            let ctx = texture.getContext();
            let gradient = ctx.createLinearGradient(0,0,0,600);
            gradient.addColorStop(0, "#120e1a");
            gradient.addColorStop(0.55, "#2a1233");
            gradient.addColorStop(1, "#0d0b14");
            ctx.fillStyle = gradient;
            ctx.fillRect(0,0,800,600);
            texture.refresh();
        }
        this.add.image(400,300, "loadingBg");

        //luz rosa detras de prota
        let glow = this.add.image(CENTER_X, CENTER_Y, "glow").setTint(COLOR_PINK).setAlpha(0.35).setScale(6).setBlendMode(Phaser.BlendModes.ADD);
        this.tweens.add({ 
            targets: glow, 
            alpha: 0.55, 
            scale: 6.8, 
            duration: 2200, 
            yoyo: true, 
            repeat: -1, 
            ease: "Sine.InOut" 
        });

        // luz azul 
        this.add.image(80, 560, "glow").setTint(0x4a7bd1).setAlpha(0.2).setScale(5).setBlendMode(Phaser.BlendModes.ADD);
    
        //lucecitas 
        this.add.particles(0,0,"spark", {
            x: {min: 0, max : 800},
            y: 620,
            speedY: {min: -50, max: -22},
            speedX: {min:-8, max: 8},
            lifespan: 9000,
            scale: {start: 0.7, end: 0.2},
            alpha: {start: 0.55, end: 0},
            tint: [COLOR_SOFT_PINK, 0x7fd6ff, 0xffd23f],
            frequency: 200,
            blendMode: "ADD",
            advance: 7000 //empiezza como si ya lleara algun tiempo apra que no empiece vacia
        });
    }

    createCenter(){
        //dos aros de aura
        this.auraOuter = this.add.image(CENTER_X, CENTER_Y, "effects", 5).setScale(5.5).setAlpha(0.35);
        this.auraInner = this.add.image(CENTER_X, CENTER_Y, "effects", 5).setScale(3.6).setAlpha(0.7);
        this.tweens.add({ targets: this.auraOuter, angle: -360, duration: 14000, repeat: -1 });
        this.tweens.add({ targets: this.auraInner, angle: 360, duration: 9000, repeat: -1 });

        // prota caminando en el sitio
        this.add.sprite(CENTER_X, CENTER_Y, "player", 1).setScale(3.2).play("player_down");
    }

    createMinds(){
        // aro de progreso
        this.add.circle(CENTER_X, CENTER_Y, RADIUS).setStrokeStyle(1, 0x3a2a43, 0.9);
        this.progressArc = this.add.graphics();

        //puntita luminosa, sable laser PUAJAJA
        this.arcHead = this.add.image(CENTER_X, CENTER_Y - RADIUS, "glow").setTint(0xfff0fa).setAlpha(0.9).setScale(0.4).setBlendMode(Phaser.BlendModes.ADD);
        this.add.particles(0,0,"spark", {
            follow: this.arcHead,
            lifespan: 450,
            speed:{min: 5, max:30},
            scale:{start:0.7, end: 0},
            alpha: {start: 0.8, end: 0},
            tint: COLOR_SOFT_PINK,
            frequency: 30,
            blendMode: "ADD"
        })

        this.minds = [];
        for (let i = 0; i < MIND_COUNT; i++) {
            // la primera arriba, las demas siguen pa la derecha
            let angle = Phaser.Math.DegToRad(-90 + (360 / MIND_COUNT) * i);
            let x = CENTER_X + Math.cos(angle) * RADIUS;
            let y = CENTER_Y + Math.sin(angle) * RADIUS;

            //igual q en el parque
            let mind = this.add.sprite(x, y, "people", i).setScale(1.7);
            mind.setTint(0x000000).setAlpha(0.45);   // silueta apagada
            this.minds.push(mind);
        }
    }

    createTexts(){
        this.messageText = this.add.text(400,508,this.message, { font: "bold 18px monospace", fill: "#f4a8d9" }).setOrigin(0.5);
        // cada x tiempo añade un punto, y a los 3 vuelve a empezar
        let dots = 0;
        this.dotsEvent = this.time.addEvent({
            delay: 400,
            loop: true,
            callback: () => {
                dots = (dots + 1) % 4;
                this.messageText.setText(this.message + ".".repeat(dots));
            }
        });

        this.tipText = this.add.text(400, 560, "", { font: "bold 12px monospace", fill: "#8a6f7c" }).setOrigin(0.5).setAlpha(0);
        this.showNextTip();
        this.time.addEvent({ delay: 2600, loop: true, callback: () => this.showNextTip() });
    }

    showNextTip(){
        this.tweens.add({
            targets: this.tipText,
            alpha: 0,
            duration: this.tipText.alpha > 0 ? 250 :1, //la primera vez esta apagado
            onComplete: () => {
                this.tipText.setText("CONSEJO: " + TIPS[this.tipIndex]);
                this.tipIndex = (this.tipIndex + 1) % TIPS.length;
                this.tweens.add ({
                    targets: this.tipText,
                    alpha: 1,
                    duration: 350
                });
            }
        });
    }

    lightMind(index){
        let mind = this.minds[index];
        mind.clearTint().setAlpha(1);
        mind.setScale(1.2); //empieza y poco mas pequeña y crece
        this.tweens.add({
            targets: mind, 
            scale: 1.7,
            duration: 350,
            ease: "Back.Out"
        });
        burst(this, mind.x, mind.y, { color: COLOR_SOFT_PINK, count:8, speed:80, lifespan:400, scale: 0.8});
        ring(this, mind.x, mind.y, COLOR_SOFT_PINK, 32, 350);
    }

    //trozo de aro q corresponde a progreso
    drawProgress(){
        let start = Phaser.Math.DegToRad(-90);
        let end = start + Phaser.Math.DegToRad(360 * this.progress);
        this.progressArc.clear();
        this.progressArc.lineStyle(3, COLOR_PINK,0.9);
        this.progressArc.beginPath();
        this.progressArc.arc(CENTER_X, CENTER_Y, RADIUS, start, end, false);
        this.progressArc.strokePath();

        //la bolita va en la punta del aro
        this.arcHead.setPosition(CENTER_X + Math.cos(end) * RADIUS, CENTER_Y + Math.sin(end) * RADIUS);
    }

    update(t, dt){
        this.drawProgress();
        let shouldBeLit = Math.min(MIND_COUNT, Math.floor(this.progress * MIND_COUNT) + 1);
        
        while (this.litCount < shouldBeLit){
            this.lightMind(this.litCount);
            this.litCount++;
        }
    }

    //ya esta todo encendido
    finish(){
        if(this.finished) return;
        this.finished = true;

         ring(this, CENTER_X, CENTER_Y, COLOR_SOFT_PINK, 230, 700);
        burst(this, CENTER_X, CENTER_Y, { color: 0xffffff, count: 18, speed: 160, lifespan: 600, scale: 0.9 });
        screenFlash(this, 0xffffff, 0.15, 400);
        this.dotsEvent.remove();   // paramos los puntitps
        this.arcHead.setVisible(false);
        this.messageText.setText("Listo");

        //  fundido a negro antes de cambiar
        this.time.delayedCall(450, () => {
            this.cameras.main.fadeOut(400, 18, 14, 26);
            this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(this.nextScene));
        });
    }
}