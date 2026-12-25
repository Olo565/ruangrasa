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

## Mini games — finalisasi dan QA (25 Desember 2026)
- Original prompt: finalisasi seluruh 30 Mini Games RuangRasa dalam aplikasi Laravel aktif; pertahankan arsitektur dan persistence, uji gameplay, siklus hidup, responsivitas, dan simpan bukti screenshot.
- Stack yang dipastikan di source: Laravel 12, Blade, vanilla JS dan Web Audio API. Tidak ada engine game baru atau perubahan skema database.
- Katalog runtime: 30 game, slug unik, kategori 12 Puzzle / 6 Memori / 7 Strategi / 2 Kata / 3 Refleksi. Tile Tactician dipindahkan ke Puzzle sesuai daftar kategori.
- Lifecycle Flow Connect sekarang melepas global `pointerup` listener saat sesi dibersihkan.
- Empat tema panggung gelap (Pattern Pulse, Star Route, Light Weaver, Signal Sleuth) mendapat warna heading dan instruksi dengan kontras terang. Komputasi warna diperiksa di browser; screenshot Star Route ditinjau secara visual.
- Backend: `php artisan test` lulus 220 tes / 2.158 assertions. Tes katalog kini memeriksa jumlah slug unik dan distribusi kategori.
- Playwright + Chrome 159 menggunakan akun sintetis dan SQLite sementara di temp OS. Semua 30 route/tutorial/board berjalan; seluruh 30 dapat direstart; pause/resume lulus pada game yang mengaktifkan pause; 240 kombinasi 30 game × 8 viewport (320, 360, 390, 430, 768, 1024, 1366, 1920 px) tanpa horizontal overflow; 0 page exception dan 0 failed non-cancelled request.
- Alur menang yang diulang pada run saat ini: Sudoku, Maze Garden, Treasure Map, Star Route. Masing-masing menampilkan result; tiga game terakhir mendapat konfirmasi penyimpanan server. QA terdahulu yang tercatat di `GAME_CHROME_QA_REPORT.md` memuat cakupan objektif/result tambahan untuk game lain.
- Screenshot gameplay lintas kategori sudah disimpan dan ditinjau: `artifacts/mini-game-final-qa/` (Block Puzzle, Memory Cards, Flow Connect, Word Search, Breath Orbit).
- Pemeriksaan akhir: `node --check public/js/minigames.js`, `php -l` pada katalog dan test, katalog runtime 30/12-6-7-2-3, serta `git diff --check` lulus.
- Batas yang tersisa: belum mengulang kondisi menang/score/save untuk semua 30 game dalam run ini, belum menjalankan matriks semua level dan difficulty, perangkat sentuh fisik, Safari atau Firefox, dan belum menguji deployment production. Laporan QA lama adalah bukti historis, bukan pengganti matriks penuh terbaru.
## Katalog visual lanjutan (25 Desember 2026)
- Dibuat 30 file SVG lokal untuk thumbnail katalog; tidak memakai aset eksternal atau tool image generation.
- Kartu katalog memakai artwork, progres, dan indikator “Pernah dimainkan”; controller mengirim `playedSlugs` ke Blade.
- CSS kartu menambah batas visual artwork, badge kategori/status, fokus keyboard, dan menghormati reduced motion.
- Browser validasi katalog menemukan dan memperbaiki integrasi yang sempat merujuk properti progress yang tidak tersedia; setelah diperbaiki halaman merender 30 kartu dan seluruh 30 gambar berhasil dimuat (naturalWidth > 0). Overflow katalog mobile 390px = 0.
- `php artisan test` setelah perubahan: 220 passed, 2158 assertions. `php artisan view:cache` dan `view:clear`, syntax PHP/JS, distribusi katalog, jumlah SVG 30, dan `git diff --check` lulus.
- Catatan jujur: thumbnail masih memakai bahasa visual bersama (30 variasi palet dan motif), sehingga belum setara ilustrasi unik yang dikerjakan terpisah untuk tiap game. Belum dilakukan rekonstruksi penuh mekanisme dan art direction semua game; pekerjaan itu tetap belum selesai.

## Pass desain lanjutan (25 Desember 2026)
- Mengganti ilustrasi placeholder berbasis tiga motif berulang dengan SVG yang masing-masing menggambarkan mekanisme game: grid balok/angka, papan Sudoku, ladang ranjau, kendaraan, kartu, koneksi jalur, pencarian kata, tabung warna, ular, investigasi emosi, pola/ritme, sandi, kerajinan huruf, jalur memori, labirin taman, rute bintang, cermin cahaya, tangkap target, cerita, jembatan, teka-teki angka, ubin geser, radar sinyal, orbit napas, peta harta, kunci, satwa, dan pasar.
- Memindahkan papan permainan ke urutan layar utama segera setelah status/HUD dan peta level. Petunjuk kontrol dan leaderboard kini berada setelah area permainan, supaya pemain melihat board tanpa melewati panel administratif.
- Visual browser Maze Garden 390px diperiksa: area permainan terlihat setelah memulai; urutan DOM mengonfirmasi board pada posisi 5 dan guide pada posisi 6.
- Browser memuat 30 kartu dan 30 SVG; 30 gambar ter-decode, tidak ada horizontal overflow pada 390px.
- Tes terarah katalog lulus (302 assertions). Suite penuh lulus 220 tests / 2189 assertions. Blade cache/clear, syntax PHP/JS dan `git diff --check` lulus.
- Masih belum diklaim sebagai redesign lengkap semua gameplay. Variasi level, loop/hasil tiap game dan playtest menyeluruh masing-masing mechanic masih memerlukan pengerjaan/QA lanjut.
