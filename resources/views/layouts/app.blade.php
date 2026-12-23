<!doctype html>
<html lang="{{ app()->isLocale('en') ? 'en' : 'id-ID' }}">
<head>
    @include('partials.head')
</head>
<body class="rr-body rr-auth {{ request()->routeIs('chat.*') ? 'rr-chat-page' : '' }} {{ request()->routeIs('exploration.games.show') ? 'rr-game-play-page' : '' }}">
@php
    $pageSeasonal = $seasonal ?? $seasonalExperience ?? ['active' => null, 'also' => []];
    $main = [
        ['dashboard', 'Beranda', 'bi-house', 'dashboard'],
        ['chat.index', 'Curhat', 'bi-chat-heart', 'chat.*'],
        ['exploration.index', 'Eksplorasi', 'bi-compass', 'exploration.*'],
        ['journal.index', 'Jurnal', 'bi-journal-text', 'journal.*'],
        ['music.index', 'Musik', 'bi-music-note-beamed', 'music.*'],
        ['mood.index', 'Check-in', 'bi-heart-pulse', 'mood.*'],
        ['calendar', 'Kalender', 'bi-calendar3', 'calendar'],
        ['history', 'Riwayat', 'bi-clock-history', 'history'],
    ];
    $tabs = [$main[0], $main[1], $main[2], $main[3], $main[4]];
@endphp
<a class="visually-hidden-focusable" href="#konten">Lewati ke konten</a>
<header class="rr-top">
    <div class="container rr-top-in">
        @php
            $brandSeason = $pageSeasonal['active'] ?? null;
            $brandSeasonClass = $brandSeason ? 'rr-seasonal-logo-'.$brandSeason['theme'] : '';
        @endphp
        <a class="rr-brand" href="{{ route('dashboard') }}"><span class="rr-seasonal-logo {{ $brandSeasonClass }}"><x-logo :size="34" /></span><span>RuangRasa</span></a>
        <nav class="rr-nav d-none d-xl-flex" aria-label="Menu utama">
            @foreach ($main as [$route, $label, $icon, $pattern])
                <a class="rr-link {{ request()->routeIs($pattern) ? 'active' : '' }}" href="{{ route($route) }}"><i class="bi {{ $icon }}"></i>{{ $label }}</a>
            @endforeach
        </nav>
        <div class="dropdown">
            <button class="rr-user" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Menu akun">
                @if (auth()->user()->profile_photo_path)
                    <img class="rr-avatar" src="{{ route('profile.photo', ['v' => auth()->user()->updated_at?->timestamp]) }}" alt="">
                @else
                    <span class="rr-avatar" aria-hidden="true">{{ \Illuminate\Support\Str::upper(\Illuminate\Support\Str::substr(trim(auth()->user()->name), 0, 1)) }}</span>
                @endif
                <span class="d-none d-sm-inline">{{ \Illuminate\Support\Str::limit(auth()->user()->name, 18) }}</span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="{{ route('profile') }}"><i class="bi bi-person me-2"></i>Profil saya</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><a class="dropdown-item" href="{{ route('exploration.index') }}"><i class="bi bi-compass me-2"></i>Eksplorasi</a></li>
                <li><a class="dropdown-item" href="{{ route('mood.index') }}"><i class="bi bi-heart-pulse me-2"></i>Check-in</a></li>
                <li><a class="dropdown-item" href="{{ route('calendar') }}"><i class="bi bi-calendar3 me-2"></i>Kalender</a></li>
                <li><a class="dropdown-item" href="{{ route('history') }}"><i class="bi bi-clock-history me-2"></i>Riwayat</a></li>
                <li><a class="dropdown-item" href="{{ route('settings') }}"><i class="bi bi-sliders me-2"></i>Pengaturan</a></li>
                <li><hr class="dropdown-divider"></li>
                <li class="px-3 py-1"><span class="small text-muted">{{ app()->isLocale('en') ? 'Language' : 'Bahasa' }}</span></li>
                <li class="px-2 pb-2">
                    <form method="POST" action="{{ route('settings.locale') }}" class="d-flex gap-1">
                        @csrf
                        <button class="btn btn-sm {{ app()->isLocale('id') ? 'btn-primary' : 'btn-soft' }} flex-fill" name="locale" value="id" type="submit" lang="id">Indonesia</button>
                        <button class="btn btn-sm {{ app()->isLocale('en') ? 'btn-primary' : 'btn-soft' }} flex-fill" name="locale" value="en" type="submit" lang="en">English</button>
                    </form>
                </li>
                <li id="pwa-install-menu-item" hidden><button class="dropdown-item" type="button" id="pwa-install-btn"><i class="bi bi-download me-2"></i>Pasang Aplikasi</button></li>
                <li><a class="dropdown-item" href="{{ route('help') }}"><i class="bi bi-question-circle me-2"></i>Bantuan</a></li>
                <li><a class="dropdown-item" href="{{ route('privacy') }}"><i class="bi bi-shield-lock me-2"></i>Kebijakan privasi</a></li>
                <li><hr class="dropdown-divider"></li>
                <li>
                    <form method="POST" action="{{ route('logout') }}">
                        @csrf
                        <button class="dropdown-item" type="submit"><i class="bi bi-box-arrow-right me-2"></i>Keluar</button>
                    </form>
                </li>
            </ul>
        </div>
    </div>
