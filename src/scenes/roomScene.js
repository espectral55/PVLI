import Player from "../player.js";
import Bullet from "../bullet.js";
import Enemy from "../Enemies/enemy.js";
import StaticEnemy from "../Enemies/staticEnemy.js";
import MeleeEnemy from "../Enemies/meeleEnemy.js";
import HealerEnemy from "../Enemies/healerEnemy.js";
import Boss from "../Enemies/boss.js";
import Candy, {CANDY_TYPES, randomCandyType} from "../candy.js";
import { getProgress } from "../progress.js";
import { burst, ring, deathExplosion, screenFlash , shake} from "../vfx.js";
import { playMusic, playSfx, setMusicRate } from "../audio.js";

//valores para e aura
const AURA_SLOW = 0.3; //todo va al 30% de velocidad
const AURA_DRAIN = 25; //energia que gasta por segundo
const AURA_RECHARGE = 10; //energia que recupera

//powerups
const AURA_DRAIN_UPGRADED = 15;
const MEDKIT_HEAL = 2; 

//caramelos
const CANDIES_MIN = 1;
const CANDIES_MAX = 3;
const CANDY_DROP_CHANCE = 0.35;

//jefe

const BASE_ROOMS = 2; // salas con 0 mentes completadas
const MAX_ROOMS = 6; // tope de salas
const BOSS_MIN_COMPLETED = 2; 
const SECRET_MIN_COMPLETED = 3;

const BOSS_CANDIES = 8; //caramelos que suelta al moirir

// Sala dentro de la mente de una persona 
export default class RoomScene extends Phaser.Scene {
    constructor() {
        super({ key: "room" });
    }

    // Recibe el nivel desde el parque
    //  this.scene.start("room", { levelId: ... })
    init(data) {
        /*this.levelId = data.levelId || 1;
        this.cleared = false;
        this.roomNum = data.roomNum || 1;
        this.isBossRoom = BOSS_LEVELS.includes(this.levelId) && this.roomNum === this.levelId;   // true en la ultima sala de un nivel con jefe*/

        this.levelId = data.levelId || 1; 
        this.cleared = false;
        this.roomNum = data.roomNum || 1;

        // la dificultad depende de cuantas mentes llevas, no de que persona elijas
        this.difficulty = getProgress(this).completedCount;
        this.totalRooms = Math.min(BASE_ROOMS + this.difficulty, MAX_ROOMS);
        // ultima sala con jefe solo si ya llevas 2 o mas mentes
        this.hasBoss = this.difficulty >= BOSS_MIN_COMPLETED;
        this.isBossRoom = this.hasBoss && this.roomNum === this.totalRooms;

        this.playerLife = data.playerLife || 5;

        //estadisticas
        this.enemiesKilled = data.enemiesKilled || 0;
        this.candiesCollected = data.candiesCollected || 0;
        this.candiesMissed = data.candiesMissed || 0;
        this.levelTime = data.levelTime || 0;   // ms acumulados en el nivel
        this.specialLevel = data.specialLevel || false;
    }


