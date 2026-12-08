import Bullet from "./bullet.js";
import {ring, screenFlash, shake} from "./vfx.js";
import { playSfx } from "./audio.js";

const SPEED = 150; // para las anims

//powerups
const BULLET_SPEED = 600; 
const SHOTGUN_ANGLES = [-15, 0, 15]; //grados de cada bala de la escopeta respecto al raton
const INVULNERABLE_TIME = 500;

const IDLE = { down: 1, up: 4, left: 7, right: 10 }; // frame del medio de cada fila

const SHOTGUN_RANGE = 250; 

const FIRE_COOLDOWN = 300;
const SHOTGUN_COOLDOWN = 600;

export default class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y) {
        super(scene, x, y, "player", IDLE.down);
        this.scene.add.existing(this);
        this.scene.physics.add.existing(this)
        this.body.setSize(7, 8, true);

        //mejopras
        this.powerUps = this.scene.registry.get("powerUps");
        this.maxLife = this.powerUps.hasUpgrade("maxLife") ? 6 : 5;
        this.life = this.maxLife;
        this.speed = this.powerUps.hasUpgrade("speed") ? SPEED * 1.25 : SPEED;
        this.damage = this.powerUps.hasUpgrade("damage") ? 2 : 1;
        this.invulnerableTime = 0;

        this.fireCooldown = 0; //ms que faltan para poder disàrar

        this.canMove = true; // false mientras hay un popup abierto
        this.facing = "down";
       
        this.keys = {}
        this.keys.a = this.scene.input.keyboard.addKey("A");
        this.keys.s = this.scene.input.keyboard.addKey("S");
        this.keys.d = this.scene.input.keyboard.addKey("D");
        this.keys.w = this.scene.input.keyboard.addKey("W");

    }

    shoot(targetX, targetY){
       if(!this.scene.playerBullets) return;
       if (this.fireCooldown > 0) return;

       playSfx(this.scene, "shoot", { varied: true });
       let hasShotgun = this.powerUps.hasUpgrade("shotgun");
       this.fireCooldown = hasShotgun ? SHOTGUN_COOLDOWN : FIRE_COOLDOWN;
       let offsets = hasShotgun ? SHOTGUN_ANGLES : [0];
       let center = Phaser.Math.RadToDeg(Phaser.Math.Angle.Between(this.x, this.y, targetX, targetY));
       for (let offset of offsets){
        const bullet = new Bullet(this.scene, this.x, this.y);
        if (hasShotgun) bullet.maxRange = SHOTGUN_RANGE;
        this.scene.playerBullets.add(bullet);
        bullet.setAngle(center + offset);
        this.scene.physics.velocityFromAngle(center + offset, BULLET_SPEED, bullet.body.velocity);
       }
    }

    takeDamage(amount = 1){
        if (this.invulnerableTime > 0) return;
       
        //escudo
        if (this.powerUps.useConsumable("shield")){
            playSfx(this.scene, "shield");
            this.invulnerableTime = INVULNERABLE_TIME;
            ring(this.scene, this.x, this.y,0x7fd6ff, 40, 300);   // aro azul, el escudo ha parado el golpe
            return;
        }

        //con aura activada cualquier golpe te mata
        if(this.scene.auraActive){
            amount = this.life;
        }
        this.life -= amount;

        // temblor de pantalla y destello rojo para notar el golpe
        shake(this.scene, 150, 0.005);
        screenFlash(this.scene, 0xff3355, 0.12, 180);

        playSfx(this.scene, "hurt");
        
        if (this.life < 0){
            this.life = 0;
        }
    }

    heal(amount){
        this.life = Math.min(this.maxLife, this.life + amount);
    }

    preUpdate(t, dt) {
        // para qe avance la anim
        super.preUpdate(t, dt);  

        //cuenta atras disparo
        if(this.fireCooldown > 0){
            this.fireCooldown -= dt;
        }

        //parpadeo mientras invulnerable
        if (this.invulnerableTime > 0){
            this.invulnerableTime -= dt;
            this.setAlpha(this.invulnerableTime > 0 ? 0.5 : 1);
        }

        if (!this.canMove) {
            this.setVelocity(0, 0);
            this.anims.stop();
            this.setFrame(IDLE[this.facing]);
            return;
        }

        let dx = (this.keys.d.isDown ? 1 : 0) - (this.keys.a.isDown ? 1 : 0);
        let dy = (this.keys.s.isDown ? 1 : 0) - (this.keys.w.isDown ? 1 : 0);

        // animacion idle para cuando esté parado
        if (dx === 0 && dy === 0) {
            this.setVelocity(0, 0);
            this.anims.stop();
            this.setFrame(IDLE[this.facing]);
            return;
        }

        // movimiento normalizado
        this.setVelocity(dx, dy);
        this.body.velocity.normalize().scale(this.speed);

        // si hay movimiento horizontal, si no el vertical
        if (dx < 0) this.facing = "left";
        else if (dx > 0) this.facing = "right";
        else if (dy < 0) this.facing = "up";
        else this.facing = "down";

        this.play("player_" + this.facing, true);  
}

}