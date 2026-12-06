<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="theme-color" content="#344638">
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
@php
    $seoRouteName = request()->route()?->getName();
    $seoPublicRouteNames = ['home', 'help', 'privacy', 'about', 'guide.journal'];
    $seoPublicPage = is_string($seoRouteName) && in_array($seoRouteName, $seoPublicRouteNames, true);
    $seoTitle = trim($__env->yieldContent('title', 'RuangRasa')).' | RuangRasa';
    $seoDescription = trim($__env->yieldContent('meta_description', 'RuangRasa adalah ruang digital untuk bercerita, mencatat perasaan harian, menulis jurnal, dan menemukan musik pendamping dengan perhatian pada privasi.'));
    $seoWebsiteUrl = rtrim(route('home'), '/').'/';
    $seoCanonical = $seoPublicPage
        ? ($seoRouteName === 'home' ? $seoWebsiteUrl : route($seoRouteName))
        : null;
    $seoImage = asset('images/ruangrasa-journaling-hands.jpg');
    $seoStructuredData = $seoPublicPage ? [
        '@context' => 'https://schema.org',
        '@graph' => [
            [
                '@type' => 'WebSite',
                '@id' => $seoWebsiteUrl.'#website',
                'url' => $seoWebsiteUrl,
                'name' => 'RuangRasa',
                'inLanguage' => 'id-ID',
            ],
            [
                '@type' => 'WebPage',
                '@id' => $seoCanonical.'#webpage',
                'url' => $seoCanonical,
                'name' => $seoTitle,
                'description' => $seoDescription,
                'inLanguage' => 'id-ID',
                'isPartOf' => ['@id' => $seoWebsiteUrl.'#website'],
            ],
        ],
    ] : null;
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
<meta property="og:image" content="{{ $seoImage }}">
<meta property="og:image:alt" content="Ilustrasi seseorang menulis jurnal di RuangRasa">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ $seoTitle }}">
<meta name="twitter:description" content="{{ $seoDescription }}">
<meta name="twitter:image" content="{{ $seoImage }}">
<meta name="twitter:image:alt" content="Ilustrasi seseorang menulis jurnal di RuangRasa">
<script type="application/ld+json">@json($seoStructuredData)</script>
@endif
<link rel="icon" href="{{ asset('favicon.svg') }}" type="image/svg+xml">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<link rel="stylesheet" href="{{ asset('css/app.css') }}?v={{ md5_file(public_path('css/app.css')) }}">
<link rel="stylesheet" href="{{ asset('css/experience.css') }}?v={{ filemtime(public_path('css/experience.css')) }}">
