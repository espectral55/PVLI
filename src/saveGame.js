//guardado partida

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
        ...registry.get("progress").save(), // candies, stickers, completedLevels
        powerUps: registry.get("powerUps").save()
    };
    try{
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        return true;
    } catch (error){
        return false;
    }
}

//pone en el estado los datos de una partida
function applyData(registry, data = {}){
    registry.get("progress").load(data);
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