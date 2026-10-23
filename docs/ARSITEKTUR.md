# Arsitektur RuangRasa

## Gambaran
Aplikasi Laravel 12 monolit dengan Blade. Tidak ada SPA; JavaScript hanya untuk chat (fetch), grafik SVG, konfirmasi hapus, dan satu-pemutar-audio.

```
Browser ──> routes/web.php ──> Controller ──> Model (Eloquent, selalu lewat relasi $request->user())
                                   │
                                   ├──> GeminiService   ──HTTP──> Google Gemini API
                                   ├──> JamendoService  ──HTTP──> Jamendo API
                                   ├──> ReflectionService (hitung ringkasan mingguan dari DB)
                                   └──> CrisisDetector (pola kata krisis)
```

## Struktur folder penting
| Lokasi | Isi |
|---|---|
| `app/Enums/Mood.php` | 7 suasana hati: label, ikon, warna, tag musik, kata kunci pencarian |
| `app/Services/` | `GeminiService`, `JamendoService`, `ReflectionService` |
| `app/Support/CrisisDetector.php` | Deteksi pola kata krisis |
| `app/Exceptions/` | Exception khusus AI/Musik (pesan sudah ramah pengguna) |
| `app/Http/Controllers/` | Satu controller per area fitur |
| `app/Http/Middleware/SecurityHeaders.php` | Header keamanan, `no-store` untuk halaman login |
| `app/Console/Commands/` | `ruangrasa:cek-ai`, `ruangrasa:cek-musik` |
| `config/ruangrasa.php` | Batas panjang pesan/jurnal, batas rate, nomor darurat |
| `config/services.php` | Konfigurasi Gemini dan Jamendo (dibaca dari `.env`) |
| `resources/views/` | Blade: `layouts/`, `partials/`, per fitur |
| `public/css/app.css`, `public/js/app.js` | Gaya dan skrip (tanpa build step/Node) |
| `lang/id/` | Pesan validasi dan auth berbahasa Indonesia |

## Keputusan desain
1. **Isolasi data:** semua query lewat relasi milik pengguna (`$request->user()->journalEntries()->findOrFail($id)`). ID milik orang lain menghasilkan 404, bukan 403, supaya keberadaan data tidak bocor.
2. **Enkripsi at-rest:** cast `encrypted` pada isi/judul jurnal, catatan perasaan, judul sesi dan isi pesan percakapan. Konsekuensi: isi tidak bisa dicari lewat SQL dan `APP_KEY` wajib dicadangkan.
3. **`generateContent` (stateless) untuk Gemini**, bukan Interactions API. Dokumentasi Gemini per Okt 2026 menjadikan Interactions API sebagai default dan `generateContent` berstatus legacy namun tetap didukung penuh. `generateContent` dipilih karena riwayat kita kelola sendiri (tidak ada penyimpanan interaksi di sisi Google atas nama aplikasi). Seluruh logika terisolasi di `GeminiService`, sehingga migrasi nanti hanya menyentuh satu file.
4. **Pesan disimpan setelah AI berhasil.** Jika AI gagal, pesan pengguna tidak disimpan dan dikembalikan ke kotak input (tidak ada pesan menggantung).
5. **Percakapan sementara** disimpan di sesi server (`session('temp_chat')`, maksimal 40 pesan), bukan di database. Hilang saat dihapus, logout, atau sesi berakhir. Sesi dienkripsi (`SESSION_ENCRYPT=true`).
6. **Tanpa data palsu:** jika API belum dikonfigurasi, UI menampilkan status jelas; tidak ada balasan atau lagu contoh.
7. **Rate limiting** (`AppServiceProvider`): login 6/menit per email+IP, registrasi 10/jam per IP, chat 8/menit dan 150/hari per pengguna, musik 20/menit.
8. **Sesi autentikasi**: middleware `auth.session` mengikat sesi ke hash password; ganti password memaksa perangkat lain masuk ulang.
9. **Tanggal** disimpan sebagai `DATE` dan dibandingkan dengan `whereDate` agar sama di MySQL dan SQLite (tes).

## Alur Teman Curhat
1. Pengguna menyetujui pemrosesan AI eksternal (sekali; bisa dicabut di Pengaturan).
2. `POST /curhat/{id}/pesan` (atau `/curhat/sementara/pesan`): validasi panjang → `CrisisDetector` → cek persetujuan → `GeminiService::reply()` dengan riwayat terakhir.
3. Sukses: simpan 2 pesan (atau tambahkan ke sesi), balas JSON `{reply, crisis}`. Gagal: JSON `{error, crisis}` dengan status 502/503/403.
4. Jika `crisis=true`, UI menampilkan kartu bantuan (112, Healing119) walau AI gagal.
