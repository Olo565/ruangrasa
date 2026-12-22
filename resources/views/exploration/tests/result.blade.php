@extends('layouts.app')
@section('title', 'Hasil · '.$test['title'])
@section('content')
<div class="rr-test-wrap">
    <nav class="mb-3" aria-label="Breadcrumb">
        <a href="{{ route('exploration.index', ['bagian' => 'tes']) }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke Eksplorasi</a>
    </nav>

    <div class="alert alert-secondary" role="note">Ini adalah hasil dari tes lama. Versi instrumen, adaptasi bahasa, dan metode skornya belum diverifikasi untuk penggunaan psikometrik di RuangRasa; hasil ini bukan diagnosis dan tidak mewakili asesmen profesional.</div>

    <section class="rr-panel rr-panel-arch mb-4 text-center">
        <span class="rr-eyebrow">{{ $test['title'] }}</span>
        <div class="rr-test-score-ring mx-auto my-3">
            @if (($test['scoring_mode'] ?? 'sum') === 'archetype')
                <i class="bi {{ $test['icon'] }}" aria-hidden="true"></i>
            @else
                <strong>{{ $result->total_score }}</strong>
                <span>/ {{ $result->max_score }}</span>
            @endif
        </div>
        <h1 class="rr-h h3 mb-2">{{ $interpretation['level_label'] }}</h1>
        <p class="small text-muted mb-3">Diselesaikan pada {{ $result->completed_at->timezone('Asia/Jakarta')->translatedFormat('l, d F Y · H:i') }} WIB</p>
        <p class="rr-prose mx-auto mb-0">{{ $interpretation['summary'] }}</p>
    </section>

    <div class="row g-4 mb-4">
        <div class="col-md-7">
            <div class="rr-panel h-100">
                <h2 class="rr-h h5 mb-3">Saran Langkah Ringan</h2>
                <ul class="mb-0 ps-3 d-flex flex-column gap-2">
                    @foreach ($interpretation['tips'] as $tip)
                        <li class="small">{{ $tip }}</li>
                    @endforeach
                </ul>
            </div>
        </div>
        <div class="col-md-5">
            <div class="rr-panel rr-panel-sage h-100">
                <h2 class="rr-h h5 mb-3">Rekomendasi Aktivitas</h2>
                <div class="d-flex flex-column gap-2">
                    @foreach ($interpretation['recommendations'] as $rec)
                        @php $href = isset($rec['route']) ? route($rec['route']) : url($rec['url']); @endphp
                        <a href="{{ $href }}" class="btn btn-light-on-dark btn-sm text-start d-flex align-items-center gap-2">
                            <i class="bi {{ $rec['icon'] }}" aria-hidden="true"></i>
                            <span>{{ $rec['label'] }}</span>
                            <i class="bi bi-arrow-right ms-auto" aria-hidden="true"></i>
                        </a>
                    @endforeach
                </div>
            </div>
        </div>
    </div>

    @if (($test['scoring_mode'] ?? 'sum') === 'archetype' && ! empty($result->breakdown_json['traits']))
        <div class="rr-panel mb-4">
            <h2 class="rr-h h5 mb-3">Distribusi Gaya Refleksimu</h2>
            @php
                $labels = ['pengamat' => 'Pengamat Tenang', 'pendengar' => 'Pendengar Hangat', 'eksplorer' => 'Pengeksplor Kreatif', 'penata' => 'Penata Langkah'];
                $totalQ = max(1, count($test['questions']));
            @endphp
            <div class="d-flex flex-column gap-2">
                @foreach ($result->breakdown_json['traits'] as $traitKey => $count)
                    <div>
                        <div class="d-flex justify-content-between small mb-1">
                            <span>{{ $labels[$traitKey] ?? ucfirst($traitKey) }}</span>
                            <span class="text-muted">{{ $count }}/{{ $totalQ }}</span>
                        </div>
                        <div class="rr-exp-progress"><span style="width: {{ (int) round(($count / $totalQ) * 100) }}%"></span></div>
                    </div>
                @endforeach
            </div>
        </div>
    @endif

    <div class="rr-exp-note mb-4">
        <i class="bi bi-info-circle" aria-hidden="true"></i>
        <p class="small mb-0">{{ $test['disclaimer'] }}</p>
    </div>

    <div class="d-flex flex-wrap gap-2 mb-4">
        <a href="{{ route('exploration.tests.show', $test['slug']) }}" class="btn btn-primary"><i class="bi bi-arrow-repeat me-1"></i>Ulangi tes</a>
        <a href="{{ route('exploration.index', ['bagian' => 'tes']) }}" class="btn btn-soft">Pilih tes lain</a>
    </div>

    @if ($history->count() > 1)
        <div class="rr-panel">
            <h2 class="rr-h h5 mb-3">Riwayat Hasil Sebelumnya</h2>
            @foreach ($history as $item)
                <div class="rr-exp-history-row">
                    <div>
                        <strong class="small d-block">{{ $item->level_label }} @if ($item->id === $result->id)<span class="rr-exp-tag ms-1">Sedang dibuka</span>@endif</strong>
                        <span class="small text-muted">Skor {{ $item->total_score }}/{{ $item->max_score }} · {{ $item->completed_at->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') }} WIB</span>
                    </div>
                    @if ($item->id !== $result->id)
                        <a href="{{ route('exploration.tests.result', [$test['slug'], $item->id]) }}" class="btn btn-soft btn-sm">Buka</a>
                    @endif
                </div>
            @endforeach
        </div>
    @endif
</div>
@endsection
