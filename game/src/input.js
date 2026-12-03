import { cellAt, hitButton } from './render.js';

export class InputController {
  constructor(canvas, game, audio) {
    this.canvas = canvas; this.game = game; this.audio = audio; this.cursor = { col: 0, row: 0 }; this.onForge = null;
    canvas.addEventListener('pointerdown', (event) => this.pointer(event));
    window.addEventListener('keydown', (event) => this.key(event));
  }

  logicalPoint(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 1280 / rect.width, y: (event.clientY - rect.top) * 720 / rect.height };
  }

  pointer(event) {
    this.audio.unlock(); this.audio.click();
    const point = this.logicalPoint(event); const action = hitButton(point.x, point.y);
    if (this.game.screen === 'title') {
      if (action === 'start') this.game.start('normal');
      else if (action === 'practice') this.game.start('practice');
      else if (action === 'howto') this.game.showHowTo = !this.game.showHowTo;
      return;
    }
    if (this.game.showHowTo) { if (action === 'howto') this.game.showHowTo = false; return; }
    if (this.game.screen === 'play') {
      const cell = cellAt(point.x, point.y);
      if (cell) { this.cursor = cell; this.game.selectCell(cell.col, cell.row); return; }
      if (action === 'forge') this.forge();
    } else if (action === 'next') this.game.nextRound();
    else if (action === 'again') this.game.reset();
  }

  forge() {
    const result = this.game.forge();
    if (result.valid) this.audio.forge(); else this.audio.fizzle();
    if (this.onForge) this.onForge(result);
  }

  key(event) {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'enter', 'escape'].includes(key) || ['h', 'p', 'm', 'r'].includes(key)) event.preventDefault();
    this.audio.unlock();
    if (key === 'h') { this.game.showHowTo = !this.game.showHowTo; return; }
    if (key === 'p') { this.game.pause(); return; }
    if (key === 'm') { this.game.toggleMute(); this.audio.setMuted(this.game.muted); return; }
    if (key === 'r') { this.game.start(this.game.mode); return; }
    if (this.game.showHowTo) return;
    if (this.game.screen !== 'play') {
      if (key === 'enter' && this.game.screen === 'title') this.game.start('normal');
      else if (key === 'enter' && this.game.screen === 'roundEnd') this.game.nextRound();
      else if (key === 'enter' && this.game.screen === 'gameOver') this.game.reset();
      return;
    }
    if (key === 'arrowup') this.cursor.row = Math.min(4, this.cursor.row + 1);
    if (key === 'arrowdown') this.cursor.row = Math.max(0, this.cursor.row - 1);
    if (key === 'arrowleft') this.cursor.col = Math.max(0, this.cursor.col - 1);
    if (key === 'arrowright') this.cursor.col = Math.min(7, this.cursor.col + 1);
    if (key === ' ') this.game.selectCell(this.cursor.col, this.cursor.row);
    if (key === 'escape') { if (this.game.mode === 'practice') this.game.reset(); else this.game.clearSelection(); }
    if (key === 'enter') this.forge();
  }
}
