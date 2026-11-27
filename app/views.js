// HargaJujur — semua HTML yang tampil di layar.
// Setiap nilai dari data di-escape sebelum masuk ke halaman.

import { fmtChecked, percentOff, savings, usd, verdictLabel, VERDICT_CLASS } from "./format.js";
import { CATEGORIES, STORES } from "./data.js";

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function card(d, rank) {
  const pct = percentOff(d);
  const num = rank ? `<span class="rank">${rank}</span>` : "";
  return `<article class="card ${VERDICT_CLASS[d.verdict]}">
  <div class="card-top"><span class="badge">${pct}% OFF</span><span class="vbadge">${verdictLabel(d)}</span></div>
  <h3>${num}<a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>
  <p class="meta">${esc(d.store)} &middot; ${esc(d.category)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <span class="save">hemat ${usd(savings(d))}</span></p>
  <p class="note">${esc(d.verdictNote)}</p>
  <p class="foot"><a class="buy" href="${esc(d.url)}" rel="noopener" target="_blank">Cek di ${esc(d.store)} &nearr;</a> <span class="checked">dicek ${fmtChecked(d.checked)}</span></p>
</article>`;
}

export function filterBar(state, total) {
  const opt = (list, cur, allLabel) =>
    [`<option value="Semua"${cur === "Semua" ? " selected" : ""}>${allLabel}</option>`]
      .concat(list.map((x) => `<option${x === cur ? " selected" : ""}>${esc(x)}</option>`))
      .join("");
  return `<section class="filters" aria-label="Cari dan saring deal">
  <input id="q" type="search" placeholder="Cari produk, toko, kategori…" value="${esc(state.q || "")}" aria-label="Cari deal">
  <select id="cat" aria-label="Kategori">${opt(CATEGORIES, state.cat || "Semua", "Semua kategori")}</select>
  <select id="store" aria-label="Toko">${opt(STORES, state.store || "Semua", "Semua toko")}</select>
  <select id="minpct" aria-label="Diskon minimal">
    ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${Number(state.minPct || 0) === n ? " selected" : ""}>Diskon ≥ ${n}%</option>`).join("")}
  </select>
  <select id="sort" aria-label="Urutkan">
    <option value="verdict"${state.sort === "verdict" ? " selected" : ""}>Verdict terbaik</option>
    <option value="diskon"${state.sort === "diskon" ? " selected" : ""}>Diskon terbesar</option>
    <option value="harga"${state.sort === "harga" ? " selected" : ""}>Harga terendah</option>
    <option value="hemat"${state.sort === "hemat" ? " selected" : ""}>Hemat $ terbesar</option>
  </select>
  <label class="only"><input id="vonly" type="checkbox"${state.verdictOnly ? " checked" : ""}> Harga terendah saja</label>
</section>
<p class="count" id="count">Menampilkan ${total.shown} dari ${total.all} deal &middot; ${total.lowest} harga terendah 2026</p>`;
}

export function homePage(deals, state, total) {
  const cards = deals.length ? deals.map((d) => card(d)).join("") : `<p class="empty">Tidak ada deal yang cocok. Longgarkan saringannya.</p>`;
  return `<h1>Black Friday 2026: harga jujur, bukan harga sulap.</h1>
<p class="lede">Kami cek sendiri tiap harga pada 27 Nov 2026 dan memberi label jujur: mana yang benar-benar harga terendah 2026, mana yang cuma diskon biasa, dan mana yang harga biasanya patut dicurigai. Urutan default: verdict terbaik dulu.</p>
<section class="kpi" aria-label="Ringkasan">
  <div><b>${total.all}</b><span>deal dicek 27 Nov</span></div>
  <div><b>${total.lowest}</b><span>harga terendah 2026</span></div>
  <div><b>${total.stores}</b><span>toko</span></div>
  <div><b>${total.cats}</b><span>kategori</span></div>
  <div><b>${usd(total.saved)}</b><span>total hemat maks.</span></div>
</section>
${filterBar(state, total)}
<div class="grid">${cards}</div>`;
}

export function detailPage(d, all) {
  const pct = percentOff(d);
  const same = (d.also || []).map(
    (a) => `<tr><td>${esc(a.store)}</td><td>${usd(a.price)}</td><td><a href="${esc(a.url)}" rel="noopener" target="_blank">Cek &nearr;</a></td></tr>`,
  ).join("");
  const compare = same
    ? `<h2>Bandingkan: produk yang sama di toko lain</h2>
