# IDENTITY

> Proyecto universitario realizado para la asignatura **Programación de Videojuegos en Lenguajes Interpretados (PVLI)** — Universidad Complutense de Madrid, curso 2026/2027.

**Estudio:** Burnt Bistec

## Jugar

### **[ Jugar a IDENTITY en el navegador](https://espectral55.github.io/PVLI/)**

Se juega en el navegador de un ordenador (mejor Chrome o Edge), con teclado y ratón. No hay que instalar nada.

## Descripción

Identity es un **bullet hell de acción cenital (top-down)** con salas aleatorias y estética surrealista en pixel art.

Tras milenios de devastación nuclear, el gobierno central quiere disolver las barreras que aíslan a las personas, su **aura**, y fundir a la humanidad en una sola conciencia colectiva en paz. Tú eres un agente capaz de manipular tu propia aura, y tu misión es entrar en la mente de los supervivientes que quedan para enfrentarte a sus traumas y destruir su recuerdo esencial.

En el parque te esperan 10 personas: cada una es un nivel. Dentro de su mente, las salas son islas flotantes llenas de enemigos que llenan la pantalla de balas. Al limpiar todas las salas llegas a su recuerdo esencial, lo rompes y la persona se une al plan.

### Qué se puede hacer en el juego

- Explorar la **casa** y el **parque**, y elegir a qué mente entrar.
- Superar las **salas de combate** de cada mente (el nivel N tiene N salas) y llegar a su recuerdo esencial. Los niveles 5 y 6 terminan con un **jefe** de dos fases.
- Activar el **aura** para ralentizar el tiempo y hacer más daño, a cambio de que cualquier golpe te derrote.
- Recoger **caramelos** y gastarlos en la **tienda**: mejoras permanentes (vida, daño, velocidad, aura, escopeta), consumibles (escudo, botiquín) y **pegatinas** coleccionables.
- **Guardar la partida** en la casa y retomarla desde el menú principal.
- Música y efectos de sonido generados por código, con sus ajustes de volumen.

## Capturas

![Pantalla de título](docs/capturas/titulo.png)

| Casa | Parque |
| --- | --- |
| ![Casa](docs/capturas/casa.png) | ![Parque](docs/capturas/parque.png) |

| Elegir nivel | Sala de la mente |
| --- | --- |
| ![Tarjeta de nivel](docs/capturas/nivel.png) | ![Sala](docs/capturas/sala.png) |

| Tienda | Pausa |
| --- | --- |
| ![Tienda](docs/capturas/tienda.png) | ![Pausa](docs/capturas/pausa.png) |

| Mente completada | Game Over |
| --- | --- |
| ![Victoria](docs/capturas/ganar.png) | ![Game Over](docs/capturas/perder.png) |

| Ajustes | Créditos |
| --- | --- |
| ![Ajustes](docs/capturas/ajustes.png) | ![Créditos](docs/capturas/creditos.png) |

## Controles

| Acción | Control |
| --- | --- |
| Moverse | W A S D |
| Disparar | Click izquierdo (apunta al ratón) |
| Activar el aura | SHIFT (con la barra de aura llena) |
| Usar botiquín | Q |
| Pausa | ESC |
| Menús, tienda y popups | Ratón |

## Equipo

- Álvaro Sosa Rodríguez
- Rafael Campos García
- Alexia Pérez Santana
- Laura Garay Zubiaguirre

## Redes sociales