</header>
@if ($pageSeasonal['active'] ?? null)
    <div class="container rr-seasonal-layout">
        @include('partials.seasonal-banner', ['event' => $pageSeasonal['active'], 'also' => $pageSeasonal['also'] ?? []])
    </div>
@endif

<main class="rr-main" id="konten">
    <div class="container">
        @include('partials.flash')
        @yield('content')
    </div>
</main>

@include('partials.footer')

<button type="button" id="music-player-launcher" class="rr-player-launcher" aria-controls="spotify-player" aria-expanded="false" aria-label="Buka pemutar musik">
    <i class="bi bi-spotify" aria-hidden="true"></i>
    <span class="rr-player-launcher-label">Musik</span>
    <span id="music-player-playing-indicator" class="rr-player-playing-indicator" aria-hidden="true" hidden></span>
</button>

<aside id="spotify-player" class="rr-player" aria-label="Pemutar musik" aria-hidden="true" inert data-spotify-client-id="{{ config('services.spotify.client_id') }}" data-spotify-token-url="{{ route('music.spotify.token') }}" data-spotify-connected="{{ auth()->user()?->spotifyConnection()->exists() ? '1' : '0' }}" data-jamendo-track-url="{{ url('/musik/jamendo/track') }}">
    <div class="rr-player-in">
        <div id="spotify-player-title" class="rr-player-heading">
            <img id="music-player-cover" class="rr-player-cover" alt="" hidden>
            <span id="music-player-cover-fallback" class="rr-player-cover rr-player-cover-fallback" aria-hidden="true"><i class="bi bi-music-note-beamed"></i></span>
            <span id="music-player-meta" class="rr-player-meta" hidden>
                <strong id="music-player-track">Musik pendamping</strong>
                <span id="music-player-artist">RuangRasa</span>
                <span id="music-player-source" class="rr-player-source">Musik</span>
            </span>
            <span id="music-player-label" class="small fw-semibold">Pemutar musik</span>
        </div>
        <button type="button" id="spotify-player-close" class="rr-player-close" aria-label="Ciutkan pemutar" title="Ciutkan pemutar"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        <div id="music-player-empty" class="rr-player-empty">Pilih lagu di halaman Musik untuk mulai mendengarkan.</div>
        <div id="spotify-player-frame" hidden></div>
        <audio id="jamendo-player" class="rr-player-audio" preload="auto" playsinline webkit-playsinline></audio>
        <div id="music-player-controls" class="rr-player-controls" hidden>
            <div id="jamendo-player-progress" class="rr-player-progress" hidden>
                <span id="jamendo-current-time">0:00</span>
                <input id="jamendo-seek" type="range" min="0" max="1000" value="0" aria-label="Posisi lagu">
                <span id="jamendo-duration">0:00</span>
            </div>
            <div class="rr-player-actions">
                <button type="button" id="music-player-play-pause" class="rr-player-play" aria-label="Putar"><i class="bi bi-play-fill"></i></button>
                <button type="button" id="music-player-previous" class="rr-player-previous" aria-label="Lagu sebelumnya" title="Lagu sebelumnya" disabled><i class="bi bi-skip-backward-fill" aria-hidden="true"></i></button>
                <span id="music-player-equalizer" class="rr-player-equalizer" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
                <button type="button" id="music-player-next" class="rr-player-next" aria-label="Lagu berikutnya"><i class="bi bi-skip-forward-fill"></i></button>
                <label id="jamendo-player-volume" class="rr-player-volume" aria-label="Volume"><i class="bi bi-volume-up-fill"></i><input id="jamendo-volume" type="range" min="0" max="1" step="0.01" value="1" aria-label="Volume"></label>
                <a id="spotify-open-player" class="rr-player-open" href="#" target="_blank" rel="noopener noreferrer" hidden>Buka Spotify <i class="bi bi-box-arrow-up-right"></i></a>
            </div>
        </div>
        <span id="music-player-status" class="small text-muted" aria-live="polite"></span>
    </div>
