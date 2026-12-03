import { LETTER_VALUES } from './config.js';
import { findBestPath, playPilot, pilotStep } from './pilot.js';
import { isWord } from './words.js';

// DFS for one target word: adjacent tiles, no tile twice.
export function findPathForWord(tray, word) {
  const target = word.toLowerCase();
  const tiles = tray.allTiles();
  const visit = (tile, index, path, used) => {
    if (tile.letter.toLowerCase() !== target[index]) return null;
    path.push(tile);
    used.add(tile.id);
    if (index === target.length - 1) return [...path];
    for (const candidate of tiles) {
      if (used.has(candidate.id) || !tray.isAdjacent(tile, candidate)) continue;
      const found = visit(candidate, index + 1, path, used);
      if (found) return found;
    }
    path.pop();
    used.delete(tile.id);
    return null;
  };
  for (const tile of tiles) {
    const found = visit(tile, 0, [], new Set());
    if (found) return found.map((item) => ({ col: item.col, row: item.row }));
  }
  return null;
}

// Cheapest valid path of exactly `length` letters, by letter value (power tiles count double).
export function cheapestPath(tray, length) {
  const tiles = tray.allTiles();
  let best = null;
  let bestScore = Infinity;
  const visit = (tile, path, used, word) => {
    if (path.length === length) {
      if (!isWord(word)) return;
      const score = path.reduce((sum, item) => sum + LETTER_VALUES[item.letter] * (item.power ? 2 : 1), 0);
      if (score < bestScore) { bestScore = score; best = [...path]; }
      return;
    }
    for (const candidate of tiles) {
      if (used.has(candidate.id) || !tray.isAdjacent(tile, candidate)) continue;
      used.add(candidate.id);
      path.push(candidate);
      visit(candidate, path, used, word + candidate.letter.toLowerCase());
      path.pop();
      used.delete(candidate.id);
    }
  };
  for (const tile of tiles) visit(tile, [tile], new Set([tile.id]), tile.letter.toLowerCase());
  return best ? best.map((item) => ({ col: item.col, row: item.row })) : null;
}

function fillUntil(game, done, cap) {
  let steps = 0;
  while (game.screen === 'play' && !done() && steps < cap) { game.update(1 / 30); steps += 1; }
  return steps;
}

export function stageShot(game, name, seed = 1) {
  game.seed = Number(seed) || 1;
  game.shot = true;
  game.reset();
  game.showHowTo = false;
  if (name === 'howto') {
    // How-to panel over a live game: a real run is already in progress behind it,
    // so the frame is a busy forge, not an empty title screen.
    game.start('normal');
    playPilot(game, 5);
    fillUntil(game, () => game.tray.occupied >= 28, 6000);
    game.showHowTo = true;
    return { ready: true, scene: 'howto' };
  }
  if (name === 'cover') {
    // Practice mode: no quota and no timer, so the tray can fill completely while
    // a trial is forged and the combo climbs to x3. Round 1 cannot hold this
    // moment: 40 tiles plus 14 forged tiles need 54 drops at 1.4s, past its 75s
    // clock. Practice shows the same mechanics, trials and combo, honestly.
    game.start('practice');
    let steps = 0;
    while (game.screen === 'play' && steps < 4000) {
      steps += 1;
      game.update(1 / 30);
      if (game.combo >= 4 && game.trials.some((item) => item.done)) break;
      const trial = game.trials.find((item) => !item.done && item.word === 'steel');
      if (trial) {
        const trialPath = findPathForWord(game.tray, trial.word);
        if (trialPath) { game.setPath(trialPath); game.forge(); continue; }
      }
      if (game.combo < 3) {
        const cheap = cheapestPath(game.tray, 3);
        if (cheap) { game.setPath(cheap); game.forge(); }
      }
    }
    fillUntil(game, () => game.tray.full, 6000);
    const path = findBestPath(game.tray, 7);
    if (path) game.setPath(path);
    game.flash = 1.4;
    game.message = path ? `+${path.length * 11}  ${game.tray.word.toUpperCase()}  READY TO FORGE` : 'THE FORGE IS HOT';
    game.messageKind = 'gold';
    game.messageTime = 3;
    return { ready: true, scene: 'cover' };
  }
  if (name === 'play') {
    // Round 2, full tray: round 1 is honestly played to its quota by the pilot,
    // then round 2 fills without forging, so the grid is full and a later round
    // is on screen — a genuinely different moment from the practice cover.
    game.start('normal');
    let steps = 0;
    while (game.screen === 'play' && steps < 4000) { pilotStep(game, 1 / 30); steps += 1; }
    if (game.screen === 'roundEnd') game.nextRound();
    else {
      game.start('normal');
      steps = 0;
      while (game.screen === 'play' && steps < 4000) { pilotStep(game, 1 / 30); steps += 1; }
      if (game.screen === 'roundEnd') game.nextRound();
    }
    fillUntil(game, () => game.tray.full, 6000);
    const path = findBestPath(game.tray, 7);
    if (path && path.length >= 4) game.setPath(path);
    const latest = game.history[0];
    game.message = latest ? `+${latest.points}  ${latest.word}  FORGED!` : 'THE FORGE IS HOT';
    game.messageKind = 'good';
    game.messageTime = 4;
    return { ready: true, scene: 'play' };
  }
  if (name === 'results') {
    game.start('normal');
    let elapsed = 0;
    while (game.screen === 'play' && elapsed < 75) { playPilot(game, 0.5); elapsed += 0.5; }
    if (game.screen === 'play') game.finishRound(false, 'TIME OUT');
    return { ready: true, scene: 'results' };
  }
  game.start('normal');
  game.showHowTo = true;
  return { ready: true, scene: 'howto' };
}
