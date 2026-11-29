@extends('layouts.app')
@section('title', 'Riwayat')
@section('content')
<h1 class="rr-h h2 mb-1">Riwayat pribadi</h1>
<p class="text-muted mb-3">Semua catatanmu ada di sini. Kamu bisa melihat, mengubah, dan menghapusnya.</p>

<ul class="nav nav-pills gap-2 mb-3">
    @foreach (['perasaan' => 'Perasaan', 'jurnal' => 'Jurnal', 'curhat' => 'Percakapan'] as $key => $label)
        <li class="nav-item"><a class="btn btn-sm {{ $tab === $key ? 'btn-primary' : 'btn-soft' }}" href="{{ route('history', ['tab' => $key]) }}">{{ $label }}</a></li>
    @endforeach
</ul>

@if ($date)
    <p class="small">Menampilkan tanggal <strong>{{ \Illuminate\Support\Carbon::parse($date)->translatedFormat('d F Y') }}</strong>. <a href="{{ route('history', ['tab' => $tab]) }}">Hapus filter</a></p>
@endif

<div class="rr-panel">
    @forelse ($items as $item)
        @if ($tab === 'perasaan')
            @include('partials.mood-entry-row', ['e' => $item])
        @elseif ($tab === 'jurnal')
            <div class="d-flex justify-content-between align-items-start gap-2 py-3 border-bottom">
                <div>
                    <a class="text-decoration-none" href="{{ route('journal.show', $item->id) }}"><strong>{{ $item->displayTitle() }}</strong></a>
                    <div class="small text-muted">{{ $item->entry_date->translatedFormat('l, d F Y') }}</div>
                    <p class="mb-0 mt-1">{{ $item->excerpt(120) }}</p>
                </div>
                <div class="d-flex gap-1 flex-shrink-0">
                    <a class="btn btn-soft btn-sm" href="{{ route('journal.edit', $item->id) }}" aria-label="Ubah jurnal"><i class="bi bi-pencil"></i></a>
                    <form method="POST" action="{{ route('journal.destroy', $item->id) }}" data-confirm="Hapus jurnal ini secara permanen?">
                        @csrf
                        @method('DELETE')
                        <button class="btn btn-danger-soft btn-sm" type="submit" aria-label="Hapus jurnal"><i class="bi bi-trash"></i></button>
                    </form>
                </div>
            </div>
        @else
            <div class="d-flex justify-content-between align-items-center gap-2 py-3 border-bottom">
                <a class="text-decoration-none" href="{{ route('chat.show', $item->id) }}">
                    <strong>{{ \Illuminate\Support\Str::limit($item->displayTitle(), 60) }}</strong>
                    <span class="d-block small text-muted">{{ optional($item->last_message_at)->translatedFormat('d F Y, H:i') }}</span>
                </a>
                <form method="POST" action="{{ route('chat.destroy', $item->id) }}" data-confirm="Hapus percakapan ini beserta seluruh pesannya?">
                    @csrf
                    @method('DELETE')
                    <button class="btn btn-danger-soft btn-sm" type="submit" aria-label="Hapus percakapan"><i class="bi bi-trash"></i></button>
                </form>
            </div>
        @endif
    @empty
        <p class="text-muted mb-0">Belum ada cerita di sini. Mungkin ini saat yang tepat untuk memulai.</p>
    @endforelse
    <div class="mt-3">{{ $items->links() }}</div>
</div>
@endsection
