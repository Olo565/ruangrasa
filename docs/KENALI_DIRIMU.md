# Kenali Dirimu

## Tujuan dan batasan

Kenali Dirimu adalah pusat eksplorasi untuk refleksi pribadi dan asesmen yang kelak dapat ditinjau. Konten refleksi harian bersifat non-diagnostik, tidak menghasilkan skor, dan tidak memengaruhi hasil asesmen lama. Fitur bukan pengganti pemeriksaan psikolog profesional. Saat ini tidak ada hasil asesmen baru yang ditawarkan sebagai hasil psikometrik tervalidasi.

## Status instrumen dan sumber

| Instrumen | Status implementasi | Dasar dan catatan |
| --- | --- | --- |
| MBTI® | Tidak diimplementasikan. | MBTI adalah merek dagang; penerbit menyatakan instrumen autentik hanya melalui produk resmi. Jangan menyebut instrumen alternatif sebagai MBTI. Sumber: [panduan merek The Myers-Briggs Company](https://www.themyersbriggs.com/en-US/Support/Trademarks). |
| IPIP / Big Five | Belum diaktifkan. | Situs IPIP menyatakan item dan skala IPIP public domain dan boleh disalin, diubah, diterjemahkan, serta digunakan tanpa izin/biaya. Pemilihan skala spesifik, adaptasi Bahasa Indonesia, pemeriksaan butir, norma, reliabilitas dan validitas konteks lokal tetap memerlukan dokumentasi dan tinjauan ahli. [Situs resmi IPIP](https://ipip.ori.org/). |
| WHO-5 | Belum diaktifkan. | WHO menerbitkan edisi 2024 dengan lima pernyataan untuk dua minggu terakhir, respons 0–5, dan lisensi CC BY-NC-SA 3.0. Situs WHO yang diperiksa tidak mencantumkan Bahasa Indonesia dalam daftar versi pada halaman publikasi; lisensi non-komersial juga perlu ditinjau untuk konteks operasi aplikasi. [WHO-5](https://www.who.int/publications/m/item/who-ucn-msd-mhe-2024.01), [copyright WHO](https://www.who.int/about/policies/publishing/copyright). |
| DASS-21 | Belum diaktifkan. | Pemakaian item, versi terjemahan Indonesia, pedoman skoring/interpretasi, serta kesesuaian konteks perlu verifikasi sumber primer dan ahli sebelum publikasi. Tidak ada klaim validasi Indonesia. |
| Kecerdasan emosional | Modul menunggu tinjauan. | Belum dipilih instrumen, versi, izin, atau metode yang memenuhi kebutuhan produk. |

Tak satu pun hasil lama dari katalog `self_tests` dianggap tervalidasi oleh halaman baru. Route pengerjaan katalog lama dialihkan ke hub sampai validitas, reliabilitas, norma, adaptasi bahasa, lisensi, interpretasi dan batasan penggunaan ditinjau psikolog/ahli psikometri. Route detail hasil lama tetap tersedia kepada pemilik agar riwayatnya tidak hilang; halaman menandai status psikometrik belum diverifikasi.

## Daily Self-Reflection

Bank prompt ada di `App\Support\DailySelfReflectionCatalog`. Setiap prompt memuat key, kategori dan tujuan refleksi; pemilihan deterministik berdasarkan tanggal Asia/Jakarta sehingga pertanyaan stabil selama satu hari dan berotasi tanpa pengacakan. Satu catatan per pengguna per tanggal dapat diperbarui. Jawaban terenkripsi melalui cast Eloquent `encrypted`; tidak ada scoring, diagnosis atau pengiriman jawaban ke AI. Riwayat hanya dimuat melalui relasi pengguna.

## Penyimpanan

Migration `daily_self_reflections` menambah foreign key ke `users`, indeks tanggal dan unique constraint `(user_id, reflection_date)`. Hasil asesmen lama tetap pada tabel `self_test_results` dan tidak diubah oleh refleksi. Penghapusan akun mengikuti cascade foreign key. Penghapusan data `daily-self-reflection` tersedia melalui endpoint pengelolaan data; ekspor JSON menyertakan refleksi yang telah didekripsi untuk pemilik akun.

## Alur pengguna

Kartu Beranda dan panel Eksplorasi menuju `/eksplorasi/kenali-dirimu`. Pengguna membaca status kesiapan instrumen, mengisi maksimal satu refleksi harian dan melihat riwayat refleksi serta hasil tes lama. Pengguna harus login dan terverifikasi email sesuai middleware aplikasi. POST dilindungi CSRF, validasi server dan throttle.

## Privasi dan keamanan

Jawaban sensitif dienkripsi at rest dengan mekanisme Laravel dan tidak dimasukkan ke log atau layanan AI. Akses daftar dan penyimpanan melalui relasi pengguna; tabel memiliki unique constraint sehingga pengiriman bersamaan tidak menggandakan tanggal. TLS/HTTPS merupakan tanggung jawab konfigurasi deployment. Persetujuan eksplisit sebelum asesmen psikometrik belum diperlukan karena instrumen tersebut belum dibuka; sebelum aktivasi harus ada halaman informed consent yang menjelaskan tujuan, penggunaan, penyimpanan, penghapusan dan batasan.

## Cara menambahkan instrumen

1. Tinjau sumber primer, penulis/pengembang, versi dan ketentuan lisensi untuk konteks komersial/non-komersial produk.
2. Pastikan versi bahasa dan bukti validitas/reliabilitas yang relevan; jangan menyimpulkan validitas Indonesia dari validasi bahasa lain.
3. Minta tinjauan psikolog/ahli psikometri terdokumentasi.
4. Buat versi instrumen immutable beserta pertanyaan, pemetaan skala, reverse scoring, norma/ambang yang diizinkan dan metode scoring berversi. Simpan versi pada tiap attempt/result; jangan menimpa riwayat.
5. Implementasikan scorer sebagai service terpisah, validasi input, consent, ownership, retensi/penghapusan dan pengujian unit untuk setiap aturan scoring.
6. Perbarui dokumen ini dengan sumber, lisensi, rumus, interpretasi dan keterbatasan sebelum membuka route pengerjaan.

## Pengujian

Jalankan `php artisan migrate`, `php artisan test`, lalu tinjau route terautentikasi dan halaman pada lebar 320–430 px, tablet dan desktop. Tes wajib meliputi rotasi tanggal Asia/Jakarta, satu catatan per hari, enkripsi, ownership/IDOR, validasi, CSRF, ekspor/penghapusan dan regresi fitur lama. Migration belum dianggap berhasil sebelum dijalankan terhadap database target yang benar.
