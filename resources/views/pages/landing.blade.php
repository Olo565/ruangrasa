@extends('layouts.guest')
@section('title', 'RuangRasa: Jurnal Emosi dan Refleksi Diri')
@section('meta_description', 'Kenali perasaan lewat check-in emosi, jurnal pribadi, dan ruang curhat AI di RuangRasa. Mulai refleksi diri dengan langkah sederhana dan perhatian pada privasi.')
@section('content')
<section class="rr-hero position-relative">
    <div class="row align-items-center g-5 position-relative">
        <div class="col-lg-6 rr-reveal">
            <span class="rr-badge d-inline-flex align-items-center gap-2 mb-3">
                <span class="rr-pulse-dot" aria-hidden="true"></span> Ruang Tenang untuk Hatimu
            </span>
            <h1 class="rr-h mb-3">Ruang untuk mengenali perasaan dan menulis jurnal.</h1>
            <p class="rr-lead mb-4">Tak perlu terburu-buru. Gunakan check-in emosi, jurnal pribadi, atau ruang curhat untuk memulai refleksi dengan caramu sendiri.</p>
            <div class="d-flex flex-wrap gap-2 mb-4">
                @auth
                    <a class="btn btn-primary btn-lg" href="{{ route('dashboard') }}">
                        <i class="bi bi-compass me-1"></i> Buka dashboard
                    </a>
                @else
                    <a class="btn btn-primary btn-lg" href="{{ route('register') }}">
                        Mulai di RuangRasa <i class="bi bi-arrow-right ms-1"></i>
                    </a>
                    <a class="btn btn-outline-primary btn-lg" href="{{ route('login') }}">
                        Sudah punya akun
                    </a>
                @endauth
            </div>
            <div class="d-flex align-items-center gap-3 text-muted small flex-wrap">
                <span class="d-inline-flex align-items-center gap-1"><i class="bi bi-shield-check text-success"></i> Privasi terenkripsi</span>
                <span class="rr-dot-sep">&bull;</span>
                <span class="d-inline-flex align-items-center gap-1"><i class="bi bi-heart text-danger"></i> Tanpa menghakimi</span>
                <span class="rr-dot-sep">&bull;</span>
                <span class="d-inline-flex align-items-center gap-1"><i class="bi bi-moon-stars text-primary"></i> 100% Bebas Biaya</span>
            </div>
        </div>

        <div class="col-lg-6 rr-reveal">
            <figure class="rr-hero-photo">
                <img src="{{ asset('images/ruangrasa-journaling-hands.jpg') }}"
                     alt="Tangan seseorang menulis di buku catatan dengan pensil."
                     width="1800"
                     height="1200"
                     fetchpriority="high">
                <figcaption class="rr-photo-caption">
                    Foto ilustratif, bukan pengguna atau dukungan terhadap RuangRasa.
                    Foto oleh <a href="https://www.pexels.com/photo/person-in-gray-long-sleeves-writing-on-a-notebook-6962951/" target="_blank" rel="noopener noreferrer">Cup of Couple / Pexels</a>;
                    <a href="https://www.pexels.com/license/" target="_blank" rel="noopener noreferrer">lisensi Pexels</a>.
                </figcaption>
            </figure>
        </div>
    </div>
</section>

<section class="py-4 rr-reveal" aria-labelledby="about-ruangrasa-title">
    <div class="rr-panel rr-panel-sage p-4 p-lg-5">
        <span class="rr-eyebrow">Kenali RuangRasa</span>
        <h2 class="rr-h h3 mb-2" id="about-ruangrasa-title">Refleksi diri tanpa tuntutan harus selalu baik-baik saja.</h2>
        <p class="mb-3">RuangRasa adalah aplikasi refleksi diri untuk mencatat perasaan, menulis jurnal emosi, dan mencoba latihan napas singkat. Ini bukan layanan kesehatan atau pengganti bantuan profesional.</p>
        <p class="mb-0"><a href="{{ route('about') }}">Tentang RuangRasa</a> · <a href="{{ route('guide.journal') }}">Panduan menulis jurnal emosi</a> · <a href="{{ route('help') }}">Pusat Bantuan</a></p>
    </div>
</section>

