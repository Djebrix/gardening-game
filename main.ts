// Petalbrook Garden — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ to /output and writes
// /output/dossier.json with the vendored make.fun library, as the kit asks.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program writes the same bytes on every run: it only copies files and
// lets buildDossier summarise them, so two runs are byte-identical.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, or a
// path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(localRefusalNotes(out));
  process.exitCode = 1;
}

/**
 * A short local diagnosis when buildDossier refuses: the counts and sizes
 * the caps measure, so the reason is visible without re-reading the library.
 * It only reads directory listings and file sizes, and never changes a file.
 */
function localRefusalNotes(dir: string): string {
  const notes: string[] = [];
  const countTree = (root: string): { files: number; bytes: number } => {
    let files = 0;
    let bytes = 0;
    const stack = [root];
    while (stack.length > 0) {
      const current = stack.pop()!;
      let entries;
      try {
        entries = readdirSync(current, { withFileTypes: true });
      } catch {
        notes.push(`cannot read ${current}`);
        continue;
      }
      for (const entry of entries) {
        const path = join(current, entry.name);
        if (entry.isDirectory()) stack.push(path);
        else if (entry.isFile()) {
          files += 1;
          bytes += lstatSync(path).size;
        } else notes.push(`${path} is not a plain file`);
      }
    }
    return { files, bytes };
  };
  const game = countTree(join(dir, 'game'));
  notes.push(`game/: ${game.files} files, ${game.bytes} bytes (caps: 993 files, 50331648 bytes)`);
  const index = join(dir, 'game', 'index.html');
  try {
    notes.push(`game/index.html: ${lstatSync(index).size} bytes (cap ${INDEX_HTML_MAX_BYTES})`);
  } catch {
    notes.push('game/index.html: missing');
  }
  const shots = countTree(join(dir, 'screenshots'));
  notes.push(
    `screenshots/: ${shots.files} files, ${shots.bytes} bytes (caps: ${DOSSIER_MAX_IMAGES} files, ${DOSSIER_MAX_BYTES} bytes each)`,
  );
  return notes.map((line) => `  ${line}`).join('\n');
}
