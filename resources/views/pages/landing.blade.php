@extends('layouts.guest')
@section('title', 'Dengarkan dirimu')
@section('meta_description', 'RuangRasa adalah ruang tenang untuk bercerita, mencatat perasaan harian, menulis jurnal, dan menemukan musik pendamping tanpa penilaian.')
@section('content')
<!-- Ambient living glow orbs -->
<div class="rr-ambient-glow rr-ambient-1" aria-hidden="true"></div>
<div class="rr-ambient-glow rr-ambient-2" aria-hidden="true"></div>

<section class="rr-hero position-relative">
    <div class="row align-items-center g-5 position-relative">
        <div class="col-lg-7 rr-reveal">
            <span class="rr-badge d-inline-flex align-items-center gap-2 mb-3">
                <span class="rr-pulse-dot" aria-hidden="true"></span> Ruang Tenang untuk Hatimu
            </span>
            <h1 class="rr-h mb-3">Dengarkan dirimu, satu hari demi satu hari.</h1>
            <p class="rr-lead mb-4">RuangRasa adalah ruang yang tenang untuk bercerita, mencatat perasaan, dan melihat bagaimana harimu berubah dari waktu ke waktu. Tanpa penilaian, tanpa terburu-buru.</p>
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

        <div class="col-lg-5 rr-reveal" style="transition-delay: 0.15s">
            <div class="rr-arch-wrapper position-relative">
                <div class="rr-arch-aura" id="arch-aura" aria-hidden="true"></div>
                <div class="rr-arch" id="mood-interactive-arch" aria-label="Eksplorasi Perasaan">
                    <div class="rr-arch-header text-center">
                        <span class="rr-arch-badge"><i class="bi bi-hand-index-thumb"></i> Sentuh perasaanmu</span>
                    </div>

                    <div class="rr-arch-dots" role="group" aria-label="Pilihan Perasaan">
                        @foreach (\App\Enums\Mood::chartOrder() as $mood)
                            <button type="button" 
                                    class="rr-arch-dot" 
                                    style="--m: {{ $mood->color() }}; --ms: {{ $mood->soft() }}"
                                    data-mood="{{ $mood->value }}"
                                    data-label="{{ $mood->label() }}"
                                    data-icon="{{ $mood->icon() }}"
                                    data-color="{{ $mood->color() }}"
                                    data-soft="{{ $mood->soft() }}"
                                    data-hint="{{ $mood->hint() }}"
                                    aria-label="Pilih rasa {{ $mood->label() }}"
                                    title="{{ $mood->label() }}: {{ $mood->hint() }}">
                                <i class="bi {{ $mood->icon() }}"></i>
                            </button>
                        @endforeach
                    </div>

                    <div class="rr-arch-display" id="arch-display">
                        <div class="rr-arch-default" id="arch-default-view">
                            <p class="rr-arch-cap mb-0">Apa pun yang kamu rasakan hari ini, boleh ada di sini.</p>
                            <span class="small text-white-50 mt-2 d-block">Ketuk salah satu lingkaran rasa di atas</span>
                        </div>
                        <div class="rr-arch-active" id="arch-active-view" hidden>
                            <div class="rr-arch-mood-badge" id="arch-mood-badge">
                                <i id="arch-mood-icon" class="bi"></i>
                                <span id="arch-mood-label"></span>
                            </div>
                            <p class="rr-arch-quote mb-2" id="arch-mood-quote"></p>
                            <p class="rr-arch-hint small mb-3 text-white-50" id="arch-mood-hint"></p>
                            @auth
                                <a href="{{ route('mood.index') }}" class="btn btn-sm btn-light-on-dark rounded-pill">
                                    Catat rasa ini <i class="bi bi-arrow-right"></i>
                                </a>
                            @else
                                <a href="{{ route('register') }}" class="btn btn-sm btn-light-on-dark rounded-pill">
                                    Mulai ceritakan ini <i class="bi bi-arrow-right"></i>
                                </a>
                            @endauth
                        </div>
                    </div>
                </div>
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
                <p class="text-muted mb-4">Ketika pikiranmu terasa penuh atau harimu terlalu bising, luangkan satu menit untuk bernapas dengan ritme 4-4-4. Rasakan detak tubuhmu kembali tenang dan teratur.</p>
                
                <div class="d-flex align-items-center gap-3">
                    <button type="button" class="btn btn-primary" id="btn-breathing-toggle">
                        <i class="bi bi-play-fill me-1" id="breathing-icon"></i> <span id="breathing-btn-text">Mulai Napas Tenang</span>
                    </button>
                    <span class="small text-muted" id="breathing-cycle-info">Siklus: Siap</span>
                </div>
            </div>

            <div class="col-lg-6 text-center">
                <div class="rr-breathing-stage">
                    <div class="rr-breathing-ring" id="breathing-ring" aria-hidden="true">
                        <div class="rr-breathing-core" id="breathing-core">
                            <span class="rr-breathing-state" id="breathing-state-text">Mulai Latihan</span>
                            <span class="rr-breathing-timer" id="breathing-timer-text">4-4-4</span>
                        </div>
                    </div>
                    <p class="rr-breathing-subtext mt-3 mb-0 small text-muted" id="breathing-instruction">
                        Tekan tombol mulai untuk menyelaraskan napasmu.
                    </p>
                </div>
            </div>
        </div>
    </div>
