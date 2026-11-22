@extends('layouts.app')
@section('title', 'Beranda')
@section('content')
@php $first = \Illuminate\Support\Str::of(auth()->user()->name)->before(' '); @endphp
<h1 class="rr-h h2 mb-1">{{ $greeting }}, {{ $first }}.</h1>
<p class="text-muted mb-4">{{ now()->translatedFormat('l, d F Y') }}. Bagaimana harimu sejauh ini?</p>

<div class="row g-4">
    <div class="col-lg-7">
        <div class="rr-panel rr-panel-arch">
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
                <p class="text-muted mb-0">Belum ada jurnal. Tulis satu kalimat pun sudah cukup.</p>
            @endforelse
            <a class="btn btn-soft btn-sm mt-3" href="{{ route('music.index') }}"><i class="bi bi-music-note-beamed"></i> Cari musik pendamping</a>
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
