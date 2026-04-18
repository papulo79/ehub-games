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

  document.getElementById('btn-solo').addEventListener('click', () => startGame({ mode: 'solo', players: ['Jugador 1', 'Ordenador'] }));
  document.getElementById('btn-multi').addEventListener('click', () => startGame({ mode: 'multi', players: ['Jugador 1', 'Jugador 2'], roomCode: generateRoomCode() }));
  document.getElementById('btn-instructions').addEventListener('click', () => instructionsPanel.classList.remove('hidden'));
  document.getElementById('btn-close-instructions').addEventListener('click', () => instructionsPanel.classList.add('hidden'));
  document.getElementById('btn-exit').addEventListener('click', () => window.location.href = '../index.html');
  document.getElementById('btn-audio').addEventListener('click', () => {
    audioManager.toggle();
    const isEnabled = audioManager.enabled;
    document.getElementById('audio-icon-on').classList.toggle('hidden', !isEnabled);
    document.getElementById('audio-icon-off').classList.toggle('hidden', isEnabled);
    document.getElementById('audio-text').textContent = isEnabled ? 'Audio activado' : 'Audio silenciado';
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
