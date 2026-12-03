import { TRAY } from './config.js';

export class Tray {
  constructor() {
    this.clear();
  }

  clear() {
    this.columns = Array.from({ length: TRAY.columns }, () => []);
    this.selected = [];
    this.nextId = 1;
    this.lastDrop = null;
  }

  get occupied() { return this.columns.reduce((sum, column) => sum + column.length, 0); }
  get full() { return this.occupied >= TRAY.columns * TRAY.rows; }
  get nearFull() { return this.occupied >= TRAY.columns * TRAY.rows * 0.8; }
  get word() { return this.selected.map((tile) => tile.letter).join(''); }
  get selectionCells() { return this.selected.map((tile) => ({ col: tile.col, row: tile.row })); }

  tileAt(col, row) {
    return col >= 0 && col < TRAY.columns && row >= 0 && row < this.columns[col].length ? this.columns[col][row] : null;
  }

  drop(letter, power, column) {
    const choices = this.columns.map((stack, index) => ({ index, height: stack.length })).filter((item) => item.height < TRAY.rows);
    if (choices.length === 0) return null;
    const selected = choices.find((choice) => choice.index === column) ?? choices[0];
    const tile = { id: this.nextId++, letter, power: Boolean(power), col: selected.index, row: selected.height, age: 0, glow: 0 };
    this.columns[selected.index].push(tile);
    this.lastDrop = tile;
    return tile;
  }

  tick(dt) {
    for (const column of this.columns) for (const tile of column) {
      tile.age += dt;
      tile.glow = Math.max(0, tile.glow - dt);
    }
    if (this.lastDrop) this.lastDrop.glow = Math.max(0, this.lastDrop.glow - dt);
  }

  isAdjacent(a, b) {
    return Math.abs(a.col - b.col) <= 1 && Math.abs(a.row - b.row) <= 1 && !(a.col === b.col && a.row === b.row);
  }

  select(col, row) {
    const tile = this.tileAt(col, row);
    if (!tile) return false;
    if (this.selected.some((item) => item.id === tile.id)) return false;
    const previous = this.selected[this.selected.length - 1];
    if (previous && !this.isAdjacent(previous, tile)) return false;
    this.selected.push(tile);
    tile.glow = 0.35;
    return true;
  }

  setPath(path) {
    this.clearSelection();
    for (const cell of path) if (!this.select(cell.col, cell.row)) return false;
    return true;
  }

  clearSelection() {
    this.selected = [];
  }

  selectedIds() { return new Set(this.selected.map((tile) => tile.id)); }

  removeSelected() {
    const ids = this.selectedIds();
    if (ids.size === 0) return [];
    const removed = [];
    for (let col = 0; col < this.columns.length; col += 1) {
      const keep = this.columns[col].filter((tile) => {
        if (!ids.has(tile.id)) return true;
        removed.push(tile);
        return false;
      });
      this.columns[col] = keep;
      keep.forEach((tile, row) => { tile.row = row; tile.col = col; });
    }
    this.clearSelection();
    return removed;
  }

  makeRoom(column = 0) {
    const stack = this.columns[column];
    if (!stack?.length) return null;
    const removed = stack.shift();
    stack.forEach((tile, row) => { tile.row = row; tile.col = column; });
    return removed;
  }

  allTiles() { return this.columns.flat(); }
}
