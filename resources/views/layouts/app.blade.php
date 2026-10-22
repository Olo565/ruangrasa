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

<aside id="spotify-player" class="rr-player" aria-label="Pemutar musik Spotify" hidden>
    <div class="container rr-player-in">
        <span id="spotify-player-title" class="small fw-semibold" data-player-drag-handle title="Seret untuk memindahkan pemutar">Pemutar Spotify</span>
        <button type="button" id="spotify-player-close" class="btn btn-sm btn-soft" aria-label="Tutup pemutar">Tutup</button>
        <span id="music-player-status" class="small text-muted" aria-live="polite"></span>
        <div id="spotify-player-frame" hidden></div>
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
