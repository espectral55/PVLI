# IDENTITY

![Portada](docs/gdd/portada.png)

## Equipo de desarrollo

- Álvaro Sosa Rodríguez
- Rafael Campos García
- Alexia Pérez Santana
- Laura Garay Zubiaguirre

## Índice

- [Mazo de cartas](#mazo-de-cartas)
- [Resumen descripción](#resumen-descripción)
- [Narrativa](#narrativa)
- [Estética](#estética)
- [Mecánica](#mecánica)
- [Dinámica](#dinámica)
- [Bucle de juego](#bucle-de-juego)
- [Controles](#controles)
- [Estado del desarrollo](#estado-del-desarrollo)
- [Referencias](#referencias)

## MAZO DE CARTAS

![Mazo de cartas: Cuphead, Trabajos, Dentro de la mente y The Binding of Isaac](docs/gdd/mazo_cartas.png)

## RESUMEN DESCRIPCIÓN

Identity es un bullet hell de acción cenital (top-down) con salas aleatorias y estética surrealista en pixel art. Tras milenios de devastación nuclear, el gobierno central ejecuta un plan definitivo para erradicar el conflicto terrenal: disolver las barreras que aíslan a los individuos y fundir a la humanidad en una sola conciencia colectiva en paz.

El jugador encarna a un agente especializado con la anomalía de manipular su propia barrera interior (el Aura). Su cometido es realizar incursiones sistemáticas en la mente de los supervivientes restantes para erradicar su individualidad desde dentro. En cada mente (islas flotantes de traumas, objetos disonantes y memorias rotas), el objetivo es neutralizar las defensas psíquicas del sujeto y desmantelar su recuerdo esencial.

## NARRATIVA

Tras intensas guerras nucleares durante milenios, el gobierno central dice estar trabajando en un proyecto que promete acabar con todo conflicto terrenal. Esto se consigue mediante la evolución de la humanidad a una raza superior. Para ello, debes meterte en la mente de las personas para destruir aquello que nos hace humanos, el aura.

El aura se define como aquello que nos mantiene separados de los demás y nos hace humanos individuales. Se trata de una barrera que hace que suframos ya que hace imposible que un humano entienda a otro al 100% pues nos separa física y mentalmente (se producen guerras, desamores, dolor…). El objetivo del gobierno es que esta barrera desaparezca. Esto implica que dejemos de sufrir y nos reunamos con nuestros seres queridos, pues todos los humanos vivos o ya difuntos se convierten en uno. Sin embargo, al rechazar nuestra individualidad, viviríamos en un mundo sin poder conectar con otros humanos.

Tú tienes el poder de modificar tu aura. Por ello, es tu misión adentrarte en la mente de los humanos restantes y exterminarla.

**Posible plot twist:** El gobierno no es una junta militar ni una corporación externa; el gobierno central es el protagonista.

Durante milenios de guerras nucleares, el ser humano original (tú), sufrió tanto aislamiento, dolor y pérdida que su mente colapsó. Para no volver a sentir la agonía de la separación entre personas, iniciaste el proyecto y te convertiste en el Huésped Cero (el primer nodo de la mente colmena). Sin embargo, había un problema: la colmena no puede asimilar a los humanos a la fuerza si el núcleo central conserva apego o empatía.

Para realizar el proyecto: fragmentaste tu propia conciencia, te despojaste de tus propios recuerdos y creaste una versión de ti mismo que creyera ser un soldado leal/agente del gobierno.

## ESTÉTICA

La estética del juego utiliza un estilo pixel art, creando un mundo abstracto y surrealista que representa el interior de la cabeza de las personas (Carta Dentro De La Mente). Los escenarios son islas flotantes hechas de recuerdos mezclados, como juguetes viejos, relojes o escaleras que no van a ninguna parte, todo flotando en un fondo oscuro. Los enemigos tienen diseños raros en pixel art basados en sus emociones y usan "trabajos" para defenderse, llenando la pantalla con luces y proyectiles muy coloridos al estilo bullet hell. Las auras se ven como escudos brillantes de luz.

![Sprites de personajes en pixel art](docs/gdd/estetica_sprites.png)

![Bocetos de personajes](docs/gdd/estetica_bocetos_1.png)

![Bocetos de personajes](docs/gdd/estetica_bocetos_2.png)

### Sonido

No hay archivos de audio: toda la música y los efectos se generan por código con Web Audio (`src/audio.js`), con un sonido sintético retro de consola antigua.

- **Música:** tres canciones. Una **tranquila** para el título, la casa, el parque y las pantallas de resultado; una **de combate** para las salas, y una **agresiva** para el jefe. Cuando se activa el aura la música se ralentiza y se vuelve más grave, como si el tiempo se frenara.
- **Efectos:** disparos, impactos, muerte de enemigos, daño, escudo, caramelos, compra, activar y desactivar el aura, victoria, derrota, aparición del jefe y cambio de fase, clics de menú y más.

## MECÁNICA

### Aura

La vida del jugador y el aura son dos cosas distintas. La **vida** (5 puntos, 6 con la mejora de vida máxima) se pierde con los ataques de los enemigos. El **aura** es una habilidad que se activa a voluntad y que tiene una barra de energía propia.

#### Aura Elevada (estado normal)

Es el estado por defecto. El jugador se mueve y dispara a velocidad normal y los golpes le restan 1 punto de vida. Mientras no se usa el aura, su barra se recarga sola.

![Boceto: Aura Elevada](docs/gdd/aura_elevada.png)

#### Aura Reducida (habilidad, tecla SHIFT)

Se activa con **SHIFT** cuando la barra de aura está llena. Mientras dura:

- **El tiempo se ralentiza al 30 %:** enemigos, balas y temporizadores van más lentos, lo que da mucho margen para leer los patrones.
- **El daño del jugador se duplica.**
- **Cualquier golpe derrota al jugador**, sea cual sea la vida que tuviera. Al desactivar el aura recupera la vida que tenía.
- La barra se gasta (25 por segundo, 15 con la mejora de aura) y, si llega a 0, el aura se desactiva sola. Fuera del aura se recupera a 10 por segundo.

Es la apuesta central del juego: ganar ventaja a cambio de jugarse la partida.

![Boceto: Aura Reducida](docs/gdd/aura_reducida.png)

### Movimiento

Movimiento libre y continuo en 8 direcciones, con la velocidad normalizada para que ir en diagonal no sea más rápido. Es el único desplazamiento del jugador.

**Caminar**

| Parámetro | Descripción | Valor |
| --- | --- | --- |
| Velocidad máxima | Velocidad a la que se mueve el personaje. | 150 px/s (187,5 px/s con la mejora de velocidad) |

### Patrones de proyectiles

#### Saturación de pantalla

Los enemigos atacan principalmente emitiendo grandes volúmenes de balas simultáneas.

#### Geometría legible

Las balas forman figuras claras (abanicos, anillos y espirales) con espacios seguros entre ellas, funcionando como laberintos móviles que el jugador debe aprender a leer.

### Hitbox pequeña

La hitbox del jugador no ocupa todo el cuerpo del jugador sino una parte más pequeña. Esto le permite colocarse entre huecos pequeños.

![Hitbox del jugador](docs/gdd/hitbox.png)

### Cámara

La cámara es estática. Permite ver la sala en su totalidad.

### Arma del jugador

El arma principal del jugador es un proyectil lineal directo. Se apunta donde se encuentra el ratón y se dispara con el click.

| Parámetro | Descripción |
| --- | --- |
| Dirección | Todas: la bala va hacia donde está el ratón. |
| Precisión | La bala viaja en línea recta hasta que impacta o sale de la pantalla. |
| Velocidad | La bala se desplaza a velocidad constante (600 px/s). |
| Cadencia | Un disparo cada 0,3 s. |
| Daño por impacto | 1 punto (2 con la mejora de daño, y el doble si el aura está activa). |

**Escopeta (mejora de la tienda):** dispara 3 balas en abanico (±15°), con alcance limitado a 250 px y una cadencia más lenta (un disparo cada 0,6 s).

### Niveles

El juego consta de 10 niveles, uno por cada persona del parque. Un nivel es una sucesión de salas de combate: **el nivel N tiene N salas**, así que cada nivel es más largo que el anterior. Cada sala escoge al azar uno de los 5 mapas y una de las combinaciones de enemigos disponibles, por lo que el orden y la disposición cambian entre partidas.

Una sala se supera derrotando a todos sus enemigos: eso desbloquea el puente de la derecha y permite pasar a la siguiente. Tras la última sala se llega a la **sala del recuerdo esencial**.

En los niveles **5 y 6** la última sala no tiene enemigos normales, sino un **jefe**.

![El protagonista es guiado hasta la persona a la que tiene que cambiar](docs/gdd/parque_seleccion.png)

![Al acercarte a una persona puedes adentrarte en ella: se muestra su información y su dificultad](docs/gdd/tarjeta_nivel.png)

**Sistema de trabajos**

| Nombre | Clase | Descripción |
| --- | --- | --- |
| El Mártir | Curativa | Busca al aliado más cercano y lo cura, y lanza anillos de 10 balas. |
| El Paranoico | Mago | No se mueve y dispara una espiral continua de balas en dos direcciones. |
| El Agresor | Guerrero | Persigue al jugador y le golpea cuerpo a cuerpo. |
| Enemigo básico | Disparos | Se acerca hasta cierta distancia y dispara abanicos de 5 balas. |

Estos son los enemigos normales. Las salas combinan 2 o 3 de ellos, de forma que hay que decidir a quién priorizar (por ejemplo, cortar la curación del Mártir antes de encargarse del Agresor).

**Jefe: Guardián del recuerdo**

Tiene 40 puntos de vida y barra de vida propia en la parte superior de la pantalla.

- **Fase 1:** avanza despacio y dispara abanicos de 7 balas.
- **Fase 2** (al bajar al 50 % de vida): cambia de color, se queda quieto un segundo con temblor de pantalla, y pasa a disparar una espiral continua y anillos de 14 balas. Se mueve más rápido.
- Al morir suelta 8 caramelos.

![Sala promedio, con enemigos y caramelos](docs/gdd/sala_enemigos.png)

### Recuerdo esencial y personajes

Cada nivel está constituido por una persona. Tras superar todas las salas el jugador llega a una sala final donde flota su **recuerdo esencial**. Al tocarlo se muestra el recuerdo con su texto, y con el botón **BORRAR RECUERDO** se completa el nivel: la persona se transforma en aliada del plan y desaparece del parque.

La pantalla de resultado muestra los caramelos obtenidos, los enemigos derrotados y el tiempo empleado.

![Sala final: destruir el recuerdo esencial](docs/gdd/sala_final.png)

![El personaje desbloquea su recuerdo esencial](docs/gdd/recuerdo_esencial.png)

![Pantalla de completado: la persona se une al plan](docs/gdd/persona_aliada.png)

### Estrellas

Para completar un nivel al 100%, se deben obtener 3 estrellas. Estas estrellas serán fundamentales para adquirir habilidades y objetos en la tienda, además de obtener un archivo de guardado completo.

- **1 ESTRELLA:** completar el nivel. Tras derrotar a todos los enemigos obtienes una estrella.
- **2 ESTRELLAS:** se han conseguido todos los caramelos.
- **3 ESTRELLAS:** además, el jugador ha completado el nivel ocupando 15 segundos por sala.

![Estadísticas del jugador al terminar el nivel](docs/gdd/estadisticas_nivel.png)

Al completar el juego, se obtendrá un resultado de la partida.
![Estadísticas del jugador al terminar el juego](docs/gdd/Final.png)

### Caramelos

Son la moneda del juego. Hay caramelos repartidos por el suelo de cada sala (de 1 a 3) y los enemigos pueden soltar uno al morir (35 % de probabilidad).

| Color | Valor | Probabilidad base |
| --- | --- | --- |
| Rojo | 1 | 60 |
| Azul | 2 | 25 |
| Verde | 3 | 10 |
| Dorado | 5 | 5 |

En los niveles más avanzados los caramelos de más valor son más probables. Los caramelos recogidos se guardan al instante: no se pierden al morir ni al salir del nivel.

![Caramelo en el suelo de una sala](docs/gdd/caramelos.png)

### Tienda

En el parque hay una tienda donde se gastan los caramelos:

| Objeto | Tipo | Precio | Efecto |
| --- | --- | --- | --- |
| Vida máxima +1 | Permanente | 10 | Pasa de 5 a 6 de vida. |
| Daño +1 | Permanente | 15 | Las balas hacen 2 de daño. |
| Velocidad +25 % | Permanente | 12 | El jugador se mueve más rápido. |
| Aura más duradera | Permanente | 20 | La barra de aura se gasta más despacio. |
| Escopeta | Permanente | 30 | Tres balas en abanico de corto alcance. |
| Escudo | Consumible | 8 | Absorbe un golpe. |
| Botiquín | Consumible | 6 | Cura 2 de vida (tecla Q). |
| Pegatina de una mente | Coleccionable | 15 | Desbloquea al azar la pegatina de una mente ya completada. |

![Tienda de habilidades y objetos](docs/gdd/tienda.png)

### Pegatinas

Hay una pegatina por cada mente, 10 en total. Se compran en la tienda (solo de mentes que el jugador ya ha completado) y se consultan en el menú de pegatinas del parque. Completar la colección es una meta opcional para quien quiera rejugar.

### Guardado y ajustes

- **Guardado:** se guarda desde la casa (menú de pausa → Guardar partida) y se recupera con "Continuar" en el título. Se guardan caramelos, pegatinas, niveles completados y mejoras. Se almacena en el navegador.
- **Ajustes:** volumen de música, volumen de efectos, temblor de pantalla, destellos y pantalla completa.

## DINÁMICA

### Gestión de riesgo del Aura

El jugador es capaz de modificar su aura, reduciéndola para "leer" los movimientos de los enemigos (el tiempo se ralentiza) y haciendo más daño. Sin embargo, el jugador perderá la partida por cualquier golpe que reciba mientras tanto, y la barra se gasta. Cada sala se convierte en una decisión de "seguridad y conexión", que es mecánicamente el mismo dilema que plantea la narrativa del juego.

### Lectura y esquiva de patrones

La saturación de pantalla obliga al jugador a memorizar e improvisar rutas seguras entre las figuras de balas. Genera la curva de aprendizaje típica del bullet hell, donde la mejora del jugador es visible partida a partida y el mismo patrón se vuelve gestionable con práctica.

### Adaptación continua vía Sistema de Trabajos

Al variar qué "trabajos" (Mártir, Paranoico, Agresor…) aparecen y en qué combinación en cada sala, el jugador no puede memorizar una única estrategia; tiene que reevaluar en cada encuentro a qué enemigo priorizar y cómo reposicionarse (ej: cortar la curación del Mártir antes de encargarse del Agresor).

### Curiosidad narrativa impulsada por la mecánica

Cada Recuerdo Esencial obtenido revela un fragmento de la historia de la persona visitada, así que explorar la sala entera y limpiarla de enemigos deja de ser solo una cuestión de mejoras o curación: se vuelve también el motor por el que el jugador quiere entender por qué esa mente sufre.

### Economía y progresión

Los caramelos de las salas se convierten en mejoras en la tienda que hacen al jugador más fuerte para los niveles siguientes, y las pegatinas ofrecen una meta de coleccionismo.

### Rejugabilidad por generación aleatoria

Cada sala se elige al azar entre varios mapas y combinaciones de enemigos, así que ninguna incursión se siente igual, lo que empuja a repetir el ciclo con personas distintas en vez de sentir el contenido como repetitivo.

## BUCLE DE JUEGO

El juego comienza con una pantalla que muestra 4 botones (continuar, nueva partida, ajustes y créditos). Al pulsar "Continuar" o "Nueva partida" el jugador aparece en una habitación / casa, donde puede guardar la partida. Al salir por la puerta, se encuentra en un parque en el que hay una tienda y 10 personas, cada una representa un nivel.

Al acercarse a una persona aparece su tarjeta, con la opción de jugar o ignorar. Al jugar, el jugador recorre las salas de la mente, recoge caramelos, derrota enemigos y llega al recuerdo esencial. Tras borrarlo vuelve al parque, donde puede gastar los caramelos en la tienda, y elegir la siguiente mente.

![Boceto del bucle de juego: menú, casa, parque y selección de persona](docs/gdd/bucle_juego.png)

**Representación de una sala:**

![Boceto de una sala: HUD, jugador, enemigos y puentes](docs/gdd/sala.png)

## CONTROLES

| Acción | Control |
| --- | --- |
| Movimiento | W A S D |
| Disparo | Click izquierdo del ratón (hacia donde apunta) |
| Activar el aura | SHIFT |
| Usar botiquín | Q |
| Pausa | ESC |
| Menús, tienda y tarjetas de nivel | Ratón |

![Controles](docs/gdd/controles.png)

## ESTADO DEL DESARROLLO

Lo que contiene la versión actual y lo que queda fuera de ella.

**Implementado**

- Flujo completo: título, casa, parque, tienda, salas de combate, sala de recuerdo, resultado, pausa, ajustes y créditos.
- Aura con ralentización, doble daño y barra de energía.
- Cuatro tipos de enemigo, jefe con dos fases y salas aleatorias.
- Caramelos de cuatro valores, tienda con mejoras, consumibles y pegatinas.
- Guardado de partida y ajustes en el navegador.
- Música y efectos de sonido generados por código.

**Pendiente o recortado**

- **Sistema de estrellas** (1 a 3 estrellas por nivel según caramelos y tiempo) y los retratos desbloqueables por conseguirlas: quedó fuera de esta versión.
- **Dificultad variable** según los niveles completados: de momento solo cambia la rareza de los caramelos y el número de salas.
- **Jefes** distintos para cada nivel.
- **Frenesí del Agresor** y comportamiento de huida del Paranoico, previstos en el diseño inicial.
- **Textos definitivos** de los personajes y de los recuerdos esenciales de algunos niveles.
- Algunos niveles aún muestran "????" como nombre del personaje.

## REFERENCIAS

- Evangelion
- Enter the Gungeon
- Inside Out

---

*Copyright © 2026 Álvaro Sosa, Rafael Campos, Alexia Pérez, Laura Garay*