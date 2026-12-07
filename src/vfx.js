//efecto visuales simples

import { getSettings } from "./settings.js";

export function createSparkTexture(scene){
    if (scene.textures.exists("spark")) return;
    let g = scene.add.graphics();
    g.fillStyle(0xffffff, 1);
     g.fillCircle(4, 4, 4);
    g.generateTexture("spark", 8, 8);   // lo guarda como textura 
    g.destroy();
}

export function createGlowTexture(scene) {
    if (scene.textures.exists("glow")) return;
    let texture = scene.textures.createCanvas("glow", 128, 128);
    let ctx = texture.getContext();
    // degradado radial: blanco opaco en el centro y transparente en el borde
    let gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    texture.refresh();   // sube el dibujo a la textura
}

export function screenFlash(scene, color = 0xffffff, alpha = 0.2, duration = 200){
    if (!getSettings (scene.registry).flash) return; 
    let overlay = scene.add.rectangle(400,300,900,700, color, alpha).setDepth(50);
    scene.tweens.add({ targets: overlay, alpha: 0, duration: duration, onComplete: () => overlay.destroy() });
}


//temblor de camara
export function shake(scene, duration, intensity){
    if (!getSettings (scene.registry).shake) return; 
    scene.cameras.main.shake(duration, intensity);
}

export function burst(scene, x, y, options = {}) {
    let { color = 0xffffff, count = 10, speed = 120, lifespan = 350, scale = 1 } = options;
let emitter = scene.add.particles(x, y, "spark", {
        speed: { min: speed * 0.4, max: speed },   // velocidad distinta
        angle: { min: 0, max: 360 },               //todas direcciones
        lifespan: lifespan,
        scale: { start: scale, end: 0 },           //encogen
        alpha: { start: 1, end: 0 },               // y se desvanecen
        tint: color,
        emitting: false                            // no emite sola, la disparamos nosotros
    });
    emitter.setDepth(20);
    emitter.explode(count);                        // suelta n chispas de golpe

    // cuando ya no queda ninguna viva, borramos el emisor
    scene.time.delayedCall(lifespan + 100, () => emitter.destroy());
}

export function ring(scene, x, y, color = 0xffffff, radius = 90, duration = 400) {
    let circle = scene.add.circle(x, y, 10).setStrokeStyle(2, color).setAlpha(0.8).setDepth(20);
    scene.tweens.add({
        targets: circle,
        scale: radius / 10,       // crece hasta el radio final
        alpha: 0,
        duration: duration,
        onComplete: () => circle.destroy()
    });
}

export function deathExplosion(scene, x, y, big = false) {
    let k = big ? 2 : 1;   // multiplicador, el boss lo hace todo el doble de grande
    burst(scene, x, y, { color: 0xf4a8d9, count: 10 * k, speed: 130 * k, lifespan: 450, scale: 1 });
    burst(scene, x, y, { color: 0xffffff, count: 5 * k, speed: 90 * k, lifespan: 300, scale: 0.7 });
    ring(scene, x, y, 0xf4a8d9, 40 * k, 350);

    if (big) {
        shake(scene, 400, 0.012);
        screenFlash(scene, 0xffffff, 0.2, 300);
    }
}


export function flashSprite(sprite, duration = 70) {
    sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    sprite.scene.time.delayedCall(duration, () => {
        if (!sprite.active) return;   // por si ha muerto mientras tanto
        // volvemos al modo normal
        sprite.setTintMode(Phaser.TintModes.MULTIPLY).setTint(sprite.baseTint || 0xffffff);
    });
}