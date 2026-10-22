@extends('layouts.app')
@section('title', 'Jurnal')
@section('content')
<div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
    <div>
        <h1 class="rr-h h2 mb-1">Jurnal harian</h1>
        <p class="text-muted mb-0">Tulisan pribadimu. Hanya kamu yang bisa membacanya.</p>
    </div>
    <a class="btn btn-primary" href="{{ route('journal.create') }}"><i class="bi bi-plus-lg"></i> Tulis jurnal</a>
</div>

<div class="d-flex flex-wrap gap-2 mb-3">
    <a class="btn btn-sm {{ $activeMood ? 'btn-soft' : 'btn-primary' }}" href="{{ route('journal.index') }}">Semua</a>
    @foreach (\App\Enums\Mood::cases() as $mood)
        <a class="btn btn-sm {{ $activeMood === $mood->value ? 'btn-primary' : 'btn-soft' }}" href="{{ route('journal.index', ['mood' => $mood->value]) }}">{{ $mood->label() }}</a>
    @endforeach
</div>

<div class="rr-panel">
    @forelse ($entries as $j)
        <div class="py-3 border-bottom">
            <a class="text-decoration-none" href="{{ route('journal.show', $j->id) }}">
                <strong>{{ $j->displayTitle() }}</strong>
            </a>
            <div class="small text-muted">
                {{ $j->entry_date->translatedFormat('l, d F Y') }}
                @if ($j->mood)
                    <span class="mood-pill ms-2" style="--m: {{ $j->mood->color() }}; --ms: {{ $j->mood->soft() }}"><i class="bi {{ $j->mood->icon() }}"></i>{{ $j->mood->label() }}</span>
                @endif
            </div>
            <p class="mb-0 mt-1">{{ $j->excerpt() }}</p>
        </div>
    @empty
        <p class="text-muted mb-0">Belum ada jurnal{{ $activeMood ? ' dengan perasaan ini' : '' }}. Satu kalimat pun sudah cukup untuk memulai.</p>
    @endforelse
    <div class="mt-3">{{ $entries->links() }}</div>
</div>
@endsection
