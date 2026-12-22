# Mini-game RuangRasa: audit dan status peningkatan

Dokumen ini mencatat kondisi implementasi yang benar-benar ada pada source saat audit 22 Desember 2026. Nama dan urutan katalog dipertahankan sebanyak 30 game. Status `belum memenuhi` berarti permainan belum memenuhi seluruh kriteria kualitas dalam brief; keberadaan route atau halaman permainan tidak dihitung sebagai penyelesaian.

## Arsitektur yang ditemukan

- Laravel menyajikan katalog, halaman permainan, sesi, progres, skor, level, pencapaian, dan preferensi audio.
- `public/js/game-loader.js` memuat `public/js/minigames.js` secara lazy melalui `RRMiniGameBoot`; `game-manager.js` bukan entry point yang digunakan halaman.
- Engine lama dan tambahan berbagi shell halaman di `resources/views/exploration/games/play.blade.php`. Data skor dan progres dikirim melalui endpoint MiniGameController dan disimpan per pengguna.
- Sebelas game awal memiliki implementasi papan dan interaksi yang spesifik. Sembilan belas game tambahan berada dalam `initExpansionGame()`, dengan mutu mekanik yang beragam dan beberapa masih berupa prototipe singkat.
- Sistem audio bersama menggunakan preferensi terpisah untuk mute, musik, dan efek suara. Beberapa game tambahan belum mempunyai audio atau animasi genre yang lengkap.

## Perubahan pada peningkatan ini

- Menambahkan dialog panduan bermain di shell game. Dialog menampilkan instruksi katalog serta demo langkah visual berbeda untuk masing-masing dari 30 game; pengguna dapat melangkah dan mengulang demo sebelum mulai.
- Menambahkan pintasan panduan pada halaman game dan overlay. Membuka panduan ketika sesi berlangsung akan menjeda sesi; mulai dari dialog melanjutkan sesi yang dijeda.
- Mengaktifkan kontrol pause di shell untuk seluruh game. Timer global berhenti saat sesi dijeda; timer khusus tetap perlu diverifikasi per mekanik.
- Mengganti mekanik Market Maker berbentuk pemilihan kuantitas dengan prototipe simulasi toko: rak/harga, pemasok, stok, modal, omzet, HPP barang terjual, pelanggan, pesanan, transaksi kasir, target laba, serta batas waktu.
- Perhitungan Market Maker: laba = omzet - HPP barang yang benar-benar terjual; modal turun pada pembelian pemasok dan naik pada transaksi kasir. Pelanggan tidak jadi membeli bila harga melewati anggarannya.
- Menambah layout CSS responsif khusus Market Maker.
- Memperbarui petunjuk Market Maker dan metadata katalog untuk pause.

## Daftar game dan status audit