<section class="rr-mood-section rr-reveal" aria-labelledby="mood-picker-title">
    <div class="rr-mood-picker" id="mood-picker" aria-labelledby="mood-picker-title">
        <div class="rr-mood-picker-head">
            <div>
                <span class="rr-eyebrow">Mulai dari sini</span>
                <h2 id="mood-picker-title" class="rr-h h4 mb-1">Apa yang terasa hari ini?</h2>
                <p class="small text-muted mb-0">Pilih satu. Perasaan boleh berubah.</p>
            </div>
        </div>
        <div class="rr-mood-choices" role="group" aria-label="Pilih perasaan">
            @foreach (\App\Enums\Mood::chartOrder() as $mood)
                <button type="button"
                        class="rr-mood-choice"
                        style="--m: {{ $mood->color() }}"
                        data-mood="{{ $mood->value }}"
                        data-label="{{ $mood->label() }}"
                        data-icon="{{ $mood->icon() }}"
                        data-hint="{{ $mood->hint() }}"
                        aria-pressed="false">
                    <i class="bi {{ $mood->icon() }}" aria-hidden="true"></i><span>{{ $mood->label() }}</span>
                </button>
            @endforeach
        </div>
        <div class="rr-mood-response" aria-live="polite">
            <p class="mb-2" id="mood-picker-default">Tidak perlu mencari kata yang sempurna. Pilih yang terasa paling dekat.</p>
            <div id="mood-picker-selected" hidden>
                <div class="rr-mood-response-title"><i id="mood-picker-icon" class="bi" aria-hidden="true"></i><strong id="mood-picker-label"></strong></div>
                <p class="small text-muted mb-3" id="mood-picker-hint"></p>
                @auth
                    <a href="{{ route('mood.index') }}" class="btn btn-primary btn-sm">Catat perasaan</a>
                @else
                    <a href="{{ route('register') }}" class="btn btn-primary btn-sm">Mulai mencatat</a>
                @endauth
            </div>
        </div>
    </div>
</section>

<!-- Latihan Napas Menenangkan (Breathing Exercise Widget) -->
<section class="py-4 rr-reveal">
    <div class="rr-breathing-panel p-4 p-lg-5">
        <div class="row align-items-center g-4">
            <div class="col-lg-6">
                <span class="rr-badge mb-2"><i class="bi bi-wind me-1"></i> Istirahat Sejenak</span>
                <h2 class="rr-h h2 mb-3">Tarik napas, lepaskan beban sejenak.</h2>
                <p class="text-muted mb-4">Ikuti tiga siklus napas singkat dengan ritme 4-4-4-2. Sesuaikan dengan kenyamananmu dan berhenti kapan saja.</p>
                
                <div class="d-flex align-items-center flex-wrap gap-2">
                    <button type="button" class="btn btn-primary" id="btn-breathing-toggle" aria-controls="breathing-ring" aria-pressed="false">
                        <i class="bi bi-play-fill me-1" id="breathing-icon"></i> <span id="breathing-btn-text">Mulai Napas Tenang</span>
                    </button>
                    <button type="button" class="btn btn-outline-secondary" id="btn-breathing-stop" aria-controls="breathing-ring" hidden>Hentikan</button>
                    <span class="small text-muted" id="breathing-cycle-info">Siklus: Siap</span>
                </div>
            </div>

            <div class="col-lg-6 text-center">
                <div class="rr-breathing-stage">
                    <div class="rr-breathing-ring" id="breathing-ring" aria-hidden="true">
                        <div class="rr-breathing-core" id="breathing-core">
                            <span class="rr-breathing-state" id="breathing-state-text" aria-live="polite">Mulai Latihan</span>
                            <span class="rr-breathing-timer" id="breathing-timer-text" aria-live="off">4-4-4-2</span>
                        </div>
                    </div>
                    <p class="rr-breathing-subtext mt-3 mb-0 small text-muted" id="breathing-instruction" aria-live="polite">
                        Tekan tombol mulai untuk menyelaraskan napasmu.
                    </p>
                </div>
            </div>
        </div>
    </div>
</section>

<!-- Fitur berdasarkan kemampuan yang benar-benar tersedia -->
<section class="py-5">
    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end gap-3 mb-4 rr-reveal">
        <div>
            <span class="rr-eyebrow">Ruang yang tersedia</span>
            <h2 class="rr-h h2 mb-1">Simpan yang ingin kamu ingat.</h2>
        </div>
        <p class="text-muted mb-0 rr-prose">Pilih alat yang terasa pas hari ini. Kamu tidak harus mengisi semuanya.</p>
    </div>
    <div class="row g-3">
        <div class="col-lg-4 rr-reveal">
            <article class="rr-panel rr-feature-panel h-100">
                <span class="rr-feature-icon"><i class="bi bi-chat-heart" aria-hidden="true"></i></span>
                <h3 class="rr-h h4 mt-3">Teman Curhat</h3>
                <p class="text-muted">Tulis dengan bahasamu sendiri. Kamu bisa memilih percakapan disimpan atau sementara. Pesan diproses layanan AI eksternal setelah persetujuanmu.</p>
                <a class="rr-text-link mt-auto" href="{{ auth()->check() ? route('chat.index') : route('register') }}">Lihat ruang curhat <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
            </article>
        </div>
        <div class="col-lg-4 rr-reveal">
            <article class="rr-panel rr-feature-panel h-100">
                <span class="rr-feature-icon"><i class="bi bi-calendar-heart" aria-hidden="true"></i></span>
                <h3 class="rr-h h4 mt-3">Check-in dan jurnal</h3>
                <p class="text-muted">Catat perasaan tanpa skor baik atau buruk. Tambahkan tulisan pribadi dan lihat kembali catatanmu di kalender.</p>
                <a class="rr-text-link mt-auto" href="{{ auth()->check() ? route('mood.index') : route('register') }}">Mulai catatan pribadi <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
            </article>
        </div>
        <div class="col-lg-4 rr-reveal">
            <article class="rr-panel rr-feature-panel h-100">
                <span class="rr-feature-icon"><i class="bi bi-music-note-list" aria-hidden="true"></i></span>
                <h3 class="rr-h h4 mt-3">Musik pendamping</h3>
                <p class="text-muted">Cari musik dari Spotify atau Jamendo. RuangRasa menyimpan tautan dan informasi lagu, bukan berkas audio.</p>
                <a class="rr-text-link mt-auto" href="{{ auth()->check() ? route('music.index') : route('register') }}">Jelajahi musik <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>
            </article>
        </div>
    </div>
