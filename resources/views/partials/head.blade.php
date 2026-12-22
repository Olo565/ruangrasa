<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<meta name="theme-color" content="#344638">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="RuangRasa">
<link rel="apple-touch-icon" href="{{ asset('images/icons/icon-192.png') }}">
<link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
<link rel="dns-prefetch" href="//cdn.jsdelivr.net">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
@php
    $seoRouteName = request()->route()?->getName();
    $seoPublicRouteNames = ['home', 'help', 'privacy', 'about', 'guide.journal', 'reviews.index'];
    $seoPublicPage = is_string($seoRouteName) && in_array($seoRouteName, $seoPublicRouteNames, true);
    $seoBaseTitle = trim($__env->yieldContent('title', 'RuangRasa'));
    $seoTitle = str_contains($seoBaseTitle, 'RuangRasa')
        ? $seoBaseTitle
        : $seoBaseTitle.' | RuangRasa';
    $seoDescription = trim($__env->yieldContent('meta_description', 'RuangRasa adalah ruang digital untuk bercerita, mencatat perasaan harian, menulis jurnal, dan menemukan musik pendamping dengan perhatian pada privasi.'));
    $seoWebsiteUrl = rtrim(route('home'), '/').'/';
    $seoCanonical = $seoPublicPage
        ? ($seoRouteName === 'home' ? $seoWebsiteUrl : route($seoRouteName))
        : null;
    $seoImage = asset('images/ruangrasa-journaling-hands.jpg');
    $seoWebPageType = match ($seoRouteName) {
        'about' => 'AboutPage',
        'privacy' => 'WebPage',
        'help' => 'WebPage',
        'guide.journal' => 'WebPage',
        'reviews.index' => 'WebPage',
        default => 'WebPage',
    };
    $seoGraph = [
        [
            '@type' => 'Organization',
            '@id' => $seoWebsiteUrl.'#organization',
            'name' => 'RuangRasa',
            'url' => $seoWebsiteUrl,
            'logo' => [
                '@type' => 'ImageObject',
                'url' => asset('images/logo.svg'),
            ],
            'description' => 'Platform digital berbahasa Indonesia untuk check-in emosi, jurnal refleksi, curhat AI, musik pendamping, dan latihan napas.',
        ],
        [
            '@type' => 'WebSite',
            '@id' => $seoWebsiteUrl.'#website',
            'url' => $seoWebsiteUrl,
            'name' => 'RuangRasa',
            'inLanguage' => config('locales.locales.'.app()->getLocale().'.html', 'id-ID'),
            'publisher' => ['@id' => $seoWebsiteUrl.'#organization'],
        ],
    ];
    if ($seoCanonical) {
        $seoPageNode = [
            '@type' => $seoWebPageType,
            '@id' => $seoCanonical.'#webpage',
            'url' => $seoCanonical,
            'name' => $seoTitle,
            'headline' => $seoBaseTitle,
            'description' => $seoDescription,
            'image' => $seoImage,
            'inLanguage' => config('locales.locales.'.app()->getLocale().'.html', 'id-ID'),
            'isPartOf' => ['@id' => $seoWebsiteUrl.'#website'],
            'publisher' => ['@id' => $seoWebsiteUrl.'#organization'],
        ];
        if ($seoRouteName === 'home') {
            $seoPageNode['mainEntity'] = ['@id' => $seoCanonical.'#application'];
        }
        $seoGraph[] = $seoPageNode;
    }
    if ($seoRouteName === 'home') {
        $seoGraph[] = [
            '@type' => 'WebApplication',
            '@id' => $seoCanonical.'#application',
            'name' => 'RuangRasa',
            'url' => $seoCanonical,
            'description' => 'Ruang digital untuk check-in perasaan, jurnal refleksi diri, curhat AI dengan persetujuan, latihan napas, dan eksplorasi ringan.',
            'applicationCategory' => 'LifestyleApplication',
            'operatingSystem' => 'Web browser',
            'browserRequirements' => 'Browser modern dengan JavaScript aktif.',
            'isAccessibleForFree' => true,
            'image' => $seoImage,
            'publisher' => ['@id' => $seoWebsiteUrl.'#organization'],
            'featureList' => [
                'Check-in perasaan dan catatan harian',
                'Jurnal refleksi pribadi',
                'Percakapan AI setelah persetujuan',
                'Latihan napas singkat dan permainan ringan',
            ],
        ];
        $seoGraph[] = [
            '@type' => 'FAQPage',
            '@id' => $seoCanonical.'#faq',
            'mainEntity' => [
                [
                    '@type' => 'Question',
                    'name' => 'Apa itu RuangRasa?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'RuangRasa adalah aplikasi refleksi diri untuk check-in perasaan, menulis jurnal, bercerita dengan Teman Curhat AI, mendengarkan musik pendamping, dan melakukan latihan napas singkat.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Apakah RuangRasa gratis?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Fitur dasar RuangRasa dapat digunakan tanpa biaya. Ketersediaan layanan pihak ketiga seperti Spotify, Jamendo, atau penyedia AI tetap mengikuti ketentuan masing-masing layanan.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Apakah jurnal emosi di RuangRasa aman?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Catatan yang disimpan berada di akunmu dan dilindungi enkripsi aplikasi. Kamu dapat mengelola penghapusan catatan atau akun dari halaman Pengaturan.',
                    ],
                ],
                [
                    '@type' => 'Question',
                    'name' => 'Apakah Teman Curhat menggantikan psikolog atau tenaga kesehatan?',
                    'acceptedAnswer' => [
                        '@type' => 'Answer',
                        'text' => 'Tidak. Teman Curhat adalah fitur AI untuk refleksi dan tidak mendiagnosis, tidak menggantikan psikolog atau tenaga kesehatan, serta tidak menyediakan layanan darurat.',
                    ],
                ],
            ],
        ];
    }
    $seoStructuredData = $seoPublicPage ? [
        '@context' => 'https://schema.org',
        '@graph' => $seoGraph,
    ] : null;
