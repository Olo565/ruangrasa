# Changelog Security

## [2026-12-21] Pembaruan dependency keamanan dan hardening model User

Jenis: Dependency security / mass assignment / regression coverage.

File yang diubah:

- `composer.lock`
- `app/Models/User.php`
- `app/Http/Controllers/AuthController.php`
- `tests/Feature/AuthenticationTest.php`
- `tests/Feature/ReviewsTest.php`
- seluruh file dokumentasi di `docs/security-code-audit/`

Alasan: `composer audit` melaporkan 67 advisory di 13 dependency; model User menerima terlalu banyak atribut sensitif melalui mass assignment meskipun controller saat ini sudah memvalidasi input; test SQL-like sort belum ada.

Solusi: update dependency terdampak dalam batas versi composer yang tersedia; sempitkan `$fillable`; isi Google identity hanya pada alur OAuth yang tervalidasi; tambahkan test mass assignment dan sort payload.

Hasil pengujian: Composer audit setelah update menyatakan tidak ada advisory; `composer validate --no-check-publish` valid; suite akhir lulus 198 test/1.560 assertion; syntax PHP/JS dan `git diff --check` lulus.
