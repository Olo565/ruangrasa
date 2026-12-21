@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Bantuan RuangRasa: Panduan Curhat, Jurnal, dan Check-in')
@section('meta_description', 'Panduan memakai RuangRasa: Teman Curhat AI, check-in perasaan, jurnal emosi, musik pendamping, dan pengaturan akun.')
@section('content')
<div class="rr-prose">
    @include('partials.public-breadcrumbs')
    <h1 class="rr-h h2 mb-3">Bantuan</h1>
    <p class="text-muted">Panduan praktis memakai RuangRasa. Untuk pengenalan fitur, baca <a href="{{ route('about') }}">tentang RuangRasa</a> atau <a href="{{ route('guide.journal') }}">panduan jurnal emosi</a>.</p>

    <section class="rr-panel rr-support-panel mt-4" aria-labelledby="reviews-access-title">
        <span class="rr-support-mark"><i class="bi bi-star" aria-hidden="true"></i></span>
        <div class="flex-grow-1">
            <h2 class="rr-h h4" id="reviews-access-title">Rating &amp; Ulasan</h2>
            <p class="text-muted mb-2">Bagikan masukan tentang pengalamanmu menggunakan RuangRasa atau baca ulasan komunitas.</p>
            <a class="btn btn-outline-primary btn-sm" href="{{ route('reviews.index') }}">Lihat Rating &amp; Ulasan</a>
        </div>
    </section>

    <h2 class="rr-h h4 mt-4">Butuh bantuan sekarang?</h2>
    @include('partials.crisis-card')

    <section class="rr-panel rr-support-panel mt-4" id="laporkan-masalah" aria-labelledby="report-issue-title">
        <span class="rr-support-mark"><i class="bi bi-chat-square-text" aria-hidden="true"></i></span>
        <div class="flex-grow-1">
            <h2 class="rr-h h4" id="report-issue-title">Laporkan masalah atau sampaikan pengaduan</h2>
            <p class="text-muted mb-0">Untuk kendala akun, fitur yang tidak berfungsi, atau masukan tentang layanan, kirim pesan langsung melalui formulir berikut.</p>
        </div>
    </section>

    <section class="rr-panel mt-3" aria-labelledby="contact-form-title">
        <h3 class="rr-h h5" id="contact-form-title">Formulir kontak</h3>
        <p class="text-muted small">Pesanmu akan ditinjau oleh pengelola RuangRasa.</p>

        @if ($errors->any())
            <div class="rr-alert rr-alert-err" role="alert">
                <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
                <div>
                    <strong>Pesan belum berhasil dikirim.</strong>
                    <ul class="mb-0 ps-3">
                        @foreach ($errors->all() as $error)
                            <li>{{ $error }}</li>
                        @endforeach
                    </ul>
                </div>
            </div>
        @endif

        <form method="POST" action="{{ route('contact.store') }}" enctype="multipart/form-data" id="contact-form">
            @csrf
            <div class="d-none" aria-hidden="true">
                <label for="website">Website</label>
                <input type="text" id="website" name="website" tabindex="-1" autocomplete="off">
            </div>

            <div class="row g-3">
                <div class="col-md-6">
                    <label class="form-label" for="contact-name">Nama pengguna</label>
                    <input class="form-control @error('name') is-invalid @enderror" id="contact-name" name="name" type="text" maxlength="100" required value="{{ old('name', auth()->user()?->name) }}">
                    @error('name')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="contact-email">Alamat email</label>
                    <input class="form-control @error('email') is-invalid @enderror" id="contact-email" name="email" type="email" maxlength="254" required value="{{ old('email', auth()->user()?->email) }}">
                    @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="contact-category">Kategori pesan</label>
                    <select class="form-select @error('category') is-invalid @enderror" id="contact-category" name="category" required>
                        <option value="">Pilih kategori</option>
                        @foreach (\App\Http\Controllers\ContactController::CATEGORIES as $category)
                            <option value="{{ $category }}" @selected(old('category') === $category)>{{ $category }}</option>
                        @endforeach
                    </select>
                    @error('category')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-6">
                    <label class="form-label" for="contact-subject">Subjek</label>
                    <input class="form-control @error('subject') is-invalid @enderror" id="contact-subject" name="subject" type="text" minlength="3" maxlength="150" required value="{{ old('subject') }}">
                    @error('subject')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-12">
                    <div class="small text-muted mb-2" id="category-hint">Pilih kategori untuk melihat petunjuk pengisian.</div>
                    <label class="form-label" for="contact-message">Isi pesan atau kronologi masalah</label>
                    <textarea class="form-control @error('message') is-invalid @enderror" id="contact-message" name="message" rows="7" minlength="10" maxlength="5000" required>{{ old('message') }}</textarea>
                    @error('message')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
                <div class="col-md-8">
                    <label class="form-label" for="contact-attachment">Lampiran screenshot (opsional)</label>
                    <input class="form-control @error('attachment') is-invalid @enderror" id="contact-attachment" name="attachment" type="file" accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf">
                    <div class="form-text">JPG, JPEG, PNG, atau PDF. Maksimal 2 MB.</div>
                    @error('attachment')<div class="invalid-feedback">{{ $message }}</div>@enderror
                </div>
            </div>

            @if (config('services.turnstile.site_key') && config('services.turnstile.secret'))
                <div class="mt-3">
                    <div class="cf-turnstile" data-sitekey="{{ config('services.turnstile.site_key') }}" data-callback="onTurnstileSuccess"></div>
                    <input type="hidden" name="turnstile_token" id="turnstile-token">
                </div>
                <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
            @endif

            @error('captcha')<div class="text-danger small mt-2">{{ $message }}</div>@enderror
            @error('email_delivery')<div class="text-danger small mt-2">{{ $message }}</div>@enderror

            <button class="btn btn-primary mt-3" type="submit" id="contact-submit">
                <i class="bi bi-send me-1" aria-hidden="true"></i><span>Kirim pesan</span>
            </button>
            <span class="small text-muted ms-2">Pesan tidak akan dikirim ke aplikasi emailmu.</span>
        </form>
    </section>

    <script>
        window.onTurnstileSuccess = function (token) {
            var hidden = document.getElementById('turnstile-token');
            if (hidden) hidden.value = token;
        };

        (function () {
            var hints = {
                'Laporan Bug atau Gangguan Aplikasi': 'Sebutkan perangkat, browser, langkah reproduksi, dan waktu gangguan. Lampirkan screenshot bila tersedia.',
                'Masalah Akun dan Login': 'Sertakan nama pengguna atau alamat email akun, langkah yang sudah dicoba, dan pesan error yang tampil.',
                'Laporan Keamanan Akun': 'Jangan kirim kata sandi atau kode keamanan. Jelaskan akses mencurigakan, waktu kejadian, dan tindakan yang sudah dilakukan.',
                'Permasalahan Privasi dan Data': 'Sebutkan data atau catatan yang menjadi perhatian beserta tindakan privasi yang diminta.',
                'Masalah Fitur Curhat (AI)': 'Jelaskan pesan atau respons AI yang bermasalah tanpa menyertakan informasi pribadi sensitif.',
                'Masalah Musik dan Spotify': 'Sebutkan judul lagu, artis, jenis gangguan, dan apakah koneksi Spotify terlibat.',
                'Laporan Konten Tidak Pantas': 'Sertakan lokasi konten dan alasan pelaporan. Jangan menempelkan konten pribadi atau sensitif.',
                'Saran, Kritik, dan Masukan': 'Uraikan saran secara singkat dan jelaskan manfaat atau pengalaman yang ingin diperbaiki.',
                'Pertanyaan Umum': 'Tulis pertanyaan secara jelas dan sebutkan halaman atau fitur yang berkaitan.',
                'Pengajuan Kerja Sama': 'Tuliskan organisasi, tujuan kerja sama, cakupan, dan cara pengelola dapat menindaklanjuti.',
                'Lainnya': 'Jelaskan kebutuhan atau permasalahan secara ringkas dan sertakan detail yang relevan.'
            };
            var category = document.getElementById('contact-category');
            var hint = document.getElementById('category-hint');
            if (category && hint) {
                var updateHint = function () { hint.textContent = hints[category.value] || 'Pilih kategori untuk melihat petunjuk pengisian.'; };
                category.addEventListener('change', updateHint);
                updateHint();
            }

            var form = document.getElementById('contact-form');
            var submit = document.getElementById('contact-submit');
            if (form && submit) {
                form.addEventListener('submit', function () {
                    if (!form.checkValidity()) return;
                    submit.disabled = true;
                    submit.querySelector('span').textContent = 'Mengirim...';
                });
            }
        })();
    </script>

    <h2 class="rr-h h4 mt-4">Pertanyaan yang sering muncul</h2>
    <details class="rr-faq"><summary>Bagaimana cara memakai Teman Curhat?</summary>
        <p class="mt-2 mb-0">Buka menu Curhat, setujui pemrosesan oleh layanan AI eksternal (sekali saja), lalu mulai cerita baru. Pilih "disimpan" bila ingin riwayatnya bisa dibaca lagi, atau "sementara" bila tidak ingin tersimpan di database.</p></details>
    <details class="rr-faq"><summary>Apakah Teman Curhat itu psikolog?</summary>
        <p class="mt-2 mb-0">Bukan. Teman Curhat adalah AI yang membantumu merefleksikan perasaan. Ia tidak mendiagnosis dan tidak menggantikan psikolog, psikiater, atau tenaga kesehatan.</p></details>
    <details class="rr-faq"><summary>Kenapa Teman Curhat tidak membalas?</summary>
        <p class="mt-2 mb-0">Fitur AI mungkin belum dikonfigurasi oleh pemilik aplikasi, kuota layanan AI sedang habis, atau koneksi internet bermasalah. Pesanmu tidak disimpan jika balasan gagal, jadi kamu bisa mengirimnya lagi.</p></details>
    <details class="rr-faq"><summary>Apa bedanya check-in dan jurnal?</summary>
        <p class="mt-2 mb-0">Check-in adalah catatan cepat tentang perasaan (beserta intensitas dan catatan singkat). Jurnal adalah tulisan bebas yang lebih panjang. Keduanya tampil di kalender.</p></details>
    <details class="rr-faq"><summary>Bagaimana musiknya dipilih?</summary>
        <p class="mt-2 mb-0">RuangRasa mencari lagu dari Spotify atau Jamendo berdasarkan perasaan yang kamu pilih; kamu juga bisa mencari judul atau artis sendiri. Pemutar tetap berjalan saat berpindah halaman di dalam aplikasi; ciutkan pemutar untuk menyembunyikan kartunya tanpa menghentikan lagu. Pencocokan suasana hanya perkiraan. Musik hanyalah pendamping suasana; tidak ada jaminan musik tertentu akan menghilangkan sedih atau cemas.</p></details>
    <details class="rr-faq"><summary>Apakah saya harus memiliki Spotify Premium untuk mendengarkan musik?</summary>
        <p class="mt-2 mb-0">Pemutar Spotify yang berjalan langsung di halaman RuangRasa memerlukan akun Premium. Jika akun atau lagu tidak memenuhi syarat, RuangRasa dapat menampilkan pemutar resmi Spotify atau tautan untuk membuka lagu di Spotify. Spotify menentukan apakah lagu diputar penuh atau hanya sebagai cuplikan sesuai jenis akun dan kebijakan resminya. Karena itu, pemutaran penuh untuk akun Free tidak dijamin.</p></details>
    <details class="rr-faq"><summary>Mengapa beberapa lagu hanya dapat diputar sebagai preview?</summary>
        <p class="mt-2 mb-0">Spotify mengatur pemutaran berdasarkan jenis akun, lagu, wilayah, dan kebijakan resminya. Pada pemutar Spotify yang tampil di RuangRasa, lagu tertentu mungkin hanya tersedia sebagai cuplikan atau meminta kamu melanjutkan pemutaran di Spotify. RuangRasa tidak dapat mengubah batasan tersebut.</p></details>
    <details class="rr-faq"><summary>Apakah saya harus menghubungkan akun Spotify?</summary>
        <p class="mt-2 mb-0">Tidak. Menghubungkan akun bersifat opsional. Tanpa menghubungkan akun, kamu tetap dapat mencari lagu dan menggunakan pemutar resmi Spotify atau membuka lagu di Spotify. Koneksi akun digunakan untuk mencoba pemutaran langsung di halaman RuangRasa.</p></details>
    <details class="rr-faq"><summary>Apakah musik di RuangRasa berasal dari Spotify, Jamendo, dan YouTube?</summary>
        <p class="mt-2 mb-0">Pencarian dan pemutaran musik di RuangRasa tersedia melalui Spotify dan Jamendo. YouTube belum menjadi sumber atau pemutar terintegrasi; tombol Cari di YouTube hanya membuka hasil pencarian YouTube di tab baru.</p></details>
    <details class="rr-faq"><summary>Mengapa beberapa lagu tidak tersedia?</summary>
        <p class="mt-2 mb-0">Ketersediaan bergantung pada katalog sumber musik, wilayah, hak pemutaran, lisensi lagu, dan ketentuan akun Spotify. Lagu juga dapat berubah atau dihapus oleh penyedianya. Setiap lagu Jamendo memiliki ketentuan lisensi masing-masing; periksa tautan lisensi yang tersedia pada lagu tersebut.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara menghapus akun, dan apa yang terjadi setelahnya?</summary>
        <p class="mt-2 mb-0">Hapus satu catatan lewat menu Riwayat, atau hapus semua percakapan dan jurnal lewat Pengaturan. Untuk menghapus akun, buka Pengaturan lalu pilih cara konfirmasi. Jika akunmu memiliki password RuangRasa, masukkan password itu lalu pilih "Hapus dengan password RuangRasa". Jika akunmu terhubung dengan Google, pilih "Verifikasi dengan Google"; kamu akan diarahkan ke Google untuk memastikan akun yang terhubung. Jika akun Google-mu tidak memiliki password RuangRasa, gunakan pilihan Google. Setelah berhasil, akun dan semua datanya dihapus permanen, kamu keluar, lalu kembali ke halaman awal—bukan dashboard karena akun sudah tidak ada. Jika password salah, akun Google tidak cocok, atau proses Google dibatalkan atau gagal, akun tidak dihapus dan pesan kesalahan muncul di Pengaturan.</p></details>
    <details class="rr-faq"><summary>Saya lupa password.</summary>
        <p class="mt-2 mb-0">Pilih "Lupa password?" di halaman Masuk, lalu cek email untuk tautan membuat password baru. Fitur ini bergantung pada pengaturan email oleh pengelola aplikasi.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara membuat check-in perasaan?</summary>
        <p class="mt-2 mb-0">Masuk ke akun, buka menu Check-in, lalu pilih perasaan yang paling dekat dengan yang kamu rasakan. Kamu dapat menambahkan intensitas dan catatan singkat. Lihat kembali catatanmu melalui Kalender.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara mulai menulis jurnal?</summary>
        <p class="mt-2 mb-0">Buka menu Jurnal dan pilih untuk membuat tulisan baru. Kamu boleh mulai dari beberapa kata atau pertanyaan pemantik; tidak ada format atau frekuensi wajib. Lihat juga <a href="{{ route('guide.journal') }}">panduan menulis jurnal emosi</a>.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara membuat akun?</summary>
        <p class="mt-2 mb-0">Pilih Daftar, isi informasi yang diminta, lalu ikuti petunjuk verifikasi email jika ditampilkan. Kamu juga dapat memilih masuk atau mendaftar dengan Google jika pilihan itu tersedia.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara memakai latihan napas?</summary>
        <p class="mt-2 mb-0">Di halaman awal, pilih Mulai Napas Tenang dan ikuti petunjuk pada layar. Latihan terdiri dari tiga siklus singkat; sesuaikan dengan kenyamananmu dan hentikan kapan saja jika terasa tidak nyaman.</p></details>
    <details class="rr-faq"><summary>Apakah catatan saya dapat dihapus?</summary>
        <p class="mt-2 mb-0">Ya. Kamu dapat menghapus catatan satuan melalui Riwayat dan mengelola penghapusan data atau akun melalui Pengaturan. Penghapusan akun bersifat permanen; rincian tersedia di <a href="{{ route('privacy') }}">Kebijakan Privasi</a>.</p></details>
</div>
@endsection
