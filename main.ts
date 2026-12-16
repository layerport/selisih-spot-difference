// Selisih — hand-in program for the make.fun "best spot the difference game" bounty.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-game.ts. Node 22, standard library only, no build
// step and no network.
//
// The output directory is a mount on the grader, so this program never
// removes the directory itself: it creates it when missing and deletes
// only what is inside it. Every path is resolved from this file's own
// location, never from the working directory.
//
// Usage:  MAKEFUN_OUTPUT_DIR=out node main.ts   (default output: /output)

import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

/** The repository root: the directory this file lives in. */
const repoRoot = dirname(fileURLToPath(import.meta.url));

/** Where the hand-in goes: $MAKEFUN_OUTPUT_DIR, or /output when unset. */
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

/** The game tree and the screenshots, as they sit in the repository. */
const gameSource = join(repoRoot, 'game');
const screenshotsSource = join(repoRoot, 'screenshots');

/**
 * Empty the output directory without ever removing the directory itself.
 * The grader mounts /output, so removing it fails (EBUSY) and breaks the
 * run; deleting only its contents is always safe. Creates the directory
 * first when it does not exist yet.
 */
function clearOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

/**
 * Copy a directory tree into place, file by file, creating directories
 * as needed. Skips nothing: every file under `from` lands under `to`
 * with the same relative path.
 */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(source, target);
    } else if (entry.isFile()) {
      copyFileSync(source, target);
    }
  }
}

/** How many files a directory tree holds, for the run summary. */
function countFiles(dir: string): number {
  let count = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    count += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return count;
}

if (!existsSync(gameSource)) {
  throw new Error(`game/: no such directory next to main.ts (${gameSource})`);
}
if (!existsSync(screenshotsSource)) {
  throw new Error(`screenshots/: no such directory next to main.ts (${screenshotsSource})`);
}

// 1. Empty the output directory (never the directory itself).
clearOutputDir(outputDir);

// 2. Copy the game and its screenshots into the output directory.
copyTree(gameSource, join(outputDir, 'game'));
copyTree(screenshotsSource, join(outputDir, 'screenshots'));

// 3. Build the dossier from what was just copied, with the bounty's caps.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

console.log(
  `selisih: wrote ${outputDir} — ` +
    `${countFiles(join(outputDir, 'game'))} game files, ` +
    `${countFiles(join(outputDir, 'screenshots'))} screenshots, ` +
    `dossier.json ${dossier.length} bytes`,
);
