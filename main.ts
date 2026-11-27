// HargaJujur — program penyerahan (Node 22+, stdlib saja).
// Menyalin situs di app/ dan screenshot di screenshots/ ke direktori output,
// lalu menulis dossier.json lewat pustaka kit di vendor/makefun-frontend.ts
// (file vendor itu milik kit dan tidak diubah).
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appSrc = join(repoRoot, "app");
const shotsSrc = join(repoRoot, "screenshots");

mkdirSync(destDir, { recursive: true });
cpSync(appSrc, join(destDir, "app"), { recursive: true });
mkdirSync(join(destDir, "screenshots"), { recursive: true });
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, join(destDir, "screenshots"), { recursive: true });
}

const dossierText = buildDossier(destDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(destDir, "dossier.json"), dossierText);
