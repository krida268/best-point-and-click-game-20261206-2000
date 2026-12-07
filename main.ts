// The Midnight Greenhouse hand-in: copies game/ and screenshots/ to the output directory and writes dossier.json.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const greenhouseOut = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const greenhouseRoot = import.meta.dirname;

mkdirSync(greenhouseOut, { recursive: true });
cpSync(join(greenhouseRoot, 'game'), join(greenhouseOut, 'game'), { recursive: true });
cpSync(join(greenhouseRoot, 'screenshots'), join(greenhouseOut, 'screenshots'), { recursive: true });

const greenhouseDossier = buildDossier(greenhouseOut, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(greenhouseOut, 'dossier.json'), greenhouseDossier);
console.log(`dossier.json written (${greenhouseDossier.length} bytes)`);
