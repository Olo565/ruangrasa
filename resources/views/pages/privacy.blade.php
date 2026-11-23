@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Kebijakan Privasi')
@section('meta_description', 'Pelajari data yang disimpan RuangRasa, cara perlindungannya, layanan pihak ketiga, dan kendali privasi yang tersedia untukmu.')
@section('content')
<div class="rr-prose">
    <h1 class="rr-h h2 mb-3">Kebijakan Privasi</h1>
    <p class="text-muted">Ditulis dengan bahasa sederhana. RuangRasa dijalankan oleh pengelola instalasi ini (disebut "pengelola").</p>

    <h2>Data yang disimpan</h2>
    <p>Nama panggilan, email, dan password (disimpan dalam bentuk hash). Catatan perasaan, jurnal, dan riwayat percakapan yang kamu pilih untuk disimpan. Isi jurnal, catatan perasaan, dan pesan percakapan dienkripsi sebelum masuk database.</p>
    <p><strong>Batas enkripsi:</strong> kunci enkripsi dipegang oleh pengelola server. Enkripsi melindungi dari pembacaan langsung isi database, tetapi bukan dari pengelola yang mengendalikan server dan kuncinya.</p>

    <h2>Layanan pihak ketiga</h2>
    <ul>
        <li><strong>Google OAuth (masuk/daftar, pilihan).</strong> Jika kamu memilih Google, RuangRasa menerima nama, alamat email terverifikasi, dan ID akun Google untuk membuat atau menghubungkan akun. Password Google tidak dibagikan.</li>
        <li><strong>Layanan email transaksional.</strong> Alamat email dan tautan/token verifikasi atau reset password dikirim melalui penyedia email yang dipilih pengelola. Pengelola harus mencantumkan nama penyedia dan kontaknya sebelum aplikasi dibuka untuk publik.</li>
        <li><strong>Hosting dan database.</strong> Data akun serta catatan yang disimpan berada pada layanan hosting dan database yang dipilih pengelola. Pengelola harus mencantumkan penyedia, wilayah penyimpanan, dan kontak penghapusan data sebelum menerima pengguna umum.</li>
        <li><strong>Google Gemini API (Teman Curhat).</strong> Pesan percakapan dan beberapa pesan sebelumnya dikirim ke layanan ini untuk membuat balasan, hanya setelah kamu menyetujuinya. Nama, email, dan ID akunmu tidak dikirim, tetapi apa pun yang kamu tulis ikut terkirim, jadi hindari menulis data pribadi seperti alamat atau nomor telepon. Pada paket gratis, Google dapat memakai konten untuk meningkatkan produknya; pada paket berbayar tidak (berdasarkan halaman harga Gemini API per Oktober 2026). Tanyakan kepada pengelola paket yang dipakai.</li>
        <li><strong>Jamendo (rekomendasi musik).</strong> Hanya kata kunci genre/suasana yang dikirim, tanpa identitasmu. Lagu diputar langsung dari server Jamendo dan hak ciptanya milik masing-masing artis.</li>
        <li><strong>Spotify (musik, opsional).</strong> Pencarian lagu mengirim kata kunci tanpa identitasmu. Jika kamu memilih Hubungkan Spotify, RuangRasa menerima izin OAuth untuk pemutaran dan kontrol perangkat Spotify. Access token dan refresh token disimpan terenkripsi di database RuangRasa dan dipakai untuk Web Playback SDK; token dihapus saat kamu memutuskan koneksi atau menghapus akun. Lagu yang kamu pilih dan data pemutaran dikirim langsung ke Spotify. Jika tidak menghubungkan akun, pemutar Embed resmi Spotify dapat memakai cookie dan pengaturannya sendiri. Sampul album dimuat dari server gambar Spotify.</li>
        <li><strong>jsDelivr (CDN).</strong> Tampilan memuat Bootstrap dari jsDelivr, sehingga peramban kamu berhubungan dengan server mereka.</li>
    </ul>

    <h2>Percakapan sementara</h2>
    <p>Percakapan sementara tidak ditulis ke database. Isinya hanya ada di sesi peramban dan hilang saat kamu menghapusnya, keluar, atau sesi berakhir. Pesannya tetap diproses layanan AI eksternal seperti percakapan biasa.</p>

    <h2>Kendali kamu</h2>
    <ul>
        <li>Lihat dan ubah catatan perasaan serta jurnal kapan saja.</li>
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
