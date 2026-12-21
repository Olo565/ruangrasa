# Audit Keamanan RuangRasa

Tanggal: 21 Desember 2026. Target: source code lokal, bukan server produksi. Nilai rahasia tidak dicatat.

## Ringkasan

- Composer audit awal menemukan 67 advisory pada 13 paket terkunci, termasuk severity tinggi. Dependency terdampak diperbarui dalam constraint Composer yang ada; audit ulang menghasilkan `No security vulnerability advisories found`.
- Tidak ditemukan SQL query yang menggabungkan input pengguna secara langsung dalam pemeriksaan `DB::raw`, raw query, dan sorting/filtering yang ditemukan. Sorting ulasan memakai whitelist.
- Blade memakai escaping default pada output pengguna. Dua raw Blade di ulasan memakai `nl2br(e(...))`. Markdown Curhat melakukan escaping HTML sebelum format Markdown terbatas.
- Route web menggunakan CSRF Laravel; pengecualian hanya scheduler internal yang memvalidasi bearer token dan memiliki rate limit.
- Route privat dibatasi auth/verified; moderasi memakai gate `can:moderate-reviews`; akses resource jurnal/check-in/chat/media umumnya melalui relasi pengguna aktif. Test IDOR/data isolation tersedia.
- Upload foto divalidasi sebagai image JPG/JPEG/PNG/WebP, maksimal 2 MB dan dimensi dibatasi. Lampiran bantuan membatasi MIME dan ukuran.
- `.env` tidak terdaftar sebagai file Git (terverifikasi `git ls-files --error-unmatch .env` gagal karena tidak dilacak); `.gitignore` dan `.dockerignore` mengecualikan env.
- Ada CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS production, dan `X-Robots-Tag` untuk route privat. CSP masih mengizinkan `'unsafe-inline'`; ini mengurangi kekuatan mitigasi XSS dan perlu ditangani lewat nonce/hash bertahap sebelum dihapus karena Blade memiliki inline script/style.
- Template deploy `render.yaml` menetapkan `APP_ENV=production`, `APP_DEBUG=false`, `SESSION_ENCRYPT=true`, dan `SESSION_SECURE_COOKIE=true`; nilai runtime hosting tetap belum diperiksa.

## Temuan

### [SEC-DEP-001] Dependency PHP rentan pada lockfile

Kategori: Security / Dependency.

Severity: **High** (audit awal memuat beberapa advisory high; total 67 pada 13 paket).

Lokasi: `composer.lock`.

Deskripsi: Composer menyatakan versi terkunci berada pada rentang rentan; termasuk Laravel, Guzzle, Symfony, JWT, dotenv, CommonMark, Carbon, dan PKI framework.

Dampak: Bergantung pada advisory, termasuk risiko request/proxy handling, routing/header parsing, parsing input, dan kriptografi.

Reproduksi: `composer audit --locked --no-interaction` sebelum pembaruan.

Perbaikan: Update terarah 13 paket rentan bersama dependency yang diperlukan (`--with-all-dependencies`); 2 install, 30 update, 0 removal. `composer.json` constraints tidak diubah.

Pengujian ulang: `composer audit --locked --no-interaction` menyatakan tidak ada advisory; seluruh test Laravel lulus.

Status: **VERIFIED**.

### [SEC-MASS-001] Kolom identitas dan storage User dapat diisi mass assignment

Kategori: Security / Mass assignment.

Severity: **Medium (defense-in-depth)**.

Lokasi: `app/Models/User.php`, `app/Http/Controllers/AuthController.php`.

Deskripsi: `google_id`, `password_set`, dan `profile_photo_path` sebelumnya tercantum di `$fillable`. Alur saat ini memvalidasi input secara spesifik, tetapi konfigurasi model memperbesar risiko jika kelak data request diteruskan ke `create`/`fill` secara umum.

Dampak: Dapat membuka modifikasi atribut keamanan/identitas melalui implementasi controller baru yang tidak hati-hati.

Reproduksi: Buat model dengan atribut sensitif melalui constructor mass assignment; setelah perbaikan atribut tersebut tidak terisi.

Perbaikan: `$fillable` dibatasi ke `name`, `email`, `password`. Pembuatan akun Google mengisi provider ID dan flag password hanya melalui `forceFill` pada profil Google yang telah diverifikasi.

Pengujian ulang: Test mass assignment baru dan test OAuth Google di suite lulus.

Status: **VERIFIED**.

### [SEC-CSP-001] CSP mengizinkan inline script/style

Kategori: Security configuration.

Severity: **Medium (accepted technical debt)**.

Lokasi: `app/Http/Middleware/SecurityHeaders.php`.

Deskripsi: `script-src` dan `style-src` menyertakan `'unsafe-inline'` karena halaman mempunyai inline code. Tidak ada CSP nonce/hash end-to-end pada audit ini.

Dampak: Jika terjadi injection di tempat lain, CSP lebih lemah dalam memblokir eksekusi inline.

Perbaikan: Belum dilakukan karena memerlukan migrasi inline script/style dan validasi integrasi. CSP tetap mengunci origin, `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors`, serta daftar domain eksternal.

Pengujian ulang: Test header yang tersedia lulus; CSP nonce/browser audit belum dilakukan.

Status: **OPEN / hardening lanjutan**.

## Pemeriksaan tanpa temuan yang dapat direproduksi

- SQL injection: ekspresi raw yang ditemukan adalah counter/count konstan. Sorting ulasan whitelist `latest/highest/lowest/popular`; test payload SQL-like ditambahkan.
- XSS: `innerHTML` ada pada renderer Markdown yang meng-escape HTML dahulu, markup ikon/status statis, dan fragmen HTML same-origin hasil Blade. Konten ulasan/jurnal memiliki test escaping. Belum dilakukan fuzz browser dinamis terhadap seluruh sink.
- CSRF: Laravel web middleware aktif; tidak ada perubahan data melalui GET yang ditemukan pada route bisnis utama. Scheduler dikecualikan dengan bearer-token check dan throttle.
- Authentication: login meregenerasi session, Remember Me memakai Laravel recaller, logout dites menghapus cookie/rotasi token; rate limit aktif. Google OAuth state divalidasi dan callback memverifikasi identitas.
- Authorization/IDOR: tes isolasi mencakup jurnal, mood, chat, musik, dan operasi akun; moderasi dibatasi gate.
- SSRF: integrasi memakai URL endpoint yang ditentukan config/konstanta; link musik yang disimpan divalidasi host. Push endpoint dibatasi host yang didukung.
- Database: foreign keys, unique constraints, dan index hadir di migration utama. Tidak ada query production ke database yang dijalankan untuk audit ini.
- Secret scan heuristik pada tracked files hanya cocok dengan marker PEM di `PushNotificationService.php`; pemeriksaan baris menunjukkan kode membentuk PEM secara runtime dari scalar, bukan private key literal. `.env` ignored dan tidak tracked. Automated scanner seperti Gitleaks tidak tersedia, jadi ini bukan jaminan sejarah Git bebas secret.

## Batas audit

Tidak ada ZAP, SAST khusus, browser automation, penetrasi staging/produksi, atau review log produksi yang dilakukan. Tidak ada klaim “100% aman”. Pemeriksaan manual berbasis source dan test otomatis tidak menggantikan penetration test independen.
