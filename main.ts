// Hand-in program for The Clockwork Conservatory (Node 22, standard library only).
// Copies game/ and screenshots/ from beside this file into the output directory
// (/output in the grader, $MAKEFUN_OUTPUT_DIR elsewhere) and writes dossier.json
// with the vendored make.fun library. The output directory itself is never
// removed — in the grader it is a mount point — only its contents are cleared,
// so a second run produces byte-identical output.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps, so a local run refuses exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearContents(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function normalizeModes(dir: string): void {
  chmodSync(dir, 0o755);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) normalizeModes(path);
    else if (entry.isFile()) chmodSync(path, 0o644);
  }
}

function copyTree(name: string): void {
  const source = join(here, name);
  if (!existsSync(source) || !statSync(source).isDirectory()) {
    throw new Error(`${name}/ is missing beside main.ts`);
  }
  cpSync(source, join(out, name), { recursive: true, dereference: false });
}

clearContents(out);
copyTree("game");
copyTree("screenshots");
normalizeModes(out);

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, "dossier.json"), dossier);
  chmodSync(join(out, "dossier.json"), 0o644);
  const shots = readdirSync(join(out, "screenshots")).length;
  console.log(`handed in game/ + ${shots} screenshots + dossier.json (${dossier.length} bytes) to ${out}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
