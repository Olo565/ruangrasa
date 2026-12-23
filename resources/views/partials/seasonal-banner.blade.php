<aside class="rr-seasonal rr-seasonal-{{ $event['theme'] }} rr-seasonal-phase-{{ $event['phase'] }}" aria-labelledby="rr-seasonal-title">
    <span class="rr-seasonal-mark" aria-hidden="true">
        @switch($event['theme'])
            @case('christmas')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M12 36 25 9l11 27M17 26h14M15 31h18"/><path d="m25 7 1 3 3 1-3 1-1 3-1-3-3-1 3-1z" class="rr-seasonal-star"/></svg>
                @break
            @case('eid')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M30 8a16 16 0 1 0 10 26A14 14 0 0 1 30 8Z"/><path d="m12 33 7-7 7 7-7 8zM19 26v15M12 33h14"/></svg>
                @break
            @case('eid-adha')
                <svg viewBox="0 0 48 48" focusable="false"><path d="m24 7 13 13-13 21L11 20 24 7Z"/><path d="M11 20h26M24 7v34M15 26h18"/></svg>
                @break
            @case('independence')
                <svg viewBox="0 0 48 48" focusable="false"><path class="rr-seasonal-ribbon" d="M8 13h32v11H8z"/><path d="M9 27h30v10H9z"/><path d="M16 13v24M32 13v24"/></svg>
                @break
            @case('batik')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 6 40 24 24 42 8 24 24 6Z"/><path d="m24 13 10 11-10 11-10-11 10-11ZM8 24h32M24 6v36"/></svg>
                @break
            @case('new-year')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 5v9M24 34v9M5 24h9M34 24h9M10 10l7 7M31 31l7 7M38 10l-7 7M17 31l-7 7"/><circle cx="24" cy="24" r="7"/></svg>
                @break
            @case('ramadan')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M29 8a16 16 0 1 0 11 27A14 14 0 0 1 29 8Z"/><path d="M17 19v9M13 24h8M29 17v6M26 20h6"/></svg>
                @break
            @case('technology')
                <svg viewBox="0 0 48 48" focusable="false"><rect x="11" y="11" width="26" height="26" rx="4"/><path d="M17 18h14v12H17zM8 17h3m-3 7h3m-3 7h3m26-14h3m-3 7h3m-3 7h3M18 8v3m6-3v3m6-3v3m-12 26v3m6-3v3m6-3v3"/></svg>
                @break
            @case('science')
                <svg viewBox="0 0 48 48" focusable="false"><circle cx="24" cy="24" r="4"/><ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(45 24 24)"/><ellipse cx="24" cy="24" rx="18" ry="8" transform="rotate(-45 24 24)"/><circle cx="37" cy="13" r="2"/></svg>
                @break
            @case('book')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 15c-5-5-11-5-17-3v22c6-2 12-2 17 3m0-22c5-5 11-5 17-3v22c-6-2-12-2-17 3m0-22v22"/><path d="M11 18c3-1 6-1 9 1m17-1c-3-1-6-1-9 1"/></svg>
                @break
            @case('forest')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 40V14m0 17c-11 0-15-8-14-16 9 0 15 5 14 16Zm0-7c10 0 15-7 14-15-9 0-15 5-14 15Z"/><path d="M13 38h22"/></svg>
                @break
            @case('care')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M7 25h9l4-10 7 19 5-12 3 3h6"/><path d="M24 8v5m-2.5-2.5h5"/></svg>
                @break
            @case('social')
                <svg viewBox="0 0 48 48" focusable="false"><circle cx="15" cy="17" r="5"/><circle cx="33" cy="17" r="5"/><path d="M5 36c1-7 5-10 10-10s9 3 10 10m0 0c1-7 5-10 10-10s9 3 10 10"/><path d="m19 12 5-4 5 4"/></svg>
                @break
            @case('global')
                <svg viewBox="0 0 48 48" focusable="false"><circle cx="24" cy="24" r="18"/><path d="M6 24h36M24 6c6 5 8 11 8 18s-2 13-8 18c-6-5-8-11-8-18s2-13 8-18Z"/><path d="M10 14h28M10 34h28"/></svg>
                @break
            @case('profession')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M8 17h32v23H8zM17 17v-5h14v5m-23 9h32m-20-3v8h8v-8"/></svg>
                @break
            @case('culture')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M10 34c8 4 20 4 28 0M13 29l-3-12 7 4 7-12 7 12 7-4-3 12"/><circle cx="24" cy="27" r="4"/></svg>
                @break
            @case('mindful')
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 39V21M24 28C10 28 9 16 10 10c12 0 18 6 14 18ZM24 33c14 0 15-12 14-18-12 0-18 6-14 18Z"/></svg>
                @break
            @default
                <svg viewBox="0 0 48 48" focusable="false"><path d="M24 7 39 24 24 41 9 24 24 7Z"/><circle cx="24" cy="24" r="4"/></svg>
        @endswitch
    </span>
    <div class="rr-seasonal-copy">
        <span class="rr-seasonal-kicker">{{ $event['phase'] === 'upcoming' ? (app()->isLocale('en') ? 'A moment ahead' : 'Menyambut hari istimewa') : ($event['phase'] === 'after' ? (app()->isLocale('en') ? 'A moment to carry forward' : 'Membawa makna setelahnya') : (app()->isLocale('en') ? 'Today, together' : 'Hari ini, bersama')) }}</span>
        <h2 id="rr-seasonal-title">{{ $event['title'] }}</h2>
        <p>{{ $event['message'] }}</p>
        @if ($also)
            <span class="rr-seasonal-also">{{ app()->isLocale('en') ? 'Also observed:' : 'Bersamaan dengan:' }} {{ collect($also)->pluck('title')->join('  /  ') }}</span>
        @endif
    </div>
    <time class="rr-seasonal-date" datetime="{{ $event['main_date'] }}">{{ \Illuminate\Support\Carbon::parse($event['main_date'])->locale(app()->getLocale())->translatedFormat('d M Y') }}</time>
</aside>
