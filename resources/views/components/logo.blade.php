@props(['size' => 36, 'season' => null])
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="{{ $size }}" height="{{ $size }}" role="img" aria-label="Logo RuangRasa" data-season="{{ $season ?: 'everyday' }}" {{ $attributes }}>
    <rect width="48" height="48" rx="14" fill="#344638"/>
    <path d="M14 36V23a10 10 0 0 1 20 0v13" fill="none" stroke="#F7F4EC" stroke-width="3" stroke-linecap="round"/>
    <circle cx="24" cy="28" r="4.2" fill="#82977A"/>
    @if ($season)
        <g class="rr-logo-seasonal" aria-hidden="true">
            @if (in_array($season, ['ramadan', 'nuzulul', 'hijriah', 'isra', 'maulid', 'adha'], true))
                <path d="M36.1 5.8a6.1 6.1 0 1 0 5.8 9.3a5.1 5.1 0 1 1-5.8-9.3Z" fill="#E8C878" stroke="#344638" stroke-width="1.2"/>
                <circle cx="41.9" cy="6.2" r="1.3" fill="#F7F4EC"/>
            @elseif ($season === 'christmas')
                <path d="M35.1 15.5l3.1-6.9 2.1 4 3.2-2.1-1.4 5.2 3.2 2.5-5.1-.4-3.2 2.4.6-3.4Z" fill="#E8C878" stroke="#344638" stroke-width=".8" stroke-linejoin="round"/>
                <circle cx="41.8" cy="7.2" r="1.2" fill="#F7F4EC"/>
            @elseif ($season === 'imlek')
                <path d="M39.2 6.5v2.2m-4.3 2.7c0-2.1 2-3.8 4.3-3.8s4.3 1.7 4.3 3.8v4.1c0 2.2-1.9 3.8-4.3 3.8s-4.3-1.6-4.3-3.8Z" fill="#BE3941" stroke="#E8C878" stroke-width="1.3"/>
                <path d="M36.3 10.2h5.8M39.2 20.8v2.5" stroke="#E8C878" stroke-width="1.2" stroke-linecap="round"/>
            @elseif ($season === 'fitri')
                <path d="M39 5.5c2.2 2.8 4.7 4.9 4.7 7.5a4.7 4.7 0 1 1-9.4 0c0-2.6 2.5-4.7 4.7-7.5Z" fill="#9BAD59" stroke="#E8C878" stroke-width="1.2"/>
                <path d="M39 9v8m-3-4h6" stroke="#F7F4EC" stroke-width=".8"/>
            @elseif ($season === 'merdeka')
                <path d="M35.2 8.8c3.2-2.7 6.4-2.8 9.6 0v4.2c-3.2-2.8-6.4-2.7-9.6 0Z" fill="#C74445"/>
                <path d="M35.2 13c3.2-2.8 6.4-2.8 9.6 0v4.2c-3.2-2.8-6.4-2.7-9.6 0Z" fill="#FFFDF8"/>
                <path d="M35.2 8.8V18" stroke="#E8C878" stroke-width="1"/>
            @elseif ($season === 'buruh')
                <path d="M39.5 5.5 42 8l3.3-.1.2 3.3 2.1 2.5-2.1 2.6-.2 3.2-3.3-.1-2.5 2.4-2.4-2.4-3.3.1-.2-3.2-2.1-2.6 2.1-2.5.2-3.3 3.3.1Z" fill="#E8C878" stroke="#344638" stroke-width=".9" stroke-linejoin="round"/>
                <circle cx="39.5" cy="13.7" r="3.2" fill="#344638"/><circle cx="39.5" cy="13.7" r="1.2" fill="#F7F4EC"/>
            @elseif ($season === 'pancasila')
                <circle cx="39.5" cy="13" r="7" fill="none" stroke="#E8C878" stroke-width="1.2"/>
                <path d="m39.5 6.7 1.6 4.1 4.4.2-3.4 2.7 1.1 4.2-3.7-2.3-3.7 2.3 1.1-4.2-3.4-2.7 4.4-.2Z" fill="#F7F4EC" stroke="#344638" stroke-width=".7" stroke-linejoin="round"/>
            @elseif ($season === 'batik')
                <g fill="#E8C878" stroke="#344638" stroke-width=".8"><ellipse cx="39.5" cy="9" rx="2.1" ry="4.4"/><ellipse cx="39.5" cy="17" rx="2.1" ry="4.4"/><ellipse cx="35.5" cy="13" rx="4.4" ry="2.1"/><ellipse cx="43.5" cy="13" rx="4.4" ry="2.1"/></g><circle cx="39.5" cy="13" r="1.4" fill="#344638"/>
            @elseif ($season === 'pahlawan')
                <path d="M35 7.5 39.5 10l4.5-2.5v5.2c0 3.5-2 5.6-4.5 7.8-2.5-2.2-4.5-4.3-4.5-7.8Z" fill="#C54449" stroke="#E8C878" stroke-width="1.1"/>
                <path d="m39.5 10 1.2 2.2 2.4.3-1.8 1.7.4 2.5-2.2-1.1-2.2 1.1.4-2.5-1.8-1.7 2.4-.3Z" fill="#F7F4EC"/>
            @elseif ($season === 'deepawali')
                <path d="M34.5 13q5-5 10 0q-2 5-5 5t-5-5Z" fill="#D9783D" stroke="#E8C878" stroke-width="1"/>
                <path d="M39.5 12q-4-5 0-9q4 4 0 9Z" fill="#FFD36F" stroke="#F7F4EC" stroke-width=".8"/>
            @elseif ($season === 'anniversary')
                <path d="M35 11q-5-5 0-7q5 0 4.5 5q-.5-5 4.5-5q5 2 0 7l-4.5 4Z" fill="#E8C878" stroke="#344638" stroke-width=".8"/>
                <path d="M36 16h7v4h-7z" fill="#F7F4EC" stroke="#344638" stroke-width=".8"/><path d="M39.5 16v4" stroke="#82977A" stroke-width=".8"/>
            @elseif (in_array($season, ['guru', 'literasi'], true))
                <path d="M32.8 8.5q3.3-1.4 6.7.5q3.4-1.9 6.7-.5v9q-3.3-1.4-6.7.5q-3.4-1.9-6.7-.5Z" fill="#F7F4EC" stroke="#E8C878" stroke-width="1.1" stroke-linejoin="round"/>
                <path d="M39.5 9v9m-4.3-6.7 2.5.3m-2.5 2.2 2.5.3m4.1-2.8 2.5-.3m-2.5 2.5 2.5-.3" stroke="#82977A" stroke-width=".8" stroke-linecap="round"/>
            @elseif (in_array($season, ['ibu', 'anak'], true))
                <path d="M39.5 6.4c1.2 3.1 5.2 3.5 5.2 6.5a5.2 5.2 0 0 1-10.4 0c0-3 4-3.4 5.2-6.5Z" fill="#D89883" stroke="#E8C878" stroke-width="1.1"/>
                <path d="M39.5 10v7m-3-3.5h6" stroke="#FFFDF8" stroke-width=".9" stroke-linecap="round"/>
            @elseif (in_array($season, ['nyepi', 'waisak', 'paskah', 'earth', 'kartini', 'mental'], true))
                <path d="M39 7c1.5 4.1 5.8 5 5.2 8.5-.7 4.1-7.5 4.6-9.1.8C33.5 12.3 38 10.3 39 7Z" fill="#A9BD8A" stroke="#E8C878" stroke-width="1"/>
                <path d="M39 17c.4-3 1.8-4.4 4.4-5.5" fill="none" stroke="#344638" stroke-width=".8"/>
            @else
                <circle cx="39.5" cy="12.5" r="4" fill="#E8C878" stroke="#344638" stroke-width="1"/>
                <path d="M39.5 6.8v-2m0 15.4v-2m5.7-5.7h2m-15.4 0h2m9.7-4 1.4-1.4m-10.9 10.9-1.4 1.4m10.9 0 1.4 1.4m-10.9-10.9-1.4-1.4" stroke="#E8C878" stroke-width="1.3" stroke-linecap="round"/>
            @endif
        </g>
    @endif
</svg>
