# Retro Tetris

A classic browser-based Tetris game built entirely from scratch using HTML5 Canvas, modern CSS, and Vanilla JavaScript.

## Features
- Classic Tetris piece shapes and standard modern colors.
- Full mechanic coverage (movement, rotation bounds detection, hard drop, soft drop).
- Line clearing with progressive difficulty (accelerating speed via levels) and standard point scaling.
- Clean retro dark mode aesthetic utilizing CSS flexbox properties.
- Full responsiveness logic for starting/game-over screens.

## How to Play
1. Download or clone this repository.
2. Open `index.html` locally in any modern web browser.
3. Click **START GAME** on the splash screen.
4. **Controls**:
   - `Left Arrow` / `Right Arrow`: Translates the dropping piece horizontally.
   - `Down Arrow`: Accelerates the dropping piece's descent (soft drop).
   - `Up Arrow`: Rotates the piece 90 degrees clockwise.
   - `Spacebar`: Instantly drops the piece to the bottom-most valid position (hard drop).
5. Completing unbroken horizontal lines across the board will clear them, drop remaining pieces downwards, and grant points multiplier scores based on consecutive clears (1 for single, 4 for 'Tetris' clears).

## Tech Stack
- **HTML**: Standard markup setting up canvases for game loop visualizations.
- **CSS**: Styling for game layouts featuring geometric gradients, box-shadowing, and 'Press Start 2P' webfont.
- **Vanilla JS**: No frameworks. Built entirely from nested arrays mirroring state, collision algorithms, and logic utilizing `requestAnimationFrame` scaling.
