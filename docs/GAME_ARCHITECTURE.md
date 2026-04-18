# Especificación Arquitectónica de Juegos — EricGames

> **Nota de diseño:** Todos los juegos deben seguir el sistema de diseño "Kinetic Nebula" definido en `docs/DESIGN.md`. Esto incluye: colores del tema oscuro (#060e20), tipografía Inter, botones con radio completo (9999px), glassmorphism, y glows sutiles.

## 1. Estructura de carpetas y archivos obligatorios

Cada juego vive en su propia carpeta bajo la raíz del proyecto:

```
/nombre-del-juego/
  index.html          # Punto de entrada. Carga Tailwind, Phaser, y el menú.
  menu.js             # Lógica del menú principal (modo, instrucciones, salir).
  game.js             # Instancia de Phaser.Game y escenas.
  audio.js            # Gestor de audio (música y efectos). Ver sección 6.
  assets/             # Imágenes, spritesheets, fuentes, audio.
  README.md           # Reglas del juego y notas de desarrollo (recomendado).
```

**No se permiten archivos adicionales a nivel raíz del juego** salvo justificación en el `README.md`.

---

## 2. Flujo de pantallas estándar

Todos los juegos deben seguir este flujo exacto:

```
[Pantalla Inicial]
    ├── Selección de modo (Solo / Multijugador)
    ├── Instrucciones
    └── Salir del juego (vuelve al selector principal `index.html` raíz)
          ↓
    [Juego Phaser]
          ↓
    [Pantalla de Resultados]
    ├── Repetir partida (misma configuración; en multijugador, conserva jugadores/código de sala)
    └── Volver a Pantalla Inicial
```

**Reglas de transición:**
- No se recarga la página entre estados.
- El menú y el juego coexisten en el DOM; se intercambia visibilidad.
- Al salir del juego, se destruye la instancia de Phaser (`game.destroy(true)`) y se libera memoria.

---

## 3. Contrato de `game.js`

El archivo `game.js` debe cumplir esta interfaz mínima:

### 3.1 Función de inicialización

```javascript
/**
 * Inicializa el juego de Phaser.
 * @param {string} containerId - ID del elemento DOM donde se inyectará el canvas.
 * @param {GameConfig} config - Configuración de la partida.
 * @returns {Phaser.Game} Instancia del juego.
 */
export function initGame(containerId, config) { ... }
```

### 3.2 Objeto `GameConfig`

| Propiedad | Tipo | Descripción |
|-----------|------|-------------|
| `mode` | `'solo'` \| `'multi'` | Modo de juego. En `'solo'`, el juego debe implementar IA si aplica. |
| `players` | `string[]` | Array con los nombres de los jugadores. En solo, array de 1 elemento (Jugador vs IA). |
| `roomCode` | `string` \| `null` | Código de sala para multijugador. `null` en modo solo. |
| `onGameEnd` | `function(results)` | Callback obligatorio. Se invoca al terminar la partida. |
| `audioManager` | `AudioManager` | Instancia del gestor de audio (ver sección 6). |

### 3.3 Objeto `results`

El callback `onGameEnd` recibe:

```javascript
{
  winner: string | null,      // Nombre del ganador, o null en empate/derrota.
  scores: { [playerName]: number }, // Puntuaciones finales por jugador.
  duration: number,           // Duración en segundos.
  metadata: object            // Datos extra específicos del juego (opcional).
}
```

### 3.4 Ciclo de vida

1. El menú crea el contenedor del canvas (si no existe).
2. El menú llama a `initGame('game-container', config)`.
3. Phaser renderiza el juego.
4. Al finalizar, `game.js` invoca `config.onGameEnd(results)`.
5. El menú oculta el canvas, muestra la pantalla de resultados, y opcionalmente destruye la instancia.

---

## 4. Integración menú ↔ Phaser

### 4.1 Contenedores DOM

El `index.html` de cada juego debe tener esta estructura base:

```html
<div id="app">
  <div id="menu-container" class="..."> <!-- Menú Tailwind --> </div>
  <div id="game-container" class="hidden ..."> <!-- Canvas Phaser --> </div>
  <div id="results-container" class="hidden ..."> <!-- Resultados Tailwind --> </div>
</div>
```

### 4.2 Reglas de interacción

- **Menú → Juego:** El menú oculta `#menu-container`, muestra `#game-container`, y llama a `initGame()`.
- **Juego → Resultados:** Phaser no toca el DOM. Cuando termina, `onGameEnd` es manejado por `menu.js`, que oculta `#game-container` y muestra `#results-container`.
- **Resultados → Menú:** `menu.js` destruye la instancia de Phaser (`game.destroy(true)`), limpia `#game-container`, y muestra `#menu-container`.
- **Resultados → Repetir:** `menu.js` reutiliza el mismo `config` (conservando `players` y `roomCode` si aplica) y reinicia el flujo Menú → Juego sin recargar.

### 4.3 Responsive y Diseño Visual

- El canvas debe ocupar el 100% del viewport disponible sin provocar scroll.
- Usar la configuración `scale` de Phaser:
  ```javascript
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    parent: 'game-container',
    width: 800,
    height: 600
  }
  ```
- Los botones del menú deben tener un tamaño táctil mínimo de **44×44px**.
- **Aplicar el sistema de diseño "Kinetic Nebula":**
  - Fondo del canvas: `#060e20` (no grises genéricos).
  - Botones: radio completo (`9999px`), gradientes para primarios, glassmorphism para secundarios.
  - Tipografía: Inter (cargar desde Google Fonts).
  - Efectos: glows sutiles en hover, sombras difusas (`0 20px 40px rgba(0,0,0,0.4)`).
  - No usar bordes de 1px sólidos; usar transiciones de tono o ghost borders (15% opacity).

---

## 5. Multijugador local (sin backend)

Hasta que exista backend, el multijugador se implementa en cliente:

### 5.1 Mecanismo de sincronización

Usar **`BroadcastChannel`** como mecanismo principal (misma máquina, múltiples pestañas).

```javascript
const channel = new BroadcastChannel('ericgames_<roomCode>');
channel.postMessage({ type: 'MOVE', payload: { ... } });
```

**Fallback:** Si `BroadcastChannel` no está disponible, usar `localStorage` + evento `storage`.

### 5.2 Código de sala

- Generado en `menu.js`: cadena alfanumérica de 6 caracteres (ej: `A3B9K1`).
- Mostrar en pantalla para que el otro jugador lo introduzca.
- El jugador que crea la sala es el "host"; el que se une es el "guest".

### 5.3 Estado compartido mínimo

Sincronizar solo lo estrictamente necesario:
- Acciones del jugador (movimientos, selecciones).
- Eventos de fin de turno.
- Confirmación de victoria/derrota.

**No sincronizar:** estado interno de Phaser, animaciones, ni audio.

---

## 6. Sistema de Audio

Cada juego debe integrar audio desde el inicio, aunque los assets estén vacíos o sean placeholders.

### 6.1 Archivo `audio.js`

Cada juego incluye un `audio.js` que exporta una clase `AudioManager`:

```javascript
export class AudioManager {
  constructor() {
    this.sounds = {};
    this.music = null;
    this.enabled = true;
  }

  preload(scene) {
    // Cargar assets de audio vía Phaser Loader
    scene.load.audio('bgm', 'assets/audio/bgm.mp3');
    scene.load.audio('click', 'assets/audio/click.mp3');
    // ... más efectos
  }

  playMusic(key, config = { loop: true, volume: 0.5 }) {
    if (!this.enabled) return;
    if (this.music) this.music.stop();
    this.music = this.sounds[key]?.play(config);
  }

  playSfx(key, config = { volume: 0.8 }) {
    if (!this.enabled) return;
    this.sounds[key]?.play(config);
  }

  stopMusic() {
    if (this.music) this.music.stop();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
  }
}
```

### 6.2 Convenciones de assets

- Ubicar todos los archivos de audio en `assets/audio/`.
- Formatos soportados: **MP3** (obligatorio) y **OGG** (fallback recomendado).
- Nomenclatura:
  - Música: `bgm_<nombre>.mp3`
  - Efectos: `sfx_<accion>.mp3` (ej: `sfx_click.mp3`, `sfx_win.mp3`)

### 6.3 Integración con Phaser

- `AudioManager.preload(scene)` se llama en el `preload()` de la escena principal.
- Los efectos de sonido se disparan desde las escenas de Phaser vía `this.audioManager.playSfx('click')`.
- La música de fondo se controla desde `menu.js` (menú) o desde la escena de juego.

### 6.4 Controles de audio en el menú

El menú debe incluir (al menos) un botón para silenciar/activar audio global.

---

## 7. Ejemplo de referencia: Tres en Raya

A continuación, un juego mínimo completo que cumple todas las especificaciones anteriores.

### 7.1 Estructura

```
/tres-en-raya/
  index.html
  menu.js
  game.js
  audio.js
  assets/
    audio/
      bgm_menu.mp3
      sfx_click.mp3
      sfx_win.mp3
  README.md
```

### 7.2 `index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tres en Raya — EricGames</title>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.2.0"></script>
  <script src="https://cdn.jsdelivr.net/npm/phaser@4.0.0/dist/phaser.min.js"></script>
</head>
<body class="bg-gray-900 text-white h-screen w-screen overflow-hidden flex flex-col">
  <div id="app" class="relative w-full h-full">
    <!-- Menú Principal -->
    <div id="menu-container" class="absolute inset-0 flex flex-col items-center justify-center p-4">
      <h1 class="text-4xl font-bold mb-8">Tres en Raya</h1>
      <div class="flex flex-col gap-4 w-full max-w-xs">
        <button id="btn-solo" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Un Jugador
        </button>
        <button id="btn-multi" class="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Multijugador Local
        </button>
        <button id="btn-instructions" class="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Instrucciones
        </button>
        <button id="btn-exit" class="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Salir
        </button>
      </div>
      <div id="instructions-panel" class="hidden mt-6 p-4 bg-gray-800 rounded-lg max-w-sm text-center">
        <p class="mb-2">Coloca 3 fichas en línea para ganar.</p>
        <p class="text-sm text-gray-400">Toca una casilla vacía para colocar tu ficha.</p>
        <button id="btn-close-instructions" class="mt-4 text-blue-400 underline">Cerrar</button>
      </div>
    </div>

    <!-- Contenedor del Juego -->
    <div id="game-container" class="hidden absolute inset-0"></div>

    <!-- Pantalla de Resultados -->
    <div id="results-container" class="hidden absolute inset-0 flex flex-col items-center justify-center bg-gray-900/95 p-4">
      <h2 id="result-title" class="text-3xl font-bold mb-4"></h2>
      <p id="result-message" class="text-lg mb-8 text-gray-300"></p>
      <div class="flex flex-col gap-4 w-full max-w-xs">
        <button id="btn-replay" class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Repetir Partida
        </button>
        <button id="btn-menu" class="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-6 rounded-lg min-h-[44px]">
          Menú Principal
        </button>
      </div>
    </div>
  </div>

  <script type="module">
    import { initMenu } from './menu.js';
    initMenu();
  </script>
</body>
</html>
```

### 7.3 `menu.js`

```javascript
import { initGame } from './game.js';
import { AudioManager } from './audio.js';

let currentGame = null;
let lastConfig = null;
const audioManager = new AudioManager();

export function initMenu() {
  const menuContainer = document.getElementById('menu-container');
  const gameContainer = document.getElementById('game-container');
  const resultsContainer = document.getElementById('results-container');
  const instructionsPanel = document.getElementById('instructions-panel');

  // Botones del menú
  document.getElementById('btn-solo').addEventListener('click', () => startGame({ mode: 'solo', players: ['Jugador 1'] }));
  document.getElementById('btn-multi').addEventListener('click', () => startGame({ mode: 'multi', players: ['Jugador 1', 'Jugador 2'], roomCode: generateRoomCode() }));
  document.getElementById('btn-instructions').addEventListener('click', () => instructionsPanel.classList.remove('hidden'));
  document.getElementById('btn-close-instructions').addEventListener('click', () => instructionsPanel.classList.add('hidden'));
  document.getElementById('btn-exit').addEventListener('click', () => window.location.href = '../index.html');

  // Botones de resultados
  document.getElementById('btn-replay').addEventListener('click', () => {
    hide(resultsContainer);
    startGame(lastConfig);
  });
  document.getElementById('btn-menu').addEventListener('click', () => {
    hide(resultsContainer);
    show(menuContainer);
    destroyGame();
  });
}

function startGame(config) {
  lastConfig = { ...config, audioManager };
  hide(document.getElementById('menu-container'));
  show(document.getElementById('game-container'));

  currentGame = initGame('game-container', {
    ...lastConfig,
    onGameEnd: (results) => showResults(results)
  });
}

function showResults(results) {
  const title = document.getElementById('result-title');
  const message = document.getElementById('result-message');

  if (results.winner) {
    title.textContent = '¡Victoria!';
    message.textContent = `${results.winner} ha ganado la partida.`;
  } else {
    title.textContent = 'Empate';
    message.textContent = 'Nadie ha ganado esta vez.';
  }

  hide(document.getElementById('game-container'));
  show(document.getElementById('results-container'));
  destroyGame();
}

function destroyGame() {
  if (currentGame) {
    currentGame.destroy(true);
    currentGame = null;
  }
  document.getElementById('game-container').innerHTML = '';
}

function generateRoomCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

function show(el) { el.classList.remove('hidden'); }
function hide(el) { el.classList.add('hidden'); }
```

### 7.4 `game.js`

```javascript
export function initGame(containerId, config) {
  const scene = new TicTacToeScene(config);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: containerId,
    width: 800,
    height: 600,
    backgroundColor: '#1a1a1a',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: scene
  });

  return game;
}

