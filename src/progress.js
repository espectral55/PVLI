import { STICKER_COUNT } from "./stickers.js";

export default class Progress extends Phaser.Events.EventEmitter {
    #candies = 0;
    #stickers = new Array(STICKER_COUNT).fill(false);
    #completedLevels = [];
    #stars = {};  // n estreñññas

    // caramelos
    get candies() { return this.#candies; }

    

    addCandies(amount = 1) {
        this.#candies += amount;
        this.emit("candies-changed", this.#candies);
    }

    spendCandies(amount) {
        if (this.#candies < amount) return false;
        this.#candies -= amount;
        this.emit("candies-changed", this.#candies);
        return true;
    }

    // niveles
    isLevelCompleted(id) { return this.#completedLevels.includes(id); }
    get completedCount() { return this.#completedLevels.length; }

    completeLevel(id) {
        if (this.isLevelCompleted(id)) return;
        this.#completedLevels.push(id);
        this.emit("level-completed", id);
    }

    
    getStars(id) { return this.#stars[id] || 0; }

    // solo se guarda si mejora lo que tenias
    setStars(id, stars) {
        if (stars <= this.getStars(id)) return;
        this.#stars[id] = stars;
        this.emit("stars-changed", id, stars);
    }

    get totalStars() {
        return Object.values(this.#stars).reduce((sum, s) => sum + s, 0);
    }

    // primer nivel que aún no has completado 
    get nextLevel() {
        let id = 1;
        while (this.isLevelCompleted(id)) id++;
        return id;
    }

    // solo se puede jugar el siguiente nivel que toca
    isLevelUnlocked(id) {
        return id === this.nextLevel;
    }

    // pegatinas 
    hasSticker(id) { return this.#stickers[id - 1] === true; }
    get stickerCount() { return this.#stickers.filter(Boolean).length; }

    unlockSticker(id) {
        if (id < 1 || id > STICKER_COUNT || this.hasSticker(id)) return false;
        this.#stickers[id - 1] = true;
        this.emit("stickers-changed", id);
        return true;
    }

    /*unlockNextSticker() {
        let i = this.#stickers.indexOf(false);
        if (i === -1) return 0;
        this.unlockSticker(i + 1);
        return i + 1;
    }*/

    getBuyableStickers() {
        return this.#completedLevels.filter(id => !this.hasSticker(id));
    }

    unlockRandomSticker() {
        let buyable = this.getBuyableStickers();
        if (buyable.length === 0) return 0;
        let id = Phaser.Utils.Array.GetRandom(buyable);
        this.unlockSticker(id);
        return id;
    }

    // guardado
    save() {
       return { candies: this.#candies, stickers: [...this.#stickers], completedLevels: [...this.#completedLevels], stars: { ...this.#stars } };
    }

    load(data = {}) {
        this.#candies = Number.isFinite(data.candies) ? data.candies : 0;
        this.#stickers = [];
        for (let i = 0; i < STICKER_COUNT; i++) {
            this.#stickers.push(Array.isArray(data.stickers) && data.stickers[i] === true);
        }
        this.#completedLevels = Array.isArray(data.completedLevels) ? [...data.completedLevels] : [];
        this.#stars = (data.stars && typeof data.stars === "object") ? { ...data.stars } : {};
        this.emit("candies-changed", this.#candies);
    }
}

// atajo para no escribir el string por todo el codigo
export function getProgress(scene) {
    return scene.registry.get("progress");
}