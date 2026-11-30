<div align="center">
  <img src="img/logo-poniva-sm.png" alt="Logo PONIVA" width="120" height="120">
  <h1>PONIVA · Kota Pontianak</h1>
  <p>
    <strong>Pontianak Interactive Visualization.</strong><br>
    Portal visualisasi data kependudukan dan batas wilayah 6 kecamatan serta 29 kelurahan<br>
    Kota Pontianak dalam kerangka Statistik Sektoral Diskominfo Kota Pontianak.
  </p>

  <p>
    <a href="https://satudata.pontianak.go.id/"><img src="https://img.shields.io/badge/SATU%20DATA-PONTIANAK.GO.ID-10b981?style=for-the-badge" alt="Satu Data Pontianak"></a>
    <a href="https://diskominfo.pontianak.go.id/"><img src="https://img.shields.io/badge/DISKOMINFO-KOTA%20PONTIANAK-1e293b?style=for-the-badge" alt="Diskominfo Kota Pontianak"></a>
    <a href="https://github.com/luciaans"><img src="https://img.shields.io/badge/GITHUB-%40LUCIAANS-111827?style=for-the-badge&logo=github&logoColor=white" alt="GitHub @luciaans"></a>
  </p>

  <p>
    <a href="https://developer.mozilla.org/en-US/docs/Web/HTML"><img src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white" alt="HTML5"></a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/CSS"><img src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white" alt="CSS3"></a>
    <a href="https://developer.mozilla.org/en-US/docs/Web/JavaScript"><img src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript"></a>
    <a href="https://leafletjs.com/"><img src="https://img.shields.io/badge/Leaflet-1.9.4-199900?logo=leaflet&logoColor=white" alt="Leaflet"></a>
    <a href="https://www.chartjs.org/"><img src="https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white" alt="Chart.js"></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-3b82f6" alt="License MIT"></a>
  </p>
</div>

---

## Fitur Utama

| Halaman | Fungsi Utama |
|---|---|
| **Beranda (`index.html`)** | Ringkasan wilayah Kota Pontianak (penduduk, kecamatan, kelurahan, RW/RT) dan tautan langsung ke peta per kecamatan (`?kecamatan=`) |
| **Dashboard (`dashboard.html`)** | Grafik batang jumlah RT berlabel nilai, grafik batang horizontal proporsi penduduk, dan tabel rincian kecamatan dengan baris total |
| **Peta Interaktif (`peta.html`)** | Peta choropleth batas 29 kelurahan (`data/6171.geojson` lokal), klaster marker RT per kelurahan, sinkronisasi URL `?kecamatan=`, status error/retry, dan panel lipat berita terkini opsional |
| **Aksesibilitas & Responsif** | Navigasi keyboard penuh (`skip-link`, `:focus-visible`, `<button aria-pressed>`), dukungan `prefers-reduced-motion`, kontrol filter cepat di layar seluler/tablet, dan tanpa build step |

---

## Ringkasan Data Kependudukan

Seluruh angka kecamatan dan total kota pada aplikasi dihitung otomatis dari rincian 29 kelurahan di [js/data.js](js/data.js).