class TicTacToeScene extends Phaser.Scene {
  constructor(config) {
    super({ key: 'TicTacToeScene' });
    this.config = config;
    this.board = Array(9).fill(null);
    this.currentPlayer = 0;
    this.symbols = ['X', 'O'];
    this.gameEnded = false;
  }

  preload() {
    this.config.audioManager?.preload(this);
  }

  create() {
    this.drawBoard();
    this.input.on('pointerdown', (pointer) => this.handleClick(pointer));
    this.config.audioManager?.playMusic('bgm_menu');
  }

  drawBoard() {
    const graphics = this.add.graphics();
    graphics.lineStyle(4, 0xffffff, 1);

    const cellSize = 150;
    const offsetX = (this.scale.width - cellSize * 3) / 2;
    const offsetY = (this.scale.height - cellSize * 3) / 2;

    for (let i = 1; i < 3; i++) {
      graphics.lineBetween(offsetX + i * cellSize, offsetY, offsetX + i * cellSize, offsetY + cellSize * 3);
      graphics.lineBetween(offsetX, offsetY + i * cellSize, offsetX + cellSize * 3, offsetY + i * cellSize);
    }

    this.cellSize = cellSize;
    this.offsetX = offsetX;
    this.offsetY = offsetY;
  }

  handleClick(pointer) {
    if (this.gameEnded) return;

    const col = Math.floor((pointer.x - this.offsetX) / this.cellSize);
    const row = Math.floor((pointer.y - this.offsetY) / this.cellSize);
    const index = row * 3 + col;

    if (col < 0 || col > 2 || row < 0 || row > 2 || this.board[index] !== null) return;

    this.board[index] = this.symbols[this.currentPlayer];
    this.drawSymbol(col, row, this.symbols[this.currentPlayer]);
    this.config.audioManager?.playSfx('click');

    if (this.checkWin()) {
      this.endGame(this.config.players[this.currentPlayer]);
    } else if (this.board.every(cell => cell !== null)) {
      this.endGame(null);
    } else {
      this.currentPlayer = 1 - this.currentPlayer;
    }
  }

