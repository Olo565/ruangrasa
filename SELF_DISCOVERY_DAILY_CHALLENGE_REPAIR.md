# Tes Kenali Diri dan Tantangan Harian

## Audit dan perubahan

- Tes sebelumnya tidak dapat dimulai karena `SelfTestController::show()` dan `submit()` langsung mengembalikan redirect sebelum alur yang sudah ada dijalankan.
- Tantangan sebelumnya dapat ditandai selesai dengan satu POST dan catatan opsional; tidak ada status mulai, persetujuan aktivitas, atau pemeriksaan syarat di server.
- Halaman tes sekarang memulai dengan pengantar, tujuan/deskripsi, estimasi waktu, catatan privasi, lalu wizard satu pertanyaan per langkah. Jawaban dipertahankan ketika berpindah pertanyaan; ada konfirmasi submit dan peringatan browser saat meninggalkan tes yang sudah diisi.
- Backend tetap mewajibkan seluruh jawaban dan nilai yang diizinkan. Hasil dibuat dari jawaban aktual dan disimpan terenkripsi, bersama skor, breakdown, tanggal, dan durasi.

## Tes yang dapat dimulai

1. **Pengenalan Emosi** — 10 item refleksi RuangRasa, skala frekuensi 1–4; non-klinis, bukan alat tervalidasi.
2. **WHO-5** — 5 item, ingatan dua minggu, opsi 0–5; skor mentah 0–25 dikalikan 4 menjadi 0–100. Hanya skor di bawah 50 diberi catatan bahwa WHO menyarankan mempertimbangkan penilaian lebih lanjut. Tidak ada diagnosis atau kategori sedang/tinggi tambahan.
3. **Refleksi Kebiasaan Mengelola Stres** — 8 item asli RuangRasa, skor ringkasan 0–24 tanpa cut-off. Secara eksplisit bukan PSS-10 dan tidak tervalidasi klinis.
4. **Kebiasaan Tidur** — 8 item refleksi kebiasaan, non-klinis dan bukan alat diagnosis gangguan tidur.

Riwayat PSS-10 lama dan hasil gaya refleksi lama tetap tersimpan dan bisa dibuka, tetapi PSS-10 tidak tersedia untuk pengerjaan baru. Carnegie Mellon meminta permohonan izin penggunaan PSS melalui ePROVIDE/MAPI Trust dan menyebut hak atas versi terjemahan berada pada penerjemah; sumber yang diperiksa tidak menetapkan izin versi Bahasa Indonesia untuk penggunaan aplikasi ini. Item dan skor PSS tidak dipakai untuk tes baru. PSS tidak memiliki cut-off klinis.

WHO-5 versi WHO 2024 berlisensi CC BY-NC-SA 3.0 IGO. Karena lisensi membatasi penggunaan komersial, pemilik RuangRasa perlu memastikan status penggunaan aplikasi sesuai syarat ini sebelum mengaktifkan tes di deployment yang bersifat komersial. Versi Bahasa Indonesia diteliti dalam sampel 1.084 warga Indonesia pada konteks pandemi; ruang lingkup penelitian dan lisensi terjemahan harus tetap diperhatikan. Kartu hasil menyatakan sifat skrining/refleksi, bukan diagnosis.

## Tantangan harian

- Bank tantangan memiliki **100 aktivitas unik** dalam 12 kategori: emosi, refleksi, kesehatan mental, relaksasi, tidur, pengembangan, syukur, gerak ringan, sosial, manajemen stres, fokus, dan kebiasaan positif.
- Tiga aktivitas dipilih deterministik per tanggal Asia/Jakarta dan ID pengguna. Refresh memberikan set yang sama; pengguna berbeda dapat melihat set berbeda. Kategori berputar dan item suatu kategori baru berulang setelah item kategori itu terpakai, sekitar 32 hari pada rotasi normal.
- Tantangan lama yang tidak termasuk katalog baru dinonaktifkan, tidak dihapus. Relasi dan riwayat lama tetap ada.
- Status mulai disimpan di `user_daily_challenge_attempts`. Penyelesaian mensyaratkan attempt milik pengguna untuk tanggal itu, checkbox konfirmasi, dan catatan non-kosong minimal 12 karakter setelah trim.
- Sesi napas memakai waktu `started_at` server dan durasi tantangan; endpoint menolak penyelesaian terlalu cepat. Timer UI hanya petunjuk; validasi backend tetap otoritatif.
- Aktivitas offline berdasarkan pernyataan pengguna dan tidak diklaim diverifikasi sensor. Bukti/catatan terenkripsi. Pencapaian dievaluasi setelah completion tercatat; unique key lama mencegah duplikasi completion harian.
- Riwayat memuat sesi yang dimulai tetapi belum selesai dan evaluasi untuk aktivitas selesai. Detail hasil dibatasi pada pemiliknya.

