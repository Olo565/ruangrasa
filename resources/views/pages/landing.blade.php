@extends('layouts.guest')
@section('title', 'Dengarkan dirimu')
@section('content')
<section class="rr-hero">
    <div class="row align-items-center g-5">
        <div class="col-lg-7">
            <h1 class="rr-h mb-3">Dengarkan dirimu, satu hari demi satu hari.</h1>
            <p class="rr-lead mb-4">RuangRasa adalah ruang yang tenang untuk bercerita, mencatat perasaan, dan melihat bagaimana harimu berubah dari waktu ke waktu. Tanpa penilaian, tanpa terburu-buru.</p>
            <div class="d-flex flex-wrap gap-2">
                @auth
                    <a class="btn btn-primary btn-lg" href="{{ route('dashboard') }}">Buka dashboard</a>
                @else
                    <a class="btn btn-primary btn-lg" href="{{ route('register') }}">Mulai di RuangRasa</a>
                    <a class="btn btn-outline-primary btn-lg" href="{{ route('login') }}">Sudah punya akun</a>
                @endauth
            </div>
        </div>
        <div class="col-lg-5">
            <div class="rr-arch" aria-hidden="true">
                <div class="rr-arch-dots">
                    @foreach (\App\Enums\Mood::chartOrder() as $mood)
                        <span class="rr-arch-dot" style="--m: {{ $mood->color() }}"><i class="bi {{ $mood->icon() }}"></i></span>
                    @endforeach
                </div>
                <p class="rr-arch-cap mb-0">Apa pun yang kamu rasakan hari ini, boleh ada di sini.</p>
            </div>
        </div>
    </div>
</section>

<section class="py-5">
    <h2 class="rr-h h2 mb-4">Dua ruang untuk dirimu</h2>
    <div class="row g-4">
        <div class="col-lg-6">
            <div class="rr-panel h-100">
                <div class="d-flex gap-3 align-items-start">
                    <span class="rr-feature-icon"><i class="bi bi-chat-heart"></i></span>
                    <div>
                        <h3 class="rr-h h4">Teman Curhat</h3>
                        <p>Ceritakan apa saja dengan bahasamu sendiri. Teman Curhat mendengarkan lebih dulu, membalas dengan hangat, dan baru memberi saran bila kamu mau. Kamu juga bisa meminta rekomendasi musik yang sesuai suasana hatimu.</p>
                        <p class="small text-muted mb-0">Balasan dibuat oleh layanan AI eksternal setelah kamu setuju. Kamu bisa memilih percakapan disimpan atau bersifat sementara.</p>
                    </div>
                </div>
            </div>
        </div>
        <div class="col-lg-6">
            <div class="rr-panel rr-panel-sage h-100">
                <div class="d-flex gap-3 align-items-start">
                    <span class="rr-feature-icon" style="background: var(--rr-paper)"><i class="bi bi-journal-text"></i></span>
                    <div>
                        <h3 class="rr-h h4">Perjalanan Perasaan</h3>
                        <p>Catat suasana hati dengan satu ketukan, tulis jurnal harian, lalu lihat kalender dan grafik perasaanmu. Ringkasan mingguan hanya merangkum catatan yang benar-benar kamu tulis.</p>
                        <p class="small mb-0">Kamu bisa melihat, mengubah, dan menghapus setiap catatan.</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="py-4">
    <div class="row g-5">
        <div class="col-lg-5">
            <h2 class="rr-h h2">Cara kerjanya</h2>
            <p class="text-muted">Mulai dari yang paling ringan.</p>
        </div>
        <div class="col-lg-7">
            <ul class="rr-list-icons">
                <li><span class="rr-feature-icon"><i class="bi bi-heart-pulse"></i></span><div><strong>Check-in sebentar.</strong><br>Pilih perasaan yang paling dekat dengan keadaanmu, dan tambahkan intensitas bila mau.</div></li>
                <li><span class="rr-feature-icon"><i class="bi bi-pencil"></i></span><div><strong>Tulis atau bercerita.</strong><br>Gunakan jurnal untuk dirimu sendiri, atau Teman Curhat saat ingin ditemani.</div></li>
                <li><span class="rr-feature-icon"><i class="bi bi-bar-chart-line"></i></span><div><strong>Lihat polanya perlahan.</strong><br>Kalender dan grafik membantumu menyadari perubahan dari hari ke hari.</div></li>
            </ul>
        </div>
    </div>
</section>

<section class="py-5">
    <div class="row align-items-center g-4">
        <div class="col-lg-4">
            <p class="rr-eyebrow mb-2">Titik awal</p>
            <h2 class="rr-h h2 mb-3">Tak tahu harus mulai dari mana?</h2>
            <p class="text-muted mb-0">Tidak perlu cerita dengan rapi. Kamu bisa mulai dari satu hal kecil yang sedang terasa.</p>
        </div>
        <div class="col-lg-8">
            <div class="row g-3">
                <div class="col-md-4">
                    <div class="rr-prompt-card">
                        <i class="bi bi-cloud-sun" aria-hidden="true"></i>
                        <p class="mb-0">Hal yang paling memenuhi pikiranku hari ini...</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card">
                        <i class="bi bi-heart" aria-hidden="true"></i>
                        <p class="mb-0">Sekarang, yang paling aku butuhkan...</p>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card">
                        <i class="bi bi-stars" aria-hidden="true"></i>
                        <p class="mb-0">Satu hal kecil yang berhasil kulalui...</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="py-5">
    <div class="rr-panel rr-panel-forest p-4 p-lg-5">
        <h2 class="rr-h h2 mb-3">Yang kami jaga</h2>
        <div class="row g-4">
            <div class="col-md-6"><p class="mb-0"><strong>Catatan milikmu.</strong> Jurnal, catatan, dan percakapan hanya bisa dibuka oleh akunmu dan disimpan terenkripsi di database.</p></div>
            <div class="col-md-6"><p class="mb-0"><strong>Terbuka soal layanan luar.</strong> Pesan ke Teman Curhat diproses layanan AI eksternal, hanya setelah kamu menyetujuinya. Nama dan emailmu tidak ikut dikirim.</p></div>
            <div class="col-md-6"><p class="mb-0"><strong>Kamu yang memegang kendali.</strong> Hapus satu catatan, semua percakapan, atau seluruh akunmu kapan saja.</p></div>
            <div class="col-md-6"><p class="mb-0"><strong>Bukan pengganti bantuan profesional.</strong> RuangRasa tidak mendiagnosis. Bila terasa terlalu berat, bicaralah dengan orang tepercaya atau tenaga kesehatan.</p></div>
        </div>
        <p class="mt-4 mb-0"><a class="btn btn-light-on-dark" href="{{ route('privacy') }}">Baca kebijakan privasi</a></p>
    </div>
</section>

<section class="py-4 pb-5">
    <div class="rr-panel rr-panel-sage d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4 p-lg-5">
        <div>
            <h2 class="rr-h h3 mb-2">Mulai dari langkah kecil.</h2>
            <p class="mb-0">Beri dirimu ruang untuk berhenti sejenak dan mendengarkan apa yang terasa.</p>
        </div>
        <div class="d-flex flex-wrap gap-2">
            @auth
                <a class="btn btn-primary" href="{{ route('dashboard') }}">Buka RuangRasa</a>
            @else
                <a class="btn btn-primary" href="{{ route('register') }}">Buat akun</a>
                <a class="btn btn-outline-primary" href="{{ route('login') }}">Masuk</a>
            @endauth
        </div>
    </div>
</section>
@endsection
