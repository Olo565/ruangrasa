@extends('layouts.app')
@section('title', $entry->exists ? 'Ubah jurnal' : 'Jurnal baru')
@section('content')
@php $editing = $entry->exists; @endphp
<div class="row justify-content-center">
    <div class="col-lg-8">
        <h1 class="rr-h h2 mb-3">{{ $editing ? 'Mengubah cerita yang tertulis' : 'Ruang kecil untuk menyimpan cerita.' }}</h1>
        <form method="POST" action="{{ $editing ? route('journal.update', $entry->id) : route('journal.store') }}" class="rr-panel">
            @csrf
            @if ($editing)
                @method('PUT')
            @endif
            <div class="mb-3">
                <label for="title" class="form-label">Judul <span class="text-muted fw-normal">(opsional)</span></label>
                <input id="title" type="text" name="title" maxlength="120" value="{{ old('title', $entry->title) }}" class="form-control @error('title') is-invalid @enderror">
                @error('title')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="body" class="form-label">Isi jurnal</label>
                <textarea id="body" name="body" rows="10" maxlength="{{ config('ruangrasa.journal.max_length') }}" class="form-control @error('body') is-invalid @enderror" placeholder="Jika hatimu bisa menulis hari ini, apa yang ingin ia ceritakan?" required>{{ old('body', $entry->body) }}</textarea>
                <div class="form-text">Maksimal {{ number_format(config('ruangrasa.journal.max_length'), 0, ',', '.') }} karakter.</div>
                @error('body')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="row g-3 mb-3">
                <div class="col-sm-6">
                    <label for="mood" class="form-label">Perasaan <span class="text-muted fw-normal">(opsional)</span></label>
                    <select id="mood" name="mood" class="form-select @error('mood') is-invalid @enderror">
                        <option value="">Tidak dipilih</option>
                        @foreach (\App\Enums\Mood::cases() as $m)
                            <option value="{{ $m->value }}" @selected(old('mood', $entry->mood?->value) === $m->value)>{{ $m->label() }}</option>
                        @endforeach
                    </select>
                    @error('mood')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
                <div class="col-sm-6">
                    <label for="entry_date" class="form-label">Tanggal</label>
                    <input id="entry_date" type="date" name="entry_date" max="{{ now()->toDateString() }}" value="{{ old('entry_date', $entry->entry_date?->toDateString() ?? now()->toDateString()) }}" class="form-control @error('entry_date') is-invalid @enderror">
                    @error('entry_date')
                        <div class="invalid-feedback">{{ $message }}</div>
                    @enderror
                </div>
            </div>
            <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary">{{ $editing ? 'Simpan perubahan' : 'Simpan cerita' }}</button>
                <a class="btn btn-soft" href="{{ $editing ? route('journal.show', $entry->id) : route('journal.index') }}">Batal</a>
            </div>
        </form>
    </div>
</div>
@endsection
