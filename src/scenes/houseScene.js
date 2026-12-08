import Player from "../player.js";
import { playMusic } from "../audio.js";

// Casa del protagonista 
// Al hacer click en la puerta se sale al parque.
export default class HouseScene extends Phaser.Scene {
    constructor() {
        super({ key: "house" });
    }

    create() {
        this.cameras.main.fadeIn(300, 13, 11, 20);   // entra desde negro

        this.cameras.main.setBackgroundColor("#14111a");

        this.createMap();
        // Borde de la habitación rectángulo sin relleno, solo borde
        this.add.rectangle(400, 300, 480, 354).setStrokeStyle(10, 0x3b322c);

        // Jugador
        this.player = new Player(this, 400, 350).setScale(1.5);

        this.physics.add.collider(this.player, this.wallsLayer);
        this.physics.add.collider(this.player, this.propsLayer);
        this.physics.add.collider(this.player, this.decorationLayer);
        this.physics.add.collider(this.player, this.ceilingLayer);
        this.physics.add.collider(this.player, this.doorLayer, () => {
            this.scene.start('park');
        });

        //musica
        playMusic(this, "musicCalm");

        this.add.text(160, 544, "CASA", { font: "bold 18px monospace", fill: "#b8a9a3" });

        // esc abre menú 
        this.add.text(640, 544, "ESC: menú", { font: "bold 14px monospace", fill: "#b8a9a3" }).setOrigin(1, 0);
        this.input.keyboard.on("keydown-ESC", () => this.openMenu());
    }

    openMenu() {
        this.scene.pause();
        this.scene.launch("pause", { from: "house", canSave: true });
    }

    // createMap(){
    //     const map = this.make.tilemap({key: 'casa'});
    //     const stoneTiles = map.addTilesetImage('StoneGroundTileset', 'stoneGround');
    //     const wallTiles = map.addTilesetImage('WallTileset', 'walls');
    //     const propsTiles = map.addTilesetImage('PropsTileset', 'parkProps');

    //     const allTilesets = [stoneTiles, wallTiles, propsTiles];

    //     this.groundLayer = map.createLayer('Ground', allTilesets);
    //     this.wallsLayer = map.createLayer('Walls', allTilesets);
    //     this.doorLayer = map.createLayer('Door', allTilesets);
    //     this.propsLayer = map.createLayer('Props', allTilesets);

    //     const offsetX = (800 - map.widthInPixels) / 2;
    //     const offsetY = (600 - map.heightInPixels) / 2;
    //     [this.groundLayer, this.wallsLayer, this.doorLayer, this.propsLayer].forEach(layer => layer.setPosition(offsetX, offsetY));

    //     this.wallsLayer.setCollisionByExclusion([-1]);
    //     this.propsLayer.setCollisionByExclusion([-1]);
    //     this.doorLayer.setCollisionByExclusion([-1]);
    // }

    createMap(){
        const map = this.make.tilemap({key: 'house'});
        const interiorTiles = map.addTilesetImage('Interior', 'interior');
        const roomTiles = map.addTilesetImage('Room', 'room');

        const allTilesets = [interiorTiles, roomTiles];

        this.groundLayer = map.createLayer('Ground', allTilesets);
        this.wallsLayer = map.createLayer('Walls', allTilesets);
        this.doorLayer = map.createLayer('Door', allTilesets);
        this.propsLayer = map.createLayer('Props', allTilesets);
        this.decorationLayer = map.createLayer('Decoration', allTilesets);
        this.ceilingLayer = map.createLayer('Ceiling', allTilesets);



        const offsetX = (800 - map.widthInPixels * 2) / 2;
        const offsetY = (600 - map.heightInPixels * 2) / 2;
        [this.groundLayer, this.wallsLayer, this.doorLayer, this.propsLayer, this.decorationLayer, this.ceilingLayer].forEach(layer => {
            layer.setScale(2);
            layer.setPosition(offsetX, offsetY);
    });

        this.wallsLayer.setCollisionByExclusion([-1]);
        this.propsLayer.setCollisionByExclusion([-1]);
        this.doorLayer.setCollisionByExclusion([-1]);
        this.decorationLayer.setCollisionByExclusion([-1]);
        this.ceilingLayer.setCollisionByExclusion([-1]);

    }
}