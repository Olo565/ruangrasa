# Pengujian

## Status
**Hasil terakhir (22 Oktober 2026):** `php artisan test` lulus, 85 tes dan 566 assertions. Tes otomatis berjalan di SQLite in-memory (lihat `phpunit.xml`; butuh ekstensi `pdo_sqlite`), jadi database MySQL tidak tersentuh. Panggilan HTTP ke Gemini/Jamendo/Resend di-*fake*, jadi tes tidak memakai API key sungguhan dan tidak butuh internet.

Perilaku pemutar saat navigasi halaman/form masih perlu diperiksa manual di browser dengan Spotify/Jamendo aktif; tes otomatis tidak mengendalikan iframe Spotify atau kebijakan autoplay browser.

## Cakupan
| Berkas | Yang diuji |
|---|---|
| `AuthenticationTest` | Registrasi (+hash, pengaturan awal, notifikasi verifikasi), domain email tanpa DNS ditolak, akun belum terverifikasi dibatasi, tautan bertanda tangan memverifikasi email, login/logout, pesan login seragam, rate limit login |
| `ResendMailTransportTest` | Email transaksional dikirim melalui HTTPS ke Resend dengan penerima, sender, subject, dan body yang benar |
| `DataIsolationTest` | Pengguna lain mendapat 404 untuk jurnal/perasaan/percakapan; tidak ada kebocoran di daftar dan ekspor; tamu dialihkan |
| `JournalTest` | Buat/baca/ubah/hapus, validasi, enkripsi at-rest, escape XSS |
| `MoodTest` | 7 suasana, intensitas opsional, validasi, ubah/hapus, kalender, filter tanggal |
| `ChatTest` | Key kosong, persetujuan, sukses + enkripsi + tanpa identitas, konteks riwayat, validasi, 9 jenis kegagalan API (500, 429, 403, 400, 404, respons tidak valid, bukan JSON, diblokir, kosong), putus koneksi, krisis, percakapan sementara tidak masuk DB, hapus, rate limit |
| `MusicTest` | Belum dikonfigurasi, data hanya dari API, lagu tidak lengkap/berbahaya dibuang, hasil kosong, kegagalan API (HTTP 500, bukan JSON, struktur tidak valid, status gagal, koneksi), mood tidak valid, cache, preferensi |
| `SpotifyTest` | Belum dikonfigurasi, token Basic auth + Bearer, keyword per bahasa, token dipakai ulang, pencarian bebas (limit 10), lagu tidak valid dibuang, hasil kosong, kegagalan (token ditolak, 403, 429, 500, bukan JSON, struktur salah, koneksi), refresh token 401, validasi parameter, sumber bawaan |
| `AccountAndPrivacyTest` | Hapus akun (password email benar/salah, autentikasi ulang Google berhasil/gagal/dibatalkan, pemeriksaan identitas Google, cascade, tidak menyentuh pengguna lain), hapus per kategori, ekspor, pengaturan privasi, ganti password |
| `ReflectionServiceTest` | Ringkasan hanya dari data nyata, kondisi tanpa data, tanpa bahasa diagnostik |
| `Unit/CrisisDetectorTest` | Frasa krisis terdeteksi; kalimat biasa (mis. "matikan lampu") tidak |
| `PageTest` | Halaman publik, header keamanan, tanpa statistik palsu |

## Cara menjalankan
```
php artisan test
php artisan test --filter=ChatTest      # satu kelas
vendor\bin\phpunit                      # alternatif
```

## Tes manual yang disarankan (setelah tes otomatis hijau)
1. Daftar memakai alamat yang dimiliki; pastikan tautan verifikasi diterima dan dashboard tetap terkunci sebelum verifikasi.
2. Check-in 3 suasana berbeda; lihat kalender dan grafik; ubah dan hapus satu.
3. Tulis jurnal; cek `journal_entries.body` di phpMyAdmin — harus terlihat acak (terenkripsi).
4. Tanpa API key: buka Curhat dan Musik → harus muncul "belum dikonfigurasi", tanpa balasan/lagu contoh.
5. Isi key (lihat panduan), jalankan `ruangrasa:cek-ai`, `ruangrasa:cek-musik`, dan `ruangrasa:cek-spotify`.
5b. Di halaman Musik pilih Spotify, bahasa Indonesia lalu Inggris, tekan "Putar di sini"; coba juga kotak pencarian.
6. Curhat disimpan vs sementara; periksa tabel `chat_messages` (sementara tidak boleh ada).
7. Kirim kalimat uji krisis, mis. "aku ingin bunuh diri" (hanya untuk menguji) → kartu bantuan muncul.
8. Putuskan internet lalu kirim pesan → pesan error ramah, teks kembali ke kotak input.
9. Buat dua akun; salin URL jurnal akun A, buka di akun B → 404.
10. Hapus semua data, lalu hapus akun; periksa tabel kosong.
11. Coba di HP (lebar ~360px): navigasi bawah, formulir, chat.
