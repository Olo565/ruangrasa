# RuangRasa Seasonal Experience

## Tujuan

Seasonal Experience menambahkan suasana perayaan pada dashboard tanpa mengganti logo atau identitas warna utama RuangRasa. Logo SVG asli tetap sama; aksen dekorasi dibuat pada wrapper terpisah dan tidak menerima klik. Palet permanen tetap forest green `#344638`, sage `#82977A`, dan warm cream `#F7F4EC`.

## Arsitektur dan berkas utama

- `config/seasonal.php` adalah katalog event dan art direction: ID, kategori, tipe/status, tanggal tetap atau aturan kalender, judul/pesan ID dan EN, tema, prioritas, jendela sebelum/sesudah, sumber, dan status `enabled` (default aktif).
- `config/seasonal-dates.php` adalah registry tanggal bergerak per tahun. Tahun, tanggal pembaruan/verifikasi, sumber, tanggal cuti bersama, tanggal ASN yang berbeda cakupan, tanggal event, dan status pending disimpan di sini.
- `App\Support\SeasonalExperience` menyelesaikan tanggal tetap, Gregorian Easter, event tahunan resmi, fase, prioritas, overlap, dan jendela aktif. Katalog tiga tahun sekitar tanggal aktif diperiksa, sehingga periode Natal dan Tahun Baru melewati batas tahun dengan benar.
- `SetAppLocale` membagikan musim aktif sesuai `Asia/Jakarta` ke layout guest dan app; dashboard dapat menggantinya dengan tanggal simulasi lokal. `layouts.guest` dan `layouts.app` merender satu banner untuk halaman yang memakai layout tersebut, termasuk login, landing, dashboard, eksplorasi, jurnal, dan curhat. Setiap art direction memiliki SVG khusus dan token warna tersendiri; `public/css/seasonal.css` mengatur tata letak, dekorasi logo, animasi ringan, dan reduced motion.
- `CalendarController` dan `resources/views/mood/calendar.blade.php` menampilkan event berdasarkan tahun, kategori, sumber, status verifikasi, tanggal usulan yang masih menunggu keputusan, serta cuti bersama dengan cakupan yang dipisahkan.
- `SetAppLocale` dan route `settings.locale` memakai pilihan session `id|en` yang sudah ada di menu akun. Tidak ada sistem bahasa seasonal terpisah.
- `seasonal:calendar-status YEAR` mengaudit kelengkapan tanggal bergerak. Sistem memakai registry lokal terkontrol, bukan API eksternal saat runtime.
- Aplikasi ini tidak memiliki manifest npm/Vite untuk Bootstrap. Bootstrap 5.3.3, Bootstrap Icons 1.11.3, file font WOFF/WOFF2, dan lisensi MIT kini disimpan di `public/vendor`; partial head/scripts memuat file lokal. Tidak ada dependency runtime CDN untuk Bootstrap.

## Cakupan katalog

Katalog saat ini memiliki **122 event unik**. Masing-masing memiliki ID unik, kategori, label Indonesia/Inggris, sumber, tipe/status, prioritas, jendela dekorasi, serta tema. Beberapa hitungan kategori (event dapat berbagi tanggal, tetapi tidak ada ID duplikat):

| Kategori | Event |
|---|---:|
| Keagamaan dan kepercayaan | 29 |
| Nasional dan kenegaraan | 9 |
| Keluarga dan sosial | 12 |
| Kesehatan fisik dan mental | 15 |
| Pendidikan dan literasi | 6 |
| Budaya, seni, tradisi | 6 |
| Lingkungan dan alam | 10 |
| Profesi | 10 |
| Pekerjaan | 2 |
| Kemanusiaan dan perdamaian | 15 |
| Teknologi dan inovasi | 7 |
| Momen musiman | 1 |

