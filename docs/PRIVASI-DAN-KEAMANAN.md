# Privasi dan Keamanan

## Yang sudah diterapkan
| Area | Implementasi |
|---|---|
| Validasi server | Semua input divalidasi di controller (panjang, enum, tanggal tidak boleh masa depan, dll.) |
| CSRF | Middleware CSRF bawaan Laravel (`@csrf`; header `X-CSRF-TOKEN` untuk fetch chat) |
| XSS | Semua output memakai `{{ }}` (di-escape). Chat dirender via `textContent`; tautan musik dibatasi `https`. Ada tes untuk `<script>` di jurnal |
| Autentikasi | Session guard Laravel, password minimal 12 karakter dengan huruf dan angka, hash password, regenerasi sesi saat login, `logout` menginvalidasi sesi; ganti/reset password mencabut sesi lama |
| Verifikasi akun | Akun email/password wajib membuka tautan verifikasi sebelum memakai fitur; login Google memakai status verifikasi dari Google |
| Reset password | Tautan reset dikirim lewat email; URL aplikasi dan layanan email harus dikonfigurasi untuk produksi |
| Otorisasi | Query selalu lewat relasi pengguna → data orang lain 404. Dites di `DataIsolationTest` |
| Rate limiting | Login, registrasi, chat, musik (lihat `ARSITEKTUR.md`) |
| API key | Hanya di `.env`; dikirim lewat header; tidak masuk log; `.env` ada di `.gitignore` dan tidak ada di arsip |
| Enkripsi at-rest | Jurnal, catatan perasaan, judul/isi percakapan terenkripsi dengan `APP_KEY`; sesi dienkripsi |
| Minimisasi data ke AI | Hanya teks percakapan; tanpa nama/email/ID; persetujuan eksplisit sebelum pemakaian |
| Penghapusan | Hapus satu catatan, per kategori, semua data, atau akun (butuh password); FK cascade |
| Playlist musik | Lagu favorit menyimpan metadata dan tautan resmi Spotify/Jamendo di akun pengguna; file musik tidak disalin. Playlist masuk ke ekspor data dan ikut terhapus saat menghapus playlist, semua data, atau akun. |
| Portabilitas | Unduh seluruh data (JSON) di Pengaturan |
| Header | CSP, `X-Content-Type-Options`, `X-Frame-Options: DENY`, HSTS di production, `Referrer-Policy`, `Permissions-Policy`; halaman login `Cache-Control: no-store` |
| Error | Pesan ke pengguna ramah dan tanpa rahasia; log hanya kode status, bukan isi pesan atau key |
| Keselamatan | `CrisisDetector` + instruksi sistem AI → kartu bantuan (112; Healing119 di 119 ekstensi 8; IGD terdekat) |

## Batasan yang harus dipahami
- **Pengelola server memegang `APP_KEY`.** Enkripsi melindungi dari pembacaan langsung isi database, bukan dari orang yang mengendalikan server dan key-nya. Cadangkan `APP_KEY`; jika hilang/diganti, data terenkripsi tidak bisa dibuka.
- **Data tetap dikirim ke Google** saat memakai Teman Curhat (termasuk percakapan sementara). Pada free tier, Google dapat memakai konten untuk meningkatkan produknya.
- **Deteksi krisis berbasis pola kata** dapat meleset. Jangan dianggap sistem keselamatan lengkap; RuangRasa bukan layanan darurat.
- Belum ada: 2FA, audit log, dan prosedur pemulihan akun jika email tidak lagi dapat diakses.
- **Spotify:** hanya kata kunci pencarian yang dikirim server ke Spotify (tanpa identitas). Sampul album dimuat dari server gambar Spotify. Pemutar Embed Spotify baru dimuat setelah kamu menekan "Putar"; setelah itu Spotify dapat memakai cookie/pelacakannya sendiri di dalam pemutar itu.
- Bootstrap dimuat dari CDN jsDelivr, sehingga peramban pengguna berhubungan dengan pihak ketiga itu.
- Untuk produksi: `APP_ENV=production`, `APP_DEBUG=false`, HTTPS, `SESSION_SECURE_COOKIE=true`, cadangan database dan `APP_KEY`, kirim email verifikasi/reset melalui layanan email produksi, dan tinjau kembali ketentuan Gemini/Jamendo.

## Nomor bantuan yang dipakai
- 112 — nomor darurat nasional.
- Healing119 (Kemenkes) — telepon 119 lalu ekstensi 8; situs healing119.id. (Diverifikasi lewat pencarian pada 21 Okt 2026; periksa ulang secara berkala.)
