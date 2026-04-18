# EricGames — Agent Notes

## Project Overview
HTML/JS/CSS mini-games platform (single-player and local multiplayer). Games include tic-tac-toe, rock-paper-scissors, battleship, pictionary, broken telephone, etc.

## Tech Stack
- **Phaser 4** (JavaScript) — game engine. Docs: https://docs.phaser.io/api-documentation/api-documentation
- **Tailwind CSS 4.2** — styling for non-Phaser UI (menus, selectors, instructions)
- Pure client-side; no backend server yet

## Architecture
- Single top-level page: game selector (`index.html`)
- Each game lives in its own folder under the project root
- Every game folder contains at minimum:
  - `index.html` — entry point
  - `game.js` — Phaser game logic
  - `menu.js` or inline menu — main menu with options (solo / multiplayer) and instructions
- Responsive design required; must work on mobile

## Conventions
- Use Phaser 4 API (not Phaser 3)
- Tailwind 4.2 utility classes for all non-canvas UI
- Keep each game self-contained in its folder
- Maintain simplicity; avoid heavy build tooling

## Running / Testing
- **No build step required**, but you need a local server due to CORS restrictions when loading assets (audio, images):

  **Option 1: Python (simplest)**
  ```bash
  cd /home/reverendo/Documentos/EricGames
  python3 -m http.server 8000
  # Open http://localhost:8000/tres-en-raya/
  ```

  **Option 2: Node.js**
  ```bash
  npx serve .
  ```

  **Option 3: VS Code**
  Install "Live Server" extension, right-click `index.html` → "Open with Live Server".

- For local multiplayer features, implement room codes in client-side JS (e.g., URL params / `localStorage` / `BroadcastChannel`) until a backend is added

## Adding a New Game
1. Create a new folder under root
2. Add `index.html`, `game.js`, `menu.js`, `audio.js`, and menu/instruction UI
3. Register the game in `games.js` (top-level selector data source)
4. Ensure responsive layout and mobile touch support
5. Test with `python3 -m http.server 8000` before committing
