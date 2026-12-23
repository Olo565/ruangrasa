<!doctype html>
<html lang="id-ID">
<head>
    @include('partials.head')
</head>
<body class="rr-body">
@php($pageSeasonal = $seasonal ?? $seasonalExperience ?? ['active' => null, 'also' => []])
<a class="visually-hidden-focusable" href="#konten">Lewati ke konten</a>
<header class="rr-top">
    <div class="container rr-top-in">
        @php($brandSeason = $pageSeasonal['active'] ?? null)
        <a class="rr-brand" href="{{ route('home') }}"><span class="rr-seasonal-logo {{ $brandSeason ? 'rr-seasonal-logo-'.$brandSeason['theme'] : '' }}"><x-logo :size="34" /></span><span>RuangRasa</span></a>
        <nav class="d-flex align-items-center gap-2" aria-label="Menu">
            <a class="rr-link d-none d-sm-inline-flex" href="{{ route('help') }}">Bantuan</a>
            @auth
                <a class="btn btn-primary btn-sm" href="{{ route('dashboard') }}">Buka dashboard</a>
            @else
                <a class="rr-link" href="{{ route('login') }}">Masuk</a>
                <a class="btn btn-primary btn-sm" href="{{ route('register') }}">Daftar</a>
            @endauth
        </nav>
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
<aside id="spotify-player" class="rr-player" aria-label="Pemutar musik Spotify" hidden>
    <div class="container rr-player-in">
        <span id="spotify-player-title" class="small fw-semibold" data-player-drag-handle title="Seret untuk memindahkan pemutar">Pemutar Spotify</span>
        <button type="button" id="spotify-player-close" class="btn btn-sm btn-soft" aria-label="Tutup pemutar">Tutup</button>
        <span id="music-player-status" class="small text-muted" aria-live="polite"></span>
        <div id="spotify-player-frame" hidden></div>
    </div>
</aside>
@include('partials.scripts')
</body>
</html>
