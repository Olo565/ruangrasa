@extends('layouts.app')
@section('title', $game['title'].' · Mini Games')
@section('content')
@php
    $maxLevel = (int) ($game['max_level'] ?? 15);
    $bestOverall = max((int) ($progress->best_score ?? 0), (int) ($highScores->max('best_score') ?? 0));
    $initialLevel = max(1, min((int) ($progress->last_level ?? 1), (int) ($progress->highest_unlocked_level ?? 1)));
@endphp
<div class="rr-game-page rr-theme-{{ $game['slug'] }}"
     id="rr-game-root"
     data-game-slug="{{ $game['slug'] }}"
     data-game-title="{{ $game['title'] }}"
     data-game-icon="{{ $game['icon'] }}"
     data-game-instructions='@json($game['instructions'])'
     data-audio-theme="{{ $game['audio_theme'] ?? 'puzzle' }}"
     data-audio-module-url="{{ asset('js/game-audio.js') }}?v={{ filemtime(public_path('js/game-audio.js')) }}"
     data-campaigns-module-url="{{ asset('js/minigames-batch5.js') }}?v={{ filemtime(public_path('js/minigames-batch5.js')) }}"
     data-art-module-url="{{ asset('js/minigames-art.js') }}?v={{ filemtime(public_path('js/minigames-art.js')) }}"
     data-sim-module-url="{{ asset('js/minigames-sim.js') }}?v={{ file_exists(public_path('js/minigames-sim.js')) ? filemtime(public_path('js/minigames-sim.js')) : 1 }}"
     data-module-url="{{ asset('js/minigames.js') }}?v={{ filemtime(public_path('js/minigames.js')) }}"
     data-max-level="{{ $maxLevel }}"
     data-level-worlds='@json($game["worlds"] ?? [])'
     data-initial-difficulty="{{ $activeDifficulty }}"
     data-initial-level="{{ $initialLevel }}"
     data-highest-unlocked="{{ (int) $progress->highest_unlocked_level }}"
     data-highest-completed="{{ (int) $progress->highest_completed_level }}"
     data-best-score="{{ $bestOverall }}"
     data-completions='@json($levelCompletions)'
     data-completions-by-difficulty='@json($completionsByDifficulty)'
     data-difficulty-progress='@json($difficultyProgress)'
     data-start-url="{{ $startUrl }}"
     data-save-url="{{ $saveUrl }}"
     data-audio-url="{{ $audioPrefUrl }}"
     data-audio-pref='@json(['muted' => (bool) $audioPref->muted, 'music_volume' => (int) $audioPref->music_volume, 'sfx_volume' => (int) $audioPref->sfx_volume])'
     data-has-pause="{{ !empty($game['has_pause']) ? '1' : '0' }}"
     style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">

    <div class="rr-game-topbar mb-3">
        <a href="{{ route('exploration.games.index') }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Game Center</a>
        <div class="d-flex align-items-center gap-2">
            <span class="rr-exp-game-cat">{{ $game['category_label'] }}</span>
            <button type="button" id="game-audio-toggle" class="rr-game-icon-btn" aria-label="Pengaturan audio" title="Pengaturan audio">
                <i class="bi {{ $audioPref->muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill' }}" aria-hidden="true"></i>
            </button>
        </div>
    </div>

    {{-- Panel Pengaturan Audio (Musik & SFX) --}}
    <div id="game-audio-panel" class="rr-game-audio-panel mb-3" hidden>
        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
            <strong class="small"><i class="bi bi-music-note-beamed me-1"></i>Pengaturan Audio Permainan</strong>
            <button type="button" id="game-mute-btn" class="btn btn-soft btn-sm">
                <i class="bi {{ $audioPref->muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill' }} me-1"></i>
                <span>{{ $audioPref->muted ? 'Suara Mati' : 'Suara Aktif' }}</span>
            </button>
        </div>
        <div class="row g-3">
            <div class="col-sm-6">
                <label class="small text-muted d-flex justify-content-between mb-1" for="game-music-vol">
                    <span>Volume Musik Latar</span>
                    <span id="game-music-vol-val">{{ (int) $audioPref->music_volume }}%</span>
                </label>
                <input type="range" id="game-music-vol" class="form-range" min="0" max="100" value="{{ (int) $audioPref->music_volume }}">
            </div>
            <div class="col-sm-6">
                <label class="small text-muted d-flex justify-content-between mb-1" for="game-sfx-vol">
                    <span>Volume Efek Suara</span>
                    <span id="game-sfx-vol-val">{{ (int) $audioPref->sfx_volume }}%</span>
                </label>
                <input type="range" id="game-sfx-vol" class="form-range" min="0" max="100" value="{{ (int) $audioPref->sfx_volume }}">
            </div>
        </div>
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

                {{-- Kontrol Mode Kesulitan & Tombol Utama --}}
                <div class="rr-game-toolbar">
                    <div class="rr-game-diff-group" role="group" aria-label="Pilih mode kesulitan">
                        @foreach ($game['difficulties'] as $dKey => $dLabel)
                            <button type="button"
                                    class="rr-game-diff-btn {{ $dKey === $activeDifficulty ? 'is-active' : '' }}"
                                    data-difficulty="{{ $dKey }}">
                                {{ $dLabel }}
                            </button>
                        @endforeach
                    </div>
                    <div class="rr-game-action-btns">
                        <button type="button" id="game-how-to-play-btn" class="btn btn-soft btn-sm"><i class="bi bi-book-half me-1"></i>Cara Bermain</button>
                        <button type="button" id="game-levels-btn" class="btn btn-soft btn-sm"><i class="bi bi-grid-3x3-gap me-1"></i>Level</button>
                        <button type="button" id="game-start-btn" class="btn btn-primary btn-sm"><i class="bi bi-play-fill me-1"></i>Mulai</button>
                        <button type="button" id="game-pause-btn" class="btn btn-soft btn-sm" disabled><i class="bi bi-pause-fill me-1"></i>Jeda</button>
                        <button type="button" id="game-restart-btn" class="btn btn-soft btn-sm"><i class="bi bi-arrow-repeat me-1"></i>Ulang</button>
                    </div>
                </div>

                {{-- HUD Skor / Level / Rekor / Waktu --}}
                <div class="rr-game-hud rr-game-hud-6" aria-live="polite">
                    <div class="rr-game-hud-item">
                        <span>Level</span>
                        <strong id="hud-level">{{ $initialLevel }}/{{ $maxLevel }}</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span>Skor</span>
                        <strong id="hud-score">0</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span>Rekor</span>
                        <strong id="hud-best" data-best-map='@json($highScores->map(fn ($r) => $r->best_score))'>{{ number_format($bestOverall, 0, ',', '.') }}</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span id="hud-extra-label">Progres</span>
                        <strong id="hud-extra">0</strong>
                    </div>
                    <div class="rr-game-hud-item">
                        <span>Waktu</span>
                        <strong id="hud-time">00:00</strong>
                    </div>
                    <div class="rr-game-hud-item rr-game-lives-item">
                        <span>Nyawa</span>
                        <strong id="hud-lives" aria-live="polite">5/5</strong>
                    </div>
                </div>

                {{-- Bar status / kontrol tambahan game --}}
                <div class="rr-game-status-bar">
                    <span id="game-status-text" class="small text-muted">Pilih level atau tekan <strong>Mulai</strong> untuk bermain.</span>
                    <div id="game-extra-controls" class="d-flex flex-wrap gap-2"></div>
                </div>

                {{-- Peta Pemilihan Level (Grid Berjenjang) --}}
                <div id="game-level-map" class="rr-level-map mb-3" hidden>
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                            <strong class="small d-block">Pilih Level ({{ $maxLevel }} Level)</strong>
                            <span class="small text-muted" id="level-progress-summary">Terbuka hingga Level {{ (int) $progress->highest_unlocked_level }} · Selesai {{ (int) $progress->highest_completed_level }}/{{ $maxLevel }}</span>
                        </div>
                        <button type="button" id="game-level-map-close" class="btn btn-soft btn-sm">Tutup</button>
                    </div>
                    <div id="game-level-grid" class="rr-level-grid"></div>
                </div>

                {{-- Area kanvas/board game --}}
                <div class="rr-game-viewport" id="game-viewport">
                    <div id="game-board" class="rr-game-board"></div>

                    {{-- Overlay sebelum mulai / loading / jeda / hasil akhir --}}
                    <div id="game-overlay" class="rr-game-overlay">
                        <div class="rr-game-overlay-box">
                            <span class="rr-exp-game-icon mx-auto mb-2" id="overlay-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <h2 class="rr-h h4 mb-1" id="overlay-title">{{ $game['title'] }} · Level {{ $initialLevel }}</h2>
                            <p class="small text-muted mb-3" id="overlay-desc">Tekan Mulai untuk memulai permainan. Musik & efek suara dapat diatur dari ikon speaker di atas.</p>
                            <div id="overlay-stats" class="rr-game-overlay-stats mb-3" hidden></div>
                            <div id="overlay-stars" class="rr-overlay-stars mb-2" hidden></div>
                            <p id="overlay-save-status" class="small mb-3" hidden></p>
                            <div class="d-flex flex-wrap justify-content-center gap-2">
                                <button type="button" id="overlay-primary-btn" class="btn btn-primary btn-sm" data-mode="start"><i class="bi bi-play-fill me-1"></i>Mulai Level {{ $initialLevel }}</button>
                                <button type="button" id="overlay-tutorial-btn" class="btn btn-soft btn-sm"><i class="bi bi-book-half me-1"></i>Cara Bermain</button>
                                <button type="button" id="overlay-levels-btn" class="btn btn-soft btn-sm"><i class="bi bi-grid-3x3-gap me-1"></i>Pilih Level</button>
                            </div>
                        </div>
                    </div>
                </div>
                <details class="rr-game-controls-guide">
                    <summary>Cara mengontrol permainan</summary>
                    <span><i class="bi bi-phone me-1" aria-hidden="true"></i><strong>HP:</strong> <span id="game-touch-guide">Sentuh, ketuk, atau geser sesuai permainan.</span></span>
                    <span><i class="bi bi-laptop me-1" aria-hidden="true"></i><strong>Laptop:</strong> <span id="game-desktop-guide">Gunakan mouse atau keyboard sesuai permainan.</span></span>
                </details>

                <details class="rr-game-rank" aria-live="polite">
                    <summary class="rr-game-rank-summary">
                        <span><span class="small text-muted d-block">Peringkat global · {{ $game['title'] }}</span><strong id="game-rank-title">{{ $gameRank['number'] ? 'Peringkat #'.$gameRank['number'].' dari '.$gameRank['participants'] : 'Belum masuk papan peringkat' }}</strong></span>
                        <span class="rr-game-rank-points"><i class="bi bi-stars me-1" aria-hidden="true"></i><span id="game-rank-points">{{ $gameRank['points'] }}</span> poin</span>
                    </summary>
                    <span id="game-rank-benefit" class="rr-game-rank-benefit"><i class="bi bi-award me-1" aria-hidden="true"></i>{{ $gameRank['benefit'] }}</span>
                    <div class="rr-game-rank-rewards">
                        <span><strong>#1</strong> Lencana Juara</span>
                        <span><strong>#2–3</strong> Lencana Podium</span>
                        <span><strong>#4–10</strong> Lencana 10 Besar</span>
                    </div>
                    <div class="small text-muted mt-2">Poin dihitung dari level selesai dan bintang. Hadiah peringkat bersifat kosmetik.</div>
                    <div class="rr-game-leaderboard" aria-label="10 pemain teratas">
                        <div class="rr-game-leaderboard-head"><span>10 pemain teratas</span><span>Poin</span></div>
                        <div id="game-leaderboard-list">
                            @forelse ($gameRank['top'] as $leader)
                                <div class="rr-game-leaderboard-row {{ (int) $leader['user_id'] === (int) auth()->id() ? 'is-me' : '' }}">
                                    <span class="rr-game-leaderboard-player"><strong>#{{ $leader['position'] }}</strong><span>{{ $leader['name'] }}{{ (int) $leader['user_id'] === (int) auth()->id() ? ' (kamu)' : '' }}</span></span>
                                    <strong>{{ number_format($leader['points'], 0, ',', '.') }}</strong>
                                </div>
                            @empty
                                <p class="small text-muted mb-0 py-2">Belum ada pemain yang menyelesaikan level. Jadilah yang pertama!</p>
                            @endforelse
                        </div>
                        @if ($gameRank['player'] && $gameRank['number'] > 10)
                            <div id="game-leaderboard-me" class="rr-game-leaderboard-row is-me mt-1">
                                <span class="rr-game-leaderboard-player"><strong>#{{ $gameRank['number'] }}</strong><span>{{ $gameRank['player']['name'] }} (kamu)</span></span>
                                <strong>{{ number_format($gameRank['points'], 0, ',', '.') }}</strong>
                            </div>
                        @else
                            <div id="game-leaderboard-me" hidden></div>
                        @endif
                    </div>
                </details>

                <dialog id="game-tutorial-dialog" class="rr-game-tutorial-dialog" aria-labelledby="game-tutorial-title">
                    <div class="rr-game-tutorial-head">
                        <span class="rr-exp-game-icon"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                        <div><span class="rr-eyebrow">Panduan interaktif</span><h2 class="rr-h h4 mb-0" id="game-tutorial-title">{{ $game['title'] }} · Cara Bermain</h2></div>
                        <button type="button" class="rr-game-icon-btn ms-auto" data-tutorial-close aria-label="Tutup panduan"><i class="bi bi-x-lg"></i></button>
                    </div>
                    <div class="rr-game-tutorial-demo" id="game-tutorial-demo" aria-label="Demo langkah bermain"><div class="rr-tutorial-demo-track" id="game-tutorial-track"></div><p class="small mb-0" id="game-tutorial-demo-caption" aria-live="polite"></p><button type="button" class="btn btn-soft btn-sm mt-2" id="game-tutorial-demo-next"><i class="bi bi-play-circle me-1"></i>Lihat langkah</button></div>
                    <section class="rr-tutorial-practice" id="game-tutorial-practice" aria-label="Latihan langsung" hidden></section>
                    <ol class="rr-game-tutorial-steps">
                        @foreach ($game['instructions'] as $step)<li>{{ $step }}</li>@endforeach
                    </ol>
                    <p class="small text-muted">Skor dan hasil level akan tersimpan pada progres akunmu.</p>
                    <div class="d-flex justify-content-end gap-2"><button type="button" class="btn btn-soft" data-tutorial-close>Tutup</button><button type="button" class="btn btn-primary" id="tutorial-start-btn">Mulai Bermain</button></div>
                </dialog>
            </section>
        </div>

        {{-- Kolom samping progres, petunjuk & riwayat --}}
        <aside class="rr-game-side-col">
            <section class="rr-panel mb-3">
                <h2 class="rr-h h6 mb-2">Progres Kamu</h2>
                <div class="rr-game-prog-mini">
                    <div><span>Level Terbuka</span><strong id="side-unlocked">{{ (int) $progress->highest_unlocked_level }}/{{ $maxLevel }}</strong></div>
                    <div><span>Level Selesai</span><strong id="side-completed">{{ (int) $progress->highest_completed_level }}/{{ $maxLevel }}</strong></div>
                    <div><span>Total Main</span><strong id="side-plays">{{ (int) $progress->total_plays }}</strong></div>
                    <div><span>Kemenangan</span><strong id="side-wins">{{ (int) $progress->total_wins }}</strong></div>
                </div>
            </section>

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
                            <div class="min-w-0">
                                <strong class="small d-block">
                                    {{ number_format($rec->score, 0, ',', '.') }}
                                    @if ($rec->level)<span class="rr-gc-diff-chip ms-1">Lv {{ $rec->level }}</span>@endif
                                    @if ($rec->is_high_score)<span class="rr-exp-tag ms-1">Rekor</span>@endif
                                </strong>
                                <span class="small text-muted">{{ ucfirst($rec->difficulty) }} · {{ $rec->outcome === 'won' ? 'Menang' : ($rec->outcome === 'lost' ? 'Berakhir' : 'Selesai') }}</span>
                            </div>
                            <span class="small text-muted flex-shrink-0">{{ $rec->played_at->timezone('Asia/Jakarta')->translatedFormat('d M, H:i') }}</span>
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
@endsection
