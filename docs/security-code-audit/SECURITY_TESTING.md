# Security Testing

Tanggal: 21 Desember 2026. Lingkungan: lokal test database; tidak ada pengujian destructif terhadap produksi atau pihak ketiga.

| Pengujian | Skenario/tool | Hasil |
|---|---|---|
| Dependency advisory | `composer audit --locked --no-interaction` | Awal: 67 advisori/13 paket. Sesudah pembaruan: tidak ada advisori. |
| PHP syntax | `php -l` pada 114 PHP app/routes/config/database | BERHASIL |
| JavaScript syntax | `node --check` pada 7 `public/js/*.js` | BERHASIL |
| Laravel regression | `php artisan test` | BERHASIL: 198 test, 1.560 assertion (18,23 detik). |
| Login/Remember Me/Google | Test AuthenticationTest | Ada test cookie persisten, restoration, logout rotation, rate limit, dan OAuth callback di suite. |
| IDOR/data isolation | `DataIsolationTest` dan tests akun/chat/music | Test isolasi pengguna tersedia dan lulus pada run suite sebelumnya. |
| Stored XSS | JournalTest/ReviewsTest | Escaping script diuji pada jurnal dan ulasan; lulus pada suite sebelumnya. |
| SQL-like sort | Test baru pada ReviewController | BERHASIL: payload ditolak sebagai opsi sort, fallback ke `latest`, tidak dipantulkan ke HTML. |
| CSRF/security headers | Laravel middleware + PageTest | Header tests tersedia; test suite run sebelumnya lulus. |
| File upload | ContactTest/AccountAndPrivacyTest | MIME/size dan foto profil memiliki tests di suite sebelumnya. |
| Secret-pattern scan | Scan heuristik file tracked; nilai match tidak dicetak | Satu false positive marker PEM pada kode generator VAPID runtime; `.env` tidak tracked. Gitleaks tidak tersedia. |
| SAST/DAST | ZAP, Gitleaks, PHPStan, Pint, ESLint | BELUM DIJALANKAN; tool tidak tersedia atau tidak ada konfigurasi proyek. |
| Browser/integrasi | Chrome/Edge/Firefox/Android, OAuth/AI/music live | BELUM DIUJI pada sesi ini. |

Payload SQL-like yang aman hanya diarahkan ke parameter sort lokal; tidak ada SQL payload terhadap produksi. Google/AI/music request pada suite memakai fakes/mock, bukan serangan layanan pihak ketiga.
