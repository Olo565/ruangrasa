@extends('layouts.app')
@section('title', 'Eksplorasi')
@section('content')
@php
    $navItems = [
        ['ringkasan', 'Ringkasan', 'bi-stars'],
        ['tes', 'Tes & Kenali Diri', 'bi-compass'],
        ['game', 'Mini Games', 'bi-controller'],
        ['tantangan', 'Tantangan Harian', 'bi-check2-circle'],
        ['refleksi', 'Refleksi', 'bi-chat-quote'],
        ['pencapaian', 'Pencapaian', 'bi-award'],
        ['perkembangan', 'Perkembangan Diri', 'bi-bar-chart-line'],
    ];
    $completedTodayCount = count($todayCompletedIds);
    $totalChallengesToday = max(1, $todayChallenges->count());
    $challengePct = (int) round(($completedTodayCount / $totalChallengesToday) * 100);
    $unlockedCount = $unlockedMap->count();
    $totalAchievements = max(1, $achievements->count());
@endphp

<div class="rr-exp-shell">
    {{-- Sidebar desktop & navigasi horizontal tablet/mobile --}}
    <aside class="rr-exp-aside" aria-label="Kategori Eksplorasi">
        <div class="rr-exp-aside-head d-none d-xl-block">
            <span class="rr-eyebrow">Pusat Aktivitas</span>
            <h2 class="rr-h h5 mb-1">Eksplorasi</h2>
            <p class="small text-muted mb-0">Ruang bermain, refleksi, dan mengenal diri dengan santai.</p>
        </div>
        <nav class="rr-exp-nav" id="exp-nav" aria-label="Bagian Eksplorasi">
            @foreach ($navItems as [$key, $label, $icon])
                <button type="button"
                        class="rr-exp-nav-btn {{ $activeSection === $key ? 'is-active' : '' }}"
                        data-exp-tab="{{ $key }}"
                        aria-selected="{{ $activeSection === $key ? 'true' : 'false' }}">
                    <i class="bi {{ $icon }}" aria-hidden="true"></i>
                    <span>{{ $label }}</span>
                </button>
            @endforeach
        </nav>
        <div class="rr-exp-aside-card d-none d-xl-block">
            <div class="d-flex justify-content-between align-items-center mb-1">
                <span class="small fw-semibold">Tantangan Hari Ini</span>
                <span class="small text-muted">{{ $completedTodayCount }}/{{ $todayChallenges->count() }}</span>
            </div>
            <div class="rr-exp-progress mb-2"><span style="width: {{ $challengePct }}%"></span></div>
            <p class="small text-muted mb-0">{{ $today->translatedFormat('d F Y') }} · WIB</p>
        </div>
    </aside>

    <div class="rr-exp-main">
        <header class="rr-exp-hero">
            <div class="rr-exp-hero-text">
                <span class="rr-eyebrow">Eksplorasi RuangRasa</span>
                <h1 class="rr-h h2 mb-2">Kenali dirimu, beri ruang bermain, dan tumbuh pelan-pelan.</h1>
                <p class="mb-0 rr-exp-hero-sub">Seluruh aktivitas tersimpan aman di akunmu dan otomatis tersedia saat kamu masuk dari perangkat lain.</p>
            </div>
            <div class="rr-exp-hero-stats">
                <div class="rr-exp-stat-pill">
                    <strong>{{ $metrics['tests_completed'] }}</strong>
                    <span>Tes</span>
                </div>
                <div class="rr-exp-stat-pill">
                    <strong>{{ $metrics['games_played'] }}</strong>
                    <span>Game</span>
                </div>
                <div class="rr-exp-stat-pill">
                    <strong>{{ $metrics['challenges_completed'] }}</strong>
                    <span>Tantangan</span>
                </div>
                <div class="rr-exp-stat-pill">
                    <strong>{{ $unlockedCount }}</strong>
                    <span>Lencana</span>
                </div>
            </div>
        </header>

        <section class="rr-panel rr-panel-sage mb-4" aria-labelledby="kenali-hub-title">
            <span class="rr-eyebrow">Kategori utama</span>
            <h2 class="rr-h h4 mt-1" id="kenali-hub-title">Kenali Dirimu</h2>
            <p class="small text-muted">Tes kepribadian, kesejahteraan psikologis, skrining, refleksi harian, serta hasil dan riwayat asesmen.</p>
            <a class="btn btn-primary btn-sm" href="{{ route('kenali-dirimu.index') }}">Buka Kenali Dirimu <i class="bi bi-arrow-right ms-1"></i></a>
        </section>

        {{-- TAB 0: RINGKASAN --}}
        <section class="rr-exp-section {{ $activeSection === 'ringkasan' ? 'is-active' : '' }}" data-exp-panel="ringkasan" aria-label="Ringkasan Eksplorasi">
            <div class="rr-exp-grid-3 rr-exp-overview-cards">
                <article class="rr-exp-hub-card">
                    <div class="rr-exp-card-icon"><i class="bi bi-compass" aria-hidden="true"></i></div>
                    <h2 class="rr-h h5">Tes & Kenali Dirimu</h2>
                    <p class="small text-muted mb-3">Lihat status kesiapan instrumen dan mulai refleksi harian yang terpisah dari hasil asesmen.</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center gap-2">
                        <span class="small fw-semibold text-muted">{{ $metrics['tests_completed'] }} selesai</span>
                        <button type="button" class="btn btn-soft btn-sm" data-exp-jump="tes">Buka tes <i class="bi bi-arrow-right ms-1"></i></button>
                    </div>
                </article>

                <article class="rr-exp-hub-card rr-exp-hub-card-accent">
                    <div class="rr-exp-card-icon"><i class="bi bi-controller" aria-hidden="true"></i></div>
                    <h2 class="rr-h h5">{{ $games->count() }} Mini Games</h2>
                    <p class="small mb-3 opacity-75">Puzzle, memori, strategi, kata, hingga petualangan <strong>Detektif Emosi</strong>—lengkap dengan level berjenjang & audio.</p>
                    <div class="mt-auto d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <span class="small fw-semibold opacity-75">{{ $metrics['games_played'] }} sesi · {{ $metrics['total_levels_completed'] ?? 0 }} level</span>
                        <a href="{{ route('exploration.games.index') }}" class="btn btn-light-on-dark btn-sm">Game Center <i class="bi bi-arrow-right ms-1"></i></a>
                    </div>
                </article>

                <article class="rr-exp-hub-card">
                    <div class="rr-exp-card-icon"><i class="bi bi-check2-circle" aria-hidden="true"></i></div>
                    <h2 class="rr-h h5">Tantangan Harian</h2>
                    <p class="small text-muted mb-3">3 aktivitas ringan berganti otomatis tiap hari (WIB). Tanpa hukuman jika terlewat.</p>
                    <div class="mt-auto d-flex justify-content-between align-items-center gap-2">
                        <span class="small fw-semibold text-muted">{{ $completedTodayCount }}/{{ $todayChallenges->count() }} hari ini</span>
                        <button type="button" class="btn btn-soft btn-sm" data-exp-jump="tantangan">Lihat <i class="bi bi-arrow-right ms-1"></i></button>
                    </div>
                </article>

            </div>

            {{-- Highlight Refleksi Hari Ini --}}
            <div class="rr-panel rr-panel-sage mt-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
                    <div>
                        <span class="rr-eyebrow">Pertanyaan refleksi hari ini</span>
                        <h3 class="rr-h h5 mb-1">{{ $prompt['text'] }}</h3>
                        <p class="small text-muted mb-0">{{ $prompt['hint'] }}</p>
                    </div>
                    <button type="button" class="btn btn-primary btn-sm" data-exp-jump="refleksi">
                        {{ $todayReflection ? 'Lihat / ubah jawaban' : 'Tulis refleksi' }} <i class="bi bi-arrow-right ms-1"></i>
                    </button>
                </div>
            </div>
        </section>

        {{-- TAB 1: TES DAN KENALI DIRIMU --}}
        <section class="rr-exp-section {{ $activeSection === 'tes' ? 'is-active' : '' }}" data-exp-panel="tes" aria-label="Tes dan Kenali Dirimu">
            <div class="rr-exp-section-head">
                <div>
                    <h2 class="rr-h h3 mb-1">Tes & Kenali Dirimu</h2>
                    <p class="text-muted mb-0">Sarana refleksi terstruktur—bukan alat diagnostik atau pengganti pemeriksaan profesional.</p>
                </div>
            </div>

            <div class="rr-exp-grid-2">
                @foreach ($tests as $test)
                    @php $latest = $latestTestResults->get($test['slug']); @endphp
                    <article class="rr-exp-test-card">
                        <div class="d-flex align-items-start gap-3 mb-2">
                            <span class="rr-exp-card-icon flex-shrink-0"><i class="bi {{ $test['icon'] }}" aria-hidden="true"></i></span>
                            <div class="min-w-0">
                                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                                    <h3 class="rr-h h5 mb-0">{{ $test['title'] }}</h3>
                                    <span class="rr-exp-tag">{{ $test['is_validated'] ? 'Instrumen teruji' : 'Refleksi non-klinis' }}</span>
                                </div>
                                <p class="small text-muted mb-0">{{ $test['subtitle'] }}</p>
                            </div>
                        </div>
                        <p class="small mb-3">{{ $test['description'] }}</p>
                        <div class="small text-muted mb-3 d-flex flex-wrap gap-3">
                            <span><i class="bi bi-list-check me-1"></i>{{ count($test['questions']) }} pertanyaan</span>
                            <span><i class="bi bi-clock me-1"></i>±{{ $test['estimated_minutes'] }} menit</span>
                        </div>
                        @if ($latest)
                            <div class="rr-exp-last-result mb-3">
                                <span class="small text-muted d-block">Hasil terakhir · {{ $latest->completed_at->timezone('Asia/Jakarta')->translatedFormat('d M Y') }}</span>
                                <strong class="small">{{ $latest->level_label }}</strong>
                            </div>
                        @endif
                        <div class="mt-auto d-flex flex-wrap gap-2">
                            <a href="{{ route('exploration.tests.show', $test['slug']) }}" class="btn btn-primary btn-sm"><i class="bi bi-play-fill me-1"></i>{{ $latest ? 'Ulangi tes' : 'Mulai tes' }}</a>
                            @if ($latest)
                                <a href="{{ route('exploration.tests.result', [$test['slug'], $latest->id]) }}" class="btn btn-soft btn-sm">Lihat hasil</a>
                            @endif
                        </div>
                    </article>
                @endforeach
            </div>

            @if ($testHistory->isNotEmpty())
                <div class="rr-panel mt-4">
                    <h3 class="rr-h h5 mb-3">Riwayat Tes Terakhir</h3>
                    <div class="table-responsive">
                        <table class="table table-hover align-middle mb-0 small">
                            <thead>
                                <tr>
                                    <th>Tes</th>
                                    <th>Hasil</th>
                                    <th>Skor</th>
                                    <th>Tanggal</th>
                                    <th class="text-end">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                @foreach ($testHistory as $row)
                                    @php $def = \App\Support\SelfTestCatalog::find($row->test_slug); @endphp
                                    <tr>
                                        <td class="fw-semibold">{{ $def['title'] ?? $row->test_slug }}</td>
                                        <td>{{ $row->level_label }}</td>
                                        <td>{{ $row->total_score }}/{{ $row->max_score }}</td>
                                        <td class="text-muted">{{ $row->completed_at->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') }}</td>
                                        <td class="text-end"><a class="btn btn-soft btn-sm" href="{{ route('exploration.tests.result', [$row->test_slug, $row->id]) }}">Detail</a></td>
                                    </tr>
                                @endforeach
                            </tbody>
                        </table>
                    </div>
                </div>
            @endif
        </section>

        {{-- TAB 2: MINI GAMES PREVIEW --}}
        <section class="rr-exp-section {{ $activeSection === 'game' ? 'is-active' : '' }}" data-exp-panel="game" aria-label="Mini Games">
            <div class="rr-exp-section-head">
                <div class="min-w-0">
                    <h2 class="rr-h h3 mb-1">Mini Games RuangRasa</h2>
                    <p class="text-muted mb-0">{{ $games->count() }} permainan berlevel dengan musik & efek suara, termasuk petualangan khas <strong>Detektif Emosi</strong>.</p>
                </div>
                <a href="{{ route('exploration.games.index') }}" class="btn btn-primary btn-sm flex-shrink-0">Buka Game Center <i class="bi bi-arrow-right ms-1"></i></a>
            </div>

            <div class="rr-exp-games-grid">
                @foreach ($games as $game)
                    @php
                        $best = $highScores->get($game['slug']);
                        $prog = $gameProgressMap->get($game['slug']);
                    @endphp
                    <a href="{{ route('exploration.games.show', $game['slug']) }}" class="rr-exp-game-tile {{ !empty($game['featured']) ? 'rr-exp-game-tile-featured' : '' }}" style="--gc: {{ $game['accent'] }}; --gs: {{ $game['soft'] }}">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <span class="rr-exp-game-icon mb-0"><i class="bi {{ $game['icon'] }}" aria-hidden="true"></i></span>
                            <span class="rr-exp-game-cat">{{ $game['category_label'] }}</span>
                        </div>
                        <h3 class="rr-h h5 mb-1">{{ $game['title'] }}</h3>
                        <p class="small text-muted mb-3">{{ $game['short_desc'] }}</p>
                        <div class="mt-auto d-flex flex-wrap justify-content-between align-items-center gap-2 small">
                            <span class="fw-semibold">{{ $prog && $prog->highest_completed_level > 0 ? 'Lv '.$prog->highest_completed_level.'/'.($game['max_level'] ?? 15) : ($best ? 'Rekor: '.number_format($best, 0, ',', '.') : ($game['max_level'] ?? 15).' Level') }}</span>
                            <span class="rr-exp-play-cue">Main <i class="bi bi-play-fill"></i></span>
                        </div>
                    </a>
                @endforeach
            </div>
        </section>

        {{-- TAB 3: TANTANGAN HARIAN --}}
        <section class="rr-exp-section {{ $activeSection === 'tantangan' ? 'is-active' : '' }}" data-exp-panel="tantangan" aria-label="Tantangan Harian">
            <div class="rr-exp-section-head">
                <div>
                    <h2 class="rr-h h3 mb-1">Tantangan Harian</h2>
                    <p class="text-muted mb-0">{{ $today->translatedFormat('l, d F Y') }} (Asia/Jakarta) · Berganti otomatis setiap hari, tanpa hukuman jika terlewat.</p>
                </div>
                <span class="rr-badge">{{ $completedTodayCount }}/{{ $todayChallenges->count() }} selesai hari ini</span>
            </div>

            <div class="rr-exp-progress-wrap mb-4">
                <div class="d-flex justify-content-between small mb-1">
                    <span class="fw-semibold">Progres Hari Ini</span>
                    <span class="text-muted">{{ $challengePct }}%</span>
                </div>
                <div class="rr-exp-progress"><span style="width: {{ $challengePct }}%"></span></div>
            </div>

            <div class="d-flex flex-column gap-3">
                @foreach ($todayChallenges as $challenge)
                    @php
                        $done = in_array($challenge->id, $todayCompletedIds, true);
                        $attempt = $todayAttempts->get($challenge->id);
                        $started = $attempt && $attempt->status === 'started';
                    @endphp
                    <article class="rr-exp-challenge-card {{ $done ? 'is-done' : '' }}">
                        <div class="rr-exp-card-icon flex-shrink-0"><i class="bi {{ $done ? 'bi-check-lg' : $challenge->icon }}" aria-hidden="true"></i></div>
                        <div class="flex-grow-1 min-w-0">
                            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                                <h3 class="rr-h h5 mb-0">{{ $challenge->title }}</h3>
                                <span class="rr-exp-tag">{{ ucfirst(str_replace('-', ' ', $challenge->category)) }} · {{ $challenge->duration_minutes }} mnt · {{ ucfirst($challenge->difficulty) }}</span>
                                <span class="rr-exp-tag {{ $done ? 'text-success' : '' }}">{{ $done ? 'Selesai' : ($started ? 'Sedang berlangsung' : 'Belum dimulai') }}</span>
                            </div>
                            <p class="small text-muted mb-2">{{ $challenge->description }}</p>
                            <p class="small mb-3">{{ $challenge->instructions }}</p>
                            @if ($done)
                                <div class="d-flex flex-wrap align-items-center gap-2">
                                    <span class="small fw-semibold text-success"><i class="bi bi-patch-check-fill me-1"></i>Selesai hari ini.</span>
                                    @if ($attempt && $attempt->status === 'completed')
                                        <a class="btn btn-soft btn-sm" href="{{ route('exploration.challenges.result', $attempt) }}">Lihat evaluasi</a>
                                    @endif
                                </div>
                            @elseif (! $started)
                                <form method="POST" action="{{ route('exploration.challenges.start', $challenge) }}">
                                    @csrf
                                    <button type="submit" class="btn btn-primary btn-sm"><i class="bi bi-play-fill me-1"></i>Mulai tantangan</button>
                                </form>
                            @else
                                @if ($challenge->activity_type === 'breathing')
                                    <p class="small text-muted" data-challenge-timer data-started-at="{{ $attempt->started_at->timestamp }}" data-required-seconds="{{ max(60, $challenge->duration_minutes * 60) }}"></p>
                                @endif
                                <form method="POST" action="{{ route('exploration.challenges.complete', $challenge) }}" class="rr-exp-challenge-form">
                                    @csrf
                                    <label class="small w-100" for="challenge-note-{{ $challenge->id }}">Ceritakan langkah yang benar-benar kamu lakukan (minimal 12 karakter, disimpan terenkripsi)</label>
                                    <textarea id="challenge-note-{{ $challenge->id }}" name="note" minlength="12" maxlength="1000" required class="form-control form-control-sm" rows="2">{{ old('note') }}</textarea>
                                    <label class="small w-100 d-flex align-items-start gap-2"><input class="form-check-input mt-1" type="checkbox" name="activity_confirmed" value="1" required><span>Saya sudah melakukan aktivitas ini. Aktivitas offline dinyatakan sendiri dan tidak diverifikasi sensor.</span></label>
                                    <button type="submit" class="btn btn-primary btn-sm flex-shrink-0" @if ($challenge->activity_type === 'breathing') data-challenge-finish disabled @endif><i class="bi bi-check2 me-1"></i>Selesaikan dan simpan evaluasi</button>
                                </form>
                            @endif
                        </div>
                    </article>
                @endforeach
            </div>

            <div class="rr-panel mt-4">
                <h3 class="rr-h h5 mb-3">Riwayat Pengerjaan Tantangan</h3>
                @forelse ($challengeAttemptHistory as $attemptRow)
                    <div class="rr-exp-history-row">
                        <div>
                            <strong class="d-block small">{{ $attemptRow->challenge?->title ?? 'Tantangan harian' }}</strong>
                            <span class="small text-muted">{{ $attemptRow->status === 'completed' ? 'Selesai' : 'Dimulai, belum selesai' }} · {{ $attemptRow->challenge_date->translatedFormat('d M Y') }}</span>
                        </div>
                        @if ($attemptRow->status === 'completed')
                            <a class="btn btn-soft btn-sm" href="{{ route('exploration.challenges.result', $attemptRow) }}">Evaluasi</a>
                        @endif
                    </div>
                @empty
                    <p class="small text-muted mb-0">Belum ada tantangan yang dimulai.</p>
                @endforelse
                @if ($challengeHistory->isNotEmpty())
                    <h4 class="rr-h h6 mt-4">Riwayat selesai sebelumnya</h4>
                @forelse ($challengeHistory as $item)
                    <div class="rr-exp-history-row">
                        <div>
                            <strong class="d-block small">{{ $item->challenge?->title ?? 'Tantangan harian' }}</strong>
                            @if (filled($item->note))
                                <p class="small text-muted mb-0">{{ $item->note }}</p>
                            @endif
                        </div>
                        <span class="small text-muted flex-shrink-0">{{ $item->challenge_date->translatedFormat('d M Y') }}</span>
                    </div>
                @empty
                    <p class="small text-muted mb-0">Belum ada tantangan yang ditandai selesai. Tidak apa-apa—pilih satu aktivitas ringan kapan pun kamu siap.</p>
                @endforelse
                @endif
            </div>
        </section>

        {{-- TAB 4: PERTANYAAN REFLEKSI --}}
        <section class="rr-exp-section {{ $activeSection === 'refleksi' ? 'is-active' : '' }}" data-exp-panel="refleksi" aria-label="Pertanyaan Refleksi">
            <div class="rr-exp-section-head">
                <div>
                    <h2 class="rr-h h3 mb-1">Pertanyaan Refleksi Harian</h2>
                    <p class="text-muted mb-0">Setiap jawaban langsung tersimpan ke <strong>Jurnal Emosi</strong> kamu—tanpa membuat sistem jurnal ganda.</p>
                </div>
                <a href="{{ route('journal.index') }}" class="btn btn-soft btn-sm"><i class="bi bi-journal-text me-1"></i>Buka Jurnal</a>
            </div>

            <div class="rr-panel rr-panel-arch mb-4">
                <span class="rr-eyebrow d-block text-center">{{ $today->translatedFormat('l, d F Y') }} · Asia/Jakarta</span>
                <h3 class="rr-h h4 text-center mb-2">{{ $prompt['text'] }}</h3>
                <p class="small text-muted text-center mb-4">{{ $prompt['hint'] }}</p>

                <form method="POST" action="{{ route('exploration.reflections.store') }}">
                    @csrf
                    <div class="mb-3">
                        <label for="reflection-body" class="form-label">Jawabanmu</label>
                        <textarea id="reflection-body" name="body" rows="5" required maxlength="{{ config('ruangrasa.journal.max_length') }}" class="form-control @error('body') is-invalid @enderror" placeholder="Tuliskan apa yang terasa paling jujur saat ini...">{{ old('body', $todayReflection?->journalEntry?->body) }}</textarea>
                        @error('body')
                            <div class="invalid-feedback">{{ $message }}</div>
                        @enderror
                        <div class="form-text">Jawabanmu dienkripsi dan tampil juga di daftar Jurnal Emosi.</div>
                    </div>
                    <div class="row g-3 align-items-end">
                        <div class="col-sm-6">
                            <label for="reflection-mood" class="form-label">Suasana hati <span class="text-muted fw-normal">(opsional)</span></label>
                            <select id="reflection-mood" name="mood" class="form-select">
                                <option value="">Tidak dipilih</option>
                                @foreach ($moods as $m)
                                    <option value="{{ $m->value }}" @selected(old('mood', $todayReflection?->journalEntry?->mood?->value) === $m->value)>{{ $m->label() }}</option>
                                @endforeach
                            </select>
                        </div>
                        <div class="col-sm-6 text-sm-end">
                            <button type="submit" class="btn btn-primary">
                                <i class="bi bi-save me-1"></i>{{ $todayReflection ? 'Perbarui refleksi' : 'Simpan ke Jurnal' }}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            <div class="rr-panel">
                <h3 class="rr-h h5 mb-3">Riwayat Refleksi</h3>
                @forelse ($reflectionHistory as $ref)
                    <div class="rr-exp-history-row">
                        <div class="min-w-0">
                            <span class="small text-muted d-block">{{ $ref->prompt_date->translatedFormat('d M Y') }}</span>
                            <strong class="d-block small mb-1">{{ $ref->prompt_text }}</strong>
                            @if ($ref->journalEntry)
                                <p class="small text-muted mb-0">{{ $ref->journalEntry->excerpt(120) }}</p>
                            @endif
                        </div>
                        @if ($ref->journalEntry)
                            <a href="{{ route('journal.show', $ref->journalEntry->id) }}" class="btn btn-soft btn-sm flex-shrink-0">Baca</a>
                        @endif
                    </div>
                @empty
                    <p class="small text-muted mb-0">Belum ada riwayat refleksi. Mulai dari pertanyaan hari ini jika kamu merasa nyaman.</p>
                @endforelse
            </div>
        </section>

        {{-- TAB 5: PENCAPAIAN --}}
        <section class="rr-exp-section {{ $activeSection === 'pencapaian' ? 'is-active' : '' }}" data-exp-panel="pencapaian" aria-label="Pencapaian">
            <div class="rr-exp-section-head">
                <div>
                    <h2 class="rr-h h3 mb-1">Pencapaian & Lencana</h2>
                    <p class="text-muted mb-0">Apresiasi ringan atas aktivitasmu di RuangRasa—bukan ukuran kesehatan mental seseorang.</p>
                </div>
                <span class="rr-badge">{{ $unlockedCount }}/{{ $totalAchievements }} terbuka</span>
            </div>

            <div class="rr-exp-badges-grid">
                @foreach ($achievements as $ach)
                    @php
                        $unlock = $unlockedMap->get($ach->id);
                        $currentVal = (int) ($metrics[$ach->metric] ?? 0);
                        $pct = min(100, (int) round(($currentVal / max(1, $ach->target_value)) * 100));
                    @endphp
                    <article class="rr-exp-badge-card {{ $unlock ? 'is-unlocked' : '' }}">
                        <span class="rr-exp-badge-icon"><i class="bi {{ $ach->icon }}" aria-hidden="true"></i></span>
                        <div class="flex-grow-1 min-w-0">
                            <h3 class="rr-h h6 mb-1">{{ $ach->title }}</h3>
                            <p class="small text-muted mb-2">{{ $ach->description }}</p>
                            <div class="rr-exp-progress mb-1"><span style="width: {{ $pct }}%"></span></div>
                            <div class="d-flex justify-content-between small">
                                <span class="text-muted">{{ min($currentVal, $ach->target_value) }}/{{ $ach->target_value }}</span>
                                @if ($unlock)
                                    <span class="fw-semibold text-success">{{ $unlock->unlocked_at->timezone('Asia/Jakarta')->translatedFormat('d M Y') }}</span>
                                @else
                                    <span class="text-muted">Belum terbuka</span>
                                @endif
                            </div>
                        </div>
                    </article>
                @endforeach
            </div>
        </section>

        {{-- TAB 6: PERKEMBANGAN DIRI --}}
        <section class="rr-exp-section {{ $activeSection === 'perkembangan' ? 'is-active' : '' }}" data-exp-panel="perkembangan" aria-label="Perkembangan Diri">
            <div class="rr-exp-section-head">
                <div>
                    <h2 class="rr-h h3 mb-1">Perkembangan Diri</h2>
                    <p class="text-muted mb-0">Seluruh angka di bawah dihitung langsung dari data nyata di akunmu.</p>
                </div>
            </div>

            <div class="rr-exp-stats-grid mb-4">
                <div class="rr-exp-kpi"><span>Tes Selesai</span><strong>{{ $metrics['tests_completed'] }}</strong></div>
                <div class="rr-exp-kpi"><span>Sesi Mini Games</span><strong>{{ $metrics['games_played'] }}</strong></div>
                <div class="rr-exp-kpi"><span>Game Berbeda</span><strong>{{ $metrics['distinct_games_played'] }}/{{ $games->count() }}</strong></div>
                <div class="rr-exp-kpi"><span>Tantangan Selesai</span><strong>{{ $metrics['challenges_completed'] }}</strong></div>
                <div class="rr-exp-kpi"><span>Refleksi Tersimpan</span><strong>{{ $metrics['reflections_completed'] }}</strong></div>
                <div class="rr-exp-kpi"><span>Total Entri Jurnal</span><strong>{{ $metrics['journals_written'] }}</strong></div>
            </div>

            <div class="rr-panel mb-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <div>
                        <h3 class="rr-h h5 mb-0">Kalender Aktivitas (28 Hari Terakhir)</h3>
                        <p class="small text-muted mb-0">{{ $activeDaysCount }} hari aktif tercatat di zona waktu Asia/Jakarta.</p>
                    </div>
                    <div class="rr-exp-cal-legend small text-muted">
                        <span>Kosong</span>
                        <i class="lvl-0"></i><i class="lvl-1"></i><i class="lvl-2"></i><i class="lvl-3"></i>
                        <span>Aktif</span>
                    </div>
                </div>
                <div class="rr-exp-cal-grid" role="list" aria-label="Kalender aktivitas 28 hari terakhir">
                    @foreach ($activityCalendar as $day)
                        <div class="rr-exp-cal-cell lvl-{{ $day['level'] }}"
                             role="listitem"
                             title="{{ $day['label'] }}: {{ $day['total'] }} aktivitas ({{ $day['games'] }} game, {{ $day['challenges'] }} tantangan, {{ $day['tests'] }} tes, {{ $day['journals'] }} jurnal)">
                            <span class="rr-exp-cal-day">{{ \Illuminate\Support\Carbon::parse($day['date'])->format('d') }}</span>
                        </div>
                    @endforeach
                </div>
            </div>

            <div class="row g-4">
                <div class="col-lg-6">
                    <div class="rr-panel h-100">
                        <h3 class="rr-h h5 mb-3">Aktivitas Game Terakhir</h3>
                        @forelse ($recentGames as $rec)
                            @php $g = \App\Support\MiniGameCatalog::find($rec->game_slug); @endphp
                            <div class="rr-exp-history-row">
                                <div>
                                    <strong class="small d-block">{{ $g['title'] ?? $rec->game_slug }}</strong>
                                    <span class="small text-muted">{{ ucfirst($rec->difficulty) }} · Skor {{ number_format($rec->score, 0, ',', '.') }}</span>
                                </div>
                                <span class="small text-muted">{{ $rec->played_at->timezone('Asia/Jakarta')->translatedFormat('d M, H:i') }}</span>
                            </div>
                        @empty
                            <p class="small text-muted mb-0">Belum ada permainan tercatat. Coba salah satu dari {{ $games->count() }} mini games untuk memulai.</p>
                        @endforelse
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="rr-panel h-100">
                        <h3 class="rr-h h5 mb-3">Catatan Singkat Perkembangan</h3>
                        <ul class="small mb-0 ps-3 d-flex flex-column gap-2">
                            <li>Kamu telah mencatat <strong>{{ $metrics['moods_logged'] }}</strong> check-in perasaan secara keseluruhan.</li>
                            <li>Kamu telah membuka <strong>{{ $unlockedCount }}</strong> dari <strong>{{ $achievements->count() }}</strong> lencana apresiasi.</li>
                            <li>Semua riwayat tes, game, tantangan, dan refleksi tidak pernah dibandingkan dengan pengguna lain.</li>
                            <li>Tidak ada hukuman ketika kamu mengambil jeda—kamu boleh kembali kapan saja sesuai ritmemu.</li>
                        </ul>
                    </div>
                </div>
            </div>
        </section>
    </div>
</div>
@endsection
