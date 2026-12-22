<!doctype html>
<html lang="{{ config('locales.locales.'.app()->getLocale().'.html', 'id-ID') }}" dir="{{ in_array(app()->getLocale(), config('locales.rtl', []), true) ? 'rtl' : 'ltr' }}">
<head>
    @include('partials.head')
</head>
<body class="rr-body">
<a class="visually-hidden-focusable" href="#konten">Lewati ke konten</a>
<header class="rr-top">
    <div class="container rr-top-in">
        <a class="rr-brand" href="{{ route('home') }}"><x-logo :size="34" /><span>RuangRasa</span></a>
        <nav class="d-flex align-items-center gap-2" aria-label="Menu">
            @include('partials.language-switcher')
            <a class="rr-link d-none d-sm-inline-flex" href="{{ route('help') }}">{{ __('common.help') }}</a>
            @auth
                <a class="btn btn-primary btn-sm" href="{{ route('dashboard') }}">Buka dashboard</a>
            @else
                <a class="rr-link" href="{{ route('login') }}">{{ __('common.login') }}</a>
                <a class="btn btn-primary btn-sm" href="{{ route('register') }}">{{ __('common.register') }}</a>
            @endauth
        </nav>
    </div>
</header>
<main class="rr-main" id="konten">
    <div class="container">
        @include('partials.flash')
        @if (config('locales.locales.'.app()->getLocale().'.status') !== 'complete')
            <div class="alert alert-info py-2 small" role="status">{{ __('common.language_notice') }}</div>
        @endif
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