| # | Game | Kondisi saat audit | Status terhadap kriteria lengkap |
|---:|---|---|---|
| 1 | Block Puzzle | Papan 8×8, pilihan balok, drag/placement, baris dan kolom, skor dan kondisi buntu | Perlu QA tiap level, item, audio, dan seluruh ukuran layar |
| 2 | Number Merge | Grid, gerak arah, merge, skor, target dan game over | Perlu verifikasi undo, spawn, level, dan kondisi tepi |
| 3 | Sudoku | Grid dan validasi/interaksi Sudoku telah tersedia | Perlu audit generator satu-solusi, notes, long press, lima kesulitan dan kontrol lengkap |
| 4 | Minesweeper | Pembukaan sel, angka, bendera dan progres | Perlu audit safe first click, statistik dan kesulitan |
| 5 | Memory Cards | Kartu dan matching tersedia | Perlu audit level, tema, timer, combo dan animasi |
| 6 | Flow Connect | Grid/path dan penyelesaian koneksi | Perlu audit silang jalur, level dan hint |
| 7 | Unblock Puzzle | Balok dan jalur keluar tersedia | Perlu audit minimum move, hint dan rating |
| 8 | Word Search | Grid dan pemilihan kata tersedia | Perlu audit kategori, arah diagonal, timer dan hint |
| 9 | Color Sort | Tabung dan pemindahan cairan tersedia | Perlu audit aturan kapasitas, undo, hint dan animasi tuang |
| 10 | Snake | Ular, kontrol dan makanan tersedia | Perlu audit mode, rintangan, kecepatan dan lifecycle |
| 11 | Detektif Emosi | Skenario dan pilihan reflektif tersedia | Belum diverifikasi memenuhi 30 kasus unik, variasi ilustrasi dan feedback lengkap |
| 12 | Pattern Pulse | Urutan visual bertambah, pola reverse tiap tiga level, efek beat dan pengulangan setelah salah | Belum ada nada berbeda per tile, combo dan generator level terverifikasi |
| 13 | Cipher Cove | Pesan sandi Caesar, input jawaban, jumlah percobaan, petunjuk pergeseran dan pengungkapan solusi | Belum ada substitution cipher, variasi clue berlapis dan lokalisasi kamus |
| 14 | Word Forge | Bank kata Bahasa Indonesia terkurasi dengan petunjuk makna, tile huruf, Undo dan Acak Ulang | Belum memakai kamus produktif, drag, kata bonus dan validasi leksikal umum |
| 15 | Memory Trail | Jalur petak sementara untuk diingat | Belum memenuhi timer/statistik dan feedback visual penuh |
| 16 | Maze Garden | Grid 5×5 dengan semak, kunci dan gerbang; rute kunci-ke-gerbang dijamin terbuka | Belum memiliki peta mini, objek koleksi tambahan dan karakter beranimasi |
| 17 | Star Route | Grid 5×5, jalur bertetangga, meteor, tiga bintang, Undo dan batas langkah | Belum memiliki solver level umum dan rating tiga bintang yang tersimpan terpisah |
| 18 | Light Weaver | Papan grid dengan sumber, cermin yang dapat diputar, penghalang dan simulasi pantulan ke target | Belum memenuhi prisma, level beragam dan animasi sinar yang kaya |
| 19 | Quick Catch | Mode 30 detik dan mode target level, target berpindah petak, umpan, akurasi ketukan dan skor berdasar waktu respons | Belum ada objek bergerak bebas, statistik agregat reaksi dan combo penuh |
| 20 | Echo Rhythm | Delapan beat dengan Perfect/Great/Good/Miss, combo, visual pulse dan efek beat opsional sesuai preferensi | Belum menggunakan pola ketukan multi-lane atau audio track khusus |
| 21 | Story Choices | Cerita tiga bab dengan tokoh, pilihan respons, konsekuensi dan beberapa akhir berbasis pilihan | Belum memenuhi ilustrasi karakter khusus, chapter campaign dan replay cabang terdahulu |
| 22 | Balance Bridge | Penempatan penyangga kayu/baja, anggaran, beban per bentang dan simulasi kendaraan | Belum memakai simulasi fisika, material yang benar-benar berbeda perilaku, dan rating efisiensi tersimpan |
| 23 | Number Riddle | Empat pola deret (aritmetika, kuadrat, perkalian, selang-seling) dengan hint aturan | Belum ada teka-teki persamaan dan penjelasan solusi khusus di result screen |
| 24 | Tile Tactician | Sliding puzzle 3×3 solvable dari scramble legal, Undo, hint posisi dan target angka | Belum ada variasi tile khusus dan generator level dengan rating efisiensi |
| 25 | Signal Sleuth | Radar dengan enam kanal pulsa, motif target, noise visual dan pencarian pengulangan pola | Belum ada timer akurasi, beberapa tingkat noise dan statistik analisis mendalam |
| 26 | Breath Orbit | Lingkaran napas nyaman 4/6 detik, sesi 60 detik, pause/resume, akhir sesi sukarela dan reduced-motion style | Audio alam belum ada; perlu QA visual dan interval timing pada perangkat nyata |
| 27 | Treasure Map | Grid eksplorasi, tebing, dua rute aman, kunci, cache bonus dan peti harta | Belum ada peta mini yang membuka area secara bertahap dan level peta prosedural |
| 28 | Logic Lock | Keypad kombinasi tiga digit, umpan balik posisi/keberadaan, delapan percobaan dan animasi buka | Belum ada puzzle clue set terkurasi, hint deduksi dan generator unik |
| 29 | Wildlife Rescue | Peta grid, jalur aman, area berisiko, perlengkapan, satwa dan rute evakuasi | Belum ada karakter satwa beranimasi dan materi spesies dari sumber terverifikasi |
| 30 | Market Maker | Sebelumnya formulir kuantitas; kini toko simulasi dengan pemasok, stok, harga, pelanggan, transaksi dan laba | Mekanik inti direkonstruksi; masih perlu uji manual luas, hasil/achievement dan tuning level |