  drawSymbol(col, row, symbol) {
    const x = this.offsetX + col * this.cellSize + this.cellSize / 2;
    const y = this.offsetY + row * this.cellSize + this.cellSize / 2;
    this.add.text(x, y, symbol, { fontSize: '80px', color: '#ffffff' }).setOrigin(0.5);
  }

  checkWin() {
    const wins = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];
    return wins.some(([a,b,c]) => this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]);
  }

  endGame(winner) {
    this.gameEnded = true;
    this.config.audioManager?.stopMusic();
    if (winner) this.config.audioManager?.playSfx('win');

    const scores = {};
    this.config.players.forEach(p => scores[p] = p === winner ? 1 : 0);

    this.config.onGameEnd({
      winner,
      scores,
      duration: 0, // Placeholder
      metadata: { board: this.board }
    });
  }
}
```

### 7.5 `audio.js`

```javascript
export class AudioManager {
  constructor() {
    this.sounds = {};
    this.music = null;
    this.enabled = true;
  }

  preload(scene) {
    scene.load.audio('bgm_menu', 'assets/audio/bgm_menu.mp3');
    scene.load.audio('click', 'assets/audio/sfx_click.mp3');
    scene.load.audio('win', 'assets/audio/sfx_win.mp3');
  }

  playMusic(key, config = { loop: true, volume: 0.5 }) {
    if (!this.enabled) return;
    if (this.music) this.music.stop();
    this.music = this.sounds[key] = this.sounds[key] || this.scene?.sound.add(key);
    this.music?.play(config);
  }

