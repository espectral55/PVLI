//guardado partida
import { getCandies } from "./candy.js";
import { getStickers, STICKER_COUNT } from "./stickers.js";

//nombre con el que se guarda en el nvg
const SAVE_KEY = "identitySave";

export function hasSave(){
    try{
        return localStorage.getItem(SAVE_KEY) !== null;
    } catch (error){
        return false; //si el nvg no dea leer, como si no hubiera nada
    }
}

export function saveGame(registry){
    let data = {
        candies: getCandies(registry),
        stickers: getStickers(registry),
        completedLevels: registry.get("completedLevels") || [],
        powerUps: registry.get("powerUps").save()
    };
    try{
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        return true;
    } catch (error){
        return false;
    }
}

//pone en el registry los datos de una partid
function applyData(registry, data = {}){
    registry.set("candies", Number.isFinite(data.candies) ? data.candies : 0);

    //1 pegatina x mente, solo cuenta si esta como true
    let stickers = [];
    for (let i = 0; i < STICKER_COUNT; i++){
        stickers.push(Array.isArray(data.stickers) && data.stickers[i] === true);
    }
    registry.set("stickers", stickers);

    registry.set("completedLevels", Array.isArray(data.completedLevels) ? data.completedLevels : []);
    registry.get("powerUps").load(data.powerUps || {});
}

//carga partida guardada
export function loadGame(registry){
    try{
        let data = JSON.parse(localStorage.getItem(SAVE_KEY));
        if(!data) return false;
        applyData(registry, data);
        return true;
    }catch(error){
        return false;
    }
}

//empieza una partida desde 0
export function newGame(registry){
    applyData(registry);
}