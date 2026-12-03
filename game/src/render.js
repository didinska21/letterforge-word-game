import { COLORS, FIELD, FORGE_BAR, KEY_HINT, ROUNDS, SIDE, TRAY } from './config.js';

export const BUTTONS = Object.freeze({ start: { x: 440, y: 392, w: 190, h: 54 }, practice: { x: 650, y: 392, w: 190, h: 54 }, howto: { x: 860, y: 392, w: 190, h: 54 }, forge: { x: 486, y: 586, w: 150, h: 52 }, next: { x: 486, y: 500, w: 308, h: 58 }, again: { x: 486, y: 565, w: 308, h: 58 } });

function rounded(ctx, x, y, w, h, r = 10, fill = COLORS.panel, stroke = null) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
}

function text(ctx, value, x, y, size, color = COLORS.pale, align = 'left', weight = '400', family = 'Georgia, serif') {
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function label(ctx, value, x, y, color = COLORS.muted) { text(ctx, value.toUpperCase(), x, y, 12, color, 'left', '700', 'Arial, sans-serif'); }

function button(ctx, box, title, sub = '', accent = COLORS.ember) {
  rounded(ctx, box.x, box.y, box.w, box.h, 9, COLORS.panel2, accent);
  text(ctx, title, box.x + box.w / 2, box.y + 23, 16, COLORS.white, 'center', '700', 'Arial, sans-serif');
  if (sub) text(ctx, sub, box.x + box.w / 2, box.y + 42, 10, COLORS.muted, 'center', '400', 'Arial, sans-serif');
}

function background(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, FIELD.width, FIELD.height);
  gradient.addColorStop(0, '#091018'); gradient.addColorStop(0.55, '#101b27'); gradient.addColorStop(1, '#171018');
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.strokeStyle = 'rgba(118, 164, 186, .06)'; ctx.lineWidth = 1;
  for (let x = 0; x < FIELD.width; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, FIELD.height); ctx.stroke(); }
  for (let y = 0; y < FIELD.height; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(240,120,59,.07)'; ctx.beginPath(); ctx.arc(1120, 72, 220, 0, Math.PI * 2); ctx.fill();
}

function logo(ctx, x, y, scale = 1) {
  text(ctx, 'LETTER', x, y, 46 * scale, COLORS.white, 'center', '700', 'Georgia, serif');
  text(ctx, 'FORGE', x, y + 50 * scale, 46 * scale, COLORS.emberBright, 'center', '700', 'Georgia, serif');
  ctx.strokeStyle = COLORS.ember; ctx.lineWidth = 3 * scale; ctx.beginPath(); ctx.moveTo(x - 125 * scale, y + 78 * scale); ctx.lineTo(x + 125 * scale, y + 78 * scale); ctx.stroke();
  text(ctx, 'FORGE WORDS FROM FALLING LETTERS', x, y + 101 * scale, 12 * scale, COLORS.steel, 'center', '700', 'Arial, sans-serif');
}

function progressBar(ctx, x, y, w, ratio, color, caption, value) {
  label(ctx, caption, x, y - 14);
  rounded(ctx, x, y, w, 15, 7, '#0a1118');
  rounded(ctx, x + 2, y + 2, Math.max(4, (w - 4) * Math.max(0, Math.min(1, ratio))), 11, 5, color);
  text(ctx, value, x + w, y + 8, 12, COLORS.pale, 'right', '700', 'Arial, sans-serif');
}

function drawAnvil(ctx, game) {
  const cx = 352; const y = 670;
  ctx.save();
  ctx.fillStyle = '#283b48'; ctx.strokeStyle = COLORS.steel; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 100, y - 14); ctx.lineTo(cx + 100, y - 14); ctx.lineTo(cx + 72, y + 3); ctx.lineTo(cx - 69, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 52, y + 3); ctx.lineTo(cx - 34, y + 42); ctx.lineTo(cx + 37, y + 42); ctx.lineTo(cx + 56, y + 3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 128, y - 14); ctx.lineTo(cx - 82, y - 31); ctx.lineTo(cx + 82, y - 31); ctx.lineTo(cx + 128, y - 14); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = COLORS.ember; ctx.globalAlpha = game.flash > 0 ? 0.8 : 0.2; ctx.beginPath(); ctx.ellipse(cx, y - 28, 40 + game.flash * 18, 5 + game.flash * 8, 0, 0, Math.PI * 2); ctx.fill();
  if (game.flash > 0) {
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 104, y - 118 - game.flash * 8); ctx.lineTo(cx + 54, y - 55); ctx.stroke();
    ctx.strokeStyle = COLORS.emberBright; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(cx + 111, y - 124); ctx.lineTo(cx + 50, y - 57); ctx.stroke();
    ctx.strokeStyle = COLORS.pale; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + 55, y - 60); ctx.lineTo(cx + 39, y - 38); ctx.stroke();
  }
  ctx.restore();
}