</section>

<!-- Fitur Utama: Teman Curhat & Perjalanan Perasaan -->
<section class="py-5">
    <div class="text-center mb-5 rr-reveal">
        <span class="rr-eyebrow mb-2 d-block">Dua Ruang</span>
        <h2 class="rr-h h2">Dua ruang untuk dirimu</h2>
        <p class="text-muted">Pilih cara yang paling nyaman untuk menemani langkah dan perasaanmu hari ini.</p>
    </div>

    <div class="row g-4">
        <!-- Teman Curhat with Live Simulator -->
        <div class="col-lg-6 rr-reveal">
            <div class="rr-panel h-100 d-flex flex-column justify-content-between">
                <div>
                    <div class="d-flex gap-3 align-items-start mb-3">
                        <span class="rr-feature-icon"><i class="bi bi-chat-heart"></i></span>
                        <div>
                            <h3 class="rr-h h4 mb-1">Teman Curhat</h3>
                            <p class="text-muted small mb-0">Didukung Google Gemini & Rekomendasi Musik</p>
                        </div>
                    </div>
                    <p>Ceritakan apa saja dengan bahasamu sendiri. Teman Curhat mendengarkan lebih dulu, membalas dengan hangat, dan baru memberi saran bila kamu mau. Kamu juga bisa meminta rekomendasi musik yang sesuai suasana hatimu.</p>
                    <p class="small text-muted">Balasan dibuat oleh layanan AI eksternal setelah kamu setuju. Kamu bisa memilih percakapan disimpan atau bersifat sementara.</p>
                </div>

                <!-- Interactive Chat Empathy Demo -->
                <div class="rr-demo-chat-box mt-3 p-3 rounded-4">
                    <div class="d-flex align-items-center justify-content-between mb-2">
                        <span class="small fw-semibold text-muted"><i class="bi bi-magic me-1"></i> Coba respons Teman Curhat:</span>
                        <span class="badge bg-white text-dark border small fw-normal">Interaktif</span>
                    </div>

                    <div class="d-flex flex-wrap gap-1 mb-3" id="demo-curhat-chips">
                        <button type="button" class="btn btn-xs btn-demo-chip active" data-curhat-index="0">Capek & hampa</button>
                        <button type="button" class="btn btn-xs btn-demo-chip" data-curhat-index="1">Cemas & overthinking</button>
                        <button type="button" class="btn btn-xs btn-demo-chip" data-curhat-index="2">Ada hal baik!</button>
                    </div>

                    <div class="rr-demo-messages" id="demo-chat-messages">
                        <div class="rr-demo-bubble user-bubble" id="demo-user-bubble">
                            "Hari ini rasanya capek banget dan hampa..."
                        </div>
                        <div class="rr-demo-bubble ai-bubble" id="demo-ai-bubble">
                            <span class="demo-typing-dots" id="demo-typing" hidden><span></span><span></span><span></span></span>
                            <span id="demo-ai-text">"Aku mendengarkanmu. Rasa lelah dan hampa itu nyata, dan kamu tidak perlu memaksakan diri terlihat kuat hari ini. Ceritakan apa yang menguras energimu hari ini. Boleh aku tahu lebih detailnya?"</span>
                        </div>
                    </div>
                </div>

                <div class="mt-3 small text-muted">
                    <p>Fallback AI membantu ketika layanan AI eksternal bermasalah:</p>
                    <ul class="ps-3 mb-0 small">
                        <li><i class="bi bi-check-circle-fill text-success me-1"></i> Menyebutkan detail spesifik dari cerita kamu</li>
                        <li><i class="bi bi-check-circle-fill text-success me-1"></i> Membuka ruang untuk kamu berbicara lebih lanjut</li>
                        <li><i class="bi bi-check-circle-fill text-success me-1"></i> Menjauhi template motivasi yang membosankan</li>
                    </ul>
                </div>
            </div>
        </div>

        <!-- Perjalanan Perasaan with Mini Interactive Mood Visualizer -->
        <div class="col-lg-6 rr-reveal" style="transition-delay: 0.15s">
            <div class="rr-panel rr-panel-sage h-100 d-flex flex-column justify-content-between">
                <div>
                    <div class="d-flex gap-3 align-items-start mb-3">
                        <span class="rr-feature-icon" style="background: var(--rr-paper)"><i class="bi bi-journal-text"></i></span>
                        <div>
                            <h3 class="rr-h h4 mb-1">Perjalanan Perasaan</h3>
                            <p class="text-muted small mb-0">Check-in, Kalender, Jurnal & Grafik 30 Hari</p>
                        </div>
                    </div>
                    <p>Catat suasana hati dengan satu ketukan, tulis jurnal harian, lalu lihat kalender dan grafik perasaanmu. Ringkasan mingguan hanya merangkum catatan yang benar-benar kamu tulis.</p>
                    <p class="small mb-3">Kamu bisa melihat, mengubah, dan menghapus setiap catatan kapan saja.</p>
                </div>

                <!-- Mini Mood Visualizer -->
                <div class="rr-demo-journal-box p-3 rounded-4 bg-white border">
                    <span class="small fw-semibold text-muted d-block mb-2"><i class="bi bi-graph-up me-1"></i> Visualisasi ritme emosimu dari hari ke hari:</span>
                    <div class="rr-demo-chart-bars d-flex align-items-end justify-content-between gap-2 pt-2 pb-1" style="height: 70px;">
                        <div class="rr-demo-bar" style="height: 60%; background: #6F8FAF;" title="Senin: Sedih"><span>Sen</span></div>
                        <div class="rr-demo-bar" style="height: 40%; background: #5E9C9A;" title="Selasa: Cemas"><span>Sel</span></div>
                        <div class="rr-demo-bar" style="height: 75%; background: #9A8FB5;" title="Rabu: Lelah"><span>Rab</span></div>
                        <div class="rr-demo-bar" style="height: 50%; background: #82977A;" title="Kamis: Tenang"><span>Kam</span></div>
                        <div class="rr-demo-bar" style="height: 85%; background: #82977A;" title="Jumat: Tenang"><span>Jum</span></div>
                        <div class="rr-demo-bar" style="height: 100%; background: #D9A53A;" title="Sabtu: Bahagia"><span>Sab</span></div>
                        <div class="rr-demo-bar" style="height: 90%; background: #82977A;" title="Minggu: Tenang"><span>Min</span></div>
                    </div>
                    <div class="mt-2 text-center">
                        <span class="small text-muted fst-italic">"Pekan ini perasaanmu berangsur lebih tenang menjelang akhir pekan."</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>

