import Player from "../player.js";
import Chan from "../chan.js";
import StickerMenu from "../stickerMenu.js";
import { getProgress } from "../progress.js";
import { playMusic } from "../audio.js";
import LEVEL_DATA from "../levelData.js";

// Parque 
export default class ParkScene extends Phaser.Scene {
    constructor() {
        super({ key: "park" });
    }

    create() {
        // Césped
        // tileSprite repite un trozo como un mosaico
        // setTileScale agranda los trozos
        // this.add.tileSprite(0, 0, 800, 600, "grass", "grassTile").setOrigin(0, 0).setTileScale(1.5);

     

        // // Fuente en el centro
        // this.add.image(400, 290, "parkProps", "fountain").setScale(1.4);

        // // arboles con su sombra,la sombra va primero para q quede debajo
        // this.add.image(61, 159, "plantShadows", "tree1").setScale(1.5);
        // this.add.image(45, 95, "plants", "tree1").setScale(1.5);
        // this.add.image(767, 164, "plantShadows", "tree2").setScale(1.5);
        // this.add.image(760, 100, "plants", "tree2").setScale(1.5);
        // this.add.image(30, 330, "plants", "bush").setScale(1.5);
        // this.add.image(770, 330, "plants", "bush").setScale(1.5);
        // this.add.image(300, 560, "plants", "bush").setScale(1.5);

        // // Bancos y estatua con sombra
        // this.add.image(258, 53, "shadows", "bench").setScale(1.5);
        // this.add.image(250, 40, "parkProps", "bench").setScale(1.5);
        // this.add.image(558, 53, "shadows", "bench").setScale(1.5);
        // this.add.image(550, 40, "parkProps", "bench").setScale(1.5);
        // this.add.image(399, 50, "shadows", "statue").setScale(1.2);
        // this.add.image(400, 30, "parkProps", "statue").setScale(1.2);
        this.createMap();
         // Plaza de piedra
        //this.add.rectangle(400, 535, 90, 130, 0x9b968a);
        //this.add.ellipse(400, 295, 600, 420, 0x9b968a).setStrokeStyle(6, 0x6f6a60);
        
        this.createPeople();
        this.createShop();

        //musica
        playMusic(this, "musicCalm");

        // Arco para volver a casa
        let houseBg = this.add.nineslice(705, 550, "buttons", 0, 50, 20, 5, 5, 5, 5).setScale(3);
        houseBg.setInteractive({ useHandCursor: true });
        houseBg.on("pointerup", () => this.scene.start("house"));
        this.add.text(705, 550, "CASA", { 
            font: "bold 20px monospace", 
            fill: "#f3e9e4" 
        }).setOrigin(0.5);
        
        this.player = new Player(this, 400, 555).setScale(1.5);

       // this.physics.add.collider(this.player, this.colitionsLayer);
        this.physics.add.collider(this.player, this.propsLayer);
        this.physics.add.collider(this.player, this.grassLayer);

        this.createCounters();
        this.createCandyCounter();
        this.stickerMenu = new StickerMenu(this, 715, 80);
    
        this.add.text(400, 12, "ESC: menú", { font: "bold 14px monospace", fill: "#ffffff", backgroundColor: "#00000088", padding: { x: 4, y: 1 } }).setOrigin(0.5, 0);
        this.input.keyboard.on("keydown-ESC", () => this.openMenu());

        // si ya estan todas las mentes completadas, sale la pantalla final encima
        if (getProgress(this).completedCount >= LEVEL_DATA.length) {
            this.scene.launch("complete");
            this.scene.pause();
        }

        // probar final
        this.input.keyboard.on("keydown-F", () => {
            let progress = getProgress(this);
            for (let id = 1; id <= LEVEL_DATA.length; id++) {
                progress.completeLevel(id);
                progress.setStars(id, 2);
            }
            this.scene.restart();
        });
    
    }

