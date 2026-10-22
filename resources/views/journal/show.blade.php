@extends('layouts.app')
@section('title', $entry->displayTitle())
@section('content')
<div class="row justify-content-center">
    <div class="col-lg-8">
        <a class="small text-decoration-none" href="{{ route('journal.index') }}"><i class="bi bi-chevron-left"></i> Semua jurnal</a>
        <article class="rr-panel mt-2">
            <h1 class="rr-h h2">{{ $entry->displayTitle() }}</h1>
            <p class="text-muted">
                {{ $entry->entry_date->translatedFormat('l, d F Y') }}
                @if ($entry->mood)
                    <span class="mood-pill ms-2" style="--m: {{ $entry->mood->color() }}; --ms: {{ $entry->mood->soft() }}"><i class="bi {{ $entry->mood->icon() }}"></i>{{ $entry->mood->label() }}</span>
                @endif
            </p>
            <div class="rr-pre">{{ $entry->body }}</div>
        </article>
        <div class="d-flex gap-2 mt-3">
            <a class="btn btn-soft" href="{{ route('journal.edit', $entry->id) }}"><i class="bi bi-pencil"></i> Ubah</a>
            <form method="POST" action="{{ route('journal.destroy', $entry->id) }}" data-confirm="Hapus jurnal ini secara permanen?">
                @csrf
                @method('DELETE')
                <button class="btn btn-danger-soft" type="submit"><i class="bi bi-trash"></i> Hapus</button>
            </form>
        </div>
    </div>
</div>
@endsection
