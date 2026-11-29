@extends('layouts.app')
@section('title', 'Teman Curhat')
@section('content')
<h1 class="rr-h h2 mb-1">Tak apa, ceritakan saja.</h1>
<p class="text-muted mb-4">Tak semua hal mudah diucapkan. Mulailah dari mana pun kamu mau. Aku akan menemanimu mendengarkan.</p>

<details class="rr-crisis-help mb-3">
    <summary class="btn btn-outline-danger btn-sm"><i class="bi bi-heart-pulse me-1" aria-hidden="true"></i>Butuh bantuan segera?</summary>
    <div class="mt-2">@include('partials.crisis-card')</div>
</details>

@if (! $aiReady)
    @include('partials.ai-not-ready')
@elseif (! $setting->ai_consent)
    @include('partials.ai-consent')
@endif

<div class="row g-4">
    <div class="col-lg-5">
        <div class="rr-panel">
            <h2 class="rr-h h5">Mulai bercerita</h2>
            <p class="small text-muted">Pilih apakah ceritamu disimpan agar bisa dibaca lagi nanti.</p>
            <div class="d-grid gap-2">
                <form method="POST" action="{{ route('chat.store') }}" data-preserve-player-navigation>
                    @csrf
                    <button type="submit" class="btn {{ $setting->save_chat_history ? 'btn-primary' : 'btn-outline-primary' }} w-100"><i class="bi bi-journal-bookmark"></i> Cerita baru, riwayat disimpan</button>
                </form>
                <a class="btn {{ $setting->save_chat_history ? 'btn-outline-primary' : 'btn-primary' }}" href="{{ route('chat.temporary') }}"><i class="bi bi-eye-slash"></i> Cerita sementara, tidak disimpan</a>
            </div>
            <p class="small text-muted mt-3 mb-0">Cerita sementara tidak ditulis ke database dan hilang saat kamu menghapusnya atau keluar. Pesannya tetap diproses layanan AI eksternal.</p>
        </div>
    </div>
    <div class="col-lg-7">
        <div class="rr-panel">
            <h2 class="rr-h h5">Cerita tersimpan</h2>
            @forelse ($sessions as $s)
                <div class="d-flex justify-content-between align-items-center gap-2 py-2 border-bottom">
                    <a class="text-decoration-none" href="{{ route('chat.show', $s->id) }}">
                        <strong>{{ \Illuminate\Support\Str::limit($s->displayTitle(), 48) }}</strong>
                        <span class="d-block small text-muted">{{ optional($s->last_message_at)->translatedFormat('d M Y, H:i') }}</span>
                    </a>
                    <form method="POST" action="{{ route('chat.destroy', $s->id) }}" data-confirm="Hapus percakapan ini beserta seluruh pesannya?" data-preserve-player-navigation>
                        @csrf
                        @method('DELETE')
                        <button class="btn btn-danger-soft btn-sm" type="submit" aria-label="Hapus percakapan"><i class="bi bi-trash"></i></button>
                    </form>
                </div>
            @empty
                <p class="text-muted mb-0">Belum ada cerita yang tersimpan. Ruang ini menunggu sepenggal kisah darimu.</p>
            @endforelse
        </div>
    </div>
</div>
@endsection
