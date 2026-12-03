import { findBestPath, playPilot } from './pilot.js';

export function stageShot(game, name, seed = 1) {
  game.seed = Number(seed) || 1;
  game.shot = true;
  game.reset();
  game.showHowTo = false;
  if (name === 'howto') {
    game.showHowTo = true;
    return { ready: true, scene: 'howto' };
  }
  game.start('normal');
  if (name === 'cover') {
    playPilot(game, 10);
    for (let index = 0; index < 32 * 30; index += 1) game.update(1 / 30);
    if (game.screen !== 'play') {
      game.start('normal');
      playPilot(game, 20);
      for (let index = 0; index < 18 * 30 && game.screen === 'play'; index += 1) game.update(1 / 30);
    }
    const path = findBestPath(game.tray, 7);
    if (path) game.setPath(path);
    game.flash = 1.4;
    game.message = path ? `+${path.length * 11}  ${game.tray.word.toUpperCase()}  READY TO FORGE` : 'THE FORGE IS HOT';
    game.messageKind = 'gold';
    game.messageTime = 3;
    return { ready: true, scene: 'cover' };
  }
  if (name === 'play') {
    playPilot(game, 18);
    for (let index = 0; index < 12 * 30 && game.screen === 'play'; index += 1) game.update(1 / 30);
    if (game.screen !== 'play') game.start('normal');
    const path = findBestPath(game.tray, 7);
    if (path && path.length >= 4) game.setPath(path);
    const trial = game.trials.find((item) => item.done);
    const latest = game.history[0];
    game.message = trial ? '+100 TRIAL BONUS  •  FORGED!' : latest ? `+${latest.points}  ${latest.word}  FORGED!` : 'THE FORGE IS HOT';
    game.messageKind = 'good';
    game.messageTime = 4;
    return { ready: true, scene: 'play' };
  }
  if (name === 'results') {
    let elapsed = 0;
    while (game.screen === 'play' && elapsed < 75) { playPilot(game, 0.5); elapsed += 0.5; }
    if (game.screen === 'play') game.finishRound(false, 'TIME OUT');
    return { ready: true, scene: 'results' };
  }
  game.showHowTo = true;
  return { ready: true, scene: 'howto' };
}
