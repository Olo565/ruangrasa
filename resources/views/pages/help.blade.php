@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Bantuan')
@section('meta_description', 'Temukan panduan menggunakan RuangRasa, Teman Curhat, check-in perasaan, jurnal, dan musik pendamping.')
@section('content')
<div class="rr-prose">
    <h1 class="rr-h h2 mb-3">Bantuan</h1>
    <p class="text-muted">Panduan singkat memakai RuangRasa.</p>

    <h2 class="rr-h h4 mt-4">Butuh bantuan sekarang?</h2>
    @include('partials.crisis-card')

    <section class="rr-panel rr-support-panel mt-4" id="laporkan-masalah" aria-labelledby="report-issue-title">
        <span class="rr-support-mark"><i class="bi bi-chat-square-text" aria-hidden="true"></i></span>
        <div class="flex-grow-1">
            <h2 class="rr-h h4" id="report-issue-title">Laporkan masalah atau sampaikan pengaduan</h2>
            <p class="text-muted">Untuk kendala akun, fitur yang tidak berfungsi, atau masukan tentang layanan, hubungi pengelola RuangRasa.</p>
            @if (config('ruangrasa.support_email'))
                <a class="rr-support-email" href="mailto:{{ config('ruangrasa.support_email') }}?subject={{ rawurlencode('Bantuan RuangRasa') }}"><i class="bi bi-envelope me-1" aria-hidden="true"></i>{{ config('ruangrasa.support_email') }}</a>
            @else
                <p class="small text-muted mb-0">Kontak email dukungan belum disediakan pengelola situs. Pengelola dapat mengaturnya melalui variabel <code>RUANGRASA_SUPPORT_EMAIL</code>.</p>
            @endif
        </div>
    </section>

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
        <p class="mt-2 mb-0">RuangRasa mencari lagu dari Spotify (lagu Indonesia dan Inggris; kamu juga bisa mencari judul atau artis sendiri) atau dari Jamendo (musik Creative Commons), berdasarkan perasaan yang kamu pilih. Pemutar tetap berjalan saat berpindah halaman di dalam aplikasi; ciutkan pemutar untuk menyembunyikan kartunya tanpa menghentikan lagu. Pencocokan suasana berdasarkan kata pada judul, jadi hanya perkiraan. Musik hanyalah pendamping suasana; tidak ada jaminan musik tertentu akan menghilangkan sedih atau cemas.</p></details>
    <details class="rr-faq"><summary>Bagaimana cara menghapus catatan atau akun?</summary>
        <p class="mt-2 mb-0">Hapus satu catatan lewat menu Riwayat. Untuk menghapus semua percakapan, jurnal, atau seluruh akun, buka Pengaturan. Penghapusan bersifat permanen.</p></details>
    <details class="rr-faq"><summary>Saya lupa password.</summary>
        <p class="mt-2 mb-0">Pilih "Lupa password?" di halaman Masuk, lalu cek email untuk tautan membuat password baru. Fitur ini bergantung pada pengaturan email oleh pengelola aplikasi.</p></details>
</div>
@endsection