- Instagram: [@bistecstudios](https://www.instagram.com/bistecstudios/)

## Documentación

- [GDD (documento de diseño)](GDD.md)
- [Registro de assets y autoría](assets.md)
- [Arquitectura](#arquitectura) (más abajo, en este mismo documento)
---

# Arquitectura

Cómo está organizado el código, cómo se comunican las escenas y qué papel tiene cada módulo. Los diagramas están en [Mermaid](https://mermaid.js.org/), así que GitHub los dibuja directamente.

## Visión general

| Aspecto | Decisión |
| --- | --- |
| Motor | **Phaser 4.2.1**, cargado desde `lib/phaser4.2.1.js` |
| Lenguaje | JavaScript con **módulos ES6** (`import` / `export`), sin paso de compilación |
| Física | **Arcade Physics**, sin gravedad (juego cenital) |
| Resolución | 800 × 600, `pixelArt: true` (el pixel art no se ve borroso al escalar) |
| Mapas | **Tiled** (`assets/Maps/*.json`), cargados con `load.tilemapTiledJSON` |
| Audio | **Procedural**: la música y los efectos se generan por código al arrancar (`src/audio.js`), no hay archivos de audio |
| Guardado | `localStorage` del navegador (partida y ajustes) |
| Publicación | GitHub Pages: `index.html` en la raíz carga el juego dentro de un `<div id="juego">` |

## Estructura del repositorio

```
/
├── index.html            Página web pública (canvas, instrucciones y créditos)
├── README.md             Presentación del proyecto y arquitectura (este documento)
├── GDD.md                Documento de diseño
├── assets.md             Registro de assets y autoría
├── css/                  Estilos de la web
├── lib/                  Phaser 4.2.1
├── docs/                 Imágenes del GDD y capturas del README
├── assets/               Imágenes y mapas de Tiled
│   ├── Maps/             Mapas .json exportados de Tiled
│   ├── Enemies/ Buttons/ CourseSelectMap/ Park/ House/
│   ├── Memories/ Stickers/ LevelTileset/
│   └── ...
└── src/
    ├── game.js           Configuración de Phaser y lista de escenas
    ├── scenes/           Una clase por pantalla del juego
    ├── Enemies/          Enemigos (herencia a partir de Enemy)
    └── *.js              Entidades y módulos de apoyo (player, bullet, candy, audio...)
```

## Flujo de escenas

Cada pantalla es una escena de Phaser. `game.js` las registra todas y la primera de la lista (`BootScene`) es la que arranca. Los datos entre escenas viajan por `this.scene.start("clave", { ...datos })` y se leen en el `init(data)` de la escena que llega.

```mermaid
flowchart TD
    boot[BootScene<br/>carga assets, crea animaciones y audio] --> title[TitleScene]
    title -->|Continuar / Nueva partida| loading[LoadingScene]
    title --> settings[SettingsScene]
    title --> credits[CreditsScene]
    loading --> house[HouseScene<br/>casa, se puede guardar]
    house -->|puerta| park[ParkScene<br/>10 personas = 10 niveles]
    park -->|CASA| house
    park -->|TIENDA| shop[ShopScene]
    shop --> park
    park -->|JUGAR| room[RoomScene<br/>sala de combate]
    room -->|sala superada| room
    room -->|última sala superada| bonus[BonusScene<br/>recuerdo esencial]
    room -->|vida = 0| result[ResultScene]
    bonus -->|BORRAR RECUERDO| result
    result -->|Volver al parque| park
    result -->|Reintentar| room

    house -.->|ESC| pause[PauseScene<br/>se dibuja encima]
    park -.->|ESC| pause
    room -.->|ESC| pause
    pause -.->|Ajustes| settings
    pause -->|Salir al título| title
    pause -->|Salir al parque| park
```

- Las flechas discontinuas son escenas que se **superponen** (`scene.launch`) sin destruir la de abajo, que queda en pausa (`scene.pause`). Al cerrar la pausa se reanuda con `scene.resume`.
- La música no se reinicia al cambiar de escena si la canción es la misma (`playMusic` compara la clave de la canción que ya suena).

## Diagrama de clases

```mermaid
classDiagram
    direction LR

    class PhaserScene["Phaser.Scene"]
    class ArcadeSprite["Phaser.Physics.Arcade.Sprite"]
    class PhaserSprite["Phaser.GameObjects.Sprite"]
    class EventEmitter["Phaser.Events.EventEmitter"]

    PhaserScene <|-- BootScene
    PhaserScene <|-- TitleScene
    PhaserScene <|-- SettingsScene
    PhaserScene <|-- CreditsScene
    PhaserScene <|-- LoadingScene
    PhaserScene <|-- HouseScene
    PhaserScene <|-- ParkScene
    PhaserScene <|-- ShopScene
    PhaserScene <|-- RoomScene
    PhaserScene <|-- BonusScene
    PhaserScene <|-- PauseScene
    PhaserScene <|-- ResultScene

    ArcadeSprite <|-- Player
    ArcadeSprite <|-- Bullet
    ArcadeSprite <|-- Candy
    ArcadeSprite <|-- Enemy
    PhaserSprite <|-- Chan
    Enemy <|-- StaticEnemy
    Enemy <|-- MeleeEnemy
    Enemy <|-- HealerEnemy
    Enemy <|-- Boss
    EventEmitter <|-- PowerUps

    class Player {
        +life
        +maxLife
        +damage
        +speed
        +shoot(x, y)
        +takeDamage(amount)
        +heal(amount)
    }
    class Enemy {
        +life
        +maxLife
        +shoot(x, y)
        +shootFan()
        +shootRing()
        +shootAngle()
        +takeDamage(amount)
    }
    class Boss {
        +phase
        +startPhase2()
    }
    class PowerUps {
        +hasUpgrade(id)
        +addUpgrade(id)
        +getCount(id)
        +addConsumable(id)
        +useConsumable(id)
        +save()
        +load(data)
    }
    class RoomScene {
        +player
        +enemies
        +playerBullets
        +enemyBullets
        +auraActive
        +startAura()
        +endAura()
        +unlockBridge()
    }

    RoomScene --> Player : crea
    RoomScene --> Enemy : crea y agrupa
    RoomScene --> Candy : suelta y recoge
    Player --> Bullet : dispara
    Enemy --> Bullet : dispara
    Player --> PowerUps : lee mejoras
    ParkScene --> Chan : coloca 10
```

### Entidades

| Clase | Archivo | Responsabilidad |
| --- | --- | --- |
| `Player` | `src/player.js` | Movimiento con WASD normalizado, disparo hacia el ratón (con escopeta si se compra), vida, escudo. Lee las mejoras de `PowerUps` al crearse. |
| `Bullet` | `src/bullet.js` | Proyectil. Se destruye al salir de la pantalla o al superar su alcance máximo. |
| `Enemy` | `src/Enemies/enemy.js` | Clase base de enemigos: vida, barra de vida, patrones de bala (abanico y anillo) y acercamiento al jugador. |
| `StaticEnemy` (el Paranoico) | `src/Enemies/staticEnemy.js` | No se mueve, dispara una espiral continua. |
| `MeleeEnemy` (el Agresor) | `src/Enemies/meeleEnemy.js` | Persigue al jugador y golpea cuerpo a cuerpo. |
| `HealerEnemy` (el Mártir) | `src/Enemies/healerEnemy.js` | Busca al aliado más cercano y lo cura, y lanza anillos de balas. |
| `Boss` | `src/Enemies/boss.js` | Jefe de las últimas salas de los niveles 5 y 6. Fase 1 con abanicos; fase 2 (al bajar al 50 % de vida) con espiral y anillos. Dibuja su propia barra de vida. |
| `Candy` | `src/candy.js` | Caramelo coleccionable con 4 tipos según valor y probabilidad (el nivel cambia las probabilidades). Genera sus texturas de color por código. |
| `Chan` | `src/chan.js` | Cada persona del parque. Detecta cuándo el jugador se acerca para abrir la tarjeta del nivel. |
| `PowerUps` | `src/powerUps.js` | Mejoras permanentes y consumibles comprados en la tienda. Emite eventos cuando cambian. |

### Herencia en los enemigos

`Enemy` define el comportamiento por defecto en `preUpdate` y deja `shoot()` como punto que cada hijo puede sustituir:

- `StaticEnemy` redefine `shoot()` para lanzar la espiral.
- `MeleeEnemy` y `HealerEnemy` redefinen `preUpdate()` porque su lógica no es la de "acercarse y disparar".
- `Boss` redefine `preUpdate()`, añade fases y reutiliza `shootFan`, `shootRing` y `shootAngle` de la clase base.

## Estado compartido y guardado

El estado que debe durar entre escenas vive en el **registry** de Phaser (`this.registry`), que es global a todo el juego:

| Clave del registry | Qué guarda | Módulo |
| --- | --- | --- |
| `powerUps` | Instancia de `PowerUps` (mejoras y consumibles) | `powerUps.js` |
| `candies` | Caramelos del jugador (la moneda de la tienda) | `candy.js` |
| `stickers` | Array de 10 booleanos, una pegatina por mente | `stickers.js` |
| `completedLevels` | Ids de los niveles superados (el parque deja de dibujar a esas personas) | `resultScene.js`, `saveGame.js` |
| `settings` | Volumen de música y efectos, temblor y destellos | `settings.js` |

Hay dos copias persistentes en el navegador (`localStorage`):

- `identitySave`: la partida (caramelos, pegatinas, niveles completados y mejoras). La escribe `saveGame()` y la lee `loadGame()`; solo se puede guardar desde la casa.
- `identitySettings`: los ajustes, que se guardan al instante al cambiarlos.

El estado **de un nivel en curso** (sala actual, vida, enemigos derrotados, tiempo, caramelos recogidos) no va al registry: viaja de sala en sala como datos de `scene.start("room", { ... })`.

## Módulos de apoyo

| Módulo | Qué hace |
| --- | --- |
| `audio.js` | Genera música y efectos con Web Audio (ondas, envolventes, bajo, arpegio, batería) y los mete en la caché de audio de Phaser. Expone `playSfx`, `playMusic`, `stopMusic`, `applyMusicVolume` y `setMusicRate`. |
| `vfx.js` | Efectos visuales reutilizables: partículas (`burst`), ondas (`ring`), temblor (`shake`), destello de pantalla, explosión de muerte y parpadeo de sprite. |
| `settings.js` | Lectura y escritura de ajustes y configuración de la pantalla completa. |
| `saveGame.js` | Guardar, cargar y empezar partida. |
| `stickers.js` / `stickerMenu.js` | Pegatinas coleccionables y su menú. |
| `levelData.js` | Textos de cada nivel (título, descripción y texto del recuerdo). |
| `shopItems.js` | Catálogo de la tienda, en forma de datos. |

## Decisiones de diseño

- **Una escena por pantalla.** Cada pantalla es una clase con su `create()`, así el código de la casa no se mezcla con el de las salas.
- **Delta time en todo.** Los temporizadores (cadencia de disparo, curación, fases del jefe, drenaje del aura) usan el `dt` que recibe `update` o `preUpdate`, para que el juego vaya igual en cualquier monitor.
- **El aura ralentiza el mundo con un único factor.** `RoomScene` guarda un `slowFactor` y todo lo demás (enemigos, balas, temporizadores de la escena) lo multiplica. Con un solo valor se ralentiza todo a la vez, y al desactivar el aura vuelve a 1.
- **Observer en las mejoras.** `PowerUps` emite eventos (`consumables-changed`) y el HUD de la sala se actualiza escuchándolos, sin preguntar en cada frame. La sala deja de escuchar al cerrarse para no dejar listeners vivos.
- **Contenido en datos.** Los objetos de la tienda y los textos de los niveles son listas, no código: añadir uno es añadir una línea.
- **Audio sin archivos.** Generar el sonido por código mantiene el repositorio ligero y deja ajustar cada efecto cambiando unos pocos números.
- **Mapas en Tiled.** Las salas de combate, el parque y la casa se dibujan en Tiled y se cargan por capas (suelo, muros, puentes). Desde el código se activan las colisiones de las capas que lo necesitan (`setCollisionByExclusion`).

---

*Copyright © 2026 Álvaro Sosa, Rafael Campos, Alexia Pérez, Laura Garay*