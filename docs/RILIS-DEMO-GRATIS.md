# Rilis demo publik gratis

Panduan ini menyiapkan demo RuangRasa di Render, memakai Supabase Free untuk PostgreSQL, dan Resend untuk email verifikasi/reset melalui HTTPS. Paket gratis punya batas tidur, jeda proyek, kuota, serta tidak menyediakan jaminan backup/uptime. Gunakan hanya untuk demo dan data uji; jangan mengundang publik memasukkan jurnal pribadi sebelum ada hosting, backup, dan dukungan yang layak.

## Yang disiapkan di proyek

- `Dockerfile` menjalankan Laravel 12 + Apache/PHP 8.3 dan ekstensi PostgreSQL.
- `docker/render-entrypoint.sh` menjalankan migration lalu Apache pada port yang diberikan Render.
- `render.yaml` menyiapkan service gratis dan menandai rahasia sebagai input manual.
- Mailer `resend_http` mengirim email lewat HTTPS. Render Free memblokir SMTP keluar pada port 25, 465, dan 587.
- Aplikasi memaksa URL HTTPS di production, mempercayai header proxy Render, dan mengaktifkan HSTS serta secure session cookie.

## 1. Cabut kredensial Gmail lama

App Password Gmail lokal pernah terekspos di sesi kerja. Cabut di pengaturan Google, lalu buat yang baru bila masih diperlukan untuk pengembangan lokal. Jangan pakai Gmail SMTP pada Render Free; port SMTP-nya diblokir.

## 2. Buat repo GitHub privat

Buat repo kosong dan **Private**. Dari terminal di folder proyek:

```powershell
git init
git add .
git status --short
git check-ignore .env
```

Pastikan `.env` tidak ada di daftar file yang akan dikirim. `.env` harus diabaikan Git. Setelah itu:

```powershell
git commit -m "Prepare RuangRasa demo deployment"
git branch -M main
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git push -u origin main
```

Jangan pernah membuat repo ini publik: file konfigurasi atau riwayat Git dapat berisi rahasia lama. Jika `.env` pernah masuk ke Git, hapus rahasianya dari riwayat dan rotasi semua key terkait.

## 3. Buat database Supabase

1. Buat project Free dan pilih region terdekat.
2. Buka **Connect** dan salin connection string PostgreSQL yang memakai pooler bila koneksi direct tidak tersedia.
3. Simpan string itu sebagai `DB_URL` rahasia di Render. Pastikan query string connection mencantumkan `sslmode=require`.
4. Jangan masukkan database password ke GitHub atau chat.

Render menjalankan `php artisan migrate --force` saat container mulai. Jangan jalankan seeder demo di database publik.

## 4. Siapkan alamat email pengirim

1. Buat akun Resend dan tambahkan domain email milikmu (domain ini mungkin memerlukan biaya pendaftaran).
2. Tambahkan record DNS SPF/DKIM yang diberikan Resend, lalu tunggu sampai domain berstatus terverifikasi.
3. Buat API key pengiriman dan simpan untuk environment `RESEND_API_KEY`.
4. Atur `MAIL_FROM_ADDRESS=noreply@subdomain.domainmu` dan `MAIL_FROM_NAME=RuangRasa` sesuai domain yang sudah diverifikasi.

Resend Free saat ini mencantumkan 3.000 email/bulan dan 100 email/hari. Alamat sender yang belum diverifikasi dapat ditolak; verifikasi akun publik tidak akan berfungsi sampai sender siap.

## 5. Buat layanan Render

1. Hubungkan repo privat GitHub ke Render.
2. Pilih **New → Blueprint** agar Render membaca `render.yaml`, atau buat Web Service dengan runtime Docker.
3. Isi environment variables yang ditandai **sync false**:
   - `APP_KEY`: buat key khusus production dengan `php artisan key:generate --show` di laptop; salin langsung ke dashboard Render dan simpan backup aman.
   - `APP_URL`: URL HTTPS `onrender.com` setelah service dibuat.
   - `DB_URL`: connection string Supabase.
   - `RESEND_API_KEY` dan `MAIL_FROM_ADDRESS`.
   - `GEMINI_API_KEY`, `JAMENDO_CLIENT_ID`, Spotify credentials, dan Google OAuth jika fitur tersebut akan dibuka.
   - `GOOGLE_REDIRECT_URI`: `https://URL-RENDER/masuk/google/kembali`.
4. Klik deploy. Pantau log. Health check memakai `/up`; migration berjalan saat container mulai.
5. Di Google Cloud Console, tambahkan URL callback HTTPS yang sama ke OAuth client. Jangan aktifkan Google OAuth sebelum URL publik final tersedia.

`render.yaml` sengaja tidak menyimpan nilai rahasia. Environment variable rahasia hanya dimasukkan lewat dashboard penyedia.

## 6. Uji sebelum membagikan URL

- Daftar memakai email yang benar-benar kamu miliki; tautan verifikasi harus menuju URL HTTPS publik.
- Pastikan akun belum terverifikasi tidak dapat membuka dashboard.
- Uji reset password, login Google (jika diaktifkan), logout, jurnal, penghapusan akun, dan health check.
- Periksa log deploy dan pastikan tidak ada secret, stack trace, atau error migration.
- Periksa bahwa `/`, CSS, dan JavaScript tampil melalui HTTPS tanpa mixed content.
- Pastikan semua layanan eksternal yang diaktifkan punya key valid dan kuota yang dipahami.

## Batas demo gratis

- Render Free mematikan service setelah 15 menit tanpa trafik; kunjungan berikutnya menunggu service menyala kembali. Filesystem service tidak persisten saat deploy/restart.
- Supabase Free dapat menjeda project setelah periode tidak aktif dan punya batas kapasitas. Ekspor database secara manual berkala; jangan menganggapnya backup produksi.
- Email memerlukan domain pengirim terverifikasi. `onrender.com` bukan domain pengirim email yang kamu miliki.
- Gemini, Jamendo, Spotify, dan email punya kuota/kebijakan masing-masing. Jamendo gratis hanya untuk penggunaan non-komersial; periksa syarat terkini sebelum publikasi.
- Sebelum menerima pengguna sungguhan, isi kontak pengelola di kebijakan privasi, jelaskan retensi dan pemrosesan data, tinjau aturan perlindungan data yang berlaku, sediakan backup teruji, dan pindah ke layanan yang menjamin penyimpanan serta pemulihan data.

## Dokumentasi penyedia

- [Deploy Laravel dengan Docker di Render](https://render.com/docs/deploy-php-laravel-docker)
- [Batas layanan gratis Render](https://render.com/docs/free)
- [Jeda project gratis Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Harga dan kuota email Resend](https://resend.com/pricing)
- [Panduan pengirim Gmail](https://support.google.com/mail/answer/81126)