function drawTray(ctx, game) {
  const offsetX = TRAY.x; const offsetY = TRAY.y;
  rounded(ctx, offsetX - 12, offsetY - 12, 8 * 77 + 24, 5 * 70 + 24, 18, 'rgba(8,14,21,.85)', COLORS.line);
  for (let row = 0; row < TRAY.rows; row += 1) for (let col = 0; col < TRAY.columns; col += 1) {
    const x = offsetX + col * 77; const y = offsetY + (TRAY.rows - row - 1) * 70;
    rounded(ctx, x, y, 70, 62, 8, 'rgba(27,44,56,.42)', 'rgba(120,160,177,.12)');
  }
  const selected = new Set(game.tray.selected.map((tile) => tile.id));
  for (const tile of game.tray.allTiles()) {
    const x = offsetX + tile.col * 77; const y = offsetY + (TRAY.rows - tile.row - 1) * 70;
    const isSelected = selected.has(tile.id);
    ctx.save();
    if (isSelected) { ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 20; }
    const fill = tile.power ? '#6b5622' : isSelected ? '#25515d' : '#233a49';
    rounded(ctx, x, y, 70, 62, 8, fill, tile.power ? COLORS.gold : isSelected ? COLORS.cyan : '#476579');
    if (tile.power) { ctx.fillStyle = COLORS.gold; ctx.beginPath(); ctx.arc(x + 57, y + 13, 7, 0, Math.PI * 2); ctx.fill(); text(ctx, '★', x + 57, y + 14, 10, '#342a13', 'center', '700', 'Arial, sans-serif'); }
    text(ctx, tile.letter, x + 35, y + 34, 32, tile.power ? COLORS.gold : COLORS.white, 'center', '700', 'Arial, sans-serif');
    ctx.restore();
  }
  if (game.tray.selected.length > 0) {
    ctx.save(); ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 16; ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath();
    game.tray.selected.forEach((tile, index) => { const x = offsetX + tile.col * 77 + 35; const y = offsetY + (TRAY.rows - tile.row - 1) * 70 + 31; if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }); ctx.stroke();
    ctx.restore();
  }
  if (game.tray.nearFull && game.screen === 'play') text(ctx, 'TRAY NEARLY FULL', offsetX + 300, offsetY + 390, 14, COLORS.red, 'center', '700', 'Arial, sans-serif');
}

