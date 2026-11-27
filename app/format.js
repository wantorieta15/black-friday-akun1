// HargaJujur — format angka dan label verdict.
// Satu tugas saja: mengubah angka mentah deal menjadi teks yang dibaca manusia.

export function usd(n) {
  const v = Number(n);
  if (!Number.isFinite(v)) return "$–";
  return "$" + v.toLocaleString("en-US", { minimumFractionDigits: v % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 });
}

export function percentOff(d) {
  if (!d.was || d.was <= 0) return 0;
  return Math.round((1 - d.price / d.was) * 100);
}

export function savings(d) {
  return Math.round((d.was - d.price) * 100) / 100;
}

export function fmtChecked(iso) {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }) + " UTC";
}

// Skor verdict: makin tinggi makin jujur-murah. Dipakai untuk urutan default.
export const VERDICT_SCORE = { terendah: 100, kuat: 75, biasa: 50, cek: 25 };

export const VERDICT_LABEL = {
  terendah: "HARGA TERENDAH 2026",
  kuat: "HARGA KUAT",
  biasa: "DISKON BIASA",
  cek: "CEK DULU",
};

export const VERDICT_CLASS = {
  terendah: "v-terendah",
  kuat: "v-kuat",
  biasa: "v-biasa",
  cek: "v-cek",
};

export function verdictScore(d) {
  return VERDICT_SCORE[d.verdict] ?? 0;
}

export function verdictLabel(d) {
  return VERDICT_LABEL[d.verdict] ?? "—";
}
