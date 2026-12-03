import { LETTER_VALUES, MAX_WORD_LENGTH } from './config.js';
import { isPrefix, isWord } from './words.js';

function pathScore(path) {
  const letters = path.map((tile) => tile.letter);
  const base = path.reduce((sum, tile) => sum + LETTER_VALUES[tile.letter] * (tile.power ? 2 : 1), 0);
  const bonus = path.length >= 7 ? 2 : path.length === 6 ? 1.75 : path.length === 5 ? 1.5 : path.length === 4 ? 1.25 : 1;
  return base * bonus + path.length * 3 + (letters.join('').toLowerCase().length === 7 ? 18 : 0);
}

export function findBestPath(tray, maxLength = MAX_WORD_LENGTH) {
  const tiles = tray.allTiles();
  let best = null;
  const visit = (tile, path, used, letters) => {
    const word = letters.toLowerCase();
    if (!isPrefix(word) && !isWord(word)) return;
    if (path.length >= 3 && isWord(word) && (!best || pathScore(path) > pathScore(best))) best = [...path];
    if (path.length >= maxLength) return;
    for (const candidate of tiles) {
      if (used.has(candidate.id) || !tray.isAdjacent(tile, candidate)) continue;
      const next = word + candidate.letter.toLowerCase();
      if (!isPrefix(next) && !isWord(next)) continue;
      used.add(candidate.id);
      path.push(candidate);
      visit(candidate, path, used, next);
      path.pop();
      used.delete(candidate.id);
    }
  };
  for (const tile of tiles) visit(tile, [tile], new Set([tile.id]), tile.letter);
  return best?.map((tile) => ({ col: tile.col, row: tile.row })) ?? null;
}

export function pilotStep(game, dt = 1 / 30) {
  if (game.screen !== 'play') return null;
  game.update(dt);
  if (game.screen !== 'play') return null;
  const path = findBestPath(game.tray);
  if (!path) return null;
  game.setPath(path);
  return game.forge();
}

export function playPilot(game, seconds, options = {}) {
  const step = options.step ?? 1 / 30;
  const count = Math.ceil(seconds / step);
  let last = null;
  for (let index = 0; index < count && game.screen === 'play'; index += 1) last = pilotStep(game, step);
  return last;
}
