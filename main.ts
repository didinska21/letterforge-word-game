// LETTERFORGE hand-in program. Node 22 runs this plain .ts entry directly: it copies the static game
// and browser renders beside the dossier, then asks the unchanged make.fun library to seal the entry.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function prepareOutput() {
  mkdirSync(output, { recursive: true });
  for (const name of ['game', 'screenshots', 'dossier.json']) rmSync(join(output, name), { recursive: true, force: true });
  cpSync(join(root, 'game'), join(output, 'game'), { recursive: true });
  mkdirSync(join(output, 'screenshots'), { recursive: true });
  if (existsSync(join(root, 'screenshots'))) cpSync(join(root, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

function numeric(value) { return value.toLocaleString('en-US'); }

function treeRefusals(dir) {
  const reasons = [];
  const files = [];
  let entries = 0;
  const walk = (current) => {
    let listing;
    try { listing = readdirSync(current, { withFileTypes: true }); } catch { reasons.push(`dossier: ${relative(output, current) || 'game'} cannot be read`); return; }
    for (const item of listing) {
      const absolute = join(current, item.name); const path = relative(dir, absolute).split('\u005c').join('/'); entries += 1;
      const bytes = Buffer.byteLength(path);
      if (bytes > (caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES)) reasons.push(`dossier cap: game/${path} path is ${numeric(bytes)} bytes (max ${numeric(caps.game_path_max_bytes)})`);
      const stat = lstatSync(absolute);
      if (stat.isDirectory()) walk(absolute);
      else if (stat.isFile()) files.push({ path, bytes: stat.size });
      else reasons.push(`dossier: game/${path} is not a plain file or directory`);
    }
  };
  const game = join(output, 'game');
  try { if (!lstatSync(game).isDirectory()) reasons.push('dossier: game/ is missing or not a directory'); else walk(game); } catch { reasons.push('dossier: game/ is missing or not a directory'); }
  const total = files.reduce((sum, item) => sum + item.bytes, 0);
  if (entries > (caps.game_max_files ?? Infinity)) reasons.push(`dossier cap: game/ has ${numeric(entries)} entries (max ${numeric(caps.game_max_files)})`);
  if (total > (caps.game_max_bytes ?? Infinity)) reasons.push(`dossier cap: game/ has ${numeric(total)} file bytes (max ${numeric(caps.game_max_bytes)})`);
  const index = files.find((item) => item.path === 'index.html');
  if (!index) reasons.push('dossier: game/index.html is missing');
  else if (index.bytes > 1024 * 1024) reasons.push(`dossier cap: game/index.html is ${numeric(index.bytes)} bytes (max 1,048,576)`);
  return reasons;
}

function screenshotRefusals() {
  const reasons = []; const dir = join(output, 'screenshots');
  let names = [];
  try { names = readdirSync(dir, { withFileTypes: true }).filter((item) => item.isFile() && !item.name.startsWith('.')).map((item) => item.name).sort(); } catch { reasons.push('dossier: screenshots/ is missing or not a directory'); return reasons; }
  if (names.length === 0) reasons.push('dossier: screenshots/ holds no image');
  if (names.length > 4) reasons.push(`dossier cap: screenshots/ has ${names.length} files (max 4)`);
  for (const name of names) {
    const file = join(dir, name); const stat = lstatSync(file); const bytes = readFileSync(file);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) reasons.push(`dossier: screenshots/${name} has an invalid filename`);
    if (stat.size > 262144) reasons.push(`dossier cap: screenshots/${name} is ${numeric(stat.size)} bytes (max 262,144)`);
    const header = bytes.subarray(0, 3); const jpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff; const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    if (!jpeg && !png) reasons.push(`dossier: screenshots/${name} is not PNG or JPEG`);
  }
  return reasons;
}

prepareOutput();
try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
} catch (error) {
  const report = [...treeRefusals(join(output, 'game')), ...screenshotRefusals()];
  if (report.length === 0 && error instanceof DossierError) report.push(`dossier: ${error.message}`);
  else if (error instanceof DossierError) report.push(`buildDossier stopped at: ${error.message}`);
  console.error(['main.ts: dossier refused:', ...report.map((line) => `  ${line}`)].join('\n'));
  process.exitCode = 1;
}