- **Penduduk:** Disdukcapil Kota Pontianak — Semester I Tahun 2026 ([Satu Data Kota Pontianak](https://ckan.pontianak.go.id/))
- **RW & RT:** Sekretariat Daerah & Kecamatan Kota Pontianak — Tahun 2025

| Kecamatan | Kelurahan | Penduduk (Jiwa) | RW | RT |
|---|---:|---:|---:|---:|
| Pontianak Barat | 4 | 154.284 | 105 | 561 |
| Pontianak Utara | 4 | 152.593 | 135 | 573 |
| Pontianak Kota | 5 | 131.364 | 121 | 520 |
| Pontianak Timur | 7 | 113.082 | 86 | 421 |
| Pontianak Selatan | 5 | 94.608 | 92 | 413 |
| Pontianak Tenggara | 4 | 50.729 | 47 | 190 |
| **Total Kota Pontianak** | **29** | **696.660** | **586** | **2.678** |

---

## Arsitektur & Struktur Proyek

Tanpa bundler atau framework JS; cukup CSS terpadu dan modul Vanilla JS standar agar ringan dan langsung siap di-deploy ke hosting statis mana pun.

```text
poniva/
├── data/
│   └── 6171.geojson          # Batas administratif 29 kelurahan Kota Pontianak (lokal)
├── img/
│   ├── kota-pontianak3.jpg   # Foto udara Bundaran Digulis
│   ├── logo-diskominfo.png   # Lambang Kota Pontianak
│   ├── logo-poniva.png       # Logo PONIVA resolusi asli
│   └── logo-poniva-sm.png    # Logo PONIVA terkompresi untuk navbar & favicon
├── js/
│   ├── data.js               # Single source of truth 6 kecamatan & 29 kelurahan
│   ├── shell.js              # Kontrol menu navigasi seluler & aksesibilitas Escape
│   └── dashboard.js          # Grafik Chart.js & tabel rincian kecamatan
├── scripts/
│   └── check.mjs             # Uji konsistensi data, GeoJSON parity, dan higienitas HTML
├── index.html                # Halaman Beranda
├── dashboard.html            # Halaman Dashboard Statistik
├── peta.html                 # Halaman Peta Interaktif
├── LICENSE                   # Lisensi MIT
├── script.js                 # Logika peta Leaflet, klaster marker, dan widget berita
├── style.css                 # Stylesheet terpadu semua halaman
└── README.md
```

---

## Menjalankan Secara Lokal

> **Catatan:** Jangan membuka `peta.html` langsung lewat `file://` karena browser memblokir `fetch('data/6171.geojson')` lintas protokol. Jalankan melalui server HTTP lokal.

Pilih salah satu perintah di direktori proyek:

```bash
# Opsi 1: Python
python -m http.server 8000

# Opsi 2: Node.js
npx --yes serve -l 8000 .

# Opsi 3: PHP
php -S localhost:8000
```

Buka di browser:

```text
http://localhost:8000/index.html
```

---

## Verifikasi

Jalankan skrip pengecekan bawaan (membutuhkan Node.js, tanpa dependensi eksternal) untuk memverifikasi penjumlahan 29 kelurahan, kesesuaian `data/6171.geojson`, serta kebersihan tautan dan aset HTML:

```bash
node scripts/check.mjs
```

---

## Sumber Data & Atribusi

- **Data Penduduk per Kelurahan:** [Dinas Kependudukan dan Pencatatan Sipil Kota Pontianak](https://ckan.pontianak.go.id/) (Semester I Tahun 2026)
- **Data RW & RT:** Sekretariat Daerah & Kecamatan se-Kota Pontianak (Tahun 2025)
- **Batas Wilayah (`data/6171.geojson`):** Batas administratif kelurahan Kota Pontianak (HDX / BPS)
- **Peta Dasar & Library:** OpenStreetMap, Leaflet v1.9.4, Leaflet.markercluster v1.4.1, Chart.js
- **Berita Opsional:** AntaraNews RSS via `rss2json` (dimuat hanya saat panel berita dibuka)

---

## Deployment

Proyek siap diunggah langsung ke **GitHub Pages**, **Netlify/Vercel** (static root), atau web server standar:

**Nginx:**
```nginx
server {
    listen 80;
    server_name poniva.example.com;
    root /var/www/html/poniva;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

**Apache:**
```apache
<Directory /var/www/html/poniva>
    Options -Indexes +FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

---

## Kontak & Link Terkait

**Dinas Komunikasi dan Informatika Kota Pontianak**
- Website: https://diskominfo.pontianak.go.id
- Email: diskominfo@pontianak.go.id
- Telepon: (0561) 8181771
- Alamat: Jl. Rahadi Usman No.3, Pontianak, Kalimantan Barat 78111

Tautan resmi:
- [Portal Resmi Pemkot Pontianak](https://pontianak.go.id/)
- [Satu Data Kota Pontianak](https://satudata.pontianak.go.id/)
- [CKAN Open Data Pontianak](https://ckan.pontianak.go.id/)
- [Satu Data Indonesia](https://data.go.id/)

## Lisensi

Proyek ini dirilis di bawah lisensi [MIT License](LICENSE).

---

© 2026 Dinas Komunikasi dan Informatika Kota Pontianak · Dikembangkan oleh **Kiki Al Qadrie** ([lucians](https://github.com/luciaans))