</aside>

<nav class="rr-bottom d-lg-none" aria-label="Menu cepat">
    @foreach ($tabs as [$route, $label, $icon, $pattern])
        <a class="{{ request()->routeIs($pattern) ? 'active' : '' }}" href="{{ route($route) }}"><i class="bi {{ $icon }}"></i>{{ $label }}</a>
    @endforeach
</nav>

{{-- Modal Konfirmasi Kustom (Menggantikan confirm putih bawaan browser) --}}
<div id="rr-confirm-modal" class="rr-confirm-overlay" hidden aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="rr-confirm-title">
    <div class="rr-confirm-box" tabindex="-1">
        <div class="rr-confirm-icon-wrap" aria-hidden="true">
            <i class="bi bi-trash3-fill"></i>
        </div>
        <h3 id="rr-confirm-title" class="rr-confirm-title">Konfirmasi Hapus</h3>
        <p id="rr-confirm-message" class="rr-confirm-desc">Apakah kamu yakin ingin melepaskan cerita ini?</p>
        <div class="rr-confirm-actions">
            <button type="button" id="rr-confirm-cancel" class="btn btn-outline-secondary btn-sm">Batal</button>
            <button type="button" id="rr-confirm-ok" class="btn btn-danger btn-sm">Ya, Hapus</button>
        </div>
    </div>
</div>

{{-- Pengingat Harian Ramah & Menghangatkan (Belum Check-in / Belum Curhat) --}}
@auth
@php
    $reminderUser = auth()->user();
    $hasMoodToday = false;
    $hasChatToday = false;
    if ($reminderUser) {
        try {
            $todayStr = now()->format('Y-m-d');
            $hasMoodToday = $reminderUser->moodEntries()
                ->where('entry_date', $todayStr)
                ->exists();
            $hasChatToday = $reminderUser->chatSessions()
                ->whereNotNull('last_message_at')
                ->whereDate('last_message_at', $todayStr)
                ->exists();
        } catch (\Throwable $e) {
            $hasMoodToday = false;
            $hasChatToday = false;
        }
    }
@endphp
<aside id="rr-gentle-reminder"
       class="rr-gentle-reminder"
       data-user-name="{{ \Illuminate\Support\Str::limit($reminderUser->name, 20) }}"
       data-has-mood="{{ $hasMoodToday ? '1' : '0' }}"
       data-has-chat="{{ $hasChatToday ? '1' : '0' }}"
       data-curhat-url="{{ route('chat.index') }}"
       data-mood-url="{{ route('mood.index') }}"
       hidden
       aria-label="Pengingat hari ini">
    <div class="rr-reminder-card">
        <button type="button" class="rr-reminder-close" id="rr-reminder-close" aria-label="Tutup pengingat">
            <i class="bi bi-x-lg"></i>
        </button>
        <div class="rr-reminder-icon-box" id="rr-reminder-icon-box">
            <i class="bi bi-heart-pulse-fill" id="rr-reminder-icon"></i>
        </div>
        <div class="rr-reminder-content">
            <span class="rr-reminder-badge" id="rr-reminder-badge">RuangRasa Menyapa</span>
            <strong class="rr-reminder-title" id="rr-reminder-title">Ada ruang untuk cerita hari ini</strong>
            <p class="rr-reminder-text" id="rr-reminder-text">Jika ada sesuatu yang ingin dilepaskan, aku akan menemanimu mendengarkannya.</p>
            <div class="rr-reminder-actions">
                <a href="{{ route('chat.index') }}" class="btn btn-primary btn-sm rr-reminder-btn" id="rr-reminder-btn">
                    <i class="bi bi-chat-heart-fill me-1"></i>Mulai bercerita
                </a>
                <button type="button" class="btn btn-link btn-sm text-muted rr-reminder-snooze" id="rr-reminder-snooze">
                    Nanti dulu
                </button>
            </div>
        </div>
    </div>
</aside>
@endauth

@include('partials.scripts')
@stack('scripts')
</body>
</html>
