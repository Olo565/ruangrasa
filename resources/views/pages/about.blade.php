@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Tentang RuangRasa: Ruang Refleksi Emosi')
@section('meta_description', 'Kenali RuangRasa, aplikasi refleksi diri dengan check-in perasaan, jurnal emosi, ruang curhat AI, musik pendamping, dan latihan napas.')
@section('content')
<div class="rr-prose">
    @include('partials.public-breadcrumbs')
    <h1 class="rr-h h2 mb-3">Tentang RuangRasa</h1>
    <p class="lead">RuangRasa adalah ruang digital untuk berhenti sejenak, mengenali apa yang sedang terasa, dan memilih cara sederhana untuk merefleksikannya.</p>
    <p>Setiap orang punya cara berbeda untuk memahami perasaannya. RuangRasa menyediakan beberapa alat refleksi dalam satu aplikasi berbahasa Indonesia. Kamu boleh memakai satu fitur saja, mencoba fitur lain, atau berhenti kapan pun.</p>

    <h2 class="rr-h h4 mt-4">Apa yang bisa dilakukan di RuangRasa?</h2>
    <ul>
        <li><strong>Check-in perasaan:</strong> catat suasana hati, intensitas, dan catatan singkat untuk dirimu sendiri.</li>
        <li><strong>Jurnal emosi:</strong> tulis refleksi pribadi dan, bila kamu mau, hubungkan tulisan dengan perasaan hari itu.</li>
        <li><strong>Teman Curhat:</strong> tulis cerita dan dapatkan balasan dari AI setelah menyetujui pemrosesan oleh layanan eksternal. Kamu dapat memilih percakapan tersimpan atau sementara.</li>
        <li><strong>Musik pendamping:</strong> cari musik melalui Spotify atau Jamendo; RuangRasa bukan pemilik rekaman musik tersebut.</li>
        <li><strong>Latihan napas singkat:</strong> ikuti latihan di halaman awal dan hentikan kapan saja jika terasa tidak nyaman.</li>
    </ul>

    <h2 class="rr-h h4 mt-4">Bagaimana cara memulai?</h2>
    <ol>
        <li>Buat akun dengan email dan ikuti petunjuk verifikasi jika diminta, atau gunakan pilihan Google bila tersedia.</li>
        <li>Pilih check-in, jurnal, atau fitur lain yang sesuai dengan kebutuhanmu saat itu.</li>
        <li>Baca pilihan privasi sebelum menggunakan Teman Curhat. Pesan yang dikirim ke AI diproses oleh layanan eksternal setelah persetujuanmu.</li>
    </ol>
    <p>RuangRasa tidak menilai perasaan sebagai baik atau buruk. Tidak ada kewajiban untuk menulis setiap hari atau menggunakan semua fitur.</p>

    <h2 class="rr-h h4 mt-4">Privasi dan batas layanan</h2>
    <p>Jurnal, catatan perasaan, dan percakapan yang disimpan dilindungi dengan enkripsi aplikasi. Percakapan AI tetap dikirim ke penyedia AI yang digunakan, sesuai persetujuanmu. Baca rincian data, layanan pihak ketiga, dan kendali akun di <a href="{{ route('privacy') }}">Kebijakan Privasi</a>.</p>
    <p>RuangRasa adalah alat refleksi, bukan layanan kesehatan, terapi, diagnosis, atau layanan darurat. Jika kamu membutuhkan bantuan, hubungi orang tepercaya atau tenaga kesehatan. Untuk kendala penggunaan, kunjungi <a href="{{ route('help') }}">Pusat Bantuan</a>.</p>

    <div class="rr-panel rr-panel-sage mt-4">
        <h2 class="rr-h h4">Mulai dengan satu langkah kecil</h2>
        <p>Pelajari <a href="{{ route('guide.journal') }}">cara memulai jurnal perasaan</a>, atau buka halaman awal untuk mencoba RuangRasa.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke halaman awal</a>
    </div>
</div>
@endsection
