@php
    $selected = old('mood', $entry?->mood?->value);
    $intensity = old('intensity', $entry?->intensity);
    $compact = $compact ?? false;
    $uid = $compact ? 'q' : 'f';
@endphp
<form method="POST" action="{{ $action }}">
    @csrf
    @if (($method ?? 'POST') !== 'POST')
        @method($method)
    @endif

    <fieldset class="mb-3">
        <legend class="form-label fs-6">Saat ini, hatimu membawa rasa...</legend>
        <div class="mood-grid">
            @foreach (\App\Enums\Mood::cases() as $mood)
                <label class="mood-chip" style="--m: {{ $mood->color() }}; --ms: {{ $mood->soft() }}">
                    <input type="radio" name="mood" value="{{ $mood->value }}" @checked($selected === $mood->value) required>
                    <span><i class="bi {{ $mood->icon() }}"></i>{{ $mood->label() }}</span>
                </label>
            @endforeach
        </div>
        @error('mood')
            <div class="text-danger small mt-1">{{ $message }}</div>
        @enderror
        <p class="small text-muted mt-2 mb-0" id="mood-companion-{{ $uid }}"></p>
    </fieldset>

    <div class="mb-3">
        <div class="form-label">Seberapa kuat? <span class="text-muted fw-normal">(opsional)</span></div>
        <div class="int-row" role="radiogroup" aria-label="Intensitas perasaan">
            <label class="int-opt"><input type="radio" name="intensity" value="" @checked(blank($intensity))><span>Lewati</span></label>
            @foreach (range(1, 5) as $n)
                <label class="int-opt"><input type="radio" name="intensity" value="{{ $n }}" @checked((string) $intensity === (string) $n)><span>{{ $n }}</span></label>
            @endforeach
        </div>
        <div class="form-text">1 = ringan, 5 = sangat kuat.</div>
        @error('intensity')
            <div class="text-danger small mt-1">{{ $message }}</div>
        @enderror
    </div>

    <div class="mb-3">
        <label for="note-{{ $uid }}" class="form-label">Catatan singkat <span class="text-muted fw-normal">(opsional)</span></label>
        <textarea id="note-{{ $uid }}" name="note" rows="{{ $compact ? 2 : 3 }}" maxlength="{{ config('ruangrasa.mood.max_note_length') }}" class="form-control @error('note') is-invalid @enderror" placeholder="Apa yang sedang terjadi?">{{ old('note', $entry?->note) }}</textarea>
        @error('note')
            <div class="invalid-feedback">{{ $message }}</div>
        @enderror
    </div>

    @unless ($compact)
        <div class="mb-3">
            <label for="date-f" class="form-label">Tanggal</label>
            <input id="date-f" type="date" name="entry_date" max="{{ now()->toDateString() }}" value="{{ old('entry_date', $entry?->entry_date?->toDateString() ?? now()->toDateString()) }}" class="form-control @error('entry_date') is-invalid @enderror">
            @error('entry_date')
                <div class="invalid-feedback">{{ $message }}</div>
            @enderror
        </div>
    @endunless

    <button type="submit" class="btn btn-primary">{{ $submit ?? 'Simpan check-in' }}</button>
</form>

<script>
(() => {
    const companion = {
        bahagia: 'Semoga rasa bahagia ini menemukan banyak alasan untuk kembali.',
        sedih: 'Tak apa jika hari ini air mata lebih mudah jatuh.',
        marah: 'Kamu boleh merasa marah. Beri dirimu ruang untuk memahami apa yang terjadi.',
        cemas: 'Satu langkah kecil sudah cukup untuk saat ini.',
        lelah: 'Beristirahat bukan berarti menyerah.',
        tenang: 'Nikmati jeda ini. Kamu pantas merasakan ketenangan.'
    };
    const form = document.currentScript?.previousElementSibling;
    const text = document.getElementById('mood-companion-{{ $uid }}');
    if (!form || !text) return;
    form.querySelectorAll('input[name="mood"]').forEach((radio) => {
        radio.addEventListener('change', () => {
            text.textContent = companion[radio.value] || '';
        });
    });
    const selected = form.querySelector('input[name="mood"]:checked');
    if (selected) text.textContent = companion[selected.value] || '';
})();
</script>
