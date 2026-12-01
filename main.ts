// SPDX-License-Identifier: MIT
// 12-Bed Harvest — dossier builder (Node 22, no dependencies).
// Writes dossier.json from game/ and screenshots/ exactly as the scorer
// recomputes it, using the kit's vendored library.
import { buildDossier } from './vendor/makefun-game.ts';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const bytes = buildDossier(dir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(dir, 'dossier.json'), bytes);
console.log(`dossier.json written: ${bytes.length} bytes`);
