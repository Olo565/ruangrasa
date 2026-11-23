# Integrasi API

Semua pemanggilan API dilakukan dari backend Laravel. API key hanya dibaca dari `.env` melalui `config/services.php`; tidak pernah dikirim ke browser atau dicatat di log.

## 1. Google Gemini (Teman Curhat)
Sumber: https://ai.google.dev/gemini-api/docs, halaman harga Gemini API (diperiksa 21 Okt 2026).

- **Berkas:** `app/Services/GeminiService.php`
- **Endpoint:** `POST {GEMINI_BASE_URL}/models/{GEMINI_MODEL}:generateContent` (bawaan `https://generativelanguage.googleapis.com/v1beta`)
- **Autentikasi:** header `x-goog-api-key` (bukan di URL, supaya tidak masuk log).
- **Payload:** `systemInstruction` (persona dan batasan), `contents` (giliran bergantian user/model), `generationConfig` (temperature 0.9, `maxOutputTokens`).
- **Model:** bawaan `gemini-3.8-flash`. Pada halaman harga saat diperiksa, model berikut tercantum **dengan free tier**: `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-2.5-flash`. Ketersediaan dan kuota nyata bergantung pada akun dan wilayahmu; cek di Google AI Studio. Ganti lewat `GEMINI_MODEL`. Angka kuota sengaja tidak ditulis di sini karena berubah-ubah.
- **Catatan versi API:** Interactions API kini default di dokumentasi Google; `generateContent` berstatus legacy namun masih didukung penuh. Jika suatu hari dihentikan, ubah hanya `GeminiService`.
- **Penanganan error:** timeout/koneksi (`network`), 429 kuota (`quota`), 401/403 & 400 "API key" (`auth`), 404 model (`model`), 400 wilayah (`region`), 5xx (`server`), JSON/struktur tidak valid (`invalid_response`), diblokir keamanan (`blocked`). Pengguna melihat pesan ramah; log hanya mencatat kode status.
- **Privasi:** isi pesan dan konteks sesuai `ruangrasa.chat.history_limit` (default 20 pesan; maksimal 3000 karakter per pesan) dikirim ke provider yang ditampilkan di layar persetujuan. Identitas akun tidak ditambahkan otomatis, tetapi teks pribadi yang pengguna masukkan ikut terkirim. Jika primary gagal, request yang sama dapat dikirim ke provider cadangan yang ditampilkan. Kebijakan dan retensi mengikuti provider serta jenis akun; tautan kebijakan tersedia di UI.
- **Batas:** 1500 karakter per pesan; 8 pesan/menit dan 150/hari per pengguna (ubah di `config/ruangrasa.php`).
- **Uji:** `php artisan ruangrasa:cek-ai`.

## 2. Groq (alternatif Teman Curhat)

