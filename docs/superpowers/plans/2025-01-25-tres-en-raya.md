# Tres en Raya — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implementar el primer juego de EricGames (Tres en Raya) siguiendo la especificación de `docs/GAME_ARCHITECTURE.md`.

**Architecture:** Juego autónomo en carpeta propia (`tres-en-raya/`) con menú HTML/Tailwind, lógica Phaser 4, y gestor de audio. Flujo: Menú → Juego → Resultados → (Repetir/Menú).

**Tech Stack:** Phaser 4, Tailwind CSS 4.2 (CDN), vanilla JS (ES modules).

---

## File Structure

```
tres-en-raya/
  index.html          # Entry point: carga Tailwind, Phaser, y el menú.
  menu.js             # Lógica del menú principal y resultados.
  game.js             # Escena de Phaser y lógica del juego.
  audio.js            # AudioManager para música y efectos.
  assets/
    audio/
      bgm_menu.mp3    # Placeholder (silencio o beep simple)
      sfx_click.mp3   # Placeholder
      sfx_win.mp3     # Placeholder
  README.md           # Reglas del juego.
```

---

## Task 1: Crear estructura de carpetas y placeholders de audio

**Files:**
- Create: `tres-en-raya/assets/audio/` (directorios)
- Create: `tres-en-raya/assets/audio/bgm_menu.mp3` (placeholder)
- Create: `tres-en-raya/assets/audio/sfx_click.mp3` (placeholder)
- Create: `tres-en-raya/assets/audio/sfx_win.mp3` (placeholder)

- [ ] **Step 1: Crear carpetas**

Run: `mkdir -p tres-en-raya/assets/audio`

- [ ] **Step 2: Generar placeholders de audio**

Usar ffmpeg o un script Python para generar archivos MP3 de 1 segundo de silencio (o tono simple) para cada asset.

Run (Python):
```python
from pydub import AudioSegment
silence = AudioSegment.silent(duration=1000)
silence.export("tres-en-raya/assets/audio/bgm_menu.mp3", format="mp3")
silence.export("tres-en-raya/assets/audio/sfx_click.mp3", format="mp3")
silence.export("tres-en-raya/assets/audio/sfx_win.mp3", format="mp3")
```

Expected: 3 archivos MP3 creados en `tres-en-raya/assets/audio/`.

- [ ] **Step 3: Commit**

```bash
git add tres-en-raya/assets/
git commit -m "chore: add audio placeholders for tres-en-raya"
```

---

## Task 2: Implementar `audio.js`

**Files:**
- Create: `tres-en-raya/audio.js`

- [ ] **Step 1: Escribir AudioManager**

```javascript
export class AudioManager {
  constructor() {
    this.sounds = {};
    this.music = null;
    this.enabled = true;
    this.scene = null;
  }

  setScene(scene) {
    this.scene = scene;
  }

  preload(scene) {
    this.setScene(scene);
    scene.load.audio('bgm_menu', 'assets/audio/bgm_menu.mp3');
    scene.load.audio('click', 'assets/audio/sfx_click.mp3');
    scene.load.audio('win', 'assets/audio/sfx_win.mp3');
  }

  playMusic(key, config = { loop: true, volume: 0.5 }) {
    if (!this.enabled || !this.scene) return;
    if (this.music) this.music.stop();
    this.music = this.scene.sound.add(key);
    this.music.play(config);
  }

  playSfx(key, config = { volume: 0.8 }) {
    if (!this.enabled || !this.scene) return;
    const sound = this.scene.sound.add(key);
    sound.play(config);
  }

  stopMusic() {
    if (this.music) {
      this.music.stop();
      this.music = null;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add tres-en-raya/audio.js
git commit -m "feat: add AudioManager for tres-en-raya"
```

---

## Task 3: Implementar `game.js`

**Files:**
- Create: `tres-en-raya/game.js`