Cakupan mencakup antara lain Imlek, Nyepi, Ramadan, Idulfitri, Iduladha, Waisak, Natal, perayaan Hindu yang dirujuk Bimas Hindu/PHDI, hari nasional Indonesia, keluarga, kesehatan mental/fisik, pendidikan, lingkungan, profesi, HAM, sains, telekomunikasi, kreativitas, dan perlindungan data. Hari peringatan tidak otomatis menjadi hari libur. Cuti bersama, libur nasional, libur fakultatif, peringatan komunitas, dan peringatan internasional dibedakan pada data/labelnya.

Sumber event dicatat per record pada field `source`. Rujukan kalender pemerintah yang menjadi dasar tanggal bergerak:

- [SKB tiga menteri 2026 dan lampiran Bimas Hindu Kemenag](https://bimashindu.kemenag.go.id/storage/files/Hari%20Libur%20Nasional%2C%20Libur%20Fakultatif%2C%20dan%20Cuti%20Bersama%20Tahun%202026.pdf).
- [Penetapan 1 Ramadan 2026 oleh Kemenag](https://bimasislam.kemenag.go.id/artikel/pemerintah-tetapkan-1-ramadan-1447-h-jatuh-pada-kamis-19-februari-2026), [1 Syawal 2026](https://dki.kemenag.go.id/berita/pemerintah-tetapkan-1-syawal-1447-h-bertepatan-21-maret-2026-zqvEE), dan [Iduladha 2026](https://bimasislam.kemenag.go.id/artikel/1-zulhijah-1447-h-jatuh-pada-18-mei-2026-iduladha-27-mei-2026).
- [SKB tiga menteri 2027, Kemenag](https://kemenag.go.id/nasional/terbit-skb-3-menteri-berikut-daftar-libur-nasional-dan-cuti-bersama-2027-xjNBM), dan [daftar libur/hari Hindu 2027, Ditjen Bimas Hindu](https://bimashindu.kemenag.go.id/informasi/daftar-hari-libur-nasional--libur-fakultatif--dan-cuti-bersama-tahun-2027).
- [Daftar hari internasional PBB](https://www.un.org/observances/list-days-weeks), UNESCO, WHO, ITU, ILO, FAO, ICN, ICM, UICC, dan organisasi resmi lain dicantumkan per event sesuai bidangnya. Dasar keputusan nasional seperti Keppres juga tercatat per event.

Katalog memuat lebih banyak momen daripada yang ditampilkan sebagai tema utama. Sistem hanya menampilkan satu hero dengan prioritas tertinggi; event lain yang sedang berlangsung dicantumkan sebagai konteks kecil.

## Kalender, status, dan cakupan 2026–2028

Tanggal tetap (misalnya Hari Kemerdekaan 17 Agustus dan Natal 25 Desember) menggunakan aturan Gregorian berulang. Easter dihitung menggunakan computus Gregorian Barat dan diberi status `calculated-gregorian-rule`. Tanggal lunar dan perayaan bergerak lain tidak diperkirakan dari tahun sebelumnya; data aktif hanya berasal dari registry resmi tahun yang bersangkutan.

| Tahun | Status registry | Verifikasi yang tersedia |
|---|---|---|
| 2026 | `verified` | 25/25 event bergerak pada registry memiliki tanggal resmi. Deepavali dikoreksi ke 7 November 2026 sesuai PDF resmi Bimas Hindu (sebelumnya salah tersimpan sebagai 8 November). Cuti bersama SKB umum berjumlah 7 tanggal. 24 Desember untuk ASN disimpan terpisah karena sumber Keppres ASN berbeda cakupan. |
| 2027 | `verified` untuk kalender SKB terbit | 25/28 tanggal bergerak dapat digunakan. Ramadan, Idulfitri, dan Iduladha tetap pending. SKB mencantumkan tanggal usulan Idulfitri 10 Maret dan Iduladha 17 Mei, tetapi menyatakan penetapan final menunggu Keputusan Menteri Agama. Tanggal itu disimpan sebagai `proposed_date`, tidak mengaktifkan dekorasi, dan ditandai menunggu keputusan. Ramadan belum memiliki tanggal resmi pada registry. SKB mencatat 8 tanggal cuti bersama. |
| 2028 | `pending-official-calendar` | Tidak ada tanggal bergerak yang dikarang atau disalin dari 2027. Seluruh tanggal bergerak menunggu kalender resmi. |

Status `verified` pada tingkat tahun berarti kalender/SKB tahun tersebut sudah diterbitkan; status per event tetap diperiksa sendiri. Dengan demikian event yang masih menunggu penetapan Menteri tidak tampil seolah sudah final. Tanggal tetap dan aturan tetap tetap berjalan ketika kalender tahunan mendatang belum tersedia.

Periode dekorasi dihitung dari tanggal utama yang terverifikasi. Event `pending-*` hanya tampil di daftar kalender berstatus pending, bukan sebagai tema dashboard.

## Art direction dan prioritas

Tema menggunakan ornamen SVG berbeda dan warna pendukung yang harmonis dengan palet RuangRasa, antara lain:

- Natal: pohon geometris dan aksen pinus/marun.
- Idulfitri/Ramadan: bulan sabit, ketupat, dan bentuk geometris hangat.
- Iduladha: pola geometri berlapis.
- Imlek/Deepavali: bulan/cahaya bernuansa merah atau emas.
- Kemerdekaan: pita merah putih.
- Batik/budaya: pola belah ketupat dan susunan simetris.
- Kesehatan/mental: daun, garis napas, dan komposisi tenang.
- Sains/teknologi: orbit, rangkaian, dan node.
- Pendidikan: buku terbuka.
- Lingkungan: ranting/daun.
- Profesi/perawatan: alat kerja dan denyut.
- Sosial/kemanusiaan: figur, hubungan, dan lingkaran dunia.

Satu prioritas tertinggi menjadi tema utama; overlap lain menjadi teks sekunder. Katalog menyetel `priority`, `before`, dan `after` per event. Kebijakan utama: Natal 10/8 hari, Idulfitri 7/3, Iduladha 3/2, Tahun Baru 7/2, Kemerdekaan 7/3, Batik/Ibu/Ayah 1/1, dan Hari Kesehatan Mental 2/2. Hari satu tanggal lain umumnya 0/0. Durasi adalah kebijakan desain, bukan status resmi.

Logo tidak diedit. Kelas/pseudo-element pada wrapper menambahkan satu aksen kecil yang tidak menutupi logo, tidak masuk accessibility tree, dan hilang saat jendela tema selesai. Animasi menghormati `prefers-reduced-motion`; tidak ada audio.

## Bahasa dan aksesibilitas

Seasonal banner dan kalender membaca locale session `id|en`. Form pemilih bahasa adalah POST terautentikasi dengan validasi allowlist. Teks seasonal memiliki pasangan ID/EN; `html lang` mengikuti pilihan. HTML semantik, label banner, `<time>`, keyboard navigation, serta dekorasi noninteraktif dipertahankan. Teks lama fitur lain tidak diterjemahkan ulang oleh fitur ini.

## Memperbarui kalender tahun berikutnya

Tidak ditemukan API resmi pemerintah yang dapat menjadi feed kalender stabil. Sumber utama diterbitkan sebagai SKB/PDF/berita atau keputusan tahunan, sehingga aplikasi tidak mengambil data tanpa validasi dan tidak bergantung pada layanan eksternal saat runtime.

1. Verifikasi SKB dan rujukan lembaga yang berwenang; bedakan libur, cuti bersama, fakultatif, dan tanggal yang masih menunggu keputusan.
2. Tambahkan record tahun di `config/seasonal-dates.php`: status registry, `verified_at`, sumber, `events`, `collective_leave`, dan cakupan khusus bila ada.
3. Untuk tanggal yang masih disebut sebagai usulan/menunggu sidang, simpan array berisi `date` dan `status` `pending-*`. Service memindahkan tanggal ke `proposed_date` dan tidak menggunakan tanggal itu untuk dekorasi.
4. Jangan menyalin tanggal lunar tahun lalu. Event yang tidak berlaku pada satu kalender Gregorian tertentu dapat dibatasi dengan `years`.
5. Jalankan command status dan tests; setelah keputusan resmi terbit, ubah status record menjadi terverifikasi dan tanggalnya menjadi aktif.

```powershell
php artisan seasonal:calendar-status 2026
php artisan seasonal:calendar-status 2027
php artisan seasonal:calendar-status 2028
```

## Simulasi developer

`?seasonal_date=YYYY-MM-DD` pada dashboard hanya digunakan ketika `APP_ENV=local` atau `testing`; production mengabaikan query tersebut. Simulasi tidak mengubah jam komputer. Jalankan server/testing environment dengan akun serta database QA terisolasi, bukan akun produksi.

Untuk event baru: buat ID unik, pilih kategori dan tipe yang benar, isi judul/pesan ID/EN, sumber yang bisa diperiksa, tema, prioritas dan durasi. Gunakan `date` MM-DD untuk aturan tetap; gunakan `calendar => annual-official` beserta registry tahun resmi untuk tanggal bergerak. Tambahkan test untuk tanggal, status, fase, dan overlap-nya.

## Hasil pengujian aktual

- Full Laravel suite final: **221 passed, 2,855 assertions** (75.73 seconds). Seasonal unit and feature coverage is included.
- Calendar status command: 2026 `verified`, 25/25; 2027 SKB `verified`, 25/28 with Ramadan/Idulfitri/Iduladha missing or pending; 2028 `pending-official-calendar`, 0/25. 2027 Eid proposals remain inactive until ministerial decisions.
- Chrome headless QA used a factory QA account and isolated SQLite file. The browser loaded Bootstrap 5.3.3, Bootstrap Icons 1.11.3, and the local WOFF2 font. The final scenario matrix checked **13 calendar states × 9 viewport widths = 117/117 assertions**, plus a separate **9 themes × 9 widths = 81/81** art-direction matrix. It checked Indonesian/English switching and 2027 calendar details. Console errors, HTTP errors, and failed network requests were zero in the recorded browser run.
- Screenshots were captured at all nine widths (320, 360, 375, 393, 430, 768, 1024, 1366, 1920 px) and visually inspected. No seasonal layout clipping, horizontal overflow, missing Bootstrap icon font, or 1024 px header collision remained. At 1024 px the compact header is used; desktop navigation starts at 1200 px.
- Browser QA used an `APP_ENV=testing` server, a factory QA account, and a temporary SQLite database. The application database and user data were not used.

Katalog adalah himpunan event yang diverifikasi/dirujuk saat ini, bukan klaim bahwa semua tradisi lokal atau semua hari peringatan dunia telah terdaftar. Tanggal bergerak di masa depan tetap pending sampai sumber resmi dan keputusan yang relevan diterbitkan.

## Verifikasi DockHosting production

Pada pemeriksaan baca-saja 23 Desember 2026, homepage/login dan aset Bootstrap/Seasonal CSS/JS merespons HTTP 200. GET login menampilkan CSRF token dan POST same-origin; dashboard guest dialihkan kembali ke login. Respons login anonim yang diperiksa tidak mengirim Set-Cookie, sehingga sesi perlu diverifikasi ulang setelah perbaikan container. Tanpa akun QA dan log/environment DockHosting, autentikasi serta banner dashboard production belum dapat dinyatakan lulus. Lihat [DOCKHOSTING-DEPLOYMENT.md](DOCKHOSTING-DEPLOYMENT.md) untuk temuan, konfigurasi aman, langkah deploy, dan batas verifikasi.

Latest Chrome follow-up after pushing `f0cd596` still observed the production login response without a rendered Seasonal banner or session cookie. Its status and screenshot are documented in `docs/DOCKHOSTING-DEPLOYMENT.md` and `tests/browser/evidence/login-after-push.png`. Do not treat the commit push as a successful DockHosting deployment; verify the active image first.
