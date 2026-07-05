# Retail HRIS

Aplikasi Human Resources Integrated System untuk perusahaan retail. Mencakup:

- **Dashboard** — status karyawan (Interview → Onboarding → Active → Cut Off / Resign), bisa difilter per cabang & rentang tanggal.
- **Data Karyawan** — master data karyawan, termasuk export/import Excel & JSON.
- **Payroll** — kalkulasi gaji otomatis (gaji pokok, lembur, PPh %, BPJS %).
- **KPI** — input dan skor KPI per karyawan berdasarkan bobot & target.

Proyek ini dibangun dengan React + Vite + Tailwind, dan saat ini memakai `localStorage`
sebagai penyimpanan sementara (lihat bagian *Roadmap* untuk migrasi ke database/cloud
sungguhan).

## Menjalankan secara lokal

Prasyarat: [Node.js](https://nodejs.org) versi 18 ke atas.

```bash
npm install
npm run dev
```

Buka `http://localhost:5173` di browser.

Untuk build produksi:

```bash
npm run build
npm run preview
```

Hasil build statis ada di folder `dist/` — bisa di-deploy ke layanan hosting statis
apa pun (Vercel, Netlify, Cloudflare Pages, atau server sendiri).

## Struktur folder

```
retail-hris/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx              # entry point React
    ├── App.jsx               # layout + navigasi + wiring data
    ├── index.css             # Tailwind + font global
    ├── lib/
    │   ├── constants.js      # token warna, status, cabang, divisi
    │   ├── storage.js        # lapisan penyimpanan (localStorage → ganti ke API nanti)
    │   ├── exportImport.js   # util export/import Excel & JSON
    │   └── seedData.js       # data contoh untuk demo awal
    └── components/
        ├── ui.jsx            # Card, Badge, Field
        ├── ExportImportBar.jsx
        ├── Dashboard.jsx
        ├── EmployeeData.jsx
        ├── Payroll.jsx
        └── KPI.jsx
```

## Menjadikan ini sebagai repository Git

```bash
cd retail-hris
git init
git add .
git commit -m "Initial commit: Retail HRIS"
git branch -M main
git remote add origin <URL_REPO_ANDA>
git push -u origin main
```

## Data cabang & divisi

Daftar cabang dan divisi masih berupa data contoh di `src/lib/constants.js`
(`BRANCHES`, `DIVISIONS`). Ganti sesuai struktur perusahaan Anda, atau — pada tahap
pengembangan lanjutan — ambil dari database supaya bisa dikelola tanpa mengubah kode.

## Roadmap menuju "website sungguhan"

Versi ini sengaja dibuat tanpa backend supaya bisa langsung dicoba. Untuk penggunaan
produksi multi-user (banyak HR/admin mengakses data yang sama, dari perangkat berbeda),
langkah berikutnya:

1. **Database & API backend**
   Buat backend (mis. Node.js/Express, atau NestJS) dengan database (PostgreSQL/MySQL).
   Ganti isi `src/lib/storage.js` — bentuk `loadKey`/`saveKey` sudah didesain supaya
   komponen lain tidak perlu diubah, cukup arahkan ke endpoint API Anda.

2. **Autentikasi & hak akses**
   Tambahkan login (mis. berbasis role: HR, Finance, Admin cabang) supaya data payroll
   dan KPI tidak bisa diakses sembarang orang.

3. **Integrasi Google Drive (opsional)**
   Google Drive bukan pengganti database aplikasi, tapi bisa dipakai untuk:
   - Backup berkala (export otomatis ke Drive lewat Google Drive API + OAuth di sisi backend).
   - Menyimpan lampiran (CV, dokumen kontrak) memakai Google Drive API dari backend,
     lalu menyimpan link file-nya di database.
   Ini butuh backend karena kredensial OAuth tidak aman jika disimpan di sisi browser.

4. **Deploy**
   Frontend (folder `dist/`) bisa di-hosting di Vercel/Netlify/Cloudflare Pages.
   Backend & database di-hosting terpisah (mis. Railway, Render, VPS, atau cloud
   provider pilihan perusahaan).

5. **Audit trail**
   Untuk data HR (status karyawan, payroll, KPI), pertimbangkan mencatat riwayat
   perubahan (siapa mengubah apa dan kapan) di level backend/database.

## Export & Import data

Setiap tab (Data Karyawan, Payroll, KPI) punya tombol:
- **Export Excel** — mengunduh data saat ini sebagai `.xlsx`.
- **Export JSON** — mengunduh data saat ini sebagai `.json` (cocok untuk backup penuh/migrasi).
- **Import data** — menerima `.xlsx`, `.csv`, atau `.json`. Baris yang diimpor akan
  ditambahkan ke data yang sudah ada (tidak menimpa). Kolom yang dikenali mengikuti
  nama field di kode (mis. `name`/`Nama`, `branch`/`Cabang`, dst.) — sesuaikan header
  file sumber Anda agar cocok, atau edit fungsi `handleImport` di masing-masing
  komponen bila format sumber berbeda.
