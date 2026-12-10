import { burst } from "./vfx.js";
import { getProgress } from "./progress.js";


//tipo de caramelos 
//cuanto vale, su color, sus prob de salir 
export const CANDY_TYPES =[
    {value: 1, color: null, weight: 60, key: "candy"},
    {value: 2, color:  0x3fa9ff, weight: 25, key: "candy_2"},
    {value: 3, color:  0x4cd964, weight: 10, key: "candy_3"},
    {value: 5, color:  0xffd23f, weight: 5, key: "candy_5"}
];

//papeletas extra que ganan los caramelos en cada nivel
const BONUS_PER_LEVEL = 2;

//papeletas de un tipo en un nivel, si nivel alot mas papeletas
function getWeight (type, levelID){
    if (type.value === 1) return type.weight; //el rojo siempre tiene las mismas
    return type.weight + (levelID - 1) * BONUS_PER_LEVEL;
}

//elegir tipo de caramelo
export function randomCandyType(levelID = 1){
    //sumar prob
    let total = 0;
    for (let type of CANDY_TYPES) total += getWeight(type, levelID);

    //sacar numero entre 1 y total y ver en q tramo cae
    let roll = Phaser.Math.Between(1, total);
    for (let type of CANDY_TYPES){
        roll -= getWeight(type, levelID);
        if (roll <= 0) return type;
    }

    return CANDY_TYPES[0];
}

//crear copia de textura por ada color de caramelo
export function createCandyTextures (scene){
    let source = scene.textures.get("candy").getSourceImage();

    for (let type of CANDY_TYPES){
        if (type.color === null) continue;

        //un canvas del mismo tamaño con el caramelo
        let canvasTexture = scene.textures.createCanvas(type.key, source.width, source.height);
        let ctx = canvasTexture.getContext();
        ctx.drawImage(source, 0, 0);

        //recorrer pixels, cad uno 4 nº , r g b a
        let image = ctx.getImageData(0, 0, source.width, source.height);
        let pixels = image.data;
        let color = Phaser.Display.Color.IntegerToRGB(type.color);
        for (let i = 0; i < pixels.length; i+= 4){
            let r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
            //solo pixeles rojos
            if (r > g+b){
                let light = r / 255; //1 rojo fuete, menos en las sombras
                pixels[i] = color.r * light;
                pixels[i + 1] = color.g * light;
                pixels[i + 2] = color.b * light;
            }
        }

        ctx.putImageData(image, 0, 0);
        canvasTexture.refresh(); //avisa a phaser de q la imagen a cambiado
    }

}
/*export function getCandies(registry) {
    if (!registry.has("candies")) {
        registry.set("candies", 0);
    }
    return registry.get("candies");
}

export function addCandies(registry, amount = 1) {
    registry.set("candies", getCandies(registry) + amount);
}

// metodo para la tienda,, devuelve false si no tenemos suficientes
export function spendCandies(registry, amount) {
    let current = getCandies(registry);
    if (current < amount) return false;
    registry.set("candies", current - amount);
    return true;
}*/

export default class Candy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, type = randomCandyType()) {

        super(scene, x, y, type.key);
        scene.add.existing(this);
        this.setScale(2);
        scene.physics.add.existing(this);

        this.value = type.value;
        this.sparkColor = type.color || 0xff4d4d;   // color chispas
        this.collected = false;

        // no m gusta mucho esta anim pero cuando tengamos un sp0rite propio ya me ocupare
        scene.tweens.add({ targets: this, y: y - 4, duration: 600, yoyo: true, repeat: -1, ease: "Sine.InOut" });
    }

    // suma su valor a los caramelos del jugador y desaparece
    collect() {
        if (this.collected) return;   // por si el overlap salta dos veces
        this.collected = true;

        //addCandies(this.scene.registry, this.value);
        getProgress(this.scene).addCandies(this.value);

        //chispas
        burst(this.scene, this.x, this.y, { color: this.sparkColor, count: 6, speed: 80, lifespan: 350, scale: 0.8 });

        //texto que indica el valor del caramelo
        let text = this.scene.add.text(this.x, this.y - 12, "+" + this.value, {
            font: "bold 14px monospace", fill: "#ffffff", stroke: "#000000", strokeThickness: 3
        }).setOrigin(0.5);
        this.scene.tweens.add({targets: text, y: text.y - 20, alpha: 0, duration: 600, onComplete: () => text.destroy() });

        // qitamos la animacion del sprite
        this.scene.tweens.killTweensOf(this);
        // sin física, pero sigue visible para la animacion
        this.disableBody(true, false);   
        this.scene.tweens.add({
            // animacion kawai para cuando el jugador toca el caramelo,, se hace grande y desaparece
            targets: this, scale: 3.5, alpha: 0, duration: 200,
            // cuando termina la animacion
            onComplete: () => this.destroy()
        });
    }
}

