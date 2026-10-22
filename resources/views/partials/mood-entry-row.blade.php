<div class="d-flex justify-content-between align-items-start gap-2 py-3 border-bottom">
    <div>
        <span class="mood-pill" style="--m: {{ $e->mood->color() }}; --ms: {{ $e->mood->soft() }}"><i class="bi {{ $e->mood->icon() }}"></i>{{ $e->mood->label() }}</span>
        @if ($e->intensity)
            <span class="small text-muted ms-2">intensitas {{ $e->intensity }}/5</span>
        @endif
        <div class="small text-muted mt-1">{{ $e->entry_date->translatedFormat('l, d F Y') }}</div>
        @if ($e->note)
            <p class="mb-0 mt-1">{{ $e->note }}</p>
        @endif
    </div>
    <div class="d-flex gap-1 flex-shrink-0">
        <a class="btn btn-soft btn-sm" href="{{ route('mood.edit', $e->id) }}" aria-label="Ubah catatan"><i class="bi bi-pencil"></i></a>
        <form method="POST" action="{{ route('mood.destroy', $e->id) }}" data-confirm="Hapus catatan perasaan ini?">
            @csrf
            @method('DELETE')
            <button class="btn btn-danger-soft btn-sm" type="submit" aria-label="Hapus catatan"><i class="bi bi-trash"></i></button>
        </form>
    </div>
</div>
