// The Midnight Greenhouse — make.fun entrypoint: stages the game, its screenshots, and the dossier into the output directory.
import { buildDossier as composeDossier } from './vendor/makefun-game.ts';
import { cpSync as stageTree, copyFileSync as stageFile, mkdirSync as ensureDir, writeFileSync as emitBytes } from 'node:fs';
import { dirname as parentOf, join as joinPath } from 'node:path';
import { fileURLToPath as pathFromUrl } from 'node:url';

const repoRoot = parentOf(pathFromUrl(import.meta.url));
const outRoot = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const GAME_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

ensureDir(outRoot, { recursive: true });
stageTree(joinPath(repoRoot, 'game'), joinPath(outRoot, 'game'), { recursive: true });
stageTree(joinPath(repoRoot, 'screenshots'), joinPath(outRoot, 'screenshots'), { recursive: true });
stageFile(joinPath(repoRoot, 'screenshots', '01-dome-cover.jpg'), joinPath(outRoot, 'entry.png'));

const dossierBytes = composeDossier(outRoot, GAME_CAPS);
emitBytes(joinPath(outRoot, 'dossier.json'), dossierBytes);

console.log(`The Midnight Greenhouse staged into ${outRoot}`);
console.log(`dossier.json: ${dossierBytes.length} bytes`);
