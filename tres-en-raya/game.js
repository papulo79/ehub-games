export function initGame(containerId, config) {
  const scene = new TicTacToeScene(config);

    const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: containerId,
    width: 800,
    height: 600,
    backgroundColor: '#060e20',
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
    graphics.lineStyle(4, 0xa3a6ff, 0.6);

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
    if (this.gameEnded || this.currentPlayer !== 0) return;

    const col = Math.floor((pointer.x - this.offsetX) / this.cellSize);
    const row = Math.floor((pointer.y - this.offsetY) / this.cellSize);
    const index = row * 3 + col;

    if (col < 0 || col > 2 || row < 0 || row > 2 || this.board[index] !== null) return;

    this.makeMove(index);

    if (!this.gameEnded && this.config.mode === 'solo') {
      this.time.delayedCall(800, () => this.makeAIMove());
    }
  }

  makeMove(index) {
    const col = index % 3;
    const row = Math.floor(index / 3);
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

  makeAIMove() {
    if (this.gameEnded) return;

    const move = this.calculateBestMove();
    this.makeMove(move);
  }

  calculateBestMove() {
    // 1. Ganar si es posible
    const winMove = this.findWinningMove(1);
    if (winMove !== -1) return winMove;

    // 2. Bloquear victoria del oponente
    const blockMove = this.findWinningMove(0);
    if (blockMove !== -1) return blockMove;

    // 3. Tomar centro si está libre
    if (this.board[4] === null) return 4;

    // 4. Tomar esquina libre
    const corners = [0, 2, 6, 8];
    const freeCorners = corners.filter(i => this.board[i] === null);
    if (freeCorners.length > 0) {
      return freeCorners[Math.floor(Math.random() * freeCorners.length)];
    }

    // 5. Cualquier casilla libre
    const freeCells = this.board.map((cell, i) => cell === null ? i : null).filter(i => i !== null);
    return freeCells[Math.floor(Math.random() * freeCells.length)];
  }

  findWinningMove(playerIndex) {
    const symbol = this.symbols[playerIndex];
    const wins = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];

    for (const [a, b, c] of wins) {
      const cells = [this.board[a], this.board[b], this.board[c]];
      const nullIndex = [a, b, c].find(i => this.board[i] === null);
      if (nullIndex !== undefined && cells.filter(s => s === symbol).length === 2) {
        return nullIndex;
      }
    }
    return -1;
  }

  drawSymbol(col, row, symbol) {
    const x = this.offsetX + col * this.cellSize + this.cellSize / 2;
    const y = this.offsetY + row * this.cellSize + this.cellSize / 2;
    const color = symbol === 'X' ? '#a3a6ff' : '#9bffce';
    this.add.text(x, y, symbol, { fontSize: '80px', color: color, fontStyle: 'bold' }).setOrigin(0.5);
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
