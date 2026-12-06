@php
    $seoBreadcrumbPages = [
        'help' => ['Bantuan', 'help'],
        'privacy' => ['Kebijakan Privasi', 'privacy'],
        'about' => ['Tentang RuangRasa', 'about'],
        'guide.journal' => ['Panduan Jurnal Emosi', 'guide.journal'],
    ];
    $seoRouteName = request()->route()?->getName();
    $seoCurrentCrumb = is_string($seoRouteName) ? ($seoBreadcrumbPages[$seoRouteName] ?? null) : null;
    $seoHomeUrl = rtrim(route('home'), '/').'/';
@endphp
@if ($seoCurrentCrumb)
    @php
        $seoCurrentLabel = $seoCurrentCrumb[0];
        $seoCurrentRoute = $seoCurrentCrumb[1];
        $seoBreadcrumbSchema = [
            '@context' => 'https://schema.org',
            '@type' => 'BreadcrumbList',
            'itemListElement' => [
                [
                    '@type' => 'ListItem',
                    'position' => 1,
                    'name' => 'Beranda',
                    'item' => $seoHomeUrl,
                ],
                [
                    '@type' => 'ListItem',
                    'position' => 2,
                    'name' => $seoCurrentLabel,
                    'item' => route($seoCurrentRoute),
                ],
            ],
        ];
    @endphp
    <nav aria-label="Breadcrumb">
        <ol class="breadcrumb small">
            <li class="breadcrumb-item"><a href="{{ $seoHomeUrl }}">Beranda</a></li>
            <li class="breadcrumb-item active" aria-current="page">{{ $seoCurrentLabel }}</li>
        </ol>
    </nav>
    <script type="application/ld+json">@json($seoBreadcrumbSchema)</script>
@endif
