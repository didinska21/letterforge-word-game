export const FIELD = Object.freeze({ width: 1280, height: 720 });
export const TRAY = Object.freeze({ columns: 8, rows: 5, x: 70, y: 182, cell: 70, gap: 7 });
export const FORGE_BAR = Object.freeze({ x: 70, y: 575, width: 576, height: 72 });
export const SIDE = Object.freeze({ x: 704, y: 58, width: 506, height: 604 });
export const COLORS = Object.freeze({
  ink: '#090d13', charcoal: '#111923', panel: '#172330', panel2: '#1d2d3c', steel: '#7da6bd', pale: '#e8f0f0', muted: '#91a8b5',
  ember: '#f0783b', emberBright: '#ffb05b', gold: '#f4c95d', goldDark: '#806b33', cyan: '#76d1d1', green: '#6bd69a', red: '#f56b67', line: '#2c4658', white: '#fff9e9'
});
export const LETTER_VALUES = Object.freeze({ A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10 });
export const LETTER_WEIGHTS = Object.freeze({ A: 8.2, B: 1.5, C: 2.8, D: 4.3, E: 12.7, F: 2.2, G: 2.0, H: 6.1, I: 7.0, J: 0.15, K: 0.77, L: 4.0, M: 2.4, N: 6.7, O: 7.5, P: 1.9, Q: 0.1, R: 6.0, S: 6.3, T: 9.1, U: 2.8, V: 1.0, W: 2.4, X: 0.15, Y: 2.0, Z: 0.07 });
export const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
export const ROUNDS = Object.freeze([
  { number: 1, quota: 150, seconds: 75, drop: 1.4 },
  { number: 2, quota: 220, seconds: 75, drop: 1.1 },
  { number: 3, quota: 300, seconds: 90, drop: 0.9 }
]);
export const COMBO_MULTIPLIERS = Object.freeze([1, 1.5, 2, 2.5, 3, 3.5, 4]);
export const LENGTH_BONUS = Object.freeze({ 3: 1, 4: 1.25, 5: 1.5, 6: 1.75 });
export const POWER_TILES_PER_ROUND = 4;
export const TOTAL_POWER_TILES = 12;
export const TRIALS_PER_ROUND = 3;
export const MAX_WORD_LENGTH = 7;
export const SHOT_SEQUENCES = Object.freeze({
  3: 'forgeanvilsteelhammerglowembercraftwordtrailmagiciron',
  7: 'fororehamsteranvilsteelcraftglowemberletterwordsmith',
  11: 'foranvilorehammersteelcraftglowletterember'
});
export const KEY_HINT = 'Click adjacent tiles • Enter FORGE • Esc clear • H how-to • P pause • M mute • R restart';
