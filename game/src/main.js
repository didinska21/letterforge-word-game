import { FIELD } from './config.js';
import { AudioEngine } from './audio.js';
import { ForgeGame } from './game.js';
import { InputController } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const status = document.querySelector('#status');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width; canvas.height = FIELD.height;
const audio = new AudioEngine();
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;
const game = new ForgeGame(seed, Boolean(shotName));
const input = new InputController(canvas, game, audio);

if (shotName) stageShot(game, shotName, seed);

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.style.width = `${FIELD.width * scale}px`; canvas.style.height = `${FIELD.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - FIELD.width * scale) / 2}px`; canvas.style.top = `${(window.innerHeight - FIELD.height * scale) / 2}px`;
}

function announce() {
  if (!status) return;
  status.textContent = game.screen === 'play' ? `${game.mode} round ${game.round.number}, score ${game.score}, ${game.tray.word || 'no word selected'}` : `LETTERFORGE ${game.screen}, best score ${game.bestScore}`;
}

window.addEventListener('resize', resize); resize();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  if (!shotName) game.update(dt);
  render(ctx, game); announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

export { game };
