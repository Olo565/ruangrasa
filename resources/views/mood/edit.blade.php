@extends('layouts.app')
@section('title', 'Ubah catatan perasaan')
@section('content')
<div class="row justify-content-center">
    <div class="col-lg-7">
        <h1 class="rr-h h2 mb-3">Ubah catatan perasaan</h1>
        <div class="rr-panel">
            @include('partials.mood-form', ['action' => route('mood.update', $entry->id), 'method' => 'PUT', 'entry' => $entry, 'compact' => false, 'submit' => 'Simpan perubahan'])
        </div>
        <div class="d-flex justify-content-between mt-3">
            <a href="{{ route('history', ['tab' => 'perasaan']) }}">Batal</a>
            <form method="POST" action="{{ route('mood.destroy', $entry->id) }}" data-confirm="Hapus catatan perasaan ini?">
                @csrf
                @method('DELETE')
                <button class="btn btn-danger-soft btn-sm" type="submit"><i class="bi bi-trash"></i> Hapus catatan</button>
            </form>
        </div>
    </div>
</div>
@endsection
