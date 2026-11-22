# RuangRasa

> Dengarkan dirimu, satu hari demi satu hari.

RuangRasa adalah website pendamping refleksi emosi berbahasa Indonesia dengan dua fitur utama:

1. **Teman Curhat** — bercerita kepada AI (Google Gemini) dan mendapat respons empatik; rekomendasi musik dari **Spotify** (lagu Indonesia dan Inggris, pemutar Embed resmi) atau **Jamendo** (musik Creative Commons).
2. **Perjalanan Perasaan** — check-in suasana hati (7 pilihan + intensitas opsional), jurnal harian, kalender, grafik 30 hari, ringkasan refleksi mingguan yang hanya merangkum data nyata.

Bukan pengganti psikolog, psikiater, atau tenaga kesehatan. Tidak mendiagnosis.

## Teknologi
Laravel 12 (PHP 8.2+), MySQL (InnoDB, utf8mb4), Blade, Bootstrap 5.3 (CDN), JavaScript secukupnya (tanpa React/Vue). AI dan musik dipanggil dari backend Laravel.

## Mulai cepat
Ikuti **[PANDUAN-INSTALASI.md](PANDUAN-INSTALASI.md)** (langkah demi langkah untuk Windows + Laragon).
Ringkasnya: `copy .env.example .env` → atur database → `composer install` → `php artisan key:generate` → isi `GEMINI_API_KEY` dan `JAMENDO_CLIENT_ID` → `php artisan migrate` → buka `http://ruangrasa.test`.

## Dokumentasi
| Berkas | Isi |
|---|---|
| [PROGRESS.md](PROGRESS.md) | Status pekerjaan, hal yang belum diverifikasi, langkah lanjutan |
| [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md) | Struktur kode dan alur |
| [docs/DATABASE.md](docs/DATABASE.md) | Skema tabel, relasi, indeks |
| [docs/API-INTEGRATION.md](docs/API-INTEGRATION.md) | Gemini, Jamendo, alternatif YouTube |
| [docs/PRIVASI-DAN-KEAMANAN.md](docs/PRIVASI-DAN-KEAMANAN.md) | Kontrol privasi/keamanan dan batasannya |
| [docs/PENGUJIAN.md](docs/PENGUJIAN.md) | Tes otomatis dan daftar uji manual |
| [docs/RILIS-DEMO-GRATIS.md](docs/RILIS-DEMO-GRATIS.md) | Menyiapkan demo publik di Render + Supabase + Resend |

## Perintah berguna
```
php artisan ruangrasa:cek-ai       # uji koneksi Gemini
php artisan ruangrasa:cek-musik    # uji koneksi Jamendo
php artisan ruangrasa:cek-spotify  # uji koneksi Spotify
php artisan test                   # tes otomatis (SQLite memori)
php artisan db:seed --class=DemoSeeder   # data contoh LOKAL (password acak)
```

## Catatan lisensi dan penggunaan
- **Jamendo API gratis hanya untuk penggunaan non-komersial.** Penggunaan komersial (termasuk iklan) memerlukan lisensi dari Jamendo. Lagu dimiliki artisnya (lisensi Creative Commons sesuai tautan per lagu).
- **Spotify (mode pengembangan):** pemilik akun developer harus Spotify Premium; hanya untuk proyek non-komersial skala kecil. Pemutaran lewat Embed resmi Spotify.
- Pesan Teman Curhat dikirim ke provider eksternal yang ditampilkan sebelum persetujuan; saat provider utama gagal, provider cadangan yang ditampilkan dapat menerima pesan yang sama. Lihat `docs/PRIVASI-DAN-KEAMANAN.md`.
