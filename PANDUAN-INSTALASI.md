# Panduan Instalasi RuangRasa (Windows + Laragon) untuk Pemula

Ikuti urutan ini dari atas ke bawah. Tanda `>` berarti perintah diketik di **Terminal Laragon**.
Kamu butuh koneksi internet (untuk Composer, tampilan Bootstrap, dan API).

## 1. Mengunduh arsip
Di aplikasi Claude (HP), ketuk kartu file **RuangRasa-Laravel.zip**, lalu unduh. Pindahkan ke laptop lewat kabel USB, Google Drive, atau cara lain yang biasa kamu pakai.

## 2. Mengekstrak proyek
1. Klik kanan `RuangRasa-Laravel.zip` > **Extract All...**
2. Pilih tujuan: `C:\laragon\www\ruangrasa` (pakai huruf kecil agar alamatnya nanti `ruangrasa.test`).
3. Setelah selesai, **di dalam folder `ruangrasa` harus langsung ada** `artisan`, `composer.json`, `app`, `routes`, `resources`. Jika ternyata ada folder `ruangrasa` ganda di dalamnya, pindahkan isinya satu tingkat ke atas.

## 3. Memindahkan folder ke direktori Laragon
Langkah 2 sudah menaruhnya di `C:\laragon\www\ruangrasa`. Jika Laragon kamu di tempat lain, sesuaikan (cek lewat menu Laragon > *Root*).

## 4. Membuka Laragon dan menyalakan Apache + MySQL
1. Buka **Laragon**, klik **Start All**. Pastikan Apache dan MySQL berjalan.
2. Periksa versi PHP: klik kanan ikon Laragon > **PHP** > pilih versi **8.2 atau lebih baru**. Jika belum ada, pilih *Add more...* atau pasang paket Laragon terbaru.
3. Klik tombol **Terminal** di Laragon, lalu cek:
   ```
   > php -v
   > composer -V
   > php -m
   ```
   Pastikan PHP 8.2+, Composer terpasang, dan daftar `php -m` memuat `curl`, `mbstring`, `openssl`, `pdo_mysql`, `fileinfo`, `tokenizer`, `xml`, `ctype`. Untuk menjalankan tes, tambahkan `pdo_sqlite` (di php.ini: menu Laragon > PHP > php.ini, hilangkan tanda `;` di depan `extension=pdo_sqlite`).

## 5. Membuat database melalui phpMyAdmin
1. Buka `http://localhost/phpmyadmin` (jika tidak ada, pakai HeidiSQL lewat tombol **Database** di Laragon; langkahnya sama).
2. Masuk memakai username/password MySQL milikmu. **Jangan mengasumsikan password kosong**; nilainya tergantung instalasi Laragon di laptopmu.
3. Tab **Databases** > nama `ruangrasa` > collation `utf8mb4_unicode_ci` > **Create**.

## 6. Menyalin .env.example menjadi .env
Di Terminal Laragon:
```
> cd C:\laragon\www\ruangrasa
> copy .env.example .env
```
(Agar file `.env` terlihat di Explorer, aktifkan *View > Show > File name extensions* dan *Hidden items*.)

## 7. Mengatur DB_DATABASE, DB_USERNAME, DB_PASSWORD
Buka `.env` dengan Notepad/VS Code, lalu sesuaikan:
```
DB_DATABASE=ruangrasa
DB_USERNAME=root
DB_PASSWORD=isi_sesuai_password_MySQL_di_laptopmu
```
Jika MySQL-mu memang tanpa password, biarkan `DB_PASSWORD=` kosong. Jika port MySQL bukan 3306, ubah `DB_PORT`.

## 8. Mengatur APP_URL
- Dengan Laragon Auto Virtual Host: `APP_URL=http://ruangrasa.test` (sudah bawaan).
- Jika alamat itu tidak jalan, pakai server bawaan Laravel: `APP_URL=http://127.0.0.1:8000` lalu jalankan `> php artisan serve` (biarkan jendelanya terbuka).