## Penyimpanan dan lifecycle

Sistem server yang ada menyimpan sesi, skor tervalidasi, hasil, progres level, best score, jumlah main/menang, durasi, dan pencapaian dengan kepemilikan pengguna. Upgrade ini memakai sistem tersebut, tanpa migration baru. Engine mempunyai pembersihan callback untuk interval/listener tambahan; semua jalur game tetap perlu diuji saat restart, pause, pindah halaman, dan destroy.

## Referensi desain

Referensi dipakai untuk mempelajari pola genre, bukan menyalin aset atau konten. Pola Block Puzzle yang diamati mencakup papan 8×8, placement drag, pembersihan baris/kolom, combo dan skor tinggi. [Block Blast di Google Play](https://play.google.com/store/apps/details?id=com.block.juggle)

## Verifikasi yang sudah dilakukan

- `node --check public/js/minigames.js` — lulus.
- `php artisan test --filter=ExplorationTest` — 16 test, 406 assertion lulus.
- `php artisan test` — 206 test, 1.751 assertion lulus.
- `git diff --check` — lulus.
- Smoke test Chrome lokal membuka seluruh 30 rute permainan, menjalankan demo tutorial dan satu aksi gameplay per game, serta tidak menemukan exception JavaScript.
- Pemeriksaan layout Chrome pada 320, 360, 375, 393, 430, 768, 1024, 1366, dan 1920 px tidak menemukan horizontal overflow.
- Pemeriksaan interaksi dasar mencakup 19 mekanik tambahan dan 11 game lama. Ini bukan pengujian menyeluruh seluruh level, item, hasil, dan state untuk setiap game.
- Chrome QA dijalankan dengan Bootstrap CDN tidak tersedia pada jaringan lokal. Fallback CSS menu akun ditambahkan agar dropdown tetap tersembunyi saat library eksternal gagal dimuat; sebagian pemeriksaan visual sebelumnya dilakukan sebelum fallback ini.

Tes tersebut menguji route, katalog 30 game, validasi/isolasi simpan skor dan fitur eksplorasi terkait. Itu belum membuktikan seluruh kontrol gameplay, audio, animasi, generator puzzle, hasil, pencapaian, atau mekanik setiap level lulus QA manual.

## Pekerjaan tersisa sebelum 30/30 dapat disebut selesai

1. Rekonstruksi tiap prototipe tambahan agar mekaniknya sesuai spesifikasi pada brief, terutama Light Weaver, Story Choices, Balance Bridge, Signal Sleuth, Wildlife Rescue dan lainnya yang ditandai di tabel.
2. Lengkapi data level solvable dan generator yang diperlukan; tambahkan unit test logika per game.
3. Uji lifecycle timer, pause/resume, restart, destroy, audio, input sentuh/keyboard, skor server dan perpindahan halaman.
4. Uji pada viewport 320, 360, 375, 393, 430, 768, 1024, 1366 dan 1920 px, termasuk reduced motion.
5. Tinjau bahasa, aksesibilitas, keseimbangan skor, item/power-up, hasil dan achievement per game.

Jangan mempublikasikan klaim 30 game selesai sebelum butir tersisa dituntaskan dan status tabel diperbarui dengan bukti pengujian.
