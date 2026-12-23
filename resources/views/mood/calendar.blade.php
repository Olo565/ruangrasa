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
@endsection
