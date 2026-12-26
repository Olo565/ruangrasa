@extends('layouts.app')
@section('title', 'Game Center · '.count($allGames).' Mini Games')
@section('content')
<div class="rr-gc-wrap">
    <nav class="mb-3" aria-label="Breadcrumb">
        <a href="{{ route('exploration.index', ['bagian' => 'game']) }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Eksplorasi</a>
    </nav>

    <header class="rr-gc-hero mb-4">
        <div class="rr-gc-hero-content">
            <span class="rr-eyebrow" style="color: #d6e2d0">Game Center RuangRasa</span>
            <h1 class="rr-h h2 mb-2 text-white">{{ count($allGames) }} Mini Games dengan level berjenjang, musik, dan progres tersimpan.</h1>
            <p class="mb-0" style="color: #dce5d8; max-width: 58ch;">Mainkan dari smartphone, tablet, laptop, maupun desktop—seluruh 30 game kini hadir dengan 60 level dalam 3 dunia, termasuk petualangan khas <strong>Detektif Emosi</strong>.</p>
        </div>
        <div class="rr-gc-hero-meta">
            <div class="rr-gc-meta-box">
                <strong>{{ count($allGames) }}</strong>
                <span>Permainan</span>
            </div>
            <div class="rr-gc-meta-box">
                <strong>{{ $totalLevelsCompleted }}</strong>
                <span>Level selesai</span>
            </div>
            <div class="rr-gc-meta-box">
                <strong>{{ $totalPlayed }}</strong>
                <span>Sesi main</span>
            </div>
        </div>
    </header>

    {{-- Spotlight Game Ke-11: Detektif Emosi --}}
    @if ($activeCategory === 'semua' && $search === '')
        @php $detProg = $progressMap->get('detektif-emosi'); @endphp
        <section class="rr-gc-spotlight mb-4" aria-labelledby="spotlight-title">
            <div class="rr-gc-spotlight-badge"><i class="bi bi-stars me-1"></i>Permainan Khas RuangRasa · Baru</div>
            <div class="rr-gc-spotlight-grid">
                <div class="min-w-0">
                    <h2 class="rr-h h3 mb-2" id="spotlight-title">Detektif Emosi — Emotional Mystery Adventure</h2>
                    <p class="small mb-3" style="color: #dce6ec; max-width: 60ch;">Pecahkan 60 level kasus dalam 3 dunia: Ruang Pengamatan, Ruang Dialog, dan Ruang Empati—mengenali emosi, membedakan fakta &amp; asumsi, menetapkan batas sehat, dan memilih respons reflektif.</p>
                    <div class="d-flex flex-wrap align-items-center gap-2">
                        <a href="{{ route('exploration.games.show', 'detektif-emosi') }}" class="btn btn-light-on-dark btn-sm">
                            <i class="bi bi-search-heart me-1"></i>{{ $detProg && $detProg->highest_completed_level > 0 ? 'Lanjutkan Level '.$detProg->highest_unlocked_level : 'Mulai Investigasi' }}
                        </a>
                        <span class="small" style="color: #c8d8e2">{{ $detProg ? $detProg->highest_completed_level : 0 }}/60 level terselesaikan</span>
                    </div>
                </div>
                <div class="rr-gc-spotlight-art" aria-hidden="true">
                    <svg viewBox="0 0 180 120" xmlns="http://www.w3.org/2000/svg" width="180" height="120">
                        <rect x="8" y="8" width="164" height="104" rx="18" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.22)"/>
                        <rect x="24" y="24" width="54" height="36" rx="8" fill="#F7F4EC"/>
                        <rect x="30" y="32" width="32" height="5" rx="2.5" fill="#82977A"/>
                        <rect x="30" y="42" width="40" height="4" rx="2" fill="#c7d0c4"/>
                        <rect x="98" y="20" width="58" height="40" rx="8" fill="#E6ECE0"/>
                        <circle cx="116" cy="40" r="10" fill="#465A69"/>
                        <rect x="130" y="34" width="18" height="4" rx="2" fill="#465A69"/>
                        <rect x="130" y="42" width="14" height="4" rx="2" fill="#82977A"/>
                        <line x1="78" y1="42" x2="98" y2="40" stroke="#e0b86b" stroke-width="2" stroke-dasharray="4 3"/>
                        <circle cx="90" cy="80" r="19" fill="none" stroke="#e0b86b" stroke-width="4"/>
                        <line x1="104" y1="94" x2="122" y2="106" stroke="#e0b86b" stroke-width="5" stroke-linecap="round"/>
                        <path d="M84 80 a6 6 0 0 1 12 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                </div>
            </div>
        </section>
    @endif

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

    {{-- Terakhir Dimainkan & Rekomendasi --}}
    @if ($activeCategory === 'semua' && $search === '')
        @if ($recentlyPlayed->isNotEmpty())
            <section class="mb-4" aria-labelledby="recent-games-title">
                <h2 class="rr-h h5 mb-3" id="recent-games-title">Terakhir Dimainkan</h2>
                <div class="rr-gc-strip">
                    @foreach ($recentlyPlayed as $game)
                        @php $prog = $progressMap->get($game['slug']); @endphp
                        <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-gc-mini-card" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                            <span class="rr-exp-game-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <div class="min-w-0">
                                <strong class="d-block text-truncate">{{ $game['title'] }}</strong>
                                <span class="small text-muted">Lv {{ $prog ? $prog->highest_unlocked_level : 1 }}/{{ $game['max_level'] ?? 15 }}</span>
                            </div>
                        </a>
                    @endforeach
                </div>
            </section>
        @endif

        <section class="mb-4" aria-labelledby="rec-games-title">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h2 class="rr-h h5 mb-0" id="rec-games-title">Rekomendasi Untukmu</h2>
                <span class="small text-muted">Pilihan aktivitas seru untuk jeda hari ini</span>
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
                        <div class="d-flex flex-wrap gap-1 mt-auto">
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
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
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
                        $prog = $progressMap->get($game['slug']);
                        $maxLvl = (int) ($game['max_level'] ?? 15);
                        $doneLvl = (int) ($prog?->highest_completed_level ?? 0);
                        $lvlPct = (int) round(($doneLvl / max(1, $maxLvl)) * 100);
                    @endphp
                    <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-exp-game-tile rr-gc-tile {{ !empty($game['featured']) ? 'rr-exp-game-tile-featured' : '' }}" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                        <div class="rr-game-cover">
                            <img src="{{ asset('images/mini-games/'.$game['slug'].'.svg') }}" alt="" loading="lazy" width="640" height="320">
                            <span class="rr-game-cover-category">{{ $game['category_label'] }}</span>
                            @if (in_array($game['slug'], $playedSlugs, true))<span class="rr-game-played-mark"><i class="bi bi-check2" aria-hidden="true"></i> Pernah dimainkan</span>@endif
                        </div>
                        <h3 class="rr-h h5 mb-1">{{ $game['title'] }}</h3>
                        <p class="small text-muted mb-2">{{ $game['short_desc'] }}</p>
                        <div class="mb-3">
                            <div class="d-flex justify-content-between small mb-1">
                                <span class="text-muted">Progres Level</span>
                                <span class="fw-semibold">{{ $doneLvl }}/{{ $maxLvl }}</span>
                            </div>
                            <div class="rr-exp-progress"><span style="width: {{ $lvlPct }}%"></span></div>
                        </div>
                        <div class="mt-auto pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                            <span class="text-muted">{{ $best !== null ? 'Rekor: '.number_format($best, 0, ',', '.') : ($prog && $prog->highest_unlocked_level > 1 ? 'Lv '.$prog->highest_unlocked_level.' terbuka' : 'Siap dimainkan') }}</span>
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
                                @if ($rec->level)<span class="rr-gc-diff-chip ms-1">Lv {{ $rec->level }}</span>@endif
                                @if ($rec->is_high_score)<span class="rr-exp-tag ms-1">Rekor baru</span>@endif
                            </strong>
                            <span class="small text-muted">{{ ucfirst($rec->difficulty) }} · Skor {{ number_format($rec->score, 0, ',', '.') }} · {{ $rec->duration_seconds }} dtk</span>
                        </div>
                        <span class="small text-muted flex-shrink-0">{{ $rec->played_at->timezone('Asia/Jakarta')->translatedFormat('d M, H:i') }}</span>
                    </div>
                @empty
                    <p class="small text-muted mb-0">Belum ada riwayat permainan. Pilih salah satu dari {{ count($allGames) }} game di atas untuk mulai bermain!</p>
                @endforelse
            </section>
        </div>
    </div>
</div>
@endsection
