@extends('layouts.app')
@section('title', 'Game Center · Mini Games')
@section('content')
<div class="rr-gc-wrap">
    <nav class="mb-3" aria-label="Breadcrumb">
        <a href="{{ route('exploration.index', ['bagian' => 'game']) }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Eksplorasi</a>
    </nav>

    <header class="rr-gc-hero mb-4">
        <div class="rr-gc-hero-content">
            <span class="rr-eyebrow" style="color: #d6e2d0">Game Center RuangRasa</span>
            <h1 class="rr-h h2 mb-2 text-white">10 Mini Games untuk jeda, fokus, dan hiburan ringan.</h1>
            <p class="mb-0" style="color: #dce5d8; max-width: 58ch;">Semua permainan berjalan langsung di browser, mendukung layar sentuh smartphone maupun keyboard desktop, dan menyimpan rekor serta riwayat di akunmu.</p>
        </div>
        <div class="rr-gc-hero-meta">
            <div class="rr-gc-meta-box">
                <strong>10</strong>
                <span>Permainan</span>
            </div>
            <div class="rr-gc-meta-box">
                <strong>{{ $totalPlayed }}</strong>
                <span>Sesi dimainkan</span>
            </div>
        </div>
    </header>

    {{-- Pencarian & Filter Kategori --}}
    <div class="rr-gc-controls mb-4">
        <div class="rr-gc-cats" role="tablist" aria-label="Kategori permainan">
            @foreach ($categories as $catKey => $catLabel)
                <a href="{{ route('exploration.games.index', array_filter(['kategori' => $catKey === 'semua' ? null : $catKey, 'cari' => $search !== '' ? $search : null])) }}"
                   class="rr-gc-cat-btn {{ $activeCategory === $catKey ? 'is-active' : '' }}"
                   role="tab"
                   aria-selected="{{ $activeCategory === $catKey ? 'true' : 'false' }}">
                    {{ $catLabel }}
                </a>
            @endforeach
        </div>
        <form method="GET" action="{{ route('exploration.games.index') }}" class="rr-gc-search">
            @if ($activeCategory !== 'semua')
                <input type="hidden" name="kategori" value="{{ $activeCategory }}">
            @endif
            <i class="bi bi-search" aria-hidden="true"></i>
            <input type="search" name="cari" value="{{ $search }}" placeholder="Cari nama atau jenis game..." aria-label="Cari mini game">
            @if ($search !== '')
                <a href="{{ route('exploration.games.index', $activeCategory !== 'semua' ? ['kategori' => $activeCategory] : []) }}" class="rr-gc-clear" aria-label="Hapus pencarian"><i class="bi bi-x-lg"></i></a>
            @endif
        </form>
    </div>

    {{-- Terakhir Dimainkan & Rekomendasi (saat filter default) --}}
    @if ($activeCategory === 'semua' && $search === '')
        @if ($recentlyPlayed->isNotEmpty())
            <section class="mb-4" aria-labelledby="recent-games-title">
                <h2 class="rr-h h5 mb-3" id="recent-games-title">Terakhir Dimainkan</h2>
                <div class="rr-gc-strip">
                    @foreach ($recentlyPlayed as $game)
                        @php $best = $highScores->get($game['slug'])['best_score'] ?? null; @endphp
                        <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-gc-mini-card" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                            <span class="rr-exp-game-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <div class="min-w-0">
                                <strong class="d-block text-truncate">{{ $game['title'] }}</strong>
                                <span class="small text-muted">{{ $best ? 'Rekor '.number_format($best, 0, ',', '.') : $game['category_label'] }}</span>
                            </div>
                        </a>
                    @endforeach
                </div>
            </section>
        @endif

        <section class="mb-4" aria-labelledby="rec-games-title">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 class="rr-h h5 mb-0" id="rec-games-title">Rekomendasi Untukmu</h2>
                <span class="small text-muted">Coba permainan yang belum kamu eksplorasi</span>
            </div>
            <div class="rr-gc-rec-grid">
                @foreach ($recommendedGames as $game)
                    <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-gc-rec-card" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                        <div class="d-flex align-items-center gap-3 mb-2">
                            <span class="rr-exp-game-icon flex-shrink-0"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <div class="min-w-0">
                                <span class="rr-exp-game-cat d-block">{{ $game['category_label'] }}</span>
                                <strong class="d-block">{{ $game['title'] }}</strong>
                            </div>
                        </div>
                        <p class="small text-muted mb-2">{{ $game['short_desc'] }}</p>
                        <div class="d-flex flex-wrap gap-1">
                            @foreach ($game['tags'] as $tag)
                                <span class="rr-exp-tag">{{ $tag }}</span>
                            @endforeach
                        </div>
                    </a>
                @endforeach
            </div>
        </section>
    @endif

    {{-- Katalog Utama --}}
    <section class="mb-5" aria-labelledby="catalog-title">
        <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="rr-h h4 mb-0" id="catalog-title">
                {{ $search !== '' ? 'Hasil pencarian "'.$search.'"' : ($categories[$activeCategory] ?? 'Semua Game') }}
            </h2>
            <span class="small text-muted">{{ $games->count() }} permainan</span>
        </div>

        @if ($games->isEmpty())
            <div class="rr-panel text-center py-5">
                <i class="bi bi-controller fs-1 text-muted d-block mb-2" aria-hidden="true"></i>
                <p class="mb-3">Tidak ada permainan yang cocok dengan pencarianmu.</p>
                <a href="{{ route('exploration.games.index') }}" class="btn btn-soft btn-sm">Tampilkan semua game</a>
            </div>
        @else
            <div class="rr-exp-games-grid">
                @foreach ($games as $game)
                    @php
                        $best = $highScores->get($game['slug'])['best_score'] ?? null;
                        $plays = (int) ($playCounts[$game['slug']] ?? 0);
                    @endphp
                    <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-exp-game-tile rr-gc-tile" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <span class="rr-exp-game-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <span class="rr-exp-game-cat">{{ $game['category_label'] }}</span>
                        </div>
                        <h3 class="rr-h h5 mb-1">{{ $game['title'] }}</h3>
                        <p class="small text-muted mb-2">{{ $game['short_desc'] }}</p>
                        <div class="d-flex flex-wrap gap-1 mb-3">
                            @foreach ($game['difficulties'] as $dLabel)
                                <span class="rr-gc-diff-chip">{{ $dLabel }}</span>
                            @endforeach
                        </div>
                        <div class="mt-auto pt-2 border-top d-flex justify-content-between align-items-center small">
                            <span class="text-muted">{{ $best !== null ? 'Rekor: '.number_format($best, 0, ',', '.') : ($plays > 0 ? $plays.' sesi' : 'Siap dimainkan') }}</span>
                            <span class="rr-exp-play-cue">Main <i class="bi bi-play-fill"></i></span>
                        </div>
                    </a>
                @endforeach
            </div>
        @endif
    </section>

    <div class="row g-4">
        <div class="col-lg-5">
            <section class="rr-panel h-100" aria-labelledby="popular-games-title">
                <h2 class="rr-h h5 mb-3" id="popular-games-title">Game Populer</h2>
                @foreach ($popularGames as $i => $game)
                    @php $plays = (int) ($playCounts[$game['slug']] ?? 0); @endphp
                    <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-exp-history-row text-decoration-none">
                        <div class="d-flex align-items-center gap-3 min-w-0">
                            <span class="rr-gc-rank">{{ $i + 1 }}</span>
                            <div class="min-w-0">
                                <strong class="small d-block text-truncate">{{ $game['title'] }}</strong>
                                <span class="small text-muted">{{ $game['category_label'] }}{{ $plays > 0 ? ' · '.$plays.' sesi' : '' }}</span>
                            </div>
                        </div>
                        <i class="bi bi-play-circle text-muted" aria-hidden="true"></i>
                    </a>
                @endforeach
            </section>
        </div>

        <div class="col-lg-7">
            <section class="rr-panel h-100" aria-labelledby="game-history-title">
                <h2 class="rr-h h5 mb-3" id="game-history-title">Riwayat Permainanmu</h2>
                @forelse ($history as $rec)
                    @php $g = \App\Support\MiniGameCatalog::find($rec->game_slug); @endphp
                    <div class="rr-exp-history-row">
                        <div class="min-w-0">
                            <strong class="small d-block">
                                {{ $g['title'] ?? $rec->game_slug }}
                                @if ($rec->is_high_score)<span class="rr-exp-tag ms-1">Rekor baru</span>@endif
                            </strong>
                            <span class="small text-muted">{{ ucfirst($rec->difficulty) }} · Skor {{ number_format($rec->score, 0, ',', '.') }} · {{ $rec->duration_seconds }} dtk</span>
                        </div>
                        <span class="small text-muted flex-shrink-0">{{ $rec->played_at->timezone('Asia/Jakarta')->translatedFormat('d M, H:i') }}</span>
                    </div>
                @empty
                    <p class="small text-muted mb-0">Belum ada riwayat permainan. Pilih salah satu game di atas untuk mulai mencatat skor pertamamu!</p>
                @endforelse
            </section>
        </div>
    </div>
</div>
@endsection
