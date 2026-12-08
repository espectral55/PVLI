import Enemy from "./enemy.js";
import { shake } from "../vfx.js";
import { playSfx } from "../audio.js";

//vida y tamaño
const BOSS_LIFE = 40;
const BOSS_SCALE = 4;

//fase 2 cuando mitad de via
const PHASE2_AT = 0.5;
const PHASE_CHANGE_PAUSE = 1000; //tiempo que se queda quieto tras vambiar de fase

//fase 1
const FAN_COOLDOWN = 1200;
const FAN_COUNT = 7;
const FAN_SPREAD = 60;

//fase 2
const SPIRAL_COOLDOWN = 160;
const SPIRAL_TURN = 17; 
const RING_COOLDOWN = 2500;
const RING_COUNT = 14;

//velocidad y colores
const SPEED_PHASE1 = 40;
const SPEED_PHASE2 = 70;
const TINT_PHASE1 = 0xc9a0ff;
const TINT_PHASE2 = 0xff5a7a;

//barra vida
const BAR_WIDTH = 380;
const BAR_HEIGHT = 14;
const BAR_Y = 126;

export default class Boss extends Enemy {
    constructor (scene, x, y){
        super(scene, x, y);

        this.isBoss = true;
        this.maxLife = BOSS_LIFE;
        this.life = this.maxLife;
        this.phase = 1;

        this.setScale(BOSS_SCALE);
        this.play("aggressor_idle");
        this.baseTint = TINT_PHASE1;
        this.setTint(this.baseTint);

        //temporizadores
        this.fanTimer = 1500;
        this.spiralTimer = 0;
        this.ringTimer = RING_COOLDOWN;
        this.spiralAngle = 0;
        this.pauseTimer = 0;

        //barrita pequeña de enemigo no sirve
        this.healthBar.setVisible(false);
        this.createBossBar();
    }

    createBossBar(){
        let name = this.scene.add.text(400, BAR_Y - 16, "GUARDIÁN DEL RECUERDO", { font: "bold 12px monospace", fill: "#f4a8d9" }).setOrigin(0.5);
        let back = this.scene.add.rectangle(400, BAR_Y, BAR_WIDTH + 6, BAR_HEIGHT + 6, 0x1b1626).setStrokeStyle(2, 0xe2c3d5);
        // el relleno tiene origen a la izquierda para que al encogerse se quede pegado a ese lado
        this.barFill = this.scene.add.rectangle(400 - BAR_WIDTH / 2, BAR_Y, BAR_WIDTH, BAR_HEIGHT, 0xe643aa).setOrigin(0, 0.5);

        this.barParts = [name, back, this.barFill];
        this.barParts.forEach(part => part.setDepth(15));
    }

    updateHealthBar() {
        // Enemy llama a este método en su constructor
        if (!this.barFill) return;
        this.barFill.scaleX = this.life / this.maxLife;
    }

    takeDamage(amount){
        super.takeDamage(amount);
        this.updateHealthBar();
        if (this.life <= 0){
            this.barParts.forEach(part => part.destroy());
        }
    }

    startPhase2(){
        this.phase = 2;
        this.baseTint = TINT_PHASE2;
        this.setTint(this.baseTint);
        this.pauseTimer = PHASE_CHANGE_PAUSE;
        this.setVelocity(0,0);
        shake(this.scene, 250, 0.008);
        playSfx(this.scene, "phase2");
    }

    preUpdate(t, dt){
        // salta Enemy y llama directamente al de Sprite 
        Phaser.Physics.Arcade.Sprite.prototype.preUpdate.call(this, t, dt);
        this.updateHealthBar();

        let player = this.scene.player;
        if (!player) return;

        if (this.phase === 1 && this.life <= this.maxLife * PHASE2_AT){
            this.startPhase2();
        }

        let scaledDt = dt * this.getSlow();

        // pausa al cambiar de fase
        if (this.pauseTimer > 0) {
            this.pauseTimer -= scaledDt;
            return;
        }

        //se acerca pero sin pegarse al jugador
        let distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        if (distance > 220) {
            this.move(player.x, player.y, this.phase === 1 ? SPEED_PHASE1 : SPEED_PHASE2);
        } else {
            this.setVelocity(0, 0);
        }

        if (this.phase === 1){
            this.fanTimer -= scaledDt;
            if (this.fanTimer <= 0){
                this.fanTimer = FAN_COOLDOWN;
                this.shootFan(player.x, player.y, FAN_COUNT, FAN_SPREAD);
            }
        }
        else{
            this.spiralTimer -= scaledDt;
            if (this.spiralTimer <= 0){
                this.spiralTimer = SPIRAL_COOLDOWN;
                this.shootAngle(this.spiralAngle);
                this.shootAngle(this.spiralAngle + 180);
                this.spiralAngle += SPIRAL_TURN;
            }
            this.ringTimer -= scaledDt;
            if (this.ringTimer <= 0) {
                this.ringTimer = RING_COOLDOWN;
                this.shootRing(RING_COUNT);
            }
        }

    }
}