    openMenu() {
        // con un popup o con las pegatinas abiertas no se abre el menu
        if (this.levelPopup || this.stickerMenu.isOpen) return;
        this.scene.pause();
        this.scene.launch("pause", { from: "park", canSave: false });
    }

    createMap(){
        const map = this.make.tilemap({key: 'park'});
        const dirtTileset = map.addTilesetImage('DirtTile', 'dirt');
        const treeTileset = map.addTilesetImage('Giant_Tree', 'giantTree');
        const grassTileset = map.addTilesetImage('GrassTile', 'grass2');
        const stoneBushTileset = map.addTilesetImage('stone and bush', 'stoneAndBush');

        const allTilesets = [grassTileset, dirtTileset, treeTileset, stoneBushTileset];

        this.dirtLayer = map.createLayer('Dirt', allTilesets);
        this.grassLayer = map.createLayer('Grass', allTilesets);
        //this.colitionsLayer = map.createLayer('Colisiones', allTilesets);
        this.propsLayer = map.createLayer('Props', allTilesets);
        this.treeLayer = map.createLayer('BigTree', allTilesets);
        this.shadowLayer = map.createLayer('TreeShadow', allTilesets);


        const offsetX = (800 - map.widthInPixels * 2) / 2;
        const offsetY = (600 - map.heightInPixels * 2) / 2;
        [this.grassLayer, this.propsLayer, this.treeLayer, this.shadowLayer, this.dirtLayer].forEach(layer => {
            layer.setScale(2);
            layer.setPosition(offsetX, offsetY)

    });

        //this.colitionsLayer.setCollisionByExclusion([-1]);
        this.propsLayer.setCollisionByExclusion([-1]);
        this.grassLayer.setCollisionByExclusion([-1]);

    }

    // Las 10 personas en círculo. El frame i es la persona i+1
    createPeople() {
        let positions = [
            [473, 115], [590, 175], [635, 270], [590, 365], [473, 425],
            [327, 425], [210, 365], [165, 270], [210, 175], [327, 115]
        ];
        /*for (let i = 0; i < positions.length; i++) {
            let x = positions[i][0];
            let y = positions[i][1];
            let person = this.add.sprite(x, y, "people", i).setScale(1.4);

            // Número de nivel debajo de cada persona
            this.add.text(x, y + 32, String(i + 1), { font: "bold 11px monospace", fill: "#ffffff", backgroundColor: "#00000088", padding: { x: 3, y: 0 } }).setOrigin(0.5, 0);

            // Click en una persona- entra mente 
            person.setInteractive();
            person.on("pointerup", () => this.scene.start("room"));
        }*/

        let progress = getProgress(this);

               
        this.chans = [];
        for (let i = 0; i < positions.length; i++) {
            if (!progress.isLevelCompleted(i + 1)) {
                this.chans.push(new Chan(this, positions[i][0], positions[i][1], i + 1));
            }
        }
    }

    update() {
        if (this.levelPopup || this.stickerMenu.isOpen || !this.player) return; // con popup abierto no se comprueba nada

        for (let chan of this.chans) {
            let near = chan.isPlayerNear(this.player);

            if (near && !chan.playerWasNear) {
                chan.playerWasNear = true;
                this.openLevelPopup(chan);
                return;
            }
            chan.playerWasNear = near;
        }
    }

