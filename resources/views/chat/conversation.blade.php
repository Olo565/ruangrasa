@extends('layouts.app')
@section('title', $title)
@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
    <div>
        <a class="small text-decoration-none" href="{{ route('chat.index') }}"><i class="bi bi-chevron-left"></i> Semua cerita</a>
        <h1 class="rr-h h3 mb-1">{{ \Illuminate\Support\Str::limit($title, 60) }}</h1>
        @if ($temporary)
            <span class="rr-badge"><i class="bi bi-eye-slash"></i> Sementara, tidak disimpan di database</span>
        @else
            <span class="rr-badge"><i class="bi bi-journal-bookmark"></i> Riwayat disimpan</span>
        @endif
    </div>
    <div class="d-flex gap-2">
        <form method="POST" action="{{ route('chat.store') }}" data-preserve-player-navigation>
            @csrf
            <button type="submit" class="btn btn-outline-primary btn-sm"><i class="bi bi-plus-lg"></i> Cerita baru</button>
        </form>
        @if ($temporary)
            <form method="POST" action="{{ route('chat.temporary.reset') }}" data-confirm="Hapus percakapan sementara ini?" data-preserve-player-navigation>
                @csrf
                @method('DELETE')
                <button type="submit" class="btn btn-danger-soft btn-sm"><i class="bi bi-trash"></i> Hapus</button>
            </form>
        @else
            <form method="POST" action="{{ route('chat.destroy', $session->id) }}" data-confirm="Hapus percakapan ini beserta seluruh pesannya?" data-preserve-player-navigation>
                @csrf
                @method('DELETE')
                <button type="submit" class="btn btn-danger-soft btn-sm"><i class="bi bi-trash"></i> Hapus</button>
            </form>
        @endif
    </div>
</div>

@if (! $aiReady)
    @include('partials.ai-not-ready')
@elseif (! $setting->ai_consent)
    @include('partials.ai-consent')
@endif

<details class="rr-crisis-help mb-3">
    <summary class="btn btn-outline-danger btn-sm"><i class="bi bi-heart-pulse me-1" aria-hidden="true"></i>Butuh bantuan segera?</summary>
    <div class="mt-2">@include('partials.crisis-card')</div>
</details>

<div class="chat-box" id="chat-box" aria-live="polite">
    @if (count($messages) === 0)
        <div class="chat-msg assistant"><div class="chat-bubble">Hai, aku di sini. Apa ada sesuatu yang ingin kamu ceritakan hari ini?</div></div>
    @endif
    <p class="chat-empty d-none" id="chat-empty"></p>
    @foreach ($messages as $m)
        <div class="chat-msg {{ $m['role'] === 'user' ? 'user' : 'assistant' }}"><div class="chat-bubble">{{ $m['content'] }}</div></div>
    @endforeach
    @if (session('crisis_reply'))
        <div class="chat-msg assistant"><div class="chat-bubble">{{ session('crisis_reply') }}</div></div>
    @endif
    <div id="chat-typing" class="chat-msg d-none"><div class="typing" role="status" aria-label="Teman Curhat sedang menulis"><span></span><span></span><span></span></div></div>
</div>

<div id="chat-extra">
    @if (session('crisis'))
        @include('partials.crisis-card')
    @endif
</div>
<div id="chat-error" class="rr-alert rr-alert-err mt-3 d-none" role="alert"><i class="bi bi-exclamation-triangle"></i><span></span></div>
@error('message')
    <div class="rr-alert rr-alert-err mt-3" role="alert"><i class="bi bi-exclamation-triangle"></i><span>{{ $message }}</span></div>
@enderror

@if ($aiReady && $setting->ai_consent)
    <form id="chat-form" method="POST" action="{{ $sendUrl }}" class="chat-form">
        @csrf
        <textarea name="message" rows="2" maxlength="{{ config('ruangrasa.chat.max_message_length') }}" class="form-control" placeholder="Tuliskan apa yang sedang memenuhi pikiranmu..." aria-label="Pesan untuk Teman Curhat" required>{{ old('message') }}</textarea>
        <button type="submit" class="btn btn-primary" aria-label="Kirim cerita"><i class="bi bi-send me-1"></i><span>Kirim cerita</span></button>
    </form>
    <div class="d-flex flex-wrap justify-content-between gap-2 small text-muted mt-2">
        <span id="chat-count">0/{{ config('ruangrasa.chat.max_message_length') }}</span>
        <span>Pesan diproses layanan AI eksternal. Ctrl + Enter untuk kirim.</span>
    </div>
@endif

<template id="crisis-template">
    @include('partials.crisis-card')
</template>
@endsection