    create() {
        
        this.cameras.main.fadeIn(300, 13, 11, 20);   // entra desde negro

        this.cameras.main.setBackgroundColor("#0d0b14");   // fondo oscuro de la mente

        //estado del aura
        this.slowFactor = 1; //velocidad del mundo, 1 es normal, 0.3 lento
        this.auraActive = false; 
        this.auraEnergy = 100; //energia del aura, 100 lena
        //el reloj de la escena no se reinicia solo, por eso fallaba ek aura
        this.time.timeScale = 1;

        //mejoras
        this.powerUps = this.registry.get("powerUps");
        this.auraDrain = this.powerUps.hasUpgrade("aura") ? AURA_DRAIN_UPGRADED : AURA_DRAIN;

        this.createBackground();
        //musca
        playMusic(this, this.isBossRoom? "musicBoss" : "musicBattle");

        let numLevelMap = this.createMap();

        // Jugador con el aura alrededor
        this.aura = this.add.image(240, 350, "effects", 5).setScale(1.6).setAlpha(0.5);
        this.player = new Player(this, 240, 350).setScale(1.7);
        this.player.life = this.playerLife;

        this.candies = this.add.group();
        this.createCandies();  
          this.physics.add.overlap(this.player, this.candies, (player, candy) => {
            if (!candy.collected) {
                this.candiesCollected += candy.value; //solo la primera vez que se toca
                playSfx(this, "candy",{varied:true});
            }
            candy.collect();
        });

        this.createHUD();

        //capa azul q cure pantalla mientras va lento
        this.slowOverlay = this.add.rectangle(400, 300, 800, 600, 0x3b5bff, 0.2).setVisible(false);

        //SHIFT activa el aura
        this.input.keyboard.on("keydown-SHIFT", () => this.startAura());

        //q es botiquin
        this.input.keyboard.on("keydown-Q", () => this.useMedkit());

        // Prueba, K quita 1 de vida
        this.input.keyboard.on("keydown-K", () => {
            this.player.takeDamage(1);
        });
        
        // Prueba, C sala completada,pantalla  victoria
        this.input.keyboard.on("keydown-C", () => {
            this.scene.start("result", this.getRunData({ win: true }));
        });

        // ESC pausa, se congela la sala y se abre el menú de pausa encima
        this.input.keyboard.on("keydown-ESC", () => {
            this.scene.pause();
            this.scene.launch("pause", {from:"room"});
        });

        this.input.on("pointerdown", (pointer)=>{
            if (pointer.leftButtonDown()){
                this.player.shoot(pointer.worldX, pointer.worldY);
                console.log(pointer.worldX + " " + pointer.worldY);
            }
        })

         // Colisiones
        this.playerBullets = this.physics.add.group({
            classType: Bullet,
            runChildUpdate: true
        })

        this.enemies = this.physics.add.group({
            classType: Enemy,
            runChildUpdate: true
        })

        this.enemyBullets = this.physics.add.group({
            classType: Bullet,
            runChildUpdate: true
        })

        this.physics.add.overlap(
            this.playerBullets,
            this.enemies,
            this.handleBulletEnemyCollision,
            null,
            this
        )

        this.physics.add.overlap(
            this.enemyBullets,
            this.player,
            this.handleBulletPlayerCollision,
            null,
            this
        )

        this.createEnemies(numLevelMap);

        this.physics.add.collider(this.player, this.wallsLayer);
        this.physics.add.collider(this.player, this.emptyLayer);
        this.physics.add.collider(this.player, this.leftBridgeLayer);
        this.rightBridgeCol = this.physics.add.collider(this.player, this.rightBridgeLayer);

        this.physics.add.collider(this.enemies, this.wallsLayer);
        this.physics.add.collider(this.enemies, this.emptyLayer);
        this.physics.add.collider(this.enemies, this.leftBridgeLayer);
        this.physics.add.collider(this.enemies, this.rightBridgeLayer);


        //this.physics.add.collider(this.playerBullets, this.wallsLayer);
        //this.physics.add.collider(this.enemyBullets, this.wallsLayer);


    }

    handleBulletPlayerCollision(player, bullet){
        bullet.destroy();
        player.takeDamage(1);
    }

    handleBulletEnemyCollision(bullet, enemy){
        if(!enemy.active) return; //ya muerto
        if (enemy.takeDamage){
            let damage = this.player.damage; //1o 2 con la mejora de daño
            if (this.auraActive) damage *= 2; //si activada el jugador hace doble de daño
            enemy.takeDamage(damage);
            if (enemy.life <= 0) {
                this.enemiesKilled++;
                playSfx(this, "enemyDie");
                deathExplosion(this, enemy.x, enemy.y, enemy.isBoss);
                if (enemy.isBoss) this.dropBossReward(enemy.x, enemy.y);
                else this.dropCandy(enemy.x, enemy.y);
            } else {
                //chispitas
                playSfx(this, "hit", {varied:true});
                burst(this,bullet.x, bullet.y, { color: 0xff9ad5, count: 4, speed: 80, lifespan: 220, scale: 0.6 }); 
            }
        }
        bullet.destroy();
    }

