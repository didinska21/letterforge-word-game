import { COMBO_MULTIPLIERS, LETTER_VALUES, LENGTH_BONUS, POWER_TILES_PER_ROUND, ROUNDS, TOTAL_POWER_TILES, TRIALS_PER_ROUND, VOWELS } from './config.js';
import { makeRandom } from './random.js';
import { Tray } from './tray.js';
import { WORDS, isWord } from './words.js';

const TRIAL_POOL = ['forge', 'anvil', 'steel', 'hammer', 'craft', 'letter', 'ember', 'smith', 'bright', 'charge', 'strike', 'master', 'golden', 'word', 'power', 'flame', 'metal', 'glow', 'heart', 'tower'];

export class ForgeGame {
  constructor(seed = 1, shot = false) {
    this.seed = seed;
    this.shot = shot;
    this.random = makeRandom(seed, shot);
    this.tray = new Tray();
    this.reset();
  }

  reset() {
    this.random = makeRandom(this.seed, this.shot);
    this.tray.clear();
    this.screen = 'title';
    this.mode = 'normal';
    this.roundIndex = 0;
    this.round = ROUNDS[0];
    this.timeLeft = 0;
    this.dropClock = 0;
    this.columnCursor = 0;
    this.score = 0;
    this.roundScore = 0;
    this.wordsForged = 0;
    this.longestWord = 0;
    this.bestCombo = 1;
    this.combo = 0;
    this.trials = [];
    this.trialsCompleted = 0;
    this.history = [];
    this.floating = [];
    this.particles = [];
    this.message = '';
    this.messageKind = 'info';
    this.messageTime = 0;
    this.flash = 0;
    this.shake = 0;
    this.paused = false;
    this.muted = false;
    this.totalPower = 0;
    this.powerUsed = 0;
    this.roundPower = 0;
    this.roundResult = null;
    this.lastSecond = -1;
    this.bestScore = this.readBest();
  }

  readBest() {
    try { return Number(localStorage.getItem('letterforge-best') ?? 0); } catch { return 0; }
  }

  saveBest() {
    if (this.score <= this.bestScore) return;
    this.bestScore = this.score;
    try { localStorage.setItem('letterforge-best', String(this.bestScore)); } catch { /* headless storage */ }
  }

  start(mode = 'normal') {
    this.reset();
    this.mode = mode;
    this.screen = 'play';
    this.roundIndex = 0;
    this.totalPower = TOTAL_POWER_TILES;
    this.beginRound();
  }

  beginRound() {
    this.round = ROUNDS[this.roundIndex];
    this.timeLeft = this.mode === 'practice' ? Infinity : this.round.seconds;
    this.roundScore = 0;
    this.roundResult = null;
    this.dropClock = 0;
    this.roundPower = 0;
    this.combo = 0;
    this.trials = this.chooseTrials();
    this.tray.clear();
    this.message = this.mode === 'practice' ? 'PRACTICE • build your chain' : `ROUND ${this.round.number} • QUOTA ${this.round.quota}`;
    this.messageKind = 'info';
    this.messageTime = 2.2;
    this.lastSecond = Math.ceil(this.timeLeft);
  }

  chooseTrials() {
    if (this.shot && this.seed === 11 && this.roundIndex === 0) return [{ word: 'anvil', done: false }, { word: 'forge', done: false }, { word: 'steel', done: false }];
    const offset = (this.seed * 3 + this.roundIndex * 4) % TRIAL_POOL.length;
    const picks = [];
    for (let i = 0; i < TRIAL_POOL.length && picks.length < TRIALS_PER_ROUND; i += 1) {
      const word = TRIAL_POOL[(offset + i) % TRIAL_POOL.length];
      if (word.length >= 5 && word.length <= 7 && isWord(word)) picks.push({ word, done: false });
    }
    return picks;
  }

