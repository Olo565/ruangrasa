@extends('layouts.app')
@section('title', 'Beranda')
@section('content')
@php $first = \Illuminate\Support\Str::of(auth()->user()->name)->before(' '); @endphp
<header class="rr-dashboard-heading">
    <div><span class="rr-eyebrow">Ruang pribadimu</span><h1 class="rr-h h2 mb-1">Di sini, kamu boleh menjadi dirimu sendiri.</h1><p class="text-muted mb-0">Tak perlu terburu-buru. Ada ruang untuk setiap rasa yang sedang kamu simpan.</p></div>
    <time class="rr-dashboard-date" datetime="{{ now()->toDateString() }}"><i class="bi bi-calendar3" aria-hidden="true"></i>{{ now()->translatedFormat('l, d F Y') }}</time>
</header>

@if ($seasonal['active'])
    @include('partials.seasonal-banner', ['event' => $seasonal['active'], 'also' => $seasonal['also']])
@endif

<section class="rr-dashboard-start" aria-labelledby="dashboard-start-title">
    <div class="rr-dashboard-start-heading"><h2 class="rr-h h5 mb-1" id="dashboard-start-title">Mulai dari mana pun</h2><p class="small text-muted mb-0">Pilih ruang yang terasa paling pas buatmu sekarang.</p></div>
    <nav class="rr-dashboard-actions" aria-label="Mulai aktivitas">
        <a class="rr-dashboard-action" href="#checkin"><span class="rr-feature-icon"><i class="bi bi-heart-pulse" aria-hidden="true"></i></span><span><strong>Check-in</strong><small>Dengarkan apa yang sedang hatimu rasakan.</small></span><i class="bi bi-arrow-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-dashboard-action" href="{{ route('chat.index') }}"><span class="rr-feature-icon"><i class="bi bi-chat-heart" aria-hidden="true"></i></span><span><strong>Curhat</strong><small>Lepaskan cerita yang terlalu lama kamu pendam.</small></span><i class="bi bi-arrow-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-dashboard-action" href="{{ route('journal.create') }}"><span class="rr-feature-icon"><i class="bi bi-journal-text" aria-hidden="true"></i></span><span><strong>Jurnal</strong><small>Abadikan hal-hal kecil yang singgah di pikiranmu.</small></span><i class="bi bi-arrow-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-dashboard-action" href="{{ route('music.index') }}"><span class="rr-feature-icon"><i class="bi bi-music-note-beamed" aria-hidden="true"></i></span><span><strong>Musik</strong><small>Temukan nada yang mengerti perasaanmu.</small></span><i class="bi bi-arrow-right ms-auto" aria-hidden="true"></i></a>
    </nav>
</section>

<section class="rr-dashboard-summary" aria-label="Ringkasan aktivitas tujuh hari terakhir">
    <div><span class="rr-summary-icon"><i class="bi bi-heart-pulse" aria-hidden="true"></i></span><span><strong>{{ $reflection['checkins'] }}</strong><small>Mengenali rasa minggu ini</small></span><a href="{{ route('calendar') }}" aria-label="Lihat kalender"><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></div>
    <div><span class="rr-summary-icon"><i class="bi bi-journal-text" aria-hidden="true"></i></span><span><strong>{{ $reflection['journals'] }}</strong><small>Cerita yang telah tertulis</small></span><a href="{{ route('journal.index') }}" aria-label="Lihat jurnal"><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></div>
    <div><span class="rr-summary-icon"><i class="bi bi-music-note-list" aria-hidden="true"></i></span><span><strong>{{ $savedMusicCount }}</strong><small>Nada yang menemani</small></span><a href="{{ route('music.index') }}" aria-label="Buka playlist"><i class="bi bi-arrow-up-right" aria-hidden="true"></i></a></div>
</section>

<aside class="rr-daily-message" aria-label="Catatan penyemangat hari ini">
    <span class="rr-daily-message-icon"><i class="bi bi-sun" aria-hidden="true"></i></span>
    <div><span class="rr-eyebrow">{{ $dailyMessageMood ? 'Catatan untuk perasaan '.strtolower($dailyMessageMood) : 'Catatan hari ini' }}</span><p class="mb-0">{{ $dailyMessage }}</p></div>
</aside>

<div class="row g-4">
    <div class="col-lg-7">
        <div class="rr-panel rr-panel-arch" id="checkin">
            <h2 class="rr-h h4 text-center mb-3">Check-in cepat</h2>
            @if ($todayCount > 0)
                <p class="text-center small text-muted">Kamu sudah check-in {{ $todayCount }} kali hari ini. Perasaan bisa berubah, kamu boleh menambah lagi.</p>
            @endif
            @include('partials.mood-form', ['action' => route('mood.store'), 'method' => 'POST', 'entry' => null, 'compact' => true])
        </div>
    </div>
    <div class="col-lg-5">
        <div class="rr-panel rr-panel-forest mb-4">
            <h2 class="rr-h h4">Teman Curhat</h2>
            <p>Ingin bercerita? Aku mendengarkan dulu, tanpa menghakimi.</p>
            @unless ($aiReady)
                <p class="small text-muted">Fitur AI belum dikonfigurasi oleh pemilik aplikasi.</p>
            @endunless
            <div class="d-flex flex-wrap gap-2">
                @if ($setting->save_chat_history)
                    <form method="POST" action="{{ route('chat.store') }}">@csrf<button class="btn btn-light-on-dark" type="submit">Mulai bercerita</button></form>
                @else
                    <a class="btn btn-light-on-dark" href="{{ route('chat.temporary') }}">Mulai bercerita</a>
                @endif
                @if ($lastSession)
                    <a class="btn btn-outline-light" href="{{ route('chat.show', $lastSession->id) }}">Lanjutkan cerita terakhir</a>
                @endif
            </div>
        </div>
        <div class="rr-panel">
            <h2 class="rr-h h5">7 hari terakhir</h2>
            <div class="strip" aria-label="Perasaan 7 hari terakhir">
                @foreach ($strip as $day)
                    <div class="strip-day">
                        {{ $day['date']->translatedFormat('D') }}
                        @if ($day['mood'])
                            <div class="strip-dot filled" style="--m: {{ $day['mood']->color() }}; --ms: {{ $day['mood']->soft() }}" title="{{ $day['mood']->label() }}"><i class="bi {{ $day['mood']->icon() }}"></i></div>
                            <span class="visually-hidden">{{ $day['mood']->label() }}</span>
                        @else
                            <div class="strip-dot"><span class="visually-hidden">Belum ada catatan</span></div>
                        @endif
                    </div>
                @endforeach
            </div>
            <a class="btn btn-soft btn-sm mt-3" href="{{ route('calendar') }}">Lihat kalender dan grafik</a>
        </div>
    </div>