    createCandyCounter() {
        this.add.nineslice(85, 30, "buttons", 0, 50, 15, 5, 5, 5, 5).setScale(3);
        this.add.image(32, 30, "candy").setScale(1.5);
        this.candyText = this.add.text(50, 30, "", { font: "bold 14px monospace", fill: "#f3e9e4" }).setOrigin(0, 0.5);

        // en vez de actualizar el texto en cada update(), escuchamos el evento
        let progress = getProgress(this);
        let updateText = (total) => this.candyText.setText("Caramelos: " + total);
        updateText(progress.candies);   // valor inicial al entrar
        progress.on("candies-changed", updateText);
        // darse de baja al cerrar la escena
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => progress.off("candies-changed", updateText));
    }

    // personaje bloqiado
    showLockedMessage(chan) {
        let next = getProgress(this).nextLevel;
        let text = this.add.text(chan.x, chan.y - 40, "Primero ayuda a la mente " + next, {
            font: "bold 12px monospace", fill: "#ffffff", backgroundColor: "#000000aa", padding: { x: 4, y: 2 }
        }).setOrigin(0.5).setDepth(1000);
        this.tweens.add({ targets: text, y: text.y - 15, alpha: 0, delay: 800, duration: 500, onComplete: () => text.destroy() });
    }

    openLevelPopup(chan) {
        this.player.canMove = false;
        let items = [];

        // oscurece el parque
        items.push(this.add.rectangle(400, 300, 800, 600, 0x000000, 0.6).setInteractive());

        // imagen a pantalla completa
        let img = this.add.image(800, 300, chan.levelKey).setOrigin(1, 0.5);
        img.setScale(600 / img.height);
        items.push(img);

        // posición de un punto de la imagen original en pantalla
        let s = img.scaleX;
        let px = (x) => 800 - (img.width - x) * s;
        let py = (y) => y * s;

        // título y descripción 
        items.push(this.add.text(235, 480, chan.title, {
            font: "bold 28px monospace", fill: "#3b1030", align: "center", wordWrap: { width: 220 }
        }).setOrigin(0.5));
        items.push(this.add.text(215, 520, chan.description, {
            font: "15px monospace", fill: "#3b1030", align: "center", wordWrap: { width: 280 }
        }).setOrigin(0.5));

        // botones dentro de los círculos
        items.push(this.makePopupButton(px(1322), py(642), 10, "JUGAR", () => {
            this.closeLevelPopup();
            this.scene.start("room", { levelId: chan.levelId, roomNum: 1, playerLife: this.player.life });
        }));
        items.push(this.makePopupButton(px(1250), py(793), -28, "IGNORAR", () => this.closeLevelPopup()));

        items.forEach(o => o.setDepth(1000));
        this.levelPopup = items;
    }

    // botón de texto con el ángulo del círculo donde va
    makePopupButton(x, y, angle, label, onClick) {
        let btn = this.add.text(x, y, label, { font: "bold 17px monospace", fill: "#000000" })
            .setOrigin(0.5).setAngle(angle).setPadding(6, 6)
            .setInteractive({ useHandCursor: true });
        btn.on("pointerover", () => btn.setColor("#c2185b"));
        btn.on("pointerout", () => btn.setColor("#000000"));
        btn.on("pointerup", onClick);
        return btn;
    }

    closeLevelPopup() {
        if (!this.levelPopup) return;
        this.levelPopup.forEach(o => o.destroy());
        this.levelPopup = null;
        this.player.canMove = true;
    }

    // Puesto de la tienda abajo a la izquierda
    createShop() {
        let shopBg = this.add.nineslice(95, 550, "buttons", 0, 50, 20, 5, 5, 5, 5).setScale(3);
        shopBg.setInteractive({ useHandCursor: true });
        shopBg.on("pointerup", () => this.scene.start("shop"));
        this.add.text(95, 550, "TIENDA", { 
        font: "bold 20px monospace", 
        fill: "#f3e9e4" 
        }).setOrigin(0.5);
    }

    // Almas, izquierda
    // mentes completadas, derecha
    createCounters() {
        this.add.nineslice(715, 30, "buttons", 0, 50, 15, 5, 5, 5, 5).setScale(3);
        //this.add.text(715, 30, "Mentes 0/10", { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0.5);

        this.add.text(715, 30, "Mentes " + getProgress(this).completedCount + "/10", { font: "bold 16px monospace", fill: "#f3e9e4" }).setOrigin(0.5);
    }
}