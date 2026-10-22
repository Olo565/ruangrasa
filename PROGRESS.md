# PROGRESS — RuangRasa

Terakhir diperbarui: 22 Oktober 2026.

## Persiapan demo publik
- Ditambahkan verifikasi email wajib, penolakan domain email tanpa DNS, mailer Resend via HTTPS, dan konfigurasi Docker/Render + PostgreSQL eksternal.
- Disiapkan panduan demo gratis di `docs/RILIS-DEMO-GRATIS.md`.
- **Belum dirilis:** repo GitHub, Supabase, Resend/domain pengirim, URL publik, OAuth callback, environment secrets, migration PostgreSQL, dan uji end-to-end masih perlu disiapkan.
- Folder kerja ini belum memiliki repo Git dan Docker CLI tidak tersedia di laptop ini, jadi image hosting belum bisa dibangun lokal atau dikirim ke provider dari sini.
- Tes suite dijalankan setelah perubahan; hasil terbaru 85 tes dan 566 assertions lulus.

## Verifikasi terbaru
- 22 Oktober 2026: `php artisan test` lulus (85 tes, 566 assertions); database yang diuji SQLite in-memory.
- 22 Oktober 2026: `node --check public/js/app.js` lulus.
- Perilaku musik saat navigasi ant halaman belum diperiksa manual di browser; pemutaran Spotify tetap bergantung pada iframe dan kebijakan browser.

## Status jujur
Catatan ini disesuaikan dengan berkas yang ada sekarang. `vendor/`, `composer.lock`, dan `.env` ditemukan di folder proyek. Tes otomatis telah lulus pada 22 Oktober 2026; migration PostgreSQL, pengiriman Resend nyata, tampilan di hosting, dan perilaku musik masih perlu diperiksa sebelum URL publik dibagikan.

- ❓ Status `composer install` tidak diketahui; folder `vendor/` dan `composer.lock` tersedia.
- ✅ `php artisan test` lulus: 80 tes, 546 assertions pada SQLite in-memory (22 Oktober 2026).
- ❓ Belum ada pemeriksaan manual di browser untuk tampilan dan perilaku musik saat navigasi.
- ✅ Pemeriksaan statis buatan sendiri sebelumnya dicatat mencakup keseimbangan kurung/kurawal PHP, pasangan direktif Blade, kecocokan nama route dan view, serta kecocokan `use` dengan file. Ini **bukan** pengganti `php -l` dan tes sungguhan.
- ✅ Dokumentasi Gemini dan Jamendo diperiksa langsung pada 21 Okt 2026 (lihat `docs/API-INTEGRATION.md`).

Sebelum menyimpulkan proyek siap dipakai, periksa alur utama di browser Laragon. Jika muncul error, simpan pesan dari `storage/logs/laravel.log`.

## Perbaikan setelah uji pertama oleh pengguna
- Ikon suasana "Lelah" kosong karena nama ikon `bi-battery-low` tidak ada di Bootstrap Icons. Diganti `bi-battery-half`; CSS kotak suasana dibuat seragam; ditambah `tests/Unit/MoodTest.php` (daftar ikon terverifikasi).