- [ ] **Step 1: Escribir la escena de Phaser**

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
      autoCenter: Phaser.Scale.CENTER_BOTH,
      parent: containerId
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
    this.config.audioManager?.setScene(this);
    this.config.audioManager?.playMusic('bgm_menu');
    this.startTime = this.time.now;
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

    const duration = Math.floor((this.time.now - this.startTime) / 1000);
    this.config.onGameEnd({
      winner,
      scores,
      duration,
      metadata: { board: this.board }
    });
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add tres-en-raya/game.js
git commit -m "feat: add Phaser game logic for tres-en-raya"
```

---

## Task 4: Implementar `menu.js`

**Files:**
- Create: `tres-en-raya/menu.js`

- [ ] **Step 1: Escribir la lógica del menú**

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

  document.getElementById('btn-solo').addEventListener('click', () => startGame({ mode: 'solo', players: ['Jugador 1'] }));
  document.getElementById('btn-multi').addEventListener('click', () => startGame({ mode: 'multi', players: ['Jugador 1', 'Jugador 2'], roomCode: generateRoomCode() }));
  document.getElementById('btn-instructions').addEventListener('click', () => instructionsPanel.classList.remove('hidden'));
  document.getElementById('btn-close-instructions').addEventListener('click', () => instructionsPanel.classList.add('hidden'));
  document.getElementById('btn-exit').addEventListener('click', () => window.location.href = '../index.html');
  document.getElementById('btn-audio').addEventListener('click', () => {
    audioManager.toggle();
    document.getElementById('btn-audio').textContent = audioManager.enabled ? '🔊 Audio' : '🔇 Audio';
  });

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

- [ ] **Step 2: Commit**

```bash
git add tres-en-raya/menu.js
git commit -m "feat: add menu logic for tres-en-raya"
```

---

## Task 5: Implementar `index.html`

**Files:**
- Create: `tres-en-raya/index.html`

- [ ] **Step 1: Escribir el HTML base**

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
        <button id="btn-audio" class="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 px-4 rounded-lg min-h-[44px] mt-4">
          🔊 Audio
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

- [ ] **Step 2: Commit**

```bash
git add tres-en-raya/index.html
git commit -m "feat: add entry point HTML for tres-en-raya"
```

---

## Task 6: Crear `README.md` del juego

**Files:**
- Create: `tres-en-raya/README.md`

- [ ] **Step 1: Escribir README**

```markdown
# Tres en Raya

Juego clásico para 1 o 2 jugadores.

## Reglas
- Los jugadores se turnan para colocar su ficha (X u O) en un tablero de 3×3.
- El primer jugador en alinear 3 fichas horizontal, vertical o diagonalmente gana.
- Si el tablero se llena sin ganador, la partida es un empate.

## Modos
- **Un Jugador:** Juega contra la IA (turnos alternos).
- **Multijugador Local:** Dos jugadores en el mismo dispositivo o sincronizados por código de sala.

## Controles
- Toca o haz clic en una casilla vacía para colocar tu ficha.
```

- [ ] **Step 2: Commit**

```bash
git add tres-en-raya/README.md
git commit -m "docs: add README for tres-en-raya"
```

---

## Task 7: Prueba manual y verificación

**Files:**
- Test: Abrir `tres-en-raya/index.html` en navegador.

- [ ] **Step 1: Verificar flujo completo**

1. Abrir `tres-en-raya/index.html` en Chrome/Firefox.
2. Comprobar que se ve el menú con 4 botones.
3. Pulsar "Instrucciones" → aparece panel → pulsar "Cerrar" → desaparece.
4. Pulsar "Un Jugador" → aparece el tablero de Phaser.
5. Jugar una partida completa (ganar, perder o empatar).
6. Comprobar que aparece la pantalla de resultados.
7. Pulsar "Repetir Partida" → nueva partida con misma configuración.
8. Terminar y pulsar "Menú Principal" → vuelve al menú.
9. Pulsar "Salir" → redirige a `../index.html` (puede dar 404 si no existe aún).

- [ ] **Step 2: Verificar responsive**

Redimensionar la ventana del navegador y comprobar que el canvas y los botones se adaptan.

- [ ] **Step 3: Verificar audio**

Aunque los placeholders sean silencio, abrir las DevTools → Network y confirmar que se cargan los MP3.

- [ ] **Step 4: Commit final**

```bash
git add .
git commit -m "feat: complete tres-en-raya game implementation"
```

---

## Task 8: Actualizar `AGENTS.md` (si es necesario)

Si durante la implementación surge alguna convención no documentada, actualizar `AGENTS.md`.

- [ ] **Step 1: Revisar `AGENTS.md` y añadir notas si aplica.**

---

## Notas para el implementador

- **Phaser 4:** Asegúrate de usar la API de Phaser 4 (no Phaser 3). La configuración de `scale` es diferente.
- **Tailwind 4.2:** Usar clases utilitarias. No escribir CSS custom.
- **ES Modules:** Todos los scripts son módulos (`type="module"`). Usar `import`/`export`.
- **No backend:** El multijugador es local por ahora. El código de sala es solo visual en esta versión (se genera pero no hay sincronización real vía BroadcastChannel todavía).
- **Audio placeholders:** Los archivos MP3 son silencio. Más adelante se reemplazarán por assets reales.
- **Phaser 4 CDN:** Verificar que `https://cdn.jsdelivr.net/npm/phaser@4.0.0/dist/phaser.min.js` esté disponible. Si no, buscar la última versión beta/rc en jsDelivr o usar un build local.
