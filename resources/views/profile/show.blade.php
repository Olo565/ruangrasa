@extends('layouts.app')
@section('title', 'Profil saya')
@section('content')
<header class="rr-page-heading">
    <div>
        <span class="rr-eyebrow">Akunmu</span>
        <h1 class="rr-h h2 mb-1">Profil saya</h1>
        <p class="text-muted mb-0">Informasi akun dan jalan pintas ke ruang pribadimu.</p>
    </div>
    <a class="btn btn-outline-primary" href="{{ route('settings') }}"><i class="bi bi-sliders me-1" aria-hidden="true"></i>Pengaturan akun</a>
</header>

<section class="rr-profile-card rr-panel" aria-labelledby="profile-name">
    <div class="rr-profile-identity">
        @if ($user->profile_photo_path)
            <img class="rr-profile-avatar" src="{{ route('profile.photo', ['v' => $user->updated_at?->timestamp]) }}" alt="Foto profil {{ $user->name }}">
        @else
            <span class="rr-profile-avatar" aria-hidden="true">{{ \Illuminate\Support\Str::upper(\Illuminate\Support\Str::substr(trim($user->name), 0, 1)) }}</span>
        @endif
        <div>
            <h2 class="rr-h h4 mb-1" id="profile-name">{{ $user->name }}</h2>
            <p class="text-muted mb-2">{{ $user->email }}</p>
            <span class="rr-account-status"><i class="bi bi-patch-check-fill" aria-hidden="true"></i> Akun terverifikasi</span>
        </div>
    </div>
    <div class="rr-profile-details">
        <div><span class="small text-muted">Bergabung sejak</span><strong>{{ $user->created_at?->translatedFormat('d F Y') ?? '—' }}</strong></div>
        <div><span class="small text-muted">Nama panggilan</span><strong>{{ $user->name }}</strong></div>
    </div>
</section>

<section class="mt-4" aria-labelledby="profile-activity-title">
    <h2 class="rr-h h4 mb-3" id="profile-activity-title">Ruang pribadimu</h2>
    <div class="rr-profile-stats">
        @foreach ([['perasaan', 'Check-in', 'bi-heart-pulse'], ['jurnal', 'Jurnal', 'bi-journal-text'], ['curhat', 'Percakapan', 'bi-chat-heart'], ['musik', 'Lagu tersimpan', 'bi-music-note-list']] as [$key, $label, $icon])
            <div class="rr-panel rr-profile-stat"><i class="bi {{ $icon }}" aria-hidden="true"></i><strong>{{ $counts[$key] }}</strong><span>{{ $label }}</span></div>
        @endforeach
    </div>
</section>

<section class="mt-4" aria-label="Tautan akun">
    <div class="rr-profile-links">
        <a class="rr-panel rr-profile-link" href="{{ route('history') }}"><span class="rr-feature-icon"><i class="bi bi-clock-history" aria-hidden="true"></i></span><span><strong>Riwayat</strong><small class="text-muted">Lihat dan kelola catatanmu</small></span><i class="bi bi-arrow-up-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-panel rr-profile-link" href="{{ route('calendar') }}"><span class="rr-feature-icon"><i class="bi bi-calendar3" aria-hidden="true"></i></span><span><strong>Kalender perasaan</strong><small class="text-muted">Lihat perjalanan check-in</small></span><i class="bi bi-arrow-up-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-panel rr-profile-link" href="{{ route('settings') }}#keamanan"><span class="rr-feature-icon"><i class="bi bi-shield-lock" aria-hidden="true"></i></span><span><strong>Keamanan dan privasi</strong><small class="text-muted">Password, data, dan izin layanan</small></span><i class="bi bi-arrow-up-right ms-auto" aria-hidden="true"></i></a>
        <a class="rr-panel rr-profile-link" href="{{ route('help') }}"><span class="rr-feature-icon"><i class="bi bi-question-circle" aria-hidden="true"></i></span><span><strong>Bantuan</strong><small class="text-muted">Panduan dan cara melaporkan masalah</small></span><i class="bi bi-arrow-up-right ms-auto" aria-hidden="true"></i></a>
    </div>
</section>
@endsection
