@extends('layouts.app')
@section('title', 'Kalender perasaan')
@section('content')
<h1 class="rr-h h2 mb-3">Kalender dan grafik</h1>
<div class="row g-4">
    <div class="col-lg-6">
        <div class="rr-panel">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <a class="btn btn-soft btn-sm" href="{{ route('calendar', ['bulan' => $prev]) }}" aria-label="Bulan sebelumnya"><i class="bi bi-chevron-left"></i></a>
                <h2 class="rr-h h5 mb-0">{{ $month->translatedFormat('F Y') }}</h2>
                <a class="btn btn-soft btn-sm" href="{{ route('calendar', ['bulan' => $next]) }}" aria-label="Bulan berikutnya"><i class="bi bi-chevron-right"></i></a>
            </div>
            <div class="cal">
                @foreach (['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as $d)
                    <div class="cal-head">{{ $d }}</div>
                @endforeach
                @foreach ($weeks as $week)
                    @foreach ($week as $day)
                        @php $m = $day['mood']; @endphp
                        <a class="cal-day {{ $day['in_month'] ? '' : 'out' }} {{ $m ? 'has' : '' }} {{ $day['is_today'] ? 'today' : '' }}"
                           @if ($m) style="--m: {{ $m->color() }}; --ms: {{ $m->soft() }}" @endif
                           href="{{ route('history', ['tab' => 'perasaan', 'tanggal' => $day['date']->toDateString()]) }}"
                           aria-label="{{ $day['date']->translatedFormat('d F') }}{{ $m ? ': '.$m->label() : '' }}{{ $day['has_journal'] ? ', ada jurnal' : '' }}">
                            @if ($day['has_journal'])<i class="bi bi-journal-text jr"></i>@endif
                            <span>{{ $day['date']->day }}</span>
                            @if ($m)<i class="bi {{ $m->icon() }}"></i>@endif
                        </a>
                    @endforeach
                @endforeach
            </div>
            <p class="small text-muted mt-3 mb-0">Warna menunjukkan check-in terakhir pada hari itu. Ikon buku menandakan ada jurnal.</p>
        </div>
    </div>
    <div class="col-lg-6">
        <div class="rr-panel mb-4">
            <h2 class="rr-h h5">Perubahan 30 hari terakhir</h2>
            @if ($total > 0)
                <div id="mood-chart"
                     data-points="{{ json_encode($points) }}"
                     data-moods="{{ json_encode(array_map(fn ($m) => ['key' => $m->value, 'label' => $m->label(), 'color' => $m->color()], \App\Enums\Mood::chartOrder())) }}"
                     data-start="{{ $chartStart }}">
                    <p class="text-muted">Grafik membutuhkan JavaScript. Total {{ $total }} check-in dalam 30 hari terakhir.</p>
                </div>
                <p class="small text-muted mb-0">Setiap titik adalah satu check-in; makin besar titik, makin kuat intensitas yang kamu isi.</p>
            @else
                <p class="text-muted mb-2">Belum ada check-in dalam 30 hari terakhir.</p>
                <a class="btn btn-primary btn-sm" href="{{ route('mood.index') }}">Check-in sekarang</a>
            @endif
        </div>
        @if ($total > 0)
            <div class="rr-panel">
                <h2 class="rr-h h5">Sebaran perasaan (30 hari)</h2>
                <div class="bars">
                    @foreach (\App\Enums\Mood::cases() as $mood)
                        @php $n = $distribution[$mood->value] ?? 0; @endphp
                        <div class="bar-row" style="--m: {{ $mood->color() }}">
                            <span>{{ $mood->label() }}</span>
                            <span class="bar-track"><span class="bar-fill d-block" style="width: {{ round($n / $total * 100) }}%"></span></span>
                            <span>{{ $n }}</span>
                        </div>
                    @endforeach
                </div>
            </div>
        @endif
    </div>
</div>

@php
    $seasonalCategoryLabels = [
        'faith' => ['id' => 'Keagamaan dan kepercayaan', 'en' => 'Faith and belief'],
        'national' => ['id' => 'Nasional dan kenegaraan', 'en' => 'National'],
        'season' => ['id' => 'Momen tahunan', 'en' => 'Seasonal moments'],
        'education' => ['id' => 'Pendidikan dan literasi', 'en' => 'Education and literacy'],
        'social' => ['id' => 'Keluarga dan sosial', 'en' => 'Family and social'],
        'health' => ['id' => 'Kesehatan', 'en' => 'Health'],
        'culture' => ['id' => 'Budaya', 'en' => 'Culture'],
        'environment' => ['id' => 'Lingkungan', 'en' => 'Environment'],
        'work' => ['id' => 'Pekerjaan', 'en' => 'Work'],
        'profession' => ['id' => 'Profesi', 'en' => 'Professions'],
        'humanity' => ['id' => 'Kemanusiaan', 'en' => 'Humanity'],
        'technology' => ['id' => 'Teknologi dan inovasi', 'en' => 'Technology and innovation'],
    ];
    $seasonalTypeLabels = [
        'national-holiday' => ['id' => 'Libur nasional', 'en' => 'National holiday'],
        'community-observance' => ['id' => 'Peringatan komunitas / fakultatif', 'en' => 'Community / optional observance'],
        'national-observance' => ['id' => 'Peringatan nasional', 'en' => 'National observance'],
        'international' => ['id' => 'Peringatan internasional', 'en' => 'International observance'],
        'religious-observance' => ['id' => 'Peringatan keagamaan', 'en' => 'Religious observance'],
        'fixed' => ['id' => 'Momen tahunan', 'en' => 'Annual moment'],
        'observance' => ['id' => 'Peringatan', 'en' => 'Observance'],
    ];
@endphp
<details class="rr-panel rr-seasonal-calendar-list mt-4">
    <summary class="rr-seasonal-calendar-summary">
        <span><span class="rr-eyebrow">{{ app()->isLocale('en') ? 'Alongside your feelings' : 'Di samping perjalanan perasaanmu' }}</span><strong>{{ app()->isLocale('en') ? 'Annual moments and observances' : 'Momen tahunan dan peringatan' }}</strong><small>{{ app()->isLocale('en') ? 'Dates and public holiday status are listed separately.' : 'Tanggal dan status libur dibedakan dengan jelas.' }}</small></span>
        <b>{{ $seasonalYear }}</b>
    </summary>
    <div class="rr-seasonal-calendar-content">
        <nav class="rr-seasonal-year-controls" aria-label="{{ app()->isLocale('en') ? 'Calendar year' : 'Tahun kalender' }}">
            <a class="btn btn-soft btn-sm" href="{{ route('calendar', ['bulan' => $bulan, 'tahun' => $seasonalYear - 1]) }}">{{ app()->isLocale('en') ? 'Previous year' : 'Tahun sebelumnya' }}</a>
            <a class="btn btn-soft btn-sm" href="{{ route('calendar', ['bulan' => $bulan, 'tahun' => $seasonalYear + 1]) }}">{{ app()->isLocale('en') ? 'Next year' : 'Tahun berikutnya' }}</a>
        </nav>
        <p class="small text-muted">{{ app()->isLocale('en') ? 'Registry status:' : 'Status kalender:' }} <strong>{{ $seasonalRegistry['status'] === 'verified' ? (app()->isLocale('en') ? 'official calendar recorded' : 'kalender resmi tercatat') : (app()->isLocale('en') ? 'official calendar pending' : 'menunggu kalender resmi') }}</strong>. {{ app()->isLocale('en') ? 'Source:' : 'Sumber:' }} @if ($seasonalRegistry['source'])<a href="{{ $seasonalRegistry['source'] }}" target="_blank" rel="noopener noreferrer">{{ app()->isLocale('en') ? 'official reference' : 'referensi resmi' }}</a>@else{{ app()->isLocale('en') ? 'not published yet' : 'belum diterbitkan' }}@endif.</p>
        <p class="small text-muted">{{ app()->isLocale('en') ? 'Collective leave dates:' : 'Tanggal cuti bersama:' }} {{ $seasonalRegistry['collective_leave'] ? collect($seasonalRegistry['collective_leave'])->map(fn($d) => \Illuminate\Support\Carbon::parse($d)->locale(app()->getLocale())->translatedFormat('d M'))->join(', ') : (app()->isLocale('en') ? 'not published' : 'belum diterbitkan') }}.</p>
        @if (!empty($seasonalRegistry['asn_collective_leave']))
            <p class="small text-muted">{{ app()->isLocale('en') ? 'Additional collective leave for civil servants (Presidential Decree):' : 'Cuti bersama ASN (Keppres):' }} {{ collect($seasonalRegistry['asn_collective_leave'])->map(fn($d) => \Illuminate\Support\Carbon::parse($d)->locale(app()->getLocale())->translatedFormat('d M'))->join(', ') }}.</p>
        @endif
        <div class="row g-3">
            @foreach ($seasonalEvents as $category => $events)
                <section class="col-12 col-md-6 col-xl-4" aria-label="{{ $seasonalCategoryLabels[$category][app()->getLocale()] ?? $category }}">
                    <h3>{{ $seasonalCategoryLabels[$category][app()->getLocale()] ?? $category }}</h3>
                    <ul>
                        @foreach ($events as $event)
                            <li>
                                <time datetime="{{ $event['date'] }}">{{ \Illuminate\Support\Carbon::parse($event['date'])->locale(app()->getLocale())->translatedFormat('d M') }}</time>
                                <span>{{ $event['title'][app()->getLocale()] ?? $event['title']['id'] }}</span>
                                <small>{{ $seasonalTypeLabels[$event['type']][app()->getLocale()] ?? $event['type'] }} &middot; {{ $event['verification_status'] === 'verified-official' ? (app()->isLocale('en') ? 'verified' : 'terverifikasi') : ($event['verification_status'] === 'recurring-rule' ? (app()->isLocale('en') ? 'recurring date' : 'tanggal tetap') : (app()->isLocale('en') ? 'calculated' : 'hasil perhitungan')) }} &middot; {{ $event['date_source_label'] }}</small>
                            </li>
                        @endforeach
                    </ul>
                </section>
            @endforeach
        </div>
        @if ($seasonalPending->isNotEmpty())
            <section class="rr-seasonal-pending mt-3">
                <h3>{{ app()->isLocale('en') ? 'Dates awaiting official publication' : 'Tanggal menunggu penetapan resmi' }}</h3>
                <ul class="list-unstyled mb-0">
                    @foreach ($seasonalPending as $event)
                        <li class="mb-2">
                            <span>{{ $event['title'][app()->getLocale()] ?? $event['title']['id'] }}</span>
                            <small class="d-block">@if (!empty($event['proposed_date'])){{ app()->isLocale('en') ? 'Date listed in the SKB, awaiting the Ministerial decree:' : 'Tanggal tercantum di SKB, menunggu keputusan Menteri:' }} {{ \Illuminate\Support\Carbon::parse($event['proposed_date'])->locale(app()->getLocale())->translatedFormat('d M Y') }}@else{{ app()->isLocale('en') ? 'Date not officially published.' : 'Tanggal belum diterbitkan secara resmi.' }}@endif</small>
                        </li>
                    @endforeach
                </ul>
            </section>
        @endif
    </div>
</details>
@endsection
