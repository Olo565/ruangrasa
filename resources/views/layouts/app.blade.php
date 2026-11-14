<!doctype html>
<html lang="id">
<head>
    @include('partials.head')
</head>
<body class="rr-body rr-auth {{ request()->routeIs('chat.*') ? 'rr-chat-page' : '' }}">
@php
    $main = [
        ['dashboard', 'Beranda', 'bi-house', 'dashboard'],
        ['chat.index', 'Curhat', 'bi-chat-heart', 'chat.*'],
        ['mood.index', 'Check-in', 'bi-heart-pulse', 'mood.*'],
        ['calendar', 'Kalender', 'bi-calendar3', 'calendar'],
        ['journal.index', 'Jurnal', 'bi-journal-text', 'journal.*'],
        ['music.index', 'Musik', 'bi-music-note-beamed', 'music.*'],
        ['history', 'Riwayat', 'bi-clock-history', 'history'],
    ];
    $tabs = [$main[0], $main[1], $main[2], $main[4], $main[5]];
@endphp
<a class="visually-hidden-focusable" href="#konten">Lewati ke konten</a>
<header class="rr-top">
    <div class="container rr-top-in">
        <a class="rr-brand" href="{{ route('dashboard') }}"><x-logo :size="34" /><span>RuangRasa</span></a>
        <nav class="rr-nav d-none d-lg-flex" aria-label="Menu utama">
            @foreach ($main as [$route, $label, $icon, $pattern])
                <a class="rr-link {{ request()->routeIs($pattern) ? 'active' : '' }}" href="{{ route($route) }}"><i class="bi {{ $icon }}"></i>{{ $label }}</a>
            @endforeach
        </nav>
        <div class="dropdown">
            <button class="rr-user" type="button" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Menu akun">
                <i class="bi bi-person-circle"></i><span class="d-none d-sm-inline">{{ \Illuminate\Support\Str::limit(auth()->user()->name, 18) }}</span>
            </button>
            <ul class="dropdown-menu dropdown-menu-end">
                <li><a class="dropdown-item" href="{{ route('calendar') }}"><i class="bi bi-calendar3 me-2"></i>Kalender</a></li>
                <li><a class="dropdown-item" href="{{ route('history') }}"><i class="bi bi-clock-history me-2"></i>Riwayat</a></li>
                <li><a class="dropdown-item" href="{{ route('settings') }}"><i class="bi bi-sliders me-2"></i>Pengaturan</a></li>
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

<aside id="spotify-player" class="rr-player" aria-label="Pemutar musik" aria-hidden="true" inert>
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
@include('partials.scripts')
</body>
</html>