## Database

Migration `2026_12_22_090000_expand_daily_challenge_workflow.php` menambahkan instruksi, tipe aktivitas, dan tingkat kesulitan pada katalog tantangan, serta membuat tabel attempt dengan foreign key, unique key per pengguna/tanggal/tantangan, status, waktu mulai/selesai, dan bukti terenkripsi. Migration tidak dijalankan terhadap database produksi oleh perubahan ini.

Data katalog disinkronkan dari `DailyChallengeCatalog` melalui `ExplorationService`; catatan challenge lama tidak dihapus. Jawaban tes tetap menggunakan atribut terenkripsi pada `SelfTestResult`.

## Validasi dan batasan

- Route tes submit dan tantangan dibatasi rate limit.
- Route evaluasi mengambil attempt melalui relasi pengguna, sehingga ID attempt pengguna lain menghasilkan 404.
- Refleksi dan self-report tidak bisa membuktikan aktivitas offline benar-benar dilakukan. UI menyatakan batasan tersebut.
- Akun aplikasi saat ini tidak memiliki sistem global pergantian bahasa (fitur tersebut sebelumnya dicabut atas permintaan pengguna). Konten baru ini berbahasa Indonesia dan belum dilokalkan; jangan mengklaim dukungan multi-bahasa.
- PSS-10 belum bisa diaktifkan sebagai PSS resmi sampai izin penggunaan dan versi terjemahan yang tepat dipastikan. Refleksi stres RuangRasa adalah alternatif non-klinis yang terpisah.

## Referensi instrumen

- WHO, *The World Health Organization-Five Well-Being Index (WHO-5)* (2024), item, scoring, cut-off yang disarankan, dan lisensi: https://www.who.int/publications/m/item/who-ucn-msd-mhe-2024.01
- Latifa et al. (2023), *Indonesian Version of WHO-5 Well-being Index Amidst COVID-19 Pandemic Settings: Scale Validation and Standardisation*, JP3I 12(2), 145–161, DOI 10.15408/jp3i.v12i2.33964; penelitian versi Indonesia menggunakan CFA dan IRT pada sampel 1.084.
- Carnegie Mellon University, PSS permission and available translations: https://www.cmu.edu/dietrich/psychology/stress-immunity-disease-lab/scales/index.html
- Carnegie Mellon University, PSS-10 recall period and items: https://www.cmu.edu/dietrich/psychology/stress-immunity-disease-lab/scales/html/pss.html

## Pengujian

- `php artisan test --compact`: **PASS — 207 tests, 1.782 assertions**.
- Feature test: empat tes aktif bisa dibuka dan diselesaikan; PSS lama tidak dapat dimulai kembali; hasil WHO-5 memakai sum × 4; refleksi stres tidak punya cut-off klinis.
- Tantangan: 100 slug/deskripsi unik; pemilihan stabil untuk refresh, berbeda antar pengguna, tiga kategori per hari; completion tanpa start ditolak; catatan whitespace ditolak; satu completion; evaluasi hanya milik pengguna; sesi napas ditolak sebelum waktu server tercapai.
- `node --check public/js/exploration.js`: **PASS**.
- `git diff --check`: **PASS**.
- Viewport visual Chrome untuk 320–1920 px: **NOT TESTED** pada sesi ini. Responsivitas mempertahankan grid/card responsif yang ada; tidak ada klaim visual PASS.
- Migration produksi: **NOT RUN**. Migration baru diuji melalui database test Laravel, tidak dijalankan terhadap database aplikasi/produksi.