## Notifikasi pengingat ke ponsel
Notifikasi push perlu situs HTTPS yang bisa diakses dari ponsel (localhost hanya untuk uji di perangkat yang sama). Setelah deploy:
1. VAPID keys diturunkan secara stabil dari `APP_KEY`, jadi tidak perlu memasukkan secret baru ke panel hosting. Jaga `APP_KEY` agar tidak berubah setelah perangkat berlangganan. Jika ingin memakai pasangan sendiri, jalankan `php artisan ruangrasa:generate-vapid-keys` satu kali dan simpan kedua key ke `.env` server.
2. Jalankan `php artisan migrate --force` setelah deploy dan `php artisan config:cache`.
3. Pastikan scheduler Laravel berjalan setiap menit (`php artisan schedule:run` lewat cron/task scheduler). Pengingat akan diperiksa setiap hari pukul 19.00 sesuai `APP_TIMEZONE`.
4. Pengguna membuka Pengaturan, memilih pengingat, lalu mengaktifkan notifikasi pada setiap perangkat. Browser dan sistem operasi harus mengizinkan notifikasi.

## Pemutaran penuh Spotify
1. Di Spotify Developer Dashboard, tambahkan Redirect URI yang ditampilkan di panel Musik RuangRasa (default: `APP_URL/spotify/callback`). Nilainya harus sama persis dengan `SPOTIFY_REDIRECT_URI`.
2. Pastikan `SPOTIFY_CLIENT_ID` tersedia. Pengguna membuka Musik, memilih Spotify, lalu menekan **Hubungkan Spotify** dan menyetujui izin `streaming`.
3. Akun Spotify tiap pendengar harus Premium aktif. Web Playback SDK memutar lagu penuh di browser desktop dan mobile; akun yang tidak Premium hanya dapat memakai Embed/preview sesuai dukungan Spotify.

## 9. Memasang dependensi Composer
```
> composer install
```
Tunggu sampai selesai (beberapa menit). Jika muncul pesan versi PHP tidak memenuhi syarat, kembali ke langkah 4.2.

## 10. Menghasilkan APP_KEY
```
> php artisan key:generate
```
**Penting:** `APP_KEY` juga dipakai untuk mengenkripsi jurnal dan percakapan. **Simpan cadangan nilainya** (di `.env`) di tempat aman. Jika key hilang atau diganti, data lama tidak bisa dibaca lagi.

## 11. Memasukkan API key Gemini dan Jamendo
Kamu membuat key sendiri; **jangan kirim key ke siapa pun, termasuk ke chat Claude**.
- **Gemini:** buka https://aistudio.google.com/apikey, buat key, tempel di `.env`:
  `GEMINI_API_KEY=...`. Model bawaan `gemini-3.8-flash`. Cek di AI Studio apakah model dan kuota gratisnya tersedia untuk akun/wilayahmu; jika tidak, ganti `GEMINI_MODEL` (contoh lain: `gemini-3.5-flash-lite`).
- **Jamendo:** daftar di https://devportal.jamendo.com, buat aplikasi, salin **Client ID**:
  `JAMENDO_CLIENT_ID=...`. Gratis hanya untuk penggunaan **non-komersial**.
- **Spotify (opsional, untuk lagu Indonesia dan Inggris):** buka https://developer.spotify.com/dashboard > **Create app**. Isi nama (`RuangRasa`) dan deskripsi, centang **Web API**, dan isi **Redirect URI** dengan `http://127.0.0.1:8000/callback` (formulir mewajibkannya; RuangRasa tidak memakainya). Setelah jadi, buka **Settings**, salin **Client ID** dan klik **View client secret**, lalu isi:
  `SPOTIFY_CLIENT_ID=...` dan `SPOTIFY_CLIENT_SECRET=...`. Client Secret itu rahasia; jangan dibagikan.
  **Syarat dari Spotify (per Feb 2026):** pemilik akun developer harus **berlangganan Spotify Premium** untuk aplikasi mode pengembangan. Jika tidak, Spotify tidak bisa dipakai, tetapi RuangRasa tetap berjalan dengan Jamendo.