<table class="cmp"><thead><tr><th>Toko</th><th>Harga</th><th>Link</th></tr></thead><tbody>
<tr class="best-row"><td>${esc(d.store)} ★ termurah</td><td>${usd(d.price)}</td><td><a href="${esc(d.url)}" rel="noopener" target="_blank">Cek &nearr;</a></td></tr>${same}</tbody></table>`
    : `<h2>Bandingkan</h2><p>Produk ini hari ini hanya kami temukan di ${esc(d.store)} dengan harga ini. Kalau toko lain menawarkannya lebih murah, beri tahu kami lewat halaman Tentang.</p>`;
  const others = all.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  return `<p class="back"><a href="#/">&larr; Semua deal</a> &middot; <a href="#/best">Top 10 harga terendah</a></p>
<article class="detail ${VERDICT_CLASS[d.verdict]}">
  <p><span class="badge big">${pct}% OFF</span> <span class="vbadge big">${verdictLabel(d)}</span></p>
  <h1>${esc(d.title)}</h1>
  <p class="meta">${esc(d.store)} &middot; ${esc(d.category)}</p>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s></p>
  <p class="save-line">Hemat ${usd(savings(d))} (${pct}% dari harga biasa ${usd(d.was)}).</p>
  <h2>Kenapa label ini?</h2>
  <p>${esc(d.verdictNote)}</p>
  ${compare}
  <h2>Sumber &amp; waktu cek</h2>
  <dl class="src"><dt>Dicek</dt><dd>${fmtChecked(d.checked)}</dd><dt>Sumber</dt><dd>${esc(d.source)}</dd></dl>
  <p><a class="buy big" href="${esc(d.url)}" rel="noopener" target="_blank">Cek harga di ${esc(d.store)} &nearr;</a></p>
  <p class="warn">Harga bisa berubah kapan saja — selalu cek harga di halaman toko sebelum bayar.</p>
</article>
${others.length ? `<h2>Deal se-kategori lainnya</h2><div class="grid">${others.map((x) => card(x)).join("")}</div>` : ""}`;
}

export function bestPage(top, total) {
  return `<h1>Top 10 harga terendah 2026</h1>
<p class="lede">Sepuluh deal yang menurut sumbernya benar-benar harga terendah tahun ini — bukan cuma diskon persen besar. Diurutkan dari hemat dolar terbesar.</p>
<p class="count">${top.length} deal dari ${total.all} yang dicek 27 Nov 2026.</p>
<div class="grid top10">${top.map((d, i) => card(d, i + 1)).join("")}</div>`;
}

export function aboutPage(total) {
  return `<h1>Cara kami cek harga</h1>
<p class="lede">HargaJujur dibuat untuk satu hal: membedakan diskon sungguhan dari diskon sulap.</p>
<h2>Metode</h2>
<ol class="method">
<li>Kami baca roundup deals live 27 Nov 2026 (9to5Toys, Yahoo Shopping, Tom's Guide/TechRadar, USA Today, CNN Underscored, Mashable) dan cocokkan harga sale dengan harga biasa yang dikutip sumber yang sama.</li>
<li>Diskon dihitung dari dua harga itu: (1 − sale/biasa) × 100. Kalau hitungannya tidak cocok, dealnya tidak masuk.</li>
<li>Setiap deal diberi satu dari empat label verdict — HARGA TERENDAH 2026, HARGA KUAT, DISKON BIASA, atau CEK DULU — beserta satu kalimat bukti kenapa.</li>
<li>Semua ${total.all} deal dicek pada 27 Nov 2026, 07:10 UTC. Harga Black Friday bergerak per jam; cek lagi di toko sebelum bayar.</li>
</ol>
<h2>Batasan</h2>
<p>Kami tidak menjual apa pun. Link "Cek di toko" membuka pencarian produk di toko itu — harga final adalah yang tampil di checkout toko. Label CEK DULU berarti harga biasanya patut dicurigai (mis. harga list yang jarang dibayar) atau produknya pernah lebih murah.</p>
<h2>Sumber</h2>
<p>9to5Toys, Yahoo Shopping, Tom's Guide, TechRadar, USA Today, CNN Underscored, Mashable, The Kitchn, Best Buy (rilis Black Friday 17 Nov), dan iklan Black Friday Target/Walmart 27 Nov 2026.</p>`;
}

export function missingPage() {
  return `<h1>Tidak ketemu</h1><p>Deal itu tidak ada di daftar kami. <a href="#/">Lihat semua deal</a>.</p>`;
}