    createMap(){
        let isLastRoom = this.roomNum === this.totalRooms;
        let secretAllowed = this.difficulty >= SECRET_MIN_COMPLETED && !isLastRoom;
        let option = Phaser.Math.RND.between(0, secretAllowed ? 5 : 4);

        if (this.specialLevel){
            option = 6;   // sala secreta
        }
        else if (this.isBossRoom){
            option = 0;
        }
        const map = this.make.tilemap({key: 'nivel' + option});
        const tileset = map.addTilesetImage('nivelTileset', 'dungeon');

        this.groundLayer = map.createLayer('Ground', tileset);
        this.wallsLayer = map.createLayer('Walls', tileset);
        this.emptyLayer = map.createLayer('Empty', tileset);
        this.leftBridgeLayer = map.createLayer('LeftBridge', tileset);
        this.rightBridgeLayer = map.createLayer('RightBridge', tileset).setAlpha(0.35);

        this.blockedIcon = this.add.image(725, 350, "icons", 16).setScale(2.5);  

        const layers = [this.leftBridgeLayer, this.rightBridgeLayer, this.groundLayer, this.wallsLayer, this.emptyLayer];
        layers.forEach(layer =>{
            layer.setScale(2);
            layer.setPosition(0, 110);
        })

        this.wallsLayer.setCollisionByExclusion([-1]);
        this.leftBridgeLayer.setCollisionByExclusion([-1]);
        this.rightBridgeLayer.setCollisionByExclusion([-1]);
        this.emptyLayer.setCollisionByExclusion([-1]);
        return option;
    }

    createEnemies(numLevelMap){
        //ultma sala de un nivel con jefe
        if (this.isBossRoom){
            this.createBoss();
            return;
        }

        let xMax = 620;
        let xMin = 400;
        let yMax = 500;
        let yMin = 200;
        if(numLevelMap == 1){
            yMin = 400;
        }
        else if (numLevelMap == 2){
            yMin = 320;
            yMax = 360;
        }
        else if(numLevelMap == 3){
            yMin = 400;
            xMin = 500;
        }
        else if (numLevelMap == 5 || numLevelMap == 6){}
        else{
            xMin = 250;
            yMax = 250;
        }

        let pool = this.difficulty === 0 ? [2, 3] : [1, 2, 3, 4];
        let option = Phaser.Utils.Array.GetRandom(pool);

        if (this.specialLevel) option = Phaser.Math.RND.between(5, 6);
        if (option == 1){
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new StaticEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("paranoid_idle");
            this.enemies.add(this.enemy);
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
        }
        else if (option == 2){
            this.enemy = new Enemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new Enemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
        }
        else if (option == 3){
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
            this.enemy = new Enemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
        }
        else if (option == 4){
            this.enemy = new StaticEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("paranoid_idle");
            this.enemies.add(this.enemy);
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
        }
        else if (option == 5){
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new StaticEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("paranoid_idle");
            this.enemies.add(this.enemy);
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
        }
        else if (option == 6){
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new MeleeEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("aggressor_idle");
            this.enemies.add(this.enemy);
            this.enemy = new StaticEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("paranoid_idle");
            this.enemies.add(this.enemy);
            this.enemy = new HealerEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("martyr_idle");
            this.enemies.add(this.enemy);
            this.enemy = new StaticEnemy(this, Phaser.Math.RND.between(xMin, xMax),Phaser.Math.RND.between(yMin, yMax)).setScale(2).play("paranoid_idle");
            this.enemies.add(this.enemy);
        }

        // cada 2 mentes completadas, un enemigo mas por sala
        let extra = Math.floor(this.difficulty / 2);
        let types = [
            [Enemy, "aggressor_idle"], [MeleeEnemy, "aggressor_idle"],
            [StaticEnemy, "paranoid_idle"], [HealerEnemy, "martyr_idle"]
        ];
        for (let i = 0; i < extra; i++) {
            let [EnemyClass, anim] = Phaser.Utils.Array.GetRandom(types);
            let enemy = new EnemyClass(this, Phaser.Math.RND.between(xMin, xMax), Phaser.Math.RND.between(yMin, yMax)).setScale(2).play(anim);
            this.enemies.add(enemy);
        }
    }

