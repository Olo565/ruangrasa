# Audit Code Quality

Tanggal: 21 Desember 2026.

## Hasil

- Struktur Laravel mencakup 23 controller, 28 model, 7 service, middleware security, command, mail transport, rules, support, dan enums.
- `composer.json` memakai PHP `^8.2`, Laravel `^12.0`; `package.json`/`package-lock.json` tidak tersedia, frontend berupa JavaScript biasa di `public/js`.
- Ada 114 file PHP pada `app`, `routes`, `config`, dan `database` yang berhasil lolos `php -l`.
- Tujuh file JavaScript publik lolos `node --check`.
- Tidak ditemukan penggunaan `Request::all()` untuk write controller saat pemindaian awal. Penggunaan `forceFill` terbatas pada alur server yang punya alasan; mass assignment User diperketat.
- Raw SQL/DB expressions yang ditemukan berupa ekspresi counter dan `COUNT`/aggregate tetap; input sorting di-review memakai whitelist.
- Test suite menggunakan PHPUnit; tidak tersedia `vendor/bin/pint`, PHPStan, ESLint, atau package manager frontend pada checkout ini.

## Perubahan

- `app/Models/User.php`: kolom sensitif/provider/path dihapus dari `$fillable`.
- `app/Http/Controllers/AuthController.php`: atribut Google baru dipasang melalui `forceFill` setelah userinfo terverifikasi.
- `tests/Feature/AuthenticationTest.php`: test proteksi mass assignment.
- `tests/Feature/ReviewsTest.php`: test SQL-like sort input.
- `composer.lock`: paket teradvisori diperbarui.

Tidak dilakukan refactor besar karena tidak ada hasil profiling/bug yang mendukungnya. Review panjang controller dan duplikasi lintas controller perlu menjadi pekerjaan lanjutan yang dipandu metrik/tests, bukan perubahan massal.