Setelah mengubah `.env`:
```
> php artisan config:clear
```
Untuk pengembangan lokal, `MAIL_MAILER=log` menulis isi email ke `storage/logs/laravel.log` dan tidak mengirim email sungguhan. Untuk mencoba verifikasi akun/reset password sungguhan, atur SMTP lokal atau layanan email yang kamu gunakan. Saat hosting, gunakan layanan email produksi dan jangan masukkan kata sandi/API key ke Git.
Uji koneksi (opsional tapi disarankan):
```
> php artisan ruangrasa:cek-ai
> php artisan ruangrasa:cek-musik
> php artisan ruangrasa:cek-spotify
```
Jika key belum diisi, RuangRasa tetap berjalan dan menampilkan pemberitahuan "belum dikonfigurasi", tanpa jawaban/lagu palsu.

## 12. Menjalankan migration
```
> php artisan migrate
```
Jawab `yes` jika ditanya. Ini membuat semua tabel di database `ruangrasa`.

## 13. Menjalankan tes
```
> php artisan test
```
Tes memakai database SQLite di memori, jadi **tidak menyentuh** database MySQL-mu. Hasil harus hijau semua. Jika ada yang gagal, simpan pesan error-nya (lihat `docs/PENGUJIAN.md`).

## 14. Membuka website di browser
- Buka `http://ruangrasa.test` (jika baru menaruh folder, klik **Reload** atau *Stop All* lalu *Start All* di Laragon).
- Atau, jika memakai `php artisan serve`: `http://127.0.0.1:8000`.
Daftar akun baru, lalu coba Check-in, Jurnal, Kalender, Musik, dan Curhat.
(Data contoh opsional untuk lokal: `> php artisan db:seed --class=DemoSeeder`; password acak ditampilkan sekali di layar.)

## 15. Memeriksa error jika website tidak berjalan
| Gejala | Penyebab umum dan solusi |
|---|---|
| Halaman putih / "500" | Buka `storage\logs\laravel.log`, lihat baris error paling bawah. Pastikan `APP_DEBUG=true` saat belajar. |
| "No application encryption key" | Jalankan `php artisan key:generate`, lalu `php artisan config:clear`. |
| `SQLSTATE[HY000] [1045] Access denied` | `DB_USERNAME`/`DB_PASSWORD` di `.env` salah. |
| `SQLSTATE[HY000] [1049] Unknown database` | Database `ruangrasa` belum dibuat (langkah 5) atau namanya beda dengan `DB_DATABASE`. |
| `could not find driver` | Aktifkan `pdo_mysql` (atau `pdo_sqlite` untuk tes) di php.ini, lalu restart Apache. |
| Composer bilang versi PHP tidak cocok | Ganti PHP Laragon ke 8.2+ (langkah 4.2). |
| `ruangrasa.test` tidak terbuka | Reload Apache di Laragon, atau gunakan `php artisan serve`. |
| "cURL error 60: SSL certificate problem" | Atur `curl.cainfo` di php.ini ke file `cacert.pem` (Laragon biasanya menyediakannya di `C:\laragon\etc\ssl\cacert.pem`), lalu restart Apache. |
| Tampilan berantakan tanpa warna | Bootstrap dimuat dari internet (jsDelivr). Periksa koneksi. |
| "419 Page Expired" | Muat ulang halaman; pastikan `APP_URL` sesuai alamat yang kamu buka. |
| Teman Curhat bilang belum dikonfigurasi | `GEMINI_API_KEY` kosong. Isi, lalu `php artisan config:clear`. |
| Spotify: "menolak akses pencarian" (403) | Pemilik akun developer belum Premium, atau Spotify membatasi endpoint untuk app mode pengembangan. Pakai sumber Jamendo. |
| Spotify: "menolak Client ID/Secret" | Salah salin Client ID/Secret (cek spasi di ujung). Jalankan `php artisan config:clear`. |
| Berubah `.env` tapi tidak berefek | Jalankan `php artisan config:clear`. Jangan pakai `config:cache` saat pengembangan. |

Catatan keamanan: jangan membagikan file `.env`, dan jika memasang di server publik gunakan `APP_ENV=production`, `APP_DEBUG=false`, HTTPS, cookie sesi aman, database persisten dengan backup, serta layanan email produksi. Pastikan tautan verifikasi dan reset memakai `APP_URL` HTTPS milik situs, bukan alamat lokal.