    //caramelos
    createCandies(){
        let count = Phaser.Math.Between(CANDIES_MIN, CANDIES_MAX);
        if (this.specialLevel) count = 7;
        for (let i = 0; i < count; i++){
            let pos = this.randomFloorPosition();
            if (pos){
                this.candies.add(new Candy(this, pos.x, pos.y, randomCandyType(this.levelId)));
            }
        }
    }

    //busca punto del suelo pa¡¡corrrecto para poner caramelo
    randomFloorPosition(){
        for (let tries = 0; tries < 30; tries++){
           let x = Phaser.Math.Between(200, 600);
            let y = Phaser.Math.Between(200, 500);

            let onFloor = this.groundLayer.getTileAtWorldXY(x, y) !== null;
            let blocked = this.wallsLayer.getTileAtWorldXY(x, y) !== null || this.emptyLayer.getTileAtWorldXY(x, y) !== null;
            let nearPlayer = Phaser.Math.Distance.Between(x, y, this.player.x, this.player.y) < 80;

            if (onFloor && !blocked && !nearPlayer) return { x: x, y: y };
        }
        return null;
    }

    //soltar caramelo donde enemigo muerto
    dropCandy(x, y, chance = CANDY_DROP_CHANCE){
        if (Phaser.Math.FloatBetween(0, 1) > chance) return;
        
        let candy = new Candy(this, x, y, randomCandyType(this.difficulty + 1));
        this.candies.add(candy);

        //saltin al salir
        candy.setScale(0);
        this.tweens.add({targets: candy, scale: 2, duration: 250, ease: "Back.Out"});
    }

    //caramelos al morir jefe
    dropBossReward(x, y){
        for (let i = 0; i < BOSS_CANDIES; i++){
            //caramelos en circulo donde estaba el boss
            let angle = Phaser.Math.DegToRad((360 / BOSS_CANDIES) * i);
            let candyX = x + Math.cos(angle) * 60;
            let candyY = y + Math.sin(angle) * 60;

            //tipos de caramlos q salen, todos menos rojo
            let type = CANDY_TYPES[Phaser.Math.Between(1,3)];
            let candy = new Candy (this, candyX, candyY, type);
            this.candies.add(candy);

            candy.setScale(0);
            this.tweens.add({ targets: candy, scale: 2, duration: 300, delay: i * 60, ease: "Back.Out" });
        }
    }

    createBoss(){
        let boss = new Boss(this, 560,350);
        this.enemies.add(boss);

        //cartel jefe
        let warning = this.add.text(400, 300, "¡JEFE!", { font: "bold 64px monospace", fill: "#ff5a7a", stroke: "#000000", strokeThickness: 6 }).setOrigin(0.5).setDepth(30);
        warning.setScale(0);
        this.tweens.add({ targets: warning, scale: 1, duration: 300, ease: "Back.Out" });
        this.tweens.add({ targets: warning, alpha: 0, delay: 1200, duration: 400, onComplete: () => warning.destroy() });

        ring(this, boss.x, boss.y, 0xff5a7a, 150, 600);
        shake(this, 300, 0.006);
        playSfx(this, "bossStart");
    }

    // Estrellas  flotando en el fondo
    createBackground() {
        for (let i = 0; i < 90; i++) {
            let x = Phaser.Math.Between(0, 800);
            let y = Phaser.Math.Between(100, 600);
            this.add.circle(x, y, 1, 0xffffff, 0.4);
        }
        // Objetos del tileset semitransparentes
        this.add.image(60, 170, "dungeon", 97).setScale(3).setAlpha(0.35);
        this.add.image(740, 190, "dungeon", 367).setScale(3).setAlpha(0.35).setAngle(15);
        this.add.image(70, 500, "dungeon", 102).setScale(3).setAlpha(0.35);
        this.add.image(735, 520, "dungeon", 197).setScale(3).setAlpha(0.35).setAngle(-10);
    }

