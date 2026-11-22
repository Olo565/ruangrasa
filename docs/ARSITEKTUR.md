# Arsitektur RuangRasa

## Gambaran
Aplikasi Laravel 12 monolit dengan Blade. Tidak ada SPA; JavaScript hanya untuk chat (fetch), grafik SVG, konfirmasi hapus, dan satu-pemutar-audio.

```
Browser ──> routes/web.php ──> Controller ──> Model (Eloquent, selalu lewat relasi $request->user())
                                   │
                                   ├──> GeminiService   ──HTTP──> Gemini / Groq API (primary + fallback)
                                   ├──> JamendoService  ──HTTP──> Jamendo API
                                   ├──> ReflectionService (hitung ringkasan mingguan dari DB)
                                   └──> CrisisDetector (pola kata krisis)
```

## Struktur folder penting
| Lokasi | Isi |
|---|---|
| `app/Enums/Mood.php` | 7 suasana hati: label, ikon, warna, tag musik, kata kunci pencarian |
| `app/Services/` | `GeminiService`, `JamendoService`, `ReflectionService` |
| `app/Support/CrisisDetector.php` | Triase heuristik konteks risiko; bukan diagnosis |
| `app/Exceptions/` | Exception khusus AI/Musik (pesan sudah ramah pengguna) |
| `app/Http/Controllers/` | Satu controller per area fitur |
| `app/Http/Middleware/SecurityHeaders.php` | Header keamanan, `no-store` untuk halaman login |
| `app/Console/Commands/` | `ruangrasa:cek-ai`, `ruangrasa:cek-musik` |
| `config/ruangrasa.php` | Batas panjang pesan/jurnal, batas rate, nomor darurat |
| `config/services.php` | Konfigurasi Gemini, Groq, musik, dan provider AI (dibaca dari `.env`) |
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
2. `POST /curhat/{id}/pesan` (atau `/curhat/sementara/pesan`): validasi pesan → triase heuristik `CrisisDetector` (none/unclear/ideation/imminent) dengan konteks pesan terbaru → cek persetujuan.
3. Sinyal imminent mendapat respons keselamatan lokal tanpa request ke penyedia AI. Tingkat lain menggunakan `GeminiService::reply()` dengan konteks sesuai `ruangrasa.chat.history_limit` (default 20 pesan); provider dan urutan failover mengikuti `AI_PROVIDER` serta kunci yang tersedia.
4. Respons JSON memuat `{reply, crisis, risk_level}`. Bila ada sinyal risiko, UI menampilkan kartu bantuan meski AI gagal. Deteksi ini heuristik, bukan penilaian klinis atau layanan darurat.