## Fitur yang sudah dibuat
- [x] Landing page, registrasi, login, logout (throttle login/registrasi)
- [~] Lupa password: route, controller, form, dan tabel token tersedia; pengiriman email perlu SMTP lokal atau mailer HTTPS `resend_http` produksi dan alur baru perlu diuji.
- [~] Verifikasi email: wajib untuk akun email/password; perlu diuji end-to-end dengan email sender terverifikasi.
- [~] Login/registrasi Google: route, controller OAuth, konfigurasi `.env`, serta kolom `google_id` sudah ada; perlu konfigurasi kredensial dan redirect URI, lalu uji alur di Google Cloud.
- [x] Dashboard (check-in cepat, 7 hari terakhir, refleksi mingguan, jurnal terbaru)
- [x] Teman Curhat: kirim pesan, indikator mengetik, penanganan gagal API, percakapan baru, hapus, mode **disimpan** vs **sementara**, persetujuan pemrosesan AI eksternal, deteksi kata krisis + kartu bantuan, batas panjang dan batas request
- [x] Integrasi Gemini (`GeminiService`), key kosong → pemberitahuan (tanpa balasan palsu)
- [x] Integrasi Spotify (`SpotifyService`): pencarian lagu Indonesia/Inggris + kotak cari bebas, pemutar Embed resmi dimuat saat diklik; `ruangrasa:cek-spotify`
- [x] Integrasi Jamendo (`JamendoService`), key kosong → status jelas (tanpa lagu palsu), preferensi genre/instrumental, tautan YouTube/Jamendo resmi
- [x] Playlist lagu pribadi untuk menyimpan metadata Spotify/Jamendo; data tersimpan per akun dan tidak menyimpan berkas audio
- [x] Pemutar Jamendo mencoba melanjutkan lagu berikutnya saat tab kembali aktif jika browser sempat menunda autoplay
- [x] Check-in 7 suasana hati + intensitas opsional + catatan; ubah/hapus
- [x] Jurnal (CRUD, filter perasaan), kalender bulanan, grafik 30 hari (SVG), sebaran perasaan
- [x] Riwayat pribadi (perasaan, jurnal, percakapan), filter tanggal
- [x] Pengaturan privasi, ganti nama/password, unduh data (JSON), hapus per kategori, hapus akun
- [x] Halaman bantuan dan kebijakan privasi, halaman error berbahasa Indonesia
- [x] Enkripsi di level aplikasi untuk jurnal, catatan perasaan, judul/isi percakapan
- [x] Migrations, models, factories, seeder demo terpisah (password acak, hanya di `local`)
- [x] Tes otomatis (lihat `docs/PENGUJIAN.md`)
- [x] Dokumentasi

## Batasan dan hal yang belum ada
- Spotify: butuh pemilik developer **Premium**; **belum terbukti** bahwa pencarian Client Credentials diizinkan untuk akunmu (jalankan `ruangrasa:cek-spotify`). Pencocokan bahasa/suasana berdasarkan kata di judul, jadi hanya perkiraan.
- Pemulihan password sudah memiliki implementasi dasar, tetapi pengiriman email dan alur reset belum diverifikasi. Atur SMTP untuk mengirim tautan ke email sungguhan.
- Verifikasi email wajib untuk akun yang mendaftar dengan email/password belum diterapkan. OAuth Google memeriksa email terverifikasi dari Google.
- Login Google belum diverifikasi; membutuhkan kredensial OAuth dan redirect URI yang cocok dengan konfigurasi Google Cloud.
- CSP (Content-Security-Policy) belum dipasang; hanya header keamanan dasar.
- Bootstrap dan Bootstrap Icons dimuat dari CDN jsDelivr (butuh internet). Untuk offline, unduh dan taruh di `public/vendor`.
- YouTube Embedded Player **tidak** diimplementasikan (butuh ID video nyata dari pengguna); hanya tautan pencarian resmi.
- Deteksi krisis berbasis pola kata: bisa meleset. AI juga diinstruksikan, tetapi tidak ada jaminan.
- Ringkasan refleksi mingguan deterministik (bukan ditulis AI) agar hanya memakai data yang ada.
- Pencarian teks di jurnal tidak ada (isi terenkripsi).

## Langkah berikutnya yang disarankan
1. Pastikan dependensi sesuai dengan `composer.lock`, lalu ikuti `PANDUAN-INSTALASI.md` dan catat hasil migration serta `php artisan test`.
2. Uji halaman di browser dengan daftar pada `docs/PENGUJIAN.md`.
3. Jika ingin memakai reset password atau login Google, atur SMTP atau kredensial OAuth sesuai panduan, lalu uji alurnya.
4. Pertimbangkan CSP, aset lokal (tanpa CDN), dan mode gelap sebagai pengembangan opsional.

## Cara melanjutkan di sesi baru
Unggah ulang `RuangRasa-Laravel.zip` (tanpa `.env`), tempel pesan error yang muncul, dan minta perbaikan file yang terkait. Jangan hapus hasil yang sudah ada tanpa alasan.