function drawSide(ctx, game) {
  const x = SIDE.x; rounded(ctx, x, SIDE.y, SIDE.width, SIDE.height, 15, 'rgba(17,30,42,.9)', COLORS.line);
  label(ctx, game.mode === 'practice' ? 'practice / endless' : `round ${game.round.number} / 3`, x + 24, SIDE.y + 27, COLORS.emberBright);
  text(ctx, String(game.score).padStart(5, '0'), x + 24, SIDE.y + 70, 42, COLORS.white, 'left', '700', 'Arial, sans-serif');
  label(ctx, 'total score', x + 27, SIDE.y + 101);
  text(ctx, `COMBO ×${game.combo ? ([1, 1.5, 2, 2.5, 3, 3.5, 4][game.combo] ?? 4) : 1}`, x + 24, SIDE.y + 137, 20, game.combo >= 2 ? COLORS.gold : COLORS.pale, 'left', '700', 'Arial, sans-serif');
  progressBar(ctx, x + 24, SIDE.y + 168, 350, game.quotaRatio(), COLORS.ember, game.mode === 'practice' ? 'practice heat' : 'quota', game.mode === 'practice' ? 'ENDLESS' : `${game.roundScore} / ${game.round.quota}`);
  progressBar(ctx, x + 24, SIDE.y + 210, 350, game.timerRatio(), COLORS.cyan, 'time', game.mode === 'practice' ? '∞' : `${Math.ceil(game.timeLeft)}s`);
  label(ctx, 'forge trials', x + 24, SIDE.y + 255, COLORS.gold);
  game.trials.forEach((trial, index) => {
    const yy = SIDE.y + 282 + index * 31;
    ctx.fillStyle = trial.done ? COLORS.green : '#354959'; ctx.beginPath(); ctx.arc(x + 32, yy, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, trial.done ? '✓' : '·', x + 32, yy + 1, 13, COLORS.ink, 'center', '700', 'Arial, sans-serif');
    text(ctx, trial.word.toUpperCase(), x + 52, yy, 15, trial.done ? COLORS.green : COLORS.pale, 'left', '700', 'Arial, sans-serif');
    text(ctx, trial.done ? '+100' : 'TRIAL', x + 170, yy, 11, trial.done ? COLORS.gold : COLORS.muted, 'left', '700', 'Arial, sans-serif');
  });
  label(ctx, 'recently forged', x + 250, SIDE.y + 255, COLORS.steel);
  if (game.history.length === 0) text(ctx, 'Your forge log is waiting…', x + 250, SIDE.y + 286, 13, COLORS.muted, 'left', '400', 'Arial, sans-serif');
  game.history.slice(0, 6).forEach((item, index) => {
    const yy = SIDE.y + 286 + index * 30;
    text(ctx, item.word, x + 250, yy, 15, index === 0 ? COLORS.emberBright : COLORS.pale, 'left', '700', 'Arial, sans-serif');
    text(ctx, `+${item.points}`, x + 450, yy, 13, COLORS.green, 'right', '700', 'Arial, sans-serif');
  });
  text(ctx, 'GOLD ★ tiles double letter value', x + 24, SIDE.y + 554, 12, COLORS.gold, 'left', '700', 'Arial, sans-serif');
  text(ctx, 'P pause   M mute   R restart', x + 24, SIDE.y + 579, 11, COLORS.muted, 'left', '400', 'Arial, sans-serif');
}

function drawForgeBar(ctx, game) {
  rounded(ctx, FORGE_BAR.x, FORGE_BAR.y, FORGE_BAR.width, FORGE_BAR.height, 12, '#0d1822', COLORS.line);
  label(ctx, 'forge bar', FORGE_BAR.x + 19, FORGE_BAR.y + 17, COLORS.steel);
  text(ctx, game.tray.word.toUpperCase() || 'SELECT A PATH', FORGE_BAR.x + 19, FORGE_BAR.y + 45, 23, game.tray.word ? COLORS.white : COLORS.muted, 'left', '700', 'Arial, sans-serif');
  button(ctx, BUTTONS.forge, 'FORGE', 'ENTER', game.tray.word.length >= 3 ? COLORS.ember : COLORS.line);
  drawAnvil(ctx, game);
}