<!-- Cara Kerjanya -->
<section class="py-4">
    <div class="row g-5 align-items-center">
        <div class="col-lg-5 rr-reveal">
            <span class="rr-eyebrow mb-2 d-block">Alur Sederhana</span>
            <h2 class="rr-h h2">Cara kerjanya</h2>
            <p class="text-muted">Mulai dari yang paling ringan. Tidak ada aturan baku, cukup hadir apa adanya.</p>
        </div>
        <div class="col-lg-7 rr-reveal" style="transition-delay: 0.15s">
            <ul class="rr-list-icons">
                <li><span class="rr-feature-icon"><i class="bi bi-heart-pulse"></i></span><div><strong>Check-in sebentar.</strong><br>Pilih perasaan yang paling dekat dengan keadaanmu, dan tambahkan intensitas bila mau.</div></li>
                <li><span class="rr-feature-icon"><i class="bi bi-pencil"></i></span><div><strong>Tulis atau bercerita.</strong><br>Gunakan jurnal untuk dirimu sendiri, atau Teman Curhat saat ingin ditemani.</div></li>
                <li><span class="rr-feature-icon"><i class="bi bi-bar-chart-line"></i></span><div><strong>Lihat polanya perlahan.</strong><br>Kalender dan grafik membantumu menyadari perubahan dari hari ke hari.</div></li>
            </ul>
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
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" data-prompt-id="0" title="Klik untuk menyalin inspirasi ini">
                        <i class="bi bi-cloud-sun" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Hal yang paling memenuhi pikiranku hari ini...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" data-prompt-id="1" title="Klik untuk menyalin inspirasi ini">
                        <i class="bi bi-heart" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Sekarang, yang paling aku butuhkan...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="rr-prompt-card interactive-prompt" tabindex="0" role="button" data-prompt-id="2" title="Klik untuk menyalin inspirasi ini">
                        <i class="bi bi-stars" aria-hidden="true"></i>
                        <p class="mb-0 prompt-text">Satu hal kecil yang berhasil kulalui...</p>
                        <span class="prompt-hint small text-muted"><i class="bi bi-clipboard me-1"></i> Klik untuk salin</span>
                    </div>
                </div>
            </div>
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
