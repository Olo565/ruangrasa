# Changelog UI/UX

## [2026-12-21] Audit awal dan fondasi tema

Halaman/Komponen: layout global dan semua kelompok route/view yang terdaftar.

Masalah sebelum perbaikan: stylesheet global berisi override tema gelap usang (forest gelap/teks putih/Arial) yang menimpa palet terang utama, serta definisi terang parsial di bagian bawah. Reduced-motion tersebar dan belum menjadi fallback global.

Perubahan yang dilakukan:

- Menghapus blok tema gelap usang dari `public/css/app.css`.
- Menambahkan token semantik warna, status, focus, overlay, radius, shadow, dan durasi motion.
- Mengarahkan alias Bootstrap/legacy ke token palet RuangRasa.
- Menambahkan aturan focus-visible global dan reduced-motion global.
- Mempertahankan struktur route, backend, autentikasi, dan data.

File yang dimodifikasi:

- `public/css/app.css`
- `docs/ui-ux-improvement/AUDIT_WEBSITE.md`
- `docs/ui-ux-improvement/DESIGN_SYSTEM.md`
- `docs/ui-ux-improvement/CHANGELOG_UI_UX.md`
- `docs/ui-ux-improvement/TESTING_UI_UX.md`
- `docs/ui-ux-improvement/PROGRESS_UI_UX.md`

Hasil: deklarasi global tidak lagi memaksa tema gelap; komponen lama memakai alias token terang. Ini adalah fondasi, bukan redesign visual lengkap tiap halaman.

Pengujian:

- Status: **BERHASIL untuk regresi aplikasi; BELUM DIUJI di browser**.
- `php artisan route:list --except-vendor`: berhasil, 96 route.
- `php artisan test`: 196 test dan 1.553 assertion lulus setelah perubahan CSS.
- `git diff --check`: berhasil.
- Browser viewport, console, dan visual regression belum diuji.

## Perubahan SEO yang sudah ada di working tree

Pada sesi sebelumnya, perubahan metadata/schema dan lazy-load audio dicatat di `git status` tetapi belum di-commit. Perubahan tersebut dipertahankan dan tidak dihitung sebagai redesign UI/UX dalam progres ini.
