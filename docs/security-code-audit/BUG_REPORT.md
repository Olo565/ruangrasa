# Bug Report dan Bug Hunting

Tanggal: 21 Desember 2026.

## Temuan

### [BUG-SEC-001] Atribut keamanan User dapat diisi melalui mass assignment

Kategori: Security / Logic.

Severity: Medium.

Lokasi: `app/Models/User.php`; pembuatan akun Google di `app/Http/Controllers/AuthController.php`.

Deskripsi: Kolom provider identity, status password, dan path foto termasuk `$fillable`, meskipun alur controller sekarang memakai validasi terbatas.

Dampak: Risiko perubahan autentikasi/identitas jika alur mendatang memakai `$request->all()` atau `create($validated)` yang keliru.

Reproduksi: Membuat instance User dari array yang berisi `google_id`, `email_verified_at`, `password_set`, atau `profile_photo_path`.

Perbaikan: Allowlist fillable dipersempit; OAuth terverifikasi menggunakan `forceFill` khusus server.

Pengujian ulang: Test baru memastikan atribut tersebut tidak terisi dan suite OAuth berjalan.

Status: VERIFIED.

### [BUG-INPUT-001] Payload sort mirip SQL tidak boleh mengubah query

Kategori: Security / Input handling.

Severity: Low.

Lokasi: `app/Http/Controllers/ReviewController.php`, `tests/Feature/ReviewsTest.php`.

Deskripsi: Pemeriksaan kode menunjukkan sort sudah memakai whitelist; ditambahkan regression test untuk payload query berbahaya agar kontrak ini tetap terjaga.

Dampak: Tanpa whitelist, sorting dinamis dapat menjadi injection atau error query.

Reproduksi: GET `/rating-ulasan?sort=latest%27%20OR%201%3D1%20--`.

Perbaikan: Implementasi whitelist yang sudah ada dipertahankan; test memastikan fallback `latest` dan payload tidak dirender.

Pengujian ulang: Test fitur baru lulus.

Status: VERIFIED.

## Bug lain

Tidak ditemukan bug baru yang dapat direproduksi melalui suite yang dijalankan. Ini tidak menandakan semua alur browser/integrasi eksternal bebas bug; daftar yang belum diuji terdapat pada `SECURITY_TESTING.md` dan `PERFORMANCE_AUDIT.md`.
