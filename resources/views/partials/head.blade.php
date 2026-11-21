<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="theme-color" content="#344638">
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
@php
    $seoPublicPage = request()->routeIs('home', 'help', 'privacy');
    $seoTitle = trim($__env->yieldContent('title', 'RuangRasa')).' | RuangRasa';
    $seoDescription = trim($__env->yieldContent('meta_description', 'RuangRasa adalah ruang digital untuk bercerita, mencatat perasaan harian, menulis jurnal, dan menemukan musik pendamping dengan perhatian pada privasi.'));
    $seoCanonical = request()->routeIs('help') ? route('help') : (request()->routeIs('privacy') ? route('privacy') : route('home'));
@endphp
<title>{{ $seoTitle }}</title>
<meta name="description" content="{{ $seoDescription }}">
<meta name="robots" content="{{ $seoPublicPage ? 'index,follow,max-image-preview:large' : 'noindex,nofollow' }}">
@if ($seoPublicPage)
<link rel="canonical" href="{{ $seoCanonical }}">
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="RuangRasa">
<meta property="og:title" content="{{ $seoTitle }}">
<meta property="og:description" content="{{ $seoDescription }}">
<meta property="og:url" content="{{ $seoCanonical }}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="{{ $seoTitle }}">
<meta name="twitter:description" content="{{ $seoDescription }}">
@endif
@if (request()->routeIs('home'))
<script type="application/ld+json">@json([
    '@context' => 'https://schema.org',
    '@type' => 'WebSite',
    'name' => 'RuangRasa',
    'url' => route('home'),
    'inLanguage' => 'id-ID',
    'description' => $seoDescription,
])</script>
@endif
<link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<link rel="stylesheet" href="{{ asset('css/app.css') }}?v={{ filemtime(public_path('css/app.css')) }}">
