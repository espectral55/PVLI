import Bullet from "../bullet.js";
import { flashSprite } from "../vfx.js";
import {playSfx} from "../audio.js";

//patron balas
const BULLET_SPEED = 200;
const FAN_COUNT = 5; //balas abanicoç
const FAN_SPREAD = 40; //apertura abanico grados

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y){
        super(scene, x, y, "paranoid", 0);
        this.scene.add.existing(this);
        this.scene.physics.add.existing(this);

        this.maxLife = 5;
        this.life = this.maxLife;

        // ms entre disparos. con las variantes podemos cambiarlo
        this.baseCooldown = 1500;   
        this.cooldown = this.baseCooldown;
        this.canMove = true;
        this.isMoving = false;

        // Fila 10 Verde Grande: Frame 82 = 5 bolitas verdes (vida al máximo)
        this.healthBar = this.scene.add.sprite(this.x, this.y - 20, "HealthBars", 82);
        this.healthBar.setDepth(10);
        
        this.updateHealthBar();
    }

    updateHealthBar(){
        if (!this.healthBar || !this.healthBar.active) return;

        // Posicionar sobre el enemigo
        this.healthBar.setPosition(this.x, this.y - this.height / 2 - 10);
        
        // Fila Verde Grande (5 bolitas):
        // Frame 82: 5/5 bolitas (llena)
        // Frame 83: 4/5 bolitas
        // Frame 84: 3/5 bolitas
        // Frame 85: 2/5 bolitas
        // Frame 86: 1/5 bolita
        // Frame 87: 0/5 bolitas (vacía)
        let damageIndex = this.maxLife - this.life;
        let targetFrame = 82 + Phaser.Math.Clamp(damageIndex, 0, 5);

        this.healthBar.setFrame(targetFrame);
    }

    takeDamage(amount){
        this.life -= amount;

        if (this.life <= 0){
            this.life = 0;
            if (this.healthBar) {
                this.healthBar.destroy();
            }
            this.destroy();
        } else {
            this.updateHealthBar();
            flashSprite(this); //parpadea en blanco al resibir daño
        }
    }

    getSlow(){
        return this.scene.slowFactor || 1;
    }

    shoot(targetX, targetY){
        //abanico hacia jugador
        this.shootFan(targetX, targetY, FAN_COUNT, FAN_SPREAD);
    }

    //dispara bala en una direccion
    shootAngle(angle){
        if(!this.scene.enemyBullets) return;
        const bullet = new Bullet(this.scene, this.x, this.y);
        bullet.setTint(0xff0000);
        this.scene.enemyBullets.add(bullet); //la metes en el grupo primero xq add pone la velocidad a 0
        bullet.setAngle(angle);
        this.scene.physics.velocityFromAngle(angle, BULLET_SPEED * this.getSlow(), bullet.body.velocity);
    }

    //abanico
    shootFan(targetX, targetY, count, spread){
        //angullo hacia jugador
        //angle.between lo da en radianes , asi q hay que pasarlo a grados
        let center = Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY));
        let start = center - spread / 2; //primera bala, en borde
        let step = spread / (count -1); //separacion entre balas
        for (let i = 0; i < count; i++){
            this.shootAngle(start + i * step);
        }
        playSfx(this.scene, "enemyShoot", { varied: true });
    }

    //anillo
    shootRing(count){
        let step = 360 / count; //una vuelta entera entre numero de balas
        for (let i = 0; i < count; i ++){
            this.shootAngle(i* step);
        }
        playSfx(this.scene, "enemyShoot", { varied: true });
    }

    move(targetX, targetY, speed = 100){
        let angle = Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY);
        this.scene.physics.velocityFromRotation(angle, speed * this.getSlow(), this.body.velocity);
    }

    preUpdate(t, dt){
        super.preUpdate(t, dt);

        this.updateHealthBar();

        if (this.scene.player){
            let playerX = this.scene.player.x;
            let playerY = this.scene.player.y;
            let distance = Phaser.Math.Distance.Between(this.x, this.y, playerX, playerY);
            if (this.canMove && distance > 375 && distance < 600){
                this.isMoving = true;
                this.move(playerX, playerY);
            }
            else {
                this.setVelocity(0, 0);
                this.isMoving = false;
            }

            if (this.cooldown <= 0){
                this.cooldown = this.baseCooldown;
                this.shoot(playerX, playerY);
            }
            this.cooldown -= dt * this.getSlow();
        }
    }
}