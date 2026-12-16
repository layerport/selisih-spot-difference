// main.ts — Selisih's hand-in program (Node 22, standard library only).
//
// It copies this repository's game/ and screenshots/ into the output
// directory and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, so the sealed scorer can check the entry.
//
// The grader runs this program twice in a sandbox with no network, a
// read-only repository, cwd = /, and an /output it mounts itself. So:
//   - every path is resolved from import.meta.url, never from cwd;
//   - /output itself is NEVER removed (the grader mounts it; removing it
//     fails EBUSY). Only its contents are cleared, entry by entry.
//   - nothing is written anywhere except the output directory.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces: the dossier text cap, at most 4 screenshots
// of 256 KiB, game/ at most 993 entries and 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/**
 * Empty the output directory without removing it: create it if missing,
 * then delete each entry inside it. The grader mounts /output, so the
 * directory itself must survive this program.
 */
function clearOutputContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

/** Count files and bytes under a directory, for the run summary. */
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop()!;
    for (const name of readdirSync(current)) {
      const path = join(current, name);
      const st = statSync(path);
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        files += 1;
        bytes += st.size;
      }
    }
  }
  return { files, bytes };
}

function main(): void {
  clearOutputContents(outDir);

  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) {
    console.error('main.ts: game/ is missing from the repository');
    process.exitCode = 1;
    return;
  }
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });
  } else {
    mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  }

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
    } else {
      console.error(`main.ts: buildDossier failed: ${err instanceof Error ? err.message : String(err)}`);
    }
    process.exitCode = 1;
    return;
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);

  const gameTree = countTree(join(outDir, 'game'));
  const shotTree = countTree(join(outDir, 'screenshots'));
  console.log(
    `main.ts: wrote ${outDir} — game/ ${gameTree.files} files, ${gameTree.bytes} bytes; ` +
    `screenshots/ ${shotTree.files} files, ${shotTree.bytes} bytes; dossier.json ${dossier.length} bytes`,
  );
}

main();
