// HargaJujur — program penyerahan (Node 22+, stdlib saja).
//
// Tugas program ini cuma tiga:
//   1. menyalin situs di app/ dan screenshot di screenshots/ ke direktori output,
//   2. menulis dossier.json dari direktori output itu lewat pustaka kit
//      (vendor/makefun-frontend.ts — file kit, tidak diubah),
//   3. melakukannya dengan cara yang sama persis setiap kali dijalankan,
//      supaya dua run menghasilkan dossier byte-identik.
//
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Catatan determinisme: file disalin dalam urutan path yang diurutkan
// (bukan urutan readdir yang tergantung filesystem), tanpa timestamp,
// tanpa angka acak, dan tanpa file tambahan di output — jadi isi
// dossier.json hanya bergantung pada isi app/ dan screenshots/.

import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// ---------------------------------------------------------------------------
// Konfigurasi: batas-batas dossier mengikuti gate bounty (RULES.txt kit).
// ---------------------------------------------------------------------------

const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const SCREENSHOT_EXT = [".jpg", ".jpeg", ".png"];

// ---------------------------------------------------------------------------
// Util kecil
// ---------------------------------------------------------------------------

/** Urutan code-unit, sama seperti yang dipakai pustaka kit. */
function byCodeUnit(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Gagal cepat dengan pesan yang jelas (bukan stack trace mentah dari kit). */
function fail(message: string): never {
  throw new Error(`HargaJujur main.ts: ${message}`);
}

/** Direktori tempat file main.ts ini berada (= root repo). */
function repoRoot(): string {
  return fileURLToPath(new URL(".", import.meta.url));
}

/** Direktori output: /output di grader, atau MAKEFUN_OUTPUT_DIR di luar grader. */
function outputDir(): string {
  return resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
}

// ---------------------------------------------------------------------------
// Penyalinan deterministik
// ---------------------------------------------------------------------------

/**
 * Semua entri (file + direktori) di bawah `dir`, sebagai path relatif POSIX,
 * diurutkan per direktori. Symlink dan file khusus ditolak — sama seperti
 * yang dilakukan pustaka kit saat membaca app/.
 */
function walkSorted(dir: string, rel = ""): string[] {
  const out: string[] = [];
  let entries;
  try {
    entries = readdirSync(rel === "" ? dir : join(dir, rel), { withFileTypes: true });
  } catch {
    fail(`tidak bisa membaca direktori ${rel === "" ? dir : join(dir, rel)}`);
  }
  entries.sort((a, b) => byCodeUnit(a.name, b.name));
  for (const entry of entries) {
    const path = rel === "" ? entry.name : `${rel}/${entry.name}`;
    const full = join(dir, path);
    const st = lstatSync(full);
    if (st.isSymbolicLink() || (!st.isFile() && !st.isDirectory())) {
      fail(`${path}: symlink atau file khusus — hanya file dan direktori biasa yang disalin`);
    }
    out.push(path);
    if (st.isDirectory()) out.push(...walkSorted(dir, path));
  }
  return out;
}

/**
 * Menyalin seluruh isi `src` ke `dest` (dest dibuat bila belum ada).
 * File disalin dalam urutan path yang diurutkan, isi byte disalin apa adanya
 * (copyFileSync). Mengembalikan jumlah file yang disalin.
 */
function copyTree(src: string, dest: string): number {
  mkdirSync(dest, { recursive: true });
  let files = 0;
  for (const path of walkSorted(src)) {
    const from = join(src, path);
    const to = join(dest, path);
    if (lstatSync(from).isDirectory()) {
      mkdirSync(to, { recursive: true });
    } else {
      copyFileSync(from, to);
      files += 1;
    }
  }
  return files;
}

/**
 * Mengosongkan subdirektori output (`app`, `screenshots`) sebelum diisi ulang,
 * supaya run kedua ke direktori yang sama tidak mewarisi file usang dari run
 * sebelumnya. Direktori output itu sendiri tidak dihapus.
 */
function resetOutputSubdir(outDir: string, name: string): void {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

// ---------------------------------------------------------------------------
// Validasi masukan (gagal cepat, sebelum menulis apa pun ke output)
// ---------------------------------------------------------------------------

function checkInputs(root: string): void {
  const indexHtml = join(root, "app", "index.html");
  if (!existsSync(indexHtml)) {
    fail("app/index.html tidak ada — app/ harus berisi halaman utama");
  }
  const shotsDir = join(root, "screenshots");
  if (!existsSync(shotsDir)) {
    fail("screenshots/ tidak ada — dossier butuh 1-4 screenshot");
  }
  const shots = walkSorted(shotsDir).filter((p) => {
    const lower = p.toLowerCase();
    return SCREENSHOT_EXT.some((ext) => lower.endsWith(ext));
  });
  if (shots.length === 0) {
    fail("screenshots/ tidak berisi gambar (.jpg/.jpeg/.png)");
  }
  if (shots.length > DOSSIER_CAPS.screenshots.max) {
    fail(`screenshots/ berisi ${shots.length} gambar, melebihi batas ${DOSSIER_CAPS.screenshots.max}`);
  }
}

// ---------------------------------------------------------------------------
// Alur utama
// ---------------------------------------------------------------------------

function main(): void {
  const root = repoRoot();
  const outDir = outputDir();

  checkInputs(root);

  mkdirSync(outDir, { recursive: true });
  resetOutputSubdir(outDir, "app");
  resetOutputSubdir(outDir, "screenshots");

  const appFiles = copyTree(join(root, "app"), join(outDir, "app"));
  const shotFiles = copyTree(join(root, "screenshots"), join(outDir, "screenshots"));

  const dossierText = buildDossier(outDir, {
    text_max_bytes: DOSSIER_CAPS.text_max_bytes,
    screenshots: { max: DOSSIER_CAPS.screenshots.max, max_bytes: DOSSIER_CAPS.screenshots.max_bytes },
    app_max_files: DOSSIER_CAPS.app_max_files,
    app_max_bytes: DOSSIER_CAPS.app_max_bytes,
  });
  writeFileSync(join(outDir, "dossier.json"), dossierText);

  console.log(`HargaJujur: ${appFiles} file app/ + ${shotFiles} screenshot disalin ke ${outDir}`);
  console.log(`HargaJujur: dossier.json ditulis (${Buffer.byteLength(dossierText, "utf8")} byte)`);
}

main();