@endphp
<title>{{ $seoTitle }}</title>
<meta name="description" content="{{ $seoDescription }}">
<meta name="robots" content="{{ $seoPublicPage ? 'index,follow,max-image-preview:large' : 'noindex,nofollow' }}">
@if ($seoPublicPage)
<link rel="canonical" href="{{ $seoCanonical }}">
<meta property="og:type" content="website">
<meta property="og:locale" content="{{ app()->getLocale() === 'id' ? 'id_ID' : str_replace('-', '_', app()->getLocale()) }}">
@if (app()->getLocale() !== 'id')
<meta name="robots" content="noindex,follow">
@endif
<meta property="og:site_name" content="RuangRasa">
<meta property="og:title" content="{{ $seoTitle }}">
<meta property="og:description" content="{{ $seoDescription }}">
<meta property="og:url" content="{{ $seoCanonical }}">
<meta property="og:image" content="{{ $seoImage }}">
<meta property="og:image:alt" content="Ilustrasi seseorang menulis jurnal di RuangRasa">
<meta property="og:image:width" content="1800">
<meta property="og:image:height" content="1200">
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
<script>document.documentElement.classList.add('js');</script>
<link rel="stylesheet" href="{{ asset('css/app.css') }}?v={{ md5_file(public_path('css/app.css')) }}">
<link rel="stylesheet" href="{{ asset('css/experience.css') }}?v={{ filemtime(public_path('css/experience.css')) }}">
<link rel="stylesheet" href="{{ asset('css/exploration.css') }}?v={{ filemtime(public_path('css/exploration.css')) }}">
@if (request()->routeIs('home'))
<link rel="preload" as="image" href="{{ asset('images/ruangrasa-journaling-hands.jpg') }}" fetchpriority="high">
@endif
