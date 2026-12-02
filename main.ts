// Orchard Rows — hand-in program (Node 22, standard library only).
// Copies the static game and its screenshots into the output folder, then
// asks the vendored make.fun helper to summarise them as dossier.json.
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const rootDir = fileURLToPath(new URL('.', import.meta.url));
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Limits mirrored from the judge's gate so a local run fails the same way.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(targetDir, { recursive: true });
cpSync(join(rootDir, 'game'), join(targetDir, 'game'), { recursive: true });
mkdirSync(join(targetDir, 'screenshots'), { recursive: true });
if (existsSync(join(rootDir, 'screenshots'))) {
  cpSync(join(rootDir, 'screenshots'), join(targetDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(targetDir, limits);
  writeFileSync(join(targetDir, 'dossier.json'), dossier);
  console.log('Orchard Rows: dossier.json written to', targetDir);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('Orchard Rows: dossier refused —', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
