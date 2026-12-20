@extends('layouts.app')
@section('title', $game['title'].' · Mini Games')
@section('content')
@php
    $bestOverall = $highScores->max('best_score') ?? 0;
@endphp
<div class="rr-game-page"
     id="rr-game-root"
     data-game-slug="{{ $game['slug'] }}"
     data-start-url="{{ $startUrl }}"
     data-save-url="{{ $saveUrl }}"
     data-has-pause="{{ $game['has_pause'] ? '1' : '0' }}"
     style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">

    <div class="rr-game-topbar mb-3">
        <a href="{{ route('exploration.games.index') }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Game Center</a>
        <span class="rr-exp-game-cat">{{ $game['category_label'] }}</span>
    </div>

    <div class="rr-game-layout">
        {{-- Kolom utama permainan --}}
        <div class="rr-game-main-col">
            <section class="rr-game-stage-card">
                <div class="rr-game-header">
                    <div class="d-flex align-items-center gap-3 min-w-0">
                        <span class="rr-exp-game-icon flex-shrink-0"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                        <div class="min-w-0">
                            <h1 class="rr-h h3 mb-0">{{ $game['title'] }}</h1>
                            <p class="small text-muted mb-0">{{ $game['short_desc'] }}</p>
                        </div>
                    </div>
                </div>

                {{-- Kontrol tingkat kesulitan & aksi --}}
                <div class="rr-game-toolbar">
                    <div class="rr-game-diff-group" role="group" aria-label="Pilih tingkat kesulitan">
                        @foreach ($game['difficulties'] as $dKey => $dLabel)
                            <button type="button"
                                    class="rr-game-diff-btn {{ $loop->first ? 'is-active' : '' }}"
                                    data-difficulty="{{ $dKey }}">
                                {{ $dLabel }}
                            </button>
                        @endforeach
                    </div>
                    <div class="rr-game-action-btns">
                        <button type="button" id="game-start-btn" class="btn btn-primary btn-sm"><i class="bi bi-play-fill me-1"></i>Mulai</button>
                        @if ($game['has_pause'])
                            <button type="button" id="game-pause-btn" class="btn btn-soft btn-sm" disabled><i class="bi bi-pause-fill me-1"></i>Jeda</button>
                        @endif
                        <button type="button" id="game-restart-btn" class="btn btn-soft btn-sm"><i class="bi bi-arrow-repeat me-1"></i>Ulang</button>
                    </div>
                </div>

                {{-- HUD Skor / Progres / Waktu --}}
                <div class="rr-game-hud" aria-live="polite">
                    <div class="rr-game-hud-item">
                        <span>Skor</span>
                        <strong id="hud-score">0</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span>Rekor</span>
                        <strong id="hud-best" data-best-map='@json($highScores->map(fn ($r) => $r->best_score))'>{{ number_format($bestOverall, 0, ',', '.') }}</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span id="hud-extra-label">Langkah</span>
                        <strong id="hud-extra">0</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span>Waktu</span>
                        <strong id="hud-time">00:00</strong>
                    </div>
                </div>

                {{-- Bar status / progres --}}
                <div class="rr-game-status-bar">
                    <span id="game-status-text" class="small text-muted">Tekan <strong>Mulai</strong> untuk memulai sesi baru.</span>
                    <div id="game-extra-controls" class="d-flex flex-wrap gap-2"></div>
                </div>

                {{-- Area kanvas/board game --}}
                <div class="rr-game-viewport" id="game-viewport">
                    <div id="game-board" class="rr-game-board"></div>

                    {{-- Overlay sebelum mulai / jeda / hasil akhir --}}
                    <div id="game-overlay" class="rr-game-overlay">
                        <div class="rr-game-overlay-box">
                            <span class="rr-exp-game-icon mx-auto mb-2" id="overlay-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <h2 class="rr-h h4 mb-1" id="overlay-title">{{ $game['title'] }}</h2>
                            <p class="small text-muted mb-3" id="overlay-desc">Pilih tingkat kesulitan lalu tekan Mulai untuk bermain.</p>
                            <div id="overlay-stats" class="rr-game-overlay-stats mb-3" hidden></div>
                            <p id="overlay-save-status" class="small mb-3" hidden></p>
                            <div class="d-flex flex-wrap justify-content-center gap-2">
                                <button type="button" id="overlay-primary-btn" class="btn btn-primary btn-sm"><i class="bi bi-play-fill me-1"></i>Mulai Bermain</button>
                                <a href="{{ route('exploration.games.index') }}" class="btn btn-soft btn-sm">Game lain</a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>

        {{-- Kolom samping petunjuk & riwayat --}}
        <aside class="rr-game-side-col">
            <section class="rr-panel mb-3">
                <h2 class="rr-h h5 mb-2">Petunjuk Bermain</h2>
                <ol class="small ps-3 mb-0 d-flex flex-column gap-2">
                    @foreach ($game['instructions'] as $step)
                        <li>{{ $step }}</li>
                    @endforeach
                </ol>
            </section>

            <section class="rr-panel mb-3">
                <h2 class="rr-h h5 mb-2">Riwayat Skor Game Ini</h2>
                <div id="game-history-list">
                    @forelse ($history as $rec)
                        <div class="rr-exp-history-row">
                            <div>
                                <strong class="small d-block">
                                    {{ number_format($rec->score, 0, ',', '.') }}
                                    @if ($rec->is_high_score)<span class="rr-exp-tag ms-1">Rekor</span>@endif
                                </strong>
                                <span class="small text-muted">{{ ucfirst($rec->difficulty) }} · {{ $rec->outcome === 'won' ? 'Menang' : ($rec->outcome === 'lost' ? 'Berakhir' : 'Selesai') }}</span>
                            </div>
                            <span class="small text-muted">{{ $rec->played_at->timezone('Asia/Jakarta')->translatedFormat('d M, H:i') }}</span>
                        </div>
                    @empty
                        <p class="small text-muted mb-0" id="game-history-empty">Belum ada skor tersimpan untuk game ini.</p>
                    @endforelse
                </div>
            </section>

            <section class="rr-panel">
                <h2 class="rr-h h6 mb-2">Coba Permainan Lain</h2>
                <div class="d-flex flex-column gap-2">
                    @foreach ($otherGames as $other)
                        <a href="{{ route('exploration.games.show', $other['slug']) }}" class="rr-gc-mini-card" style="--gc: {{ $other['accent'] }}; --gs: {{ $other['soft'] }}">
                            <span class="rr-exp-game-icon"><i class="bi {{ $other['icon'] }}" aria-hidden="true"></i></span>
                            <div class="min-w-0">
                                <strong class="small d-block text-truncate">{{ $other['title'] }}</strong>
                                <span class="small text-muted">{{ $other['category_label'] }}</span>
                            </div>
                        </a>
                    @endforeach
                </div>
            </section>
        </aside>
    </div>
</div>

@push('scripts')
    <script src="{{ asset('js/minigames.js') }}?v={{ filemtime(public_path('js/minigames.js')) }}" defer></script>
@endpush
@endsection
