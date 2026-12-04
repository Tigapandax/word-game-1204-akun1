// SHRINKWORD hand-in program (Node 22+, standard library only).
// Copies game/ and screenshots/ beside this file into /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, unchanged.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps (best-game gate): dossier text, screenshot count/size,
// and game/ file-count, total-bytes and path-length limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Fail loudly before the dossier step if the hand-in pieces are missing:
// the gate wants game/index.html plus 3-4 screenshots, first by name = cover.
const shots = existsSync(join(here, "screenshots"))
  ? readdirSync(join(here, "screenshots")).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  : [];
if (!existsSync(join(here, "game", "index.html"))) {
  console.error("dossier refused: game/index.html is missing");
  process.exit(1);
}
if (shots.length < 3 || shots.length > 4) {
  console.error("dossier refused: screenshots/ holds " + shots.length + " images, the gate wants 3 or 4");
  process.exit(1);
}

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("SHRINKWORD dossier written to " + join(out, "dossier.json") +
    " (cover screenshot: " + shots[0] + ", " + shots.length + " screenshots)");
} catch (err) {
  if (err instanceof DossierError) {
    console.error("dossier refused: " + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