  update(dt, controls = {}) {
    if (this.screen !== 'play' || this.paused) return;
    this.tray.tick(dt);
    this.flash = Math.max(0, this.flash - dt);
    this.shake = Math.max(0, this.shake - dt);
    this.messageTime = Math.max(0, this.messageTime - dt);
    this.floating = this.floating.filter((item) => (item.life -= dt) > 0);
    this.particles = this.particles.filter((item) => (item.life -= dt) > 0);
    for (const particle of this.particles) { particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.vy += 32 * dt; }
    if (controls.select) this.selectCell(controls.select.col, controls.select.row);
    if (controls.clear) this.clearSelection();
    if (controls.forge) this.forge();
    if (this.mode !== 'practice') {
      this.timeLeft -= dt;
      const second = Math.ceil(this.timeLeft);
      if (second !== this.lastSecond) { this.lastSecond = second; this.messageKind = 'tick'; }
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.finishRound(false, 'TIME OUT'); return; }
    }
    this.dropClock += dt;
    const interval = this.mode === 'practice' ? 2 : this.round.drop;
    while (this.dropClock >= interval && this.screen === 'play') {
      this.dropClock -= interval;
      if (!this.dropTile()) {
        if (this.mode === 'practice') { this.tray.makeRoom(this.random.column(8)); this.emitMessage('PRACTICE LOOP • CLEAR A PATH', 'info', 1.2); this.dropTile(); }
        else { this.finishRound(false, 'TRAY FULL'); break; }
      }
    }
  }

  dropTile() {
    const currentVowels = this.tray.allTiles().filter((tile) => VOWELS.has(tile.letter)).length;
    const occupied = this.tray.occupied;
    let letter = this.random.letter();
    if (!this.shot && occupied % 7 >= 4 && currentVowels / Math.max(1, occupied) < 0.3) letter = this.random.vowel();
    const power = this.roundPower < POWER_TILES_PER_ROUND && this.powerUsed < this.totalPower && this.random.power();
    if (power) { this.powerUsed += 1; this.roundPower += 1; }
    const tile = this.tray.drop(letter, power, this.shot ? this.columnCursor++ % 8 : this.random.column(8));
    if (tile) this.emitMessage(this.tray.nearFull ? 'TRAY NEARLY FULL' : '');
    return tile;
  }

  selectCell(col, row) {
    if (this.tray.select(col, row)) {
      this.message = this.tray.word.toUpperCase();
      this.messageKind = 'word';
      this.messageTime = 0.3;
      return true;
    }
    return false;
  }

  setPath(path) {
    if (!this.tray.setPath(path)) return false;
    this.message = this.tray.word.toUpperCase();
    this.messageKind = 'word';
    return true;
  }

  clearSelection() {
    this.tray.clearSelection();
    if (this.messageKind === 'word') this.message = '';
  }

  forge() {
    const word = this.tray.word.toLowerCase();
    if (word.length < 3 || !isWord(word)) {
      if (word.length > 0) this.fizzle(word);
      else this.emitMessage('SELECT 3+ TILES', 'warn');
      return { valid: false, points: 0 };
    }
    const removed = this.tray.removeSelected();
    const base = removed.reduce((sum, tile) => sum + LETTER_VALUES[tile.letter] * (tile.power ? 2 : 1), 0);
    const lengthBonus = LENGTH_BONUS[word.length] ?? 2;
    const newCombo = Math.min(6, this.combo + 1);
    const multiplier = [1, 1.5, 2, 2.5, 3, 3.5, 4][newCombo] ?? 4;
    const points = Math.round(base * lengthBonus * multiplier);
    this.combo = newCombo;
    if (this.shot) this.columnCursor = 0;
    this.bestCombo = Math.max(this.bestCombo, multiplier);
    this.score += points;
    this.roundScore += points;
    this.wordsForged += 1;
    this.longestWord = Math.max(this.longestWord, word.length);
    this.history.unshift({ word: word.toUpperCase(), points, combo: multiplier, gold: removed.filter((tile) => tile.power).length });
    this.history = this.history.slice(0, 6);
    for (const tile of removed) this.burst(tile, tile.power ? '#f4c95d' : '#f0783b');
    this.flash = 1.1;
    this.emitMessage(`+${points}  ${word.toUpperCase()}  FORGED!`, 'good', 2.5);
    for (const trial of this.trials) if (!trial.done && trial.word === word) {
      trial.done = true;
      this.trialsCompleted += 1;
      this.score += 100;
      this.roundScore += 100;
      this.emitMessage('+100 TRIAL BONUS', 'gold', 2.5);
    }
    this.saveBest();
    if (this.mode !== 'practice' && this.roundScore >= this.round.quota) this.finishRound(true, 'QUOTA MET');
    return { valid: true, points, word };
  }

  fizzle(word) {
    this.clearSelection();
    this.combo = 0;
    this.shake = 0.55;
    this.emitMessage(word ? 'NOT A WORD' : 'SELECT 3+ TILES', 'bad', 1.5);
    return { valid: false, points: 0 };
  }

  burst(tile, color) {
    const x = 70 + tile.col * 77 + 35;
    const y = 182 + (4 - tile.row) * 70 + 35;
    for (let i = 0; i < 5; i += 1) this.particles.push({ x, y, vx: (this.random.next() - 0.5) * 150, vy: -40 - this.random.next() * 100, life: 0.65 + this.random.next() * 0.4, color });
  }

  emitMessage(message, kind = 'info', life = 1) {
    if (!message) return;
    this.message = message;
    this.messageKind = kind;
    this.messageTime = life;
  }

  finishRound(quotaMet, reason) {
    if (this.screen !== 'play') return;
    const timeBonus = quotaMet && Number.isFinite(this.timeLeft) ? Math.floor(this.timeLeft) * 2 : 0;
    if (timeBonus) { this.score += timeBonus; this.roundScore += timeBonus; }
    this.roundResult = { round: this.round.number, score: this.roundScore, timeBonus, quota: this.round.quota, quotaMet, reason, words: this.wordsForged };
    this.saveBest();
    if (quotaMet && this.roundIndex < ROUNDS.length - 1 && this.mode !== 'practice') this.screen = 'roundEnd';
    else { this.screen = 'gameOver'; this.saveBest(); }
  }

  nextRound() {
    if (this.roundIndex >= ROUNDS.length - 1) return;
    this.roundIndex += 1;
    this.screen = 'play';
    this.beginRound();
  }

  pause() { if (this.screen === 'play') this.paused = !this.paused; }
  toggleMute() { this.muted = !this.muted; }
  rank() { return this.score < 400 ? 'APPRENTICE' : this.score < 800 ? 'JOURNEYMAN' : this.score < 1300 ? 'MASTER SMITH' : 'GRAND FORGEMASTER'; }
  quotaRatio() { return this.mode === 'practice' ? 1 : Math.min(1, this.roundScore / this.round.quota); }
  timerRatio() { return this.mode === 'practice' ? 1 : Math.max(0, this.timeLeft / this.round.seconds); }
}

export function wordValue(word) {
  return [...word.toUpperCase()].reduce((sum, letter) => sum + (LETTER_VALUES[letter] ?? 0), 0);
}

export function randomTrialWord(random) {
  const candidates = WORDS.filter((word) => word.length >= 5 && word.length <= 7);
  return candidates[random.integer(candidates.length)];
}
