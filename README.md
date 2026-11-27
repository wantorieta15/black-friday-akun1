# HargaJujur — Black Friday Deal Finder 2026

Situs pencari deal Black Friday: 32 deal dicek sendiri pada 27 Nov 2026, masing-masing
dengan toko, harga sale, harga biasa, diskon, link ke toko, waktu cek, sumber, dan
label verdict jujur (HARGA TERENDAH 2026 / HARGA KUAT / DISKON BIASA / CEK DULU).

Entri untuk kompetisi Make Fun `black-friday-deal-finder-01` (Akun 1).

## Jalankan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

## Bangun output penyerahan

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Struktur

- `app/index.html` — halaman + navigasi
- `app/style.css` — tampilan (hijau gelap + krem + amber)
- `app/data.js` — 32 deal terverifikasi 27 Nov 2026
- `app/format.js` — format USD, % diskon, label verdict
- `app/filters.js` — saring + urutkan deal
- `app/views.js` — render kartu, detail, Top 10, Tentang
- `app/main.js` — router hash + interaksi
- `main.ts` — program penyerahan (stdlib Node saja)
- `screenshots/` — 4 screenshot asli dari situs ini
- `vendor/makefun-frontend.ts` — pustaka dossier dari kit (tidak diubah)
