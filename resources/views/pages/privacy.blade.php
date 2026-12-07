@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Kebijakan Privasi')
@section('meta_description', 'Pelajari data yang disimpan RuangRasa, cara perlindungannya, layanan yang digunakan, dan kendali privasi yang tersedia untukmu.')
@section('content')
<div class="rr-prose">
    @include('partials.public-breadcrumbs')
    <h1 class="rr-h h2 mb-3">Kebijakan Privasi</h1>
    <h2>Data yang disimpan</h2>
    <p>Nama panggilan, email, dan password (disimpan dalam bentuk hash). Catatan perasaan, jurnal, dan riwayat percakapan yang kamu pilih untuk disimpan. Isi jurnal, catatan perasaan, dan pesan percakapan dienkripsi sebelum masuk database.</p>
    <p><strong>Batas enkripsi:</strong> kunci enkripsi dipegang oleh pengelola server. Enkripsi melindungi dari pembacaan langsung isi database, tetapi bukan dari pengelola yang mengendalikan server dan kuncinya.</p>

    <h2>Layanan dari perusahaan lain</h2>
    <p>Beberapa fitur RuangRasa memakai layanan dari luar. Data yang diterima berbeda sesuai fitur yang kamu gunakan.</p>
    <ul>
        <li><strong>Masuk dengan Google (opsional).</strong> Jika kamu memilih masuk atau mendaftar dengan Google, Google mengirim nama, email yang sudah diverifikasi, dan ID akun Google agar RuangRasa dapat membuat atau menghubungkan akun. Password Google tidak dikirim.</li>
        <li><strong>Email verifikasi dan pengaturan ulang password.</strong> RuangRasa mengirim email berisi tautan verifikasi atau pengaturan ulang password melalui layanan email. Layanan tersebut menerima alamat email dan isi email yang perlu dikirim.</li>
        <li><strong>Penyimpanan data.</strong> Data akun dan catatan yang kamu pilih untuk disimpan berada di database pada server yang menjalankan RuangRasa. Nama penyedia server dan lokasi penyimpanannya mengikuti layanan tempat situs ini dijalankan.</li>
        <li><strong>Teman Curhat (layanan AI).</strong> Sebelum pesan dikirim, RuangRasa meminta persetujuanmu. Jika kamu setuju, pesanmu dan bagian percakapan sebelumnya dikirim ke layanan AI untuk membuat balasan. Layanan yang menerima pesan bisa Google Gemini atau Groq, sesuai pengaturan aplikasi; pesan dapat diteruskan ke layanan cadangan jika layanan utama bermasalah. Nama, email, dan ID akunmu tidak dikirim otomatis, tetapi informasi pribadi yang kamu tulis di chat ikut terkirim. Hindari menulis alamat, nomor telepon, atau informasi pribadi lainnya. Cara layanan AI mengelola pesan mengikuti kebijakan masing-masing: <a href="https://ai.google.dev/gemini-api/docs/your-data" target="_blank" rel="noopener noreferrer">Google Gemini</a> dan <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">Groq</a>.</li>
        <li><strong>Jamendo (musik).</strong> Saat mencari musik, kata pencarian atau suasana yang kamu pilih, serta preferensi genre atau instrumental jika ada, dikirim ke Jamendo melalui server RuangRasa. Saat lagu diputar, perambanmu terhubung langsung ke Jamendo untuk mengambil audio. Setiap lagu memiliki lisensi sendiri. RuangRasa menampilkan tautan sumber dan tautan lisensi jika tersedia; periksa ketentuan lagu yang ingin kamu gunakan.</li>
        <li><strong>Spotify (pencarian dan pemutar; hubungkan akun jika mau).</strong> Kamu bisa mencari lagu tanpa menghubungkan akun Spotify. Kata pencarian atau suasana yang dipilih, serta kode negara yang digunakan aplikasi, dikirim dari server RuangRasa ke Spotify. Jika kamu menghubungkan akun, Spotify meminta izin agar RuangRasa dapat memutar musik di halaman, melihat status pemutaran, dan mengirim perintah seperti putar, jeda, atau ganti lagu. Spotify juga meminta izin terkait email dan informasi dasar akun. Walaupun izin itu diminta, RuangRasa tidak mengambil atau menyimpan email maupun informasi profil Spotify.
            <p>Untuk menjaga koneksi, RuangRasa menyimpan dua kode sementara dari Spotify dalam database. Kode tersebut dienkripsi menggunakan kunci rahasia aplikasi. Kode untuk pemutar dikirim ke browser melalui koneksi yang memerlukan login; kode untuk memperbarui koneksi tetap di server. Saat kode pemutar kedaluwarsa, server meminta kode baru. Jika kamu memutuskan koneksi atau menghapus akun, kode yang disimpan RuangRasa ikut dihapus. Tindakan ini tidak mencabut izin RuangRasa dari akun Spotify-mu; cabut izin itu dari pengaturan akun Spotify jika kamu ingin memutus akses sepenuhnya.</p>
            <p>Pemutar Spotify yang berjalan langsung di halaman memerlukan akun Premium. Jika akun tidak terhubung atau tidak mendukung pemutar tersebut, RuangRasa dapat menampilkan pemutar resmi Spotify atau tautan untuk membuka lagu di Spotify. Spotify menentukan apakah lagu dapat diputar penuh atau hanya sebagai cuplikan, sesuai akun dan kebijakannya. Pemutar resmi dan sampul lagu dapat menghubungkan browser langsung ke Spotify; pemrosesan data saat itu mengikuti kebijakan privasi Spotify.</p>
        </li>
        <li><strong>Pencarian YouTube (tautan, bukan pemutar).</strong> Tombol Cari di YouTube membuka halaman pencarian di tab baru. Kata pencarian dikirim langsung dari browser ke YouTube. RuangRasa tidak memakai YouTube untuk memutar musik di dalam aplikasi. Penggunaan YouTube mengikuti kebijakan privasinya.</li>
        <li><strong>File tampilan dan ikon.</strong> Browser mengambil beberapa file tampilan dan ikon dari jsDelivr agar halaman dapat ditampilkan. Saat mengirim file tersebut, jsDelivr dapat menerima informasi koneksi dasar seperti alamat IP.</li>
    </ul>

    <h2>Percakapan sementara</h2>
    <p>Percakapan sementara tidak ditulis ke database. Isinya hanya ada di sesi peramban dan hilang saat kamu menghapusnya, keluar, atau sesi berakhir. Pesannya tetap diproses layanan AI eksternal seperti percakapan biasa.</p>

    <h2>Rating dan ulasan</h2>
    <p>Jika kamu memilih mengirim ulasan, rating dan teks ulasan disimpan serta ditampilkan kepada pengunjung. Nama akun, alamat email, dan informasi profilmu tidak ditampilkan; ulasan menggunakan nama umum “Teman RuangRasa”. Jangan masukkan informasi pribadi atau isi percakapan, jurnal, maupun catatan perasaan. Ulasan tidak digunakan untuk melatih AI. Pengelola yang ditunjuk dapat membaca laporan, membalas ulasan, atau menyembunyikan konten yang melanggar ketentuan. Kamu dapat mengubah atau menghapus ulasanmu kapan saja.</p>
    <p>Saat kamu menyukai atau melaporkan ulasan, akunmu ditautkan secara internal untuk mencegah duplikasi dan menyelidiki laporan. Informasi tersebut tidak ditampilkan kepada publik.</p>

    <h2>Kendali kamu</h2>
    <ul>
        <li>Lihat dan ubah catatan perasaan serta jurnal kapan saja.</li>
        <li>Ubah atau hapus rating dan ulasan yang kamu kirim.</li>
        <li>Hapus catatan satuan, semua percakapan, semua jurnal, semua check-in, atau seluruh akun di Pengaturan.</li>
        <li>Unduh salinan seluruh datamu (JSON) di Pengaturan.</li>
        <li>Cabut persetujuan pemrosesan AI kapan saja.</li>
        <li>Putuskan koneksi Spotify kapan saja dari halaman Musik; penghapusan ini menghapus token Spotify yang disimpan RuangRasa.</li>
    </ul>

    <h2>Cookie</h2>
    <p>RuangRasa hanya memakai cookie sesi dan cookie keamanan (CSRF) yang diperlukan agar kamu bisa masuk. Tidak ada pelacak iklan.</p>

    <h2>Batasan</h2>
    <p>RuangRasa bukan layanan kesehatan atau darurat dan tidak menggantikan psikolog, psikiater, atau tenaga kesehatan. Ringkasan dan grafik hanya merangkum catatanmu sendiri dan bukan penilaian medis. Jika kamu dalam bahaya, hubungi 112 atau Healing119 (119 ekstensi 8).</p>
</div>
@endsection