- **Berkas:** `app/Services/GeminiService.php`
- **Endpoint:** `POST {GROQ_BASE_URL}/chat/completions` (bawaan `https://api.groq.com/openai/v1`)
- **Autentikasi:** `Authorization: Bearer` dengan `GROQ_API_KEY`.
- **Urutan provider:** `AI_PROVIDER=auto` memilih Groq lebih dulu jika tersedia; `gemini` atau `groq` mengatur provider utama dan provider lain menjadi cadangan; `gemini_only` menonaktifkan Groq. Layar persetujuan menampilkan urutan yang akan dicoba.
- **Privasi:** baca [dokumentasi data Groq](https://console.groq.com/docs/your-data); pengaturan serta pengecualian retensi dapat bergantung pada fitur dan pengaturan akun pengelola.
- **Uji:** `tests/Feature/ChatTest.php` memakai HTTP fake untuk jalur Groq dan failover ke Gemini, tanpa menghubungi API sungguhan.

## 3. Jamendo (musik)
Sumber: https://developer.jamendo.com/v3.0/docs dan Syarat Penggunaan API (https://devportal.jamendo.com/api_terms_of_use), diperiksa 21 Okt 2026.

- **Berkas:** `app/Services/JamendoService.php`
- **Endpoint:** `GET https://api.jamendo.com/v3.0/tracks/` dengan `client_id`, `format=json`, `fuzzytags` (OR antar-tag; yang cocok banyak tag lebih dulu), `vocalinstrumental=instrumental` (opsional), `include=musicinfo`, `imagesize`, `audioformat=mp31`, `boost=popularity_month`, `groupby=artist_id`.
- **Validasi respons:** wajib `headers.status=success` dan `headers.code=0`, serta `results` berupa daftar. Setiap lagu harus punya id, nama, artis, URL audio dan URL halaman `https`; yang tidak lengkap dibuang. Tidak ada judul atau tautan yang dikarang.
- **Pemutaran:** elemen `<audio>` memakai URL streaming dari API. RuangRasa **tidak mengunduh atau meng-host ulang** musik.
- **Syarat yang dipatuhi:** kredit artis dan Jamendo, tautan ke halaman lagu di Jamendo, tautan lisensi Creative Commons per lagu, cache hanya singkat (10 menit, `JAMENDO_CACHE_SECONDS`), kebijakan privasi tersedia.
- **PENTING — lisensi:** API Jamendo **gratis hanya untuk penggunaan non-komersial**. Penggunaan komersial (termasuk iklan atau pendapatan afiliasi) memerlukan lisensi/izin dari Jamendo. Jangan mengklaim semua musiknya bebas untuk komersial.
- **Rekomendasi:** pemetaan suasana → tag (di `Mood::musicTags()`) hanyalah heuristik. UI menyatakan musik tidak menjamin menyembuhkan sedih/cemas.
- **Uji:** `php artisan ruangrasa:cek-musik`.

## 3. Spotify (musik Indonesia dan Inggris)
Sumber: Spotify for Developers — changelog Februari dan Juli 2026, panduan migrasi Februari 2026, dokumentasi Client Credentials dan Embeds (diperiksa 21 Okt 2026).

- **Berkas:** `app/Services/SpotifyService.php`; uji dengan `php artisan ruangrasa:cek-spotify`.
- **Pencarian:** alur *Client Credentials* (`POST https://accounts.spotify.com/api/token`, Basic auth Client ID:Secret). Token aplikasi disimpan di cache singkat. Pengguna tidak perlu menghubungkan akun untuk mencari lagu.
- **Endpoint pencarian:** `GET https://api.spotify.com/v1/search?type=track&market=ID&limit=…`. Sejak Feb 2026 `limit` maksimum **10** (bawaan 5). Pencarian mood memakai 2 kata kunci × 5 hasil; pencarian bebas memakai 10 hasil.
- **Bahasa lagu:** pilihan *Indonesia / Inggris / Keduanya* hanya mengganti kata kunci mood (`Mood::spotifyKeywords()`), karena Spotify mencocokkan kata pada judul/artis/album dan tidak punya filter bahasa. Jadi kecocokan bahasa dan suasana bersifat **perkiraan**. Kotak pencarian bebas (judul/artis) memberi kendali penuh. `SPOTIFY_MARKET=ID` menentukan katalog yang tersedia.
- **Pemutaran:** pengguna dapat menghubungkan akun melalui OAuth Authorization Code dengan PKCE (`state` diverifikasi, verifier hanya di sesi). Access/refresh token tersimpan dalam atribut database terenkripsi Laravel; endpoint token login mengirim access token singkat dengan `Cache-Control: no-store`. Pemutaran penuh menggunakan Web Playback SDK dan scope `streaming`, `user-read-playback-state`, `user-modify-playback-state`, `user-read-email`, dan `user-read-private`. Tanpa akun terhubung, pemutar memakai Spotify Embed resmi yang mungkin hanya menyediakan preview. Tidak ada unduhan atau hosting ulang.
- **Validasi:** lagu tanpa ID valid, tanpa artis, atau `is_playable=false` dibuang; tidak ada data karangan. Cache hasil hanya 10 menit (`SPOTIFY_CACHE_SECONDS`).
- **Syarat dan batas Spotify (penting):**
  - Aplikasi mode pengembangan **mensyaratkan pemilik akun developer berlangganan Spotify Premium**; jika langganan berhenti, aplikasi berhenti bekerja.
  - Mode pengembangan ditujukan untuk eksperimen/proyek pribadi non-komersial; kuota dihitung per akun developer dan 429 dapat membawa `reason: QUOTA_EXCEEDED`.
  - Field `popularity` dan `available_markets` sudah dihapus dari respons; kode tidak memakainya.
  - Web Playback SDK memerlukan Premium dan ketersediaan konten ditentukan Spotify untuk akun/perangkat/wilayah. Lagu yang tidak dapat diputar penuh memberi pesan dan tautan Buka Spotify.
  - Spotify menyatakan Web Playback SDK tidak boleh digunakan pada proyek komersial tanpa persetujuan tertulis terlebih dahulu. Pastikan status penggunaan RuangRasa sesuai sebelum produksi.
  - Daftarkan callback yang persis sama dengan `SPOTIFY_REDIRECT_URI` di Spotify Developer Dashboard. Mode pengembangan Spotify membatasi aplikasi baru hingga 5 pengguna yang diizinkan; pemilik app juga wajib tetap Premium.
  - Konten Spotify tidak boleh dipakai untuk melatih model AI; RuangRasa tidak melakukannya.

## 4. Alternatif: YouTube
Jika Jamendo tidak bisa dipakai, halaman Musik menyediakan **tautan pencarian resmi** YouTube (dibuka di tab baru). Embedded Player (https://developers.google.com/youtube/iframe_api_reference) **belum diimplementasikan** karena membutuhkan ID video nyata (tidak boleh dikarang) dan YouTube Data API tidak diasumsikan gratis tanpa batas (ada kuota). Pengembangan lanjutan yang aman: pengguna menempelkan tautan YouTube miliknya sendiri, lalu aplikasi menyematkannya lewat `youtube-nocookie.com`.

## 5. OpenRouter (tidak dipakai)
Tidak diperlukan karena Gemini free tier tersedia. Jika dibutuhkan, tambahkan service baru dengan antarmuka `reply()` yang sama dan pastikan hanya memakai model berlabel gratis.