</section>

<!-- Titik Awal: Inspirasi Pertanyaan Interaktif -->
<section class="py-5">
    <div class="row align-items-center g-4">
        <div class="col-lg-4 rr-reveal">
            <p class="rr-eyebrow mb-2">Titik awal</p>
            <h2 class="rr-h h2 mb-3">Tak tahu harus mulai dari mana?</h2>
            <p class="text-muted mb-3">Tidak perlu cerita dengan rapi. Kamu bisa mulai dari satu hal kecil yang sedang terasa.</p>
            <button type="button" class="btn btn-sm btn-outline-primary rounded-pill" id="btn-shuffle-prompts">
                <i class="bi bi-arrow-repeat me-1" id="shuffle-icon"></i> Acak inspirasi cerita
            </button>
        </div>
        <div class="col-lg-8 rr-reveal" style="transition-delay: 0.15s">
            <div class="row g-3" id="prompt-cards-container">
                <div class="col-md-4">
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" aria-pressed="false" aria-label="Pilih inspirasi: Hal yang paling memenuhi pikiranku hari ini" data-prompt-id="0" title="Pilih untuk menyalin inspirasi ini">
                        <i class="bi bi-cloud-sun" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Hal yang paling memenuhi pikiranku hari ini...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" aria-pressed="false" aria-label="Pilih inspirasi: Sekarang, yang paling aku butuhkan" data-prompt-id="1" title="Pilih untuk menyalin inspirasi ini">
                        <i class="bi bi-heart" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Sekarang, yang paling aku butuhkan...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" aria-pressed="false" aria-label="Pilih inspirasi: Satu hal kecil yang berhasil kulalui" data-prompt-id="2" title="Pilih untuk menyalin inspirasi ini">
                        <i class="bi bi-stars" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Satu hal kecil yang berhasil kulalui...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
            </div>
            @auth
                <a class="btn btn-soft btn-sm mt-3" id="prompt-journal-link" data-base-url="{{ route('journal.create') }}" href="{{ route('journal.create', ['prompt' => 'Hal yang paling memenuhi pikiranku hari ini...']) }}"><i class="bi bi-journal-plus me-1" aria-hidden="true"></i>Tulis inspirasi ini di jurnal</a>
            @else
                <a class="btn btn-soft btn-sm mt-3" href="{{ route('register') }}"><i class="bi bi-journal-plus me-1" aria-hidden="true"></i>Daftar untuk menulis jurnal</a>
            @endauth
            <div id="prompt-copied-toast" class="small text-success mt-2 text-end" style="min-height: 22px;"></div>
        </div>
    </div>
</section>

<!-- Yang Kami Jaga -->
<section class="py-5 rr-reveal">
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

<!-- Call to Action -->
<section class="py-5 rr-reveal" aria-labelledby="faq-ruangrasa-title">
    <div class="rr-panel rr-panel-sage p-4 p-lg-5">
        <span class="rr-eyebrow">Pertanyaan umum</span>
        <h2 class="rr-h h2 mb-3" id="faq-ruangrasa-title">Mengenal RuangRasa</h2>
        <details class="rr-faq">
            <summary>Apa itu RuangRasa?</summary>
            <p class="mt-2 mb-0">RuangRasa adalah aplikasi refleksi diri untuk check-in perasaan, menulis jurnal, bercerita dengan Teman Curhat AI, mendengarkan musik pendamping, dan melakukan latihan napas singkat.</p>
        </details>
        <details class="rr-faq">
            <summary>Apakah RuangRasa gratis?</summary>
            <p class="mt-2 mb-0">Fitur dasar RuangRasa dapat digunakan tanpa biaya. Ketersediaan layanan pihak ketiga seperti Spotify, Jamendo, atau penyedia AI tetap mengikuti ketentuan masing-masing layanan.</p>
        </details>
        <details class="rr-faq">
            <summary>Apakah jurnal emosi di RuangRasa aman?</summary>
            <p class="mt-2 mb-0">Catatan yang disimpan berada di akunmu dan dilindungi enkripsi aplikasi. Kamu dapat mengelola penghapusan catatan atau akun dari halaman Pengaturan.</p>
        </details>
        <details class="rr-faq">
            <summary>Apakah Teman Curhat menggantikan psikolog atau tenaga kesehatan?</summary>
            <p class="mt-2 mb-0">Tidak. Teman Curhat adalah fitur AI untuk refleksi dan tidak mendiagnosis, tidak menggantikan psikolog atau tenaga kesehatan, serta tidak menyediakan layanan darurat.</p>
        </details>
    </div>
</section>

<section class="py-4 pb-5 rr-reveal">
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
