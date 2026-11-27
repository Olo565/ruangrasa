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
        <li><strong>Jamendo (rekomendasi dan pemutaran musik).</strong> Pencarian mengirim kata kunci yang kamu masukkan atau tag suasana, termasuk preferensi genre dan instrumental Jamendo jika tersedia. Permintaan juga dapat menyertakan ID lagu untuk memuat ulang tautannya. Permintaan API dikirim dari server RuangRasa dan kode integrasi tidak menyertakan nama atau ID akun RuangRasa. Audio diputar langsung dari tautan Jamendo di peramban, sehingga perangkatmu terhubung ke Jamendo saat memutar lagu. Hak musik tetap pada artis atau pemegang hak; setiap lagu memiliki ketentuan lisensinya sendiri. RuangRasa menampilkan tautan sumber dan tautan lisensi Creative Commons ketika disediakan Jamendo. Ikuti ketentuan pada lisensi lagu yang dipilih.</li>
        <li><strong>Spotify (pencarian dan pemutaran, koneksi akun opsional).</strong> Pencarian mengirim kata kunci yang kamu masukkan atau kata berdasarkan suasana serta kode pasar yang dikonfigurasi aplikasi ke Spotify Web API dari server RuangRasa; pencarian ini tidak memerlukan akun Spotify yang terhubung. Jika memilih Hubungkan Spotify, Spotify meminta izin OAuth dengan scope <code>streaming</code>, <code>user-read-email</code>, <code>user-read-private</code>, <code>user-read-playback-state</code>, dan <code>user-modify-playback-state</code>. Aplikasi memakai koneksi itu untuk Web Playback SDK dan kontrol pemutaran. Walaupun scope email dan profil diminta, kode RuangRasa tidak mengambil atau menyimpan alamat email maupun data profil Spotify melalui endpoint profil. Token akses, token refresh, dan waktu kedaluwarsa disimpan pada tabel koneksi Spotify di database RuangRasa; token dienkripsi oleh Laravel menggunakan kunci enkripsi aplikasi (<code>APP_KEY</code>). Token akses diberikan melalui rute privat kepada pemutar di peramban dan dipakai untuk berkomunikasi dengan Spotify. Token yang kedaluwarsa diperbarui melalui server. Memutuskan koneksi menghapus catatan token dari database RuangRasa; menghapus akun juga menghapusnya melalui penghapusan data terkait akun. Tindakan ini tidak mencabut izin aplikasi dari pengaturan akun Spotify, sehingga izin tersebut perlu dicabut di Spotify jika kamu menginginkannya. Pemutaran menggunakan Spotify Web Playback SDK untuk akun yang terhubung; jika akun atau perangkat tidak mendukungnya, atau akun tidak dihubungkan, RuangRasa menggunakan Spotify Embed resmi. Embed dan pemuatan sampul album dapat membuat peramban terhubung langsung ke layanan Spotify, yang memproses data sesuai kebijakan dan pengaturan Spotify.</li>
        <li><strong>YouTube (tautan eksternal, bukan integrasi pemutar).</strong> RuangRasa tidak menggunakan YouTube API atau menyematkan pemutar YouTube. Tombol Cari di YouTube membuka halaman pencarian di tab baru dengan kata pencarian yang dipilih; YouTube menerima permintaan tersebut dari peramban dan memproses data sesuai kebijakan privasinya sendiri.</li>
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
