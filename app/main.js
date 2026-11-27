// HargaJujur — router hash + interaksi.
// Rute: #/ (beranda + saringan), #/deal/<id>, #/best, #/tentang.
// Saringan bisa dibuka lewat query di hash, mis. #/?kategori=Audio&diskon=40,
// supaya tampilan "filter aktif" bisa diambil sebagai screenshot.
// window.__shotReady: false saat render, true setelah tampil di layar.

import { deals } from "./data.js";
import { filterDeals, sortDeals, topVerdict, countByVerdict } from "./filters.js";
import { savings } from "./format.js";
import { homePage, detailPage, bestPage, aboutPage, missingPage } from "./views.js";

const app = document.getElementById("app");

function readHashQuery() {
  const out = {};
  const hash = location.hash || "#/";
  const q = hash.split("?")[1];
  if (!q) return out;
  for (const part of q.split("&")) {
    const [k, v] = part.split("=");
    if (k) out[decodeURIComponent(k)] = decodeURIComponent(v || "");
  }
  return out;
}

function stateFromHash() {
  const q = readHashQuery();
  return {
    q: q.cari || "",
    cat: q.kategori || "Semua",
    store: q.toko || "Semua",
    minPct: Number(q.diskon || 0),
    sort: q.urut || "verdict",
    verdictOnly: q.terendah === "1",
  };
}

function totals() {
  const c = countByVerdict(deals);
  return {
    all: deals.length,
    lowest: c.terendah,
    stores: new Set(deals.map((d) => d.store)).size,
    cats: new Set(deals.map((d) => d.category)).size,
    saved: deals.reduce((s, d) => s + savings(d), 0),
  };
}

function bindFilters() {
  const q = document.getElementById("q");
  const cat = document.getElementById("cat");
  const store = document.getElementById("store");
  const minpct = document.getElementById("minpct");
  const sort = document.getElementById("sort");
  const vonly = document.getElementById("vonly");
  // Rerender memakai uiState yang sama (bukan baca ulang hash), supaya pilihan
  // saringan tidak hilang; fokus ketik dikembalikan ke kotak cari.
  const rerender = () => {
    const typing = document.activeElement === q;
    const caret = q ? q.selectionStart : 0;
    render();
    if (typing) {
      const nq = document.getElementById("q");
      if (nq) {
        nq.focus();
        try { nq.setSelectionRange(caret, caret); } catch {}
      }
    }
  };
  if (q) q.addEventListener("input", () => { uiState.q = q.value; rerender(); });
  if (cat) cat.addEventListener("change", () => { uiState.cat = cat.value; rerender(); });
  if (store) store.addEventListener("change", () => { uiState.store = store.value; rerender(); });
  if (minpct) minpct.addEventListener("change", () => { uiState.minPct = Number(minpct.value); rerender(); });
  if (sort) sort.addEventListener("change", () => { uiState.sort = sort.value; rerender(); });
  if (vonly) vonly.addEventListener("change", () => { uiState.verdictOnly = vonly.checked; rerender(); });
}

// Saringan yang sedang aktif. Diisi dari hash saat halaman dibuka / hash berubah
// (supaya tautan #/?kategori=Audio&diskon=40 membuka tampilan filter aktif),
// lalu dipertahankan di memori selama pengguna mengubah kontrol.
let uiState = stateFromHash();

function render() {
  window.__shotReady = false;
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([^/?]+)/);
  const t = totals();
  if (dealMatch) {
    const found = deals.find((d) => d.id === decodeURIComponent(dealMatch[1]));
    document.title = (found ? found.title : "Tidak ketemu") + " | HargaJujur";
    app.innerHTML = found ? detailPage(found, deals) : missingPage();
  } else if (hash.startsWith("#/best")) {
    document.title = "Top 10 harga terendah 2026 | HargaJujur";
    app.innerHTML = bestPage(topVerdict(deals, 10), t);
  } else if (hash.startsWith("#/tentang")) {
    document.title = "Cara kami cek harga | HargaJujur";
    app.innerHTML = aboutPage(t);
  } else {
    const shown = sortDeals(filterDeals(deals, uiState), uiState.sort);
    document.title = "HargaJujur — Black Friday Deal Finder 2026";
    app.innerHTML = homePage(shown, uiState, { ...t, shown: shown.length });
    bindFilters();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", () => { uiState = stateFromHash(); render(); });
render();
