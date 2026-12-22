@extends('layouts.app')
@section('title', $test['title'])
@section('content')
<div class="rr-test-wrap">
    <nav class="mb-3" aria-label="Breadcrumb">
        <a href="{{ route('exploration.index', ['bagian' => 'tes']) }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Tes & Kenali Dirimu</a>
    </nav>

    <div class="rr-panel mb-4">
        <div class="d-flex flex-wrap align-items-start gap-3 mb-2">
            <span class="rr-exp-card-icon flex-shrink-0"><i class="bi {{ $test['icon'] }}" aria-hidden="true"></i></span>
            <div class="flex-grow-1 min-w-0">
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                    <h1 class="rr-h h3 mb-0">{{ $test['title'] }}</h1>
                    @if ($test['is_validated'])
                        <span class="rr-exp-tag">Instrumen Tervalidasi</span>
                    @endif
                </div>
                <p class="small text-muted mb-1">{{ $test['instrument'] }} · {{ count($test['questions']) }} pertanyaan · ±{{ $test['estimated_minutes'] }} menit</p>
                <p class="small mb-0">{{ $test['intro'] }}</p>
            </div>
        </div>
        <div class="rr-exp-note mt-3">
            <i class="bi bi-shield-check" aria-hidden="true"></i>
            <p class="small mb-0">{{ $test['disclaimer'] }}</p>
        </div>
        @if (! empty($test['source_url']))
            <p class="small text-muted mt-3 mb-0">Sumber dan lisensi: <a href="{{ $test['source_url'] }}" target="_blank" rel="noopener noreferrer">{{ $test['instrument'] }}</a>. Penggunaan WHO-5 mengikuti ketentuan nonkomersial CC BY-NC-SA 3.0 IGO.</p>
        @endif
    </div>

    <div id="rr-test-intro" class="rr-panel mb-3" @if ($errors->any()) hidden @endif>
        <h2 class="rr-h h5">Sebelum mulai</h2>
        <p>{{ $test['description'] }}</p>
        <ul class="small text-muted mb-3">
            <li>{{ count($test['questions']) }} pertanyaan; perkiraan {{ $test['estimated_minutes'] }} menit.</li>
            <li>Jawaban hanya tersimpan saat kamu mengirim tes. Kamu dapat kembali ke pertanyaan sebelumnya.</li>
            <li>Hasil tersimpan sebagai riwayat pribadi dan bukan diagnosis.</li>
        </ul>
        <button type="button" id="test-begin-btn" class="btn btn-primary"><i class="bi bi-play-fill me-1"></i>Mulai Tes</button>
    </div>

    <form method="POST" action="{{ route('exploration.tests.submit', $test['slug']) }}" id="rr-self-test-form" class="rr-panel" data-test-slug="{{ $test['slug'] }}" data-total-questions="{{ count($test['questions']) }}" @if (! $errors->any()) hidden @endif>
        @csrf
        <input type="hidden" name="duration_seconds" id="test-duration-input" value="0">

        <div class="mb-4">
            <div class="d-flex justify-content-between align-items-center small mb-1">
                <strong id="test-progress-label">Pertanyaan 1 dari {{ count($test['questions']) }}</strong>
                <span class="text-muted" id="test-answered-count">0/{{ count($test['questions']) }} terjawab</span>
            </div>
            <div class="rr-exp-progress"><span id="test-progress-bar" style="width: {{ (int) round(100 / count($test['questions'])) }}%"></span></div>
        </div>

        @if ($errors->any())
            <div class="rr-alert rr-alert-err mb-3" role="alert">
                <i class="bi bi-exclamation-circle" aria-hidden="true"></i>
                <div>{{ $errors->first() }}</div>
            </div>
        @endif

        <div id="test-steps">
            @foreach ($test['questions'] as $idx => $q)
                <fieldset class="rr-test-step {{ $idx === 0 ? 'is-active' : '' }}" data-step="{{ $idx }}">
                    <legend class="rr-test-legend">
                        <span class="rr-test-num">{{ $idx + 1 }}</span>
                        <span>{{ $q['text'] }}</span>
                    </legend>
                    <div class="rr-test-options">
                        @foreach ($q['options'] as $optIdx => $opt)
                            @php $oldVal = old('answers.'.$idx); @endphp
                            <label class="rr-test-option">
                                <input type="radio"
                                       name="answers[{{ $idx }}]"
                                       value="{{ $opt['value'] }}"
                                       data-question-idx="{{ $idx }}"
                                       @checked($oldVal !== null && (int) $oldVal === (int) $opt['value'])
                                       required>
                                <span>{{ $opt['label'] }}</span>
                            </label>
                        @endforeach
                    </div>
                </fieldset>
            @endforeach
        </div>

        <div class="rr-test-actions mt-4">
            <button type="button" id="test-prev-btn" class="btn btn-soft" disabled><i class="bi bi-arrow-left me-1"></i>Sebelumnya</button>
            <span class="small text-muted d-none d-sm-inline" id="test-mode-hint">Pilih jawaban untuk lanjut</span>
            <button type="button" id="test-next-btn" class="btn btn-primary">Berikutnya <i class="bi bi-arrow-right ms-1"></i></button>
            <button type="submit" id="test-submit-btn" class="btn btn-primary" hidden><i class="bi bi-check2-circle me-1"></i>Lihat hasil refleksi</button>
        </div>
    </form>

    @if ($history->isNotEmpty())
        <div class="rr-panel mt-4">
            <h2 class="rr-h h5 mb-3">Riwayat Tes Ini</h2>
            @foreach ($history as $item)
                <div class="rr-exp-history-row">
                    <div>
                        <strong class="small d-block">{{ $item->level_label }}</strong>
                        <span class="small text-muted">Skor {{ $item->total_score }}/{{ $item->max_score }} · {{ $item->completed_at->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') }} WIB</span>
                    </div>
                    <a href="{{ route('exploration.tests.result', [$test['slug'], $item->id]) }}" class="btn btn-soft btn-sm">Lihat</a>
                </div>
            @endforeach
        </div>
    @endif
</div>
@endsection
