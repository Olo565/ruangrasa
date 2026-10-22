@extends('layouts.app')
@section('title', 'Check-in')
@section('content')
<h1 class="rr-h h2 mb-1">Check-in perasaan</h1>
<p class="text-muted mb-4">Tidak ada jawaban benar atau salah. Pilih yang paling dekat.</p>
<div class="row g-4">
    <div class="col-lg-7">
        <div class="rr-panel">
            @include('partials.mood-form', ['action' => route('mood.store'), 'method' => 'POST', 'entry' => null, 'compact' => false])
        </div>
    </div>
    <div class="col-lg-5">
        <div class="rr-panel">
            <h2 class="rr-h h5">Catatan terbaru</h2>
            @forelse ($entries as $e)
                @include('partials.mood-entry-row', ['e' => $e])
            @empty
                <p class="text-muted mb-0">Belum ada catatan. Check-in pertamamu akan muncul di sini.</p>
            @endforelse
            <div class="mt-3">{{ $entries->links() }}</div>
        </div>
    </div>
</div>
@endsection