    unlockBridge() {
        playSfx(this, "unlock");
        this.roomNum += 1;
        this.cleared = true;
        this.rightBridgeLayer.setAlpha(1);
        this.rightBridgeLayer.setCollisionByExclusion([-1], false);
        this.rightBridgeCol.active = false;
        this.blockedIcon.destroy();
    }


    // ui
    createHUD() {
        this.add.rectangle(400, 52, 800, 104, 0x000000, 0.45);   // franja oscura

        // Retrato
        this.add.nineslice(52, 48, "buttons", 0, 26, 26, 5, 5, 5, 5).setScale(3);
        this.add.image(52, 48, "player", "face").setScale(3);

        // Aura 10 = verde llena
        this.auraLabel = this.add.text(104, 8, "AURA ELEVADA", { font: "bold 14px monospace", fill: "#7fd6ff" });
        this.auraBar = this.add.image(104, 22, "auraBars", 10).setOrigin(0, 0).setScale(4);

        // Vida texto + barra de 5 rayas 
        this.lifeText = this.add.text(104, 84, "VIDA: " + this.player.life, { font: "bold 14px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
        this.lifeBar = this.add.image(190, 84, "HealthBars", 0).setScale(3).setOrigin(0, 0.5);

        // Sala actual
        this.add.text(14, 110, "SALA " + this.roomNum + "/" + this.totalRooms, { font: "bold 16px monospace", fill: "#f3e9e4", backgroundColor: "#000000aa", padding: { x: 6, y: 3 } });

        // Caramelos y arma
        this.add.image(625, 28, "candy").setScale(1.5);
        this.candyText = this.add.text(643, 28, "", { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
        this.updateCandyText();
        this.add.nineslice(696, 72, "buttons", 4, 60, 13, 5, 5, 5, 5).setScale(3);
        let hasShotgun = this.powerUps.hasUpgrade("shotgun");
        this.add.image(624, 72, "dungeon", hasShotgun ? "swordBlue" : "sword").setScale(1.2).setAngle(45);
        this.add.text(644, 72, hasShotgun ? "Escopeta" : "Pistola", { font: "bold 14px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);

        // Consumibles
        this.add.image(340, 28, "effects", 0).setScale(0.6);
        this.shieldText = this.add.text(360, 28, "", { font: "bold 14px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
        this.add.image(340, 72, "dungeon", 424).setScale(2);
        this.medkitText = this.add.text(360, 72, "", { font: "bold 14px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);
        this.updateConsumablesHUD();

        //cuando cambian los consumibles o los caramelos se actualiza el HUD 
        this.powerUps.on("consumables-changed", this.updateConsumablesHUD, this);
        getProgress(this).on("candies-changed", this.updateCandyText, this);
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.powerUps.off("consumables-changed", this.updateConsumablesHUD, this);
            getProgress(this).off("candies-changed", this.updateCandyText, this);
        });


        // Controles abajo
        this.add.text(400, 585, "WASD mover · Click disparar · SHIFT aura · ESC pausa · Q botiquín", { font: "bold 12px monospace", fill: "#b8a9a3" }).setOrigin(0.5);
    }

    updateCandyText(){
        this.candyText.setText("Caramelos: " + getProgress(this).candies);
    }

    updateConsumablesHUD(){
        this.shieldText.setText("Escudos: " + this.powerUps.getCount("shield"));
        this.medkitText.setText("Botiquines: " + this.powerUps.getCount("medkit") + " (Q)");
    }

    useMedkit(){
        if(this.player.life >= this.player.maxLife) return;
        if(this.powerUps.useConsumable("medkit")){
            this.player.heal(MEDKIT_HEAL);
            playSfx(this, "heal");
        }
    }

    // contador de datos del nivel
    getRunData(extra = {}) {
        return {
            levelId: this.levelId,
            roomNum: this.roomNum,
            totalRooms: this.totalRooms,
            playerLife: this.player.life,
            enemiesKilled: this.enemiesKilled,
            candiesCollected: this.candiesCollected,
            // los que ya se perdieron en salas anteriores + los que quedan en esta
            candiesMissed: this.candiesMissed + this.countUncollectedCandies(),
            levelTime: this.levelTime,
            ...extra
        };
    }

    // caramelos de esta sala que siguen en el suelo
    countUncollectedCandies() {
        return this.candies.getChildren().filter(candy => !candy.collected).length;
    }

    //aura
    startAura(){
        //solo activar si no lo estaba ya y si la barra esta llena
        if (this.auraActive || this.auraEnergy < 100) return;
        // Se guarda la vida del jugador
        this.auraActive = true;
        this.playerLifeBefore = this.player.life;
        this.player.life = 1;
        this.setSlowFactor(AURA_SLOW);

        //visual
        this.slowOverlay.setVisible(true);
        this.aura.setScale(2.4).setAlpha(0.9);
        this.auraLabel.setText("AURA REDUCIDA").setColor("#ff8fb8");
        
        //onda azul
        ring(this, this.player.x, this.player.y, 0x7fd6ff, 140, 500);
        screenFlash(this, 0x7fd6ff, 0.15, 300);
        playSfx(this, "auraOn");
        setMusicRate(0.7);   // la musica va mas lenta y grave, como el tiempo
    }

    endAura(){
        playSfx(this, "auraOff");
        setMusicRate(1);
        this.auraActive = false;
        this.setSlowFactor(1);
        this.player.life = this.playerLifeBefore;
        //resetear a como estaba
         //visual
        this.slowOverlay.setVisible(false);
        this.aura.setScale(1.6).setAlpha(0.5);
        this.auraLabel.setText("AURA ELEVADA").setColor("#7fd6ff");
    }

    //cambiar velocidad mundo
    setSlowFactor(newFactor){
        //balas enemigas ralentozar
        let change = newFactor / this.slowFactor;
        for (let bullet of this.enemyBullets.getChildren()){
            bullet.body.velocity.scale(change);
        }

        //animaciones enemigos lentas
        for (let enemy of this.enemies.getChildren()){
            enemy.anims.timeScale = newFactor;
        }

        //relojes de la escena
        this.time.timeScale = newFactor;

        this.slowFactor = newFactor;
    }

    //gasta enegi si esta ctivada y la suma si no
    updateAura(dt){
        let seconds = dt / 1000; //dt viene en ms

        if(this.auraActive){
            this.auraEnergy -= this.auraDrain * seconds;
            if(this.auraEnergy <= 0){
                this.auraEnergy = 0;
                this.endAura();
            }
        }
        else{
            this.auraEnergy = Math.min(100, this.auraEnergy + AURA_RECHARGE * seconds);
        }

        //barra
        let frame = 10 + Math.round((1 - this.auraEnergy / 100) * 4);
        this.auraBar.setFrame(frame);
    }

    update(t, dt) {
        // tiempo real del nivel (el aura no lo ralentiza)
        this.levelTime += dt;

        // WIP de desbloqueo de caminosss
        if (!this.cleared && this.enemies.countActive(true) === 0) {
            this.unlockBridge();
            console.log(this.roomNum);
        }

        // altura del puente hardcodeada por ahora oofff
        if (this.cleared && this.player.x > 700 && Math.abs(this.player.y - 350) < 32) {
            // si cruzas con el aura puesta, se apaga antes para devolver la vida real
            if (this.auraActive) this.endAura();
            if (this.roomNum > this.totalRooms){
                this.scene.start("bonus", this.getRunData());
            }
            else {
                this.scene.start("room", this.getRunData());
            }
            return;
        }

        if (this.cleared && this.player.y < 130 && this.player.x > 500 && this.player.x < 575) {
                        this.scene.start("room", this.getRunData({ specialLevel: true }));
        }


        // El aura sigue al jugador
        this.aura.x = this.player.x;
        this.aura.y = this.player.y;

        this.updateAura(dt);

        // Cada frame copiamos la vida del jugador al HUD
        this.lifeText.setText("VIDA: " + this.player.life);
        this.lifeBar.setFrame(Math.max(0, 5 - this.player.life)); //con 6 de vida se queda llena

        // Sin vida, pantalla  Gameover
        if (this.player.life === 0) {
            this.scene.start("result", this.getRunData({ win: false }));
        }
    }
}