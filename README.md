# Rekap Accurate

Sistem rekap data stok komponen dari export **Accurate Desktop** — upload file XLS per kategori, proses otomatis, tampilkan laporan summary, dan ekspor ke PDF/Excel.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Backend | Laravel 13, PHP 8.3+ |
| Frontend | React 19 + TypeScript + Vite 8 |
| Routing (SPA) | Inertia.js v3 |
| Auth | Laravel Sanctum + Fortify |
| Database | MySQL |
| Excel Parser | `maatwebsite/excel` + PhpSpreadsheet |
| PDF Export | `barryvdh/laravel-dompdf` |
| UI Components | Tailwind CSS v4 + Radix UI + shadcn/ui |
| Table | TanStack Table v8 |

---

## Fitur

- **Upload & Parse XLS** — Upload file export Accurate Desktop per kategori dan periode; sistem parse otomatis kolom nama barang, kode/ref, qty, dan total nilai.
- **Rekap Stok** — Tampilan agregat total nilai per kategori berdasarkan periode bulan/tahun dengan export Excel multi-sheet.
- **Summary per Upload** — Detail item per kategori lengkap dengan nilai satuan, total nilai, dan export ke PDF & Excel.
- **Stock Opname (SO)** — Upload XLS untuk cetak lembar SO dengan kolom fisik kosong siap isi manual; export PDF & Excel.
- **History Upload & SO** — Riwayat semua upload dengan filter kategori, tombol lihat detail, dan hapus.
- **Kelola Kategori** — Tambah/hapus kategori yang dipakai untuk klasifikasi upload.

---

## Struktur Database

```
categories          — daftar kategori (ABB, Schneider, dsb.)
uploads             — riwayat upload file XLS rekap stok
summary_items       — hasil parse per baris item dari uploads
so_uploads          — riwayat upload file XLS stock opname
so_items            — baris item hasil parse dari so_uploads
users               — akun pengguna
```

---

## Format File XLS (Accurate Desktop Export)

File XLS dari Accurate Desktop menggunakan format Excel 97-2003 (`.xls`) dengan struktur kolom:

| Kolom (0-index) | Isi |
|---|---|
| 2 | Kode item / kode ref |
| 7 | Nama barang |
| 11 | Quantity |
| 15 | Total cost value |

Format angka: **English** (koma = ribuan, titik = desimal). Contoh: `4,856,876.64`.

Parser otomatis melewati baris header, footer, page-break, dan subtotal yang dihasilkan Accurate Desktop.

---

## Instalasi

### Prasyarat

- PHP 8.3+, extension `zip` aktif
- Composer
- Node.js 20+
- MySQL

### Langkah

```bash
# Clone & install dependencies
git clone <repo-url>
cd rekap-accurate
composer install
npm install

# Konfigurasi environment
cp .env.example .env
php artisan key:generate
```

Edit `.env`:
```env
DB_DATABASE=rekap_accurate
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=file
FILESYSTEM_DISK=local
```

```bash
# Migrasi database & seed user awal
php artisan migrate
php artisan db:seed

# Build frontend
npm run build

# Jalankan server (development)
php artisan serve
npm run dev
```

### Akun Default (Seeder)

```
Email    : admin@test.com
Password : password
```

---

## Flow Penggunaan

### 1. Rekap Stok

```
Login
  └── Rekap Stok (/)
        └── Filter periode (bulan/tahun)
              └── Lihat total nilai per kategori
                    └── Export Excel (semua kategori, 1 sheet per kategori)

Upload File (/upload)
  ├── Pilih kategori
  ├── Pilih tanggal periode (manual)
  ├── Upload file .xls dari Accurate Desktop
  └── Redirect ke Summary

Summary (/summary/:id)
  ├── Tabel: NO | NAMA BARANG | KODE/REF | QTY | NILAI SATUAN | TOTAL NILAI
  ├── Export PDF (laporan formal A4 landscape)
  └── Export Excel (dengan styling)

History Upload (/history)
  ├── Filter per kategori
  ├── Lihat detail → Summary
  └── Hapus upload (beserta summary items)
```

### 2. Stock Opname

```
Stock Opname (/so)
  ├── Pilih kategori (dari daftar kategori)
  ├── Pilih tanggal periode
  ├── Upload file .xls dari Accurate Desktop
  └── Redirect ke Hasil SO

Hasil SO (/so/:id)
  ├── Tabel: NO | NAMA BARANG | TYPE | QTY | FISIK (kosong)
  ├── Export PDF (lembar SO portrait A4, siap cetak & isi manual)
  └── Export Excel (dengan kolom FISIK kosong berwarna kuning)

History SO (/so/history)
  ├── Filter per kategori
  ├── Lihat hasil → Hasil SO
  └── Hapus SO
```

### 3. Kelola Kategori

```
Kategori (/categories)
  ├── Tambah kategori baru (nama → otomatis generate slug)
  └── Hapus kategori
```

---

## Struktur Direktori Penting

```
app/
├── Http/Controllers/
│   ├── RekapController.php         — halaman rekap & export Excel rekap
│   ├── UploadPageController.php    — upload file rekap
│   ├── SummaryPageController.php   — detail summary & export
│   ├── HistoryPageController.php   — history upload
│   ├── SoController.php            — seluruh flow stock opname
│   └── CategoryPageController.php  — kelola kategori
├── Services/
│   └── AccurateExcelParser.php     — parser file XLS Accurate Desktop
├── Exports/
│   ├── SummaryExport.php           — Excel export summary
│   ├── RekapExport.php             — Excel export rekap (multi-sheet)
│   └── SoExport.php                — Excel export stock opname
└── Models/
    ├── Upload.php / SummaryItem.php
    └── SoUpload.php / SoItem.php

resources/
├── js/pages/
│   ├── rekap.tsx                   — halaman rekap stok
│   ├── upload.tsx                  — form upload
│   ├── summary.tsx                 — detail summary
│   ├── history.tsx                 — history upload
│   ├── so-upload.tsx               — form upload SO
│   ├── so-result.tsx               — hasil SO
│   ├── so-history.tsx              — history SO
│   └── categories.tsx              — kelola kategori
└── views/pdf/
    ├── summary.blade.php           — template PDF summary
    └── so.blade.php                — template PDF stock opname

routes/web.php                      — semua route aplikasi
```

---

## Export Format

### PDF Summary
Portrait/Landscape A4. Header: nama perusahaan, kategori, periode. Tabel: NO | NAMA BARANG | KODE/REF | QTY | NILAI SATUAN | TOTAL NILAI. Footer row total.

### PDF Stock Opname
Portrait A4. Header: nama perusahaan, kategori, periode. Tabel: NO | NAMA BARANG | TYPE | QTY | FISIK (kolom kuning kosong untuk isi manual).

### Excel Rekap
Multi-sheet `.xlsx`, satu sheet per kategori upload pada periode yang dipilih. Header rows dengan styling, footer total, format akuntansi untuk kolom nilai.

---

## Notes

- Satu kategori bisa punya banyak upload (tidak overwrite) — history tetap tersimpan.
- Duplikat kode item **tidak di-merge** — ditampilkan sebagai baris terpisah sesuai data asli.
- `nilai_satuan` NULL jika `qty = 0` atau `total_nilai = 0` — ditampilkan sebagai `-` di frontend.
- `SESSION_DRIVER=file` diperlukan (bukan `cookie`) karena data session bisa melebihi batas 4KB cookie.
- Extension PHP `zip` harus aktif untuk fitur export Excel.