  playSfx(key, config = { volume: 0.8 }) {
    if (!this.enabled) return;
    const sound = this.scene?.sound.add(key);
    sound?.play(config);
  }

  stopMusic() {
    if (this.music) this.music.stop();
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
  }

  setScene(scene) {
    this.scene = scene;
  }
}
```

---

## 8. Modo Un Jugador (Solo vs IA)

Cuando `config.mode === 'solo'`, el juego debe implementar una IA que asuma el rol del segundo jugador.

### 8.1 Requisitos de la IA

- La IA debe realizar su movimiento automáticamente después del turno del jugador humano.
- Se recomienda un retraso de 500-1000ms para que el jugador humano perciba el turno de la IA.
- La IA puede ser tan simple o compleja como el juego requiera (aleatoria, heurística, minimax, etc.).
- El nombre del jugador humano está en `config.players[0]`. La IA puede tener un nombre fijo (ej: "Ordenador") o configurable.

### 8.2 Integración en `game.js`

```javascript
handleClick(pointer) {
  // ... lógica del jugador humano ...

  if (this.config.mode === 'solo' && !this.gameEnded) {
    this.time.delayedCall(800, () => this.makeAIMove());
  }
}

makeAIMove() {
  // Implementar lógica de IA aquí
  const move = this.calculateBestMove();
  this.board[move] = this.symbols[1]; // Símbolo de la IA
  this.drawSymbol(move % 3, Math.floor(move / 3), this.symbols[1]);
  // ... verificar victoria/empate ...
}
```

---

## 9. Checklist para nuevos juegos

Antes de dar por terminado un juego, verificar:

- [ ] Carpeta propia con `index.html`, `menu.js`, `game.js`, `audio.js`.
- [ ] Flujo de pantallas: Menú (modo + instrucciones + salir) → Juego → Resultados (repetir / menú).
- [ ] `game.js` exporta `initGame(containerId, config)` y llama a `onGameEnd(results)`.
- [ ] Modo solo implementa IA si el juego lo requiere.
- [ ] Multijugador usa `BroadcastChannel` o `localStorage` con código de sala.
- [ ] Audio integrado vía `AudioManager`, aunque los archivos sean placeholders.
- [ ] Diseño responsive, botones táctiles de mínimo 44×44px, y estilo "Kinetic Nebula" aplicado.
- [ ] README.md con reglas del juego.
- [ ] Registrado en `games.js` (selector principal).

---

*Última actualización: 2025-01-25*