function drawParticles(ctx, game) {
  for (const particle of game.particles) { ctx.globalAlpha = Math.max(0, particle.life); ctx.fillStyle = particle.color; ctx.beginPath(); ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.globalAlpha = 1;
  if (game.messageTime > 0 && game.message) {
    const color = game.messageKind === 'bad' ? COLORS.red : game.messageKind === 'good' ? COLORS.green : game.messageKind === 'gold' ? COLORS.gold : COLORS.pale;
    text(ctx, game.message, 360, 154, game.messageKind === 'good' ? 21 : 17, color, 'center', '700', 'Arial, sans-serif');
  }
}

function drawHowTo(ctx, onTitle = false) {
  ctx.fillStyle = 'rgba(5,9,14,.86)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Zoom the panel so it fills the frame: the old 1036x610 panel left wide dark
  // margins. A uniform scale keeps every letter undistorted.
  ctx.save(); ctx.translate(FIELD.width / 2, FIELD.height / 2); ctx.scale(1.12, 1.12); ctx.translate(-FIELD.width / 2, -FIELD.height / 2);
  rounded(ctx, 122, 55, 1036, 610, 18, '#142330', COLORS.steel);
  text(ctx, 'HOW TO PLAY', 640, 96, 32, COLORS.emberBright, 'center', '700', 'Arial, sans-serif');
  text(ctx, 'THE TWIST: your path is your word — and the tray never stops falling.', 640, 130, 15, COLORS.pale, 'center', '400', 'Georgia, serif');
  const left = 170; const right = 680;
  label(ctx, '1 / BUILD A PATH', left, 177, COLORS.cyan); text(ctx, 'Click adjacent tiles (8 directions).', left, 205, 17); text(ctx, 'No tile twice. Watch the glowing line.', left, 230, 17, COLORS.muted);
  label(ctx, '2 / STRIKE THE ANVIL', left, 278, COLORS.emberBright); text(ctx, 'Spell 3+ letters, then press FORGE.', left, 306, 17); text(ctx, 'Valid words vanish with a hammer flash.', left, 331, 17, COLORS.muted);
  label(ctx, '3 / CHASE THE CHAIN', left, 379, COLORS.gold); text(ctx, 'Consecutive forges climb ×1 → ×4 in half steps.', left, 407, 17); text(ctx, 'A miss or timeout resets the combo.', left, 432, 17, COLORS.muted);
  label(ctx, 'THE FORGE TRIALS', right, 177, COLORS.gold); text(ctx, 'Forge the 3 marked words each round', right, 205, 17); text(ctx, 'for +100 bonus. Nine trials per game.', right, 230, 17, COLORS.muted);
  label(ctx, 'GOLD ★ POWER TILES', right, 278, COLORS.gold); text(ctx, 'Only the gold star tile is special:', right, 306, 17); text(ctx, 'its letter value counts double.', right, 331, 17, COLORS.muted);
  label(ctx, 'THE RUN', right, 379, COLORS.cyan); text(ctx, '3 rounds. Meet each quota before', right, 407, 17); text(ctx, 'the clock or a full tray ends the run.', right, 432, 17, COLORS.muted);
  rounded(ctx, 164, 489, 952, 116, 12, '#0c1721', COLORS.line);
  label(ctx, 'CONTROLS', 190, 516, COLORS.steel); text(ctx, 'MOUSE', 190, 551, 14, COLORS.emberBright, 'left', '700', 'Arial, sans-serif'); text(ctx, 'click tiles • click FORGE', 275, 551, 15, COLORS.pale, 'left', '400', 'Arial, sans-serif');
  text(ctx, 'KEYBOARD', 190, 580, 14, COLORS.emberBright, 'left', '700', 'Arial, sans-serif'); text(ctx, 'arrows move cursor • Space selects • Enter forges • Esc clears', 295, 580, 15, COLORS.pale, 'left', '400', 'Arial, sans-serif');
  text(ctx, 'H', 925, 551, 14, COLORS.emberBright, 'left', '700', 'Arial, sans-serif'); text(ctx, 'toggle this panel', 947, 551, 15, COLORS.pale, 'left', '400', 'Arial, sans-serif');
  text(ctx, onTitle ? 'H / click HOW TO PLAY to close' : 'H / click HOW TO PLAY to close', 640, 637, 13, COLORS.muted, 'center', '400', 'Arial, sans-serif');
  ctx.restore();
}

function drawTitle(ctx, game) {
  logo(ctx, 640, 148, 1.25);
  text(ctx, 'A falling-letter word game for patient eyes and quick sparks.', 640, 315, 18, COLORS.muted, 'center', '400', 'Georgia, serif');
  button(ctx, BUTTONS.start, 'START RUN', '3 rounds • 4:00 max', COLORS.ember);
  button(ctx, BUTTONS.practice, 'PRACTICE', 'endless • slower drops', COLORS.cyan);
  button(ctx, BUTTONS.howto, 'HOW TO PLAY', 'rules • controls • twist', COLORS.gold);
  text(ctx, `BEST SCORE  ${String(game.bestScore).padStart(5, '0')}`, 640, 494, 14, COLORS.gold, 'center', '700', 'Arial, sans-serif');
  text(ctx, 'A game about reading the tray before it reads you.', 640, 574, 14, COLORS.steel, 'center', '400', 'Georgia, serif');
  text(ctx, 'LETTERFORGE • OFFLINE EDITION', 640, 658, 11, COLORS.muted, 'center', '700', 'Arial, sans-serif');
}

function drawPlay(ctx, game) {
  label(ctx, 'falling letters / choose your chain', TRAY.x, 42, COLORS.steel);
  text(ctx, game.mode === 'practice' ? 'PRACTICE' : `ROUND ${game.round.number}`, TRAY.x + 550, 42, 13, game.mode === 'practice' ? COLORS.cyan : COLORS.emberBright, 'right', '700', 'Arial, sans-serif');
  drawTray(ctx, game); drawForgeBar(ctx, game); drawSide(ctx, game); drawParticles(ctx, game);
  text(ctx, KEY_HINT, 70, 704, 11, COLORS.muted, 'left', '400', 'Arial, sans-serif');
  if (game.paused) { ctx.fillStyle = 'rgba(5,9,14,.7)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height); text(ctx, 'PAUSED', 640, 320, 42, COLORS.white, 'center', '700', 'Arial, sans-serif'); text(ctx, 'Press P to return to the heat', 640, 360, 16, COLORS.muted, 'center'); }
}

function drawResults(ctx, game) {
  logo(ctx, 640, 110, 0.75);
  const over = game.screen === 'gameOver';
  text(ctx, over ? 'THE FORGE GOES COLD' : `ROUND ${game.roundResult?.round ?? 1} COMPLETE`, 640, 240, 30, over ? COLORS.red : COLORS.green, 'center', '700', 'Arial, sans-serif');
  text(ctx, game.roundResult?.reason ?? 'QUOTA MET', 640, 275, 14, COLORS.muted, 'center', '700', 'Arial, sans-serif');
  rounded(ctx, 260, 315, 760, 172, 16, '#142330', COLORS.line);
  text(ctx, String(game.score).padStart(5, '0'), 640, 360, 48, COLORS.emberBright, 'center', '700', 'Arial, sans-serif');
  label(ctx, 'total score', 640, 404, COLORS.muted); text(ctx, `WORDS FORGED  ${game.wordsForged}     LONGEST  ${game.longestWord}     BEST COMBO  ×${game.bestCombo}`, 640, 444, 14, COLORS.pale, 'center', '700', 'Arial, sans-serif');
  if (game.roundResult?.timeBonus) text(ctx, `+${game.roundResult.timeBonus} TIME BONUS`, 640, 468, 13, COLORS.gold, 'center', '700', 'Arial, sans-serif');
  if (over) { text(ctx, `${game.trialsCompleted} / 9 TRIALS COMPLETE`, 640, 520, 15, COLORS.gold, 'center', '700', 'Arial, sans-serif'); text(ctx, game.rank(), 640, 550, 24, COLORS.cyan, 'center', '700', 'Arial, sans-serif'); button(ctx, BUTTONS.again, 'PLAY AGAIN', 'return to title', COLORS.ember); }
  else { text(ctx, `${game.trialsCompleted} TRIALS COMPLETE  •  KEEP THE HEAT`, 640, 520, 15, COLORS.gold, 'center', '700', 'Arial, sans-serif'); button(ctx, BUTTONS.next, 'NEXT ROUND', `round ${game.round.number + 1} • quota ${ROUNDS[game.roundIndex + 1].quota}`, COLORS.cyan); }
  text(ctx, 'H how-to   •   M mute   •   R restart', 640, 650, 12, COLORS.muted, 'center', '400', 'Arial, sans-serif');
}

export function render(ctx, game) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  background(ctx);
  if (game.screen === 'title') { drawTitle(ctx, game); if (game.showHowTo) drawHowTo(ctx, true); return; }
  if (game.screen === 'play') drawPlay(ctx, game); else drawResults(ctx, game);
  if (game.showHowTo) drawHowTo(ctx, false);
}

export function hitButton(x, y) {
  for (const [name, box] of Object.entries(BUTTONS)) if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) return name;
  return null;
}

export function cellAt(x, y) {
  const col = Math.floor((x - TRAY.x) / 77); const visualRow = Math.floor((y - TRAY.y) / 70); const row = TRAY.rows - visualRow - 1;
  return col >= 0 && col < TRAY.columns && row >= 0 && row < TRAY.rows ? { col, row } : null;
}
