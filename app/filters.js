// HargaJujur — saring dan urutkan deal.
// Murni logika (tanpa DOM): gampang diuji, gampang dibaca di outline dossier.

import { percentOff, savings, verdictScore } from "./format.js";

export function filterDeals(all, state) {
  const q = (state.q || "").trim().toLowerCase();
  const min = Number(state.minPct || 0);
  return all.filter((d) => {
    if (state.cat && state.cat !== "Semua" && d.category !== state.cat) return false;
    if (state.store && state.store !== "Semua" && d.store !== state.store) return false;
    if (percentOff(d) < min) return false;
    if (state.verdictOnly && d.verdict !== "terendah") return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
}

export function sortDeals(list, mode) {
  const arr = list.slice();
  if (mode === "diskon") return arr.sort((a, b) => percentOff(b) - percentOff(a) || savings(b) - savings(a));
  if (mode === "harga") return arr.sort((a, b) => a.price - b.price);
  if (mode === "hemat") return arr.sort((a, b) => savings(b) - savings(a));
  // default: verdict — harga terendah 2026 dulu, lalu diskon terbesar, lalu hemat terbesar
  return arr.sort((a, b) => verdictScore(b) - verdictScore(a) || percentOff(b) - percentOff(a) || savings(b) - savings(a));
}

export function topVerdict(all, n) {
  return sortDeals(all.filter((d) => d.verdict === "terendah"), "hemat").slice(0, n);
}

export function countByVerdict(all) {
  const out = { terendah: 0, kuat: 0, biasa: 0, cek: 0 };
  for (const d of all) if (out[d.verdict] !== undefined) out[d.verdict] += 1;
  return out;
}