</div>

<div class="row g-4 mt-1">
    <div class="col-12">
        <section class="rr-panel rr-panel-sage d-flex flex-wrap align-items-center justify-content-between gap-3" aria-labelledby="kenali-title">
            <div><span class="rr-eyebrow">Eksplorasi diri</span><h2 class="rr-h h4 mb-1 mt-1" id="kenali-title">Kenali Dirimu</h2><p class="small text-muted mb-0">Pahami kepribadian dan kenali dirimu lebih dalam melalui asesmen berbasis instrumen ilmiah.</p></div>
            <a class="btn btn-primary" href="{{ route('kenali-dirimu.index') }}">Mulai Eksplorasi <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </section>
    </div>
</div>

<div class="row g-4 mt-1">
    <div class="col-lg-7">
        <div class="rr-panel rr-panel-sage h-100">
            <h2 class="rr-h h4">Refleksi pekan ini</h2>
            <p class="small text-muted">{{ $reflection['from']->translatedFormat('d M') }} sampai {{ $reflection['to']->translatedFormat('d M Y') }}</p>
            <ul class="mb-3 ps-3">
                @foreach ($reflection['lines'] as $line)
                    <li>{{ $line }}</li>
                @endforeach
            </ul>
            @if ($reflection['checkins'] > 0)
                <div class="bars">
                    @foreach (\App\Enums\Mood::cases() as $mood)
                        @php $n = $reflection['distribution'][$mood->value]; @endphp
                        <div class="bar-row" style="--m: {{ $mood->color() }}">
                            <span>{{ $mood->label() }}</span>
                            <span class="bar-track"><span class="bar-fill d-block" style="width: {{ $reflection['checkins'] > 0 ? round($n / $reflection['checkins'] * 100) : 0 }}%"></span></span>
                            <span>{{ $n }}</span>
                        </div>
                    @endforeach
                </div>
            @endif
            <p class="small mt-3 mb-0">Ringkasan ini hanya merangkum catatanmu, bukan penilaian medis.</p>
        </div>
    </div>
    <div class="col-lg-5">
        <div class="rr-panel h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
                <h2 class="rr-h h5 mb-0">Jurnal terbaru</h2>
                <a class="btn btn-primary btn-sm" href="{{ route('journal.create') }}"><i class="bi bi-plus-lg"></i> Tulis</a>
            </div>
            @forelse ($recentJournals as $j)
                <a class="d-block py-2 border-bottom text-decoration-none" href="{{ route('journal.show', $j->id) }}">
                    <strong>{{ $j->displayTitle() }}</strong>
                    <span class="d-block small text-muted">{{ $j->entry_date->translatedFormat('d M Y') }}</span>
                </a>
            @empty
                <div class="rr-dashboard-empty"><span class="rr-feature-icon"><i class="bi bi-pencil-square" aria-hidden="true"></i></span><div><strong>Belum ada jurnal</strong><p class="small text-muted mb-0">Kamu bisa mulai dengan satu kalimat tentang hari ini.</p></div></div>
            @endforelse
            <a class="btn btn-soft btn-sm mt-3" href="{{ route('music.index') }}"><i class="bi bi-music-note-beamed"></i> Cari musik pendamping</a>
            <a class="btn btn-outline-secondary btn-sm mt-3 ms-1" href="{{ route('history') }}">Semua riwayat <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
        </div>
    </div>
</div>

<section class="rr-panel rr-support-panel mt-4" aria-labelledby="dashboard-support-title">
    <div class="rr-support-mark"><i class="bi bi-chat-square-text" aria-hidden="true"></i></div>
    <div class="flex-grow-1">
        <h2 class="rr-h h5 mb-1" id="dashboard-support-title">Ada kendala atau ingin menyampaikan pengaduan?</h2>
        <p class="text-muted mb-2">Laporkan masalah penggunaan RuangRasa atau baca panduan bantuan.</p>
        @if (config('ruangrasa.support_email'))
            <a class="rr-support-email" href="mailto:{{ config('ruangrasa.support_email') }}">{{ config('ruangrasa.support_email') }}</a>
        @else
            <span class="small text-muted">Kontak email dukungan belum disediakan pengelola situs.</span>
        @endif
    </div>
    <a class="btn btn-outline-primary" href="{{ route('help') }}#laporkan-masalah">Bantuan & pengaduan <i class="bi bi-arrow-right ms-1" aria-hidden="true"></i></a>
</section>
@endsection
