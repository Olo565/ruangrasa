@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Panduan Jurnal Emosi')
@section('meta_description', 'Mulai jurnal refleksi diri untuk memahami perasaan, menata pikiran saat stres, dan menentukan langkah kecil tanpa tuntutan menulis sempurna.')
@section('content')
<article class="rr-prose">
    @include('partials.public-breadcrumbs')
    <h1 class="rr-h h2 mb-3">Panduan Menulis Jurnal Emosi</h1>
    <p class="lead">Jurnal perasaan tidak harus panjang atau rapi. Kamu bisa memakainya sebagai ruang pribadi untuk mencatat pengalaman dan melihat kembali apa yang penting bagimu.</p>

    <h2 class="rr-h h4 mt-4">Apa itu jurnal emosi?</h2>
    <p>Jurnal emosi adalah tulisan tentang situasi, pikiran, dan perasaan yang ingin kamu pahami. Tujuannya bukan memberi diagnosis atau mencari jawaban yang sempurna. Menulis dapat membantu sebagian orang menyusun pikiran; pengalaman setiap orang berbeda dan jurnal bukan pengganti bantuan profesional.</p>
    <p>University of Rochester Medical Center menjelaskan bahwa journaling dapat menjadi salah satu cara mengekspresikan diri dan menyusun pikiran, serta mengingatkan bahwa praktik ini hanya salah satu bagian dari gaya hidup sehat. Jurnal bukan pengganti penilaian atau perawatan profesional. Baca sumber: <a href="https://www.urmc.rochester.edu/encyclopedia/content?ContentID=4552&amp;ContentTypeID=1" target="_blank" rel="noopener noreferrer">Journaling for Emotional Wellness</a>.</p>

    <h2 class="rr-h h4 mt-4">Cara memulai dalam beberapa menit</h2>
    <ol>
        <li><strong>Catat konteksnya.</strong> Apa yang terjadi, dan kapan kamu mulai memikirkannya? Tulis fakta yang kamu ingat tanpa harus menceritakan semuanya.</li>
        <li><strong>Beri nama pada perasaan.</strong> Pilih kata yang terasa paling dekat—misalnya lega, kecewa, cemas, atau lelah. Kamu boleh mencatat lebih dari satu perasaan.</li>
        <li><strong>Perhatikan kebutuhanmu.</strong> Tanyakan dengan lembut: apa yang sedang kubutuhkan, atau dukungan seperti apa yang mungkin membantu sekarang?</li>
        <li><strong>Pilih satu langkah kecil.</strong> Jika ada, tulis tindakan sederhana yang ingin kamu coba. Tidak apa-apa jika hari ini kamu belum menemukan jawabannya.</li>
    </ol>
    <p>Kamu bisa menulis satu paragraf, beberapa kata, atau membuat daftar. Tidak perlu memaksakan rutinitas harian; pilih cara yang terasa realistis dan nyaman.</p>

    <h2 class="rr-h h4 mt-4">Pertanyaan pemantik</h2>
    <ul>
        <li>Hal apa yang paling memenuhi pikiranku hari ini?</li>
        <li>Apa yang berubah pada perasaanku setelah kejadian itu?</li>
        <li>Apa yang ingin kupahami, bukan hakimi, dari reaksiku?</li>
        <li>Siapa atau apa yang bisa menjadi dukungan yang aman untukku?</li>
    </ul>

    <h2 class="rr-h h4 mt-4">Menyusun pikiran saat stres</h2>
    <p>Saat tekanan terasa menumpuk, kamu bisa memakai jurnal untuk memilah apa yang terjadi, perasaan yang muncul, dan satu hal kecil yang ingin kamu lakukan. Cara ini bukan jaminan stres akan hilang; jurnal hanya memberi ruang untuk mencatat dan melihat kebutuhanmu dengan lebih jelas.</p>

    <h2 class="rr-h h4 mt-4">Jaga kenyamanan dan privasimu</h2>
    <p>Berhenti atau beralih ke aktivitas lain jika menulis terasa membuatmu semakin kewalahan. Hindari memasukkan informasi pribadi orang lain yang tidak perlu. Di RuangRasa, jurnal disimpan di akunmu; pelajari cara penyimpanan, enkripsi, dan penghapusan data di <a href="{{ route('privacy') }}">Kebijakan Privasi</a>.</p>
    <p>Jika perasaan yang muncul terasa berat atau kamu berada dalam bahaya, hubungi orang tepercaya atau tenaga kesehatan. RuangRasa tidak menyediakan diagnosis, terapi, atau bantuan darurat. Informasi bantuan langsung tersedia di <a href="{{ route('help') }}">Pusat Bantuan</a>.</p>

    <div class="rr-panel rr-panel-sage mt-4">
        <h2 class="rr-h h4">Coba refleksi singkat</h2>
        <p>Di RuangRasa, kamu dapat membuat check-in perasaan atau menulis jurnal setelah masuk ke akun.</p>
        <a class="btn btn-primary" href="{{ route('register') }}">Mulai di RuangRasa</a>
    </div>
</article>
@endsection
