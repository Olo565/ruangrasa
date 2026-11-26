@extends('layouts.app')
@section('title', 'Musik pendamping')
@section('content')
@php
    $params = fn (array $extra = []) => array_filter(
        array_merge(['mood' => $mood?->value, 'sumber' => $source, 'bahasa' => $language], $extra),
        fn ($value) => filled($value)
    );
@endphp
<h1 class="rr-h h2 mb-1">Musik pendamping</h1>
<p class="text-muted mb-3">Spotify tetap menjadi sumber utama. API Spotify di RuangRasa hanya dipakai untuk mencari lagu; pemutaran tetap mengikuti aturan player Spotify. Embed tanpa sesi Spotify yang aktif mungkin hanya memutar preview. Untuk pemutaran penuh di RuangRasa, hubungkan akun Spotify Premium. Jamendo tersedia sebagai alternatif tanpa menautkan akun.</p>

<div class="d-flex flex-wrap align-items-center gap-2 mb-2">
    <span class="small fw-semibold">Sumber:</span>
    @foreach (['spotify' => 'Spotify', 'jamendo' => 'Jamendo · putar langsung'] as $key => $label)
        <a class="btn btn-sm {{ $source === $key ? 'btn-primary' : 'btn-soft' }}" href="{{ route('music.index', $params(['sumber' => $key, 'bahasa' => $key === 'spotify' ? $language : null])) }}">{{ $label }}</a>
    @endforeach
</div>

<span id="spotify-account" data-connected="{{ $spotifyConnected ? '1' : '0' }}" hidden></span>
@if ($source === 'spotify')
    @error('spotify')<div class="rr-alert rr-alert-err mb-3" role="alert">{{ $message }}</div>@enderror
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3" aria-live="polite">
        @if ($spotifyConnected)
            <span class="small text-success"><i class="bi bi-check-circle-fill"></i> Akun Spotify terhubung</span>
            <form method="POST" action="{{ route('music.spotify.disconnect') }}" class="d-inline" data-confirm="Putuskan koneksi Spotify dari RuangRasa?"><input type="hidden" name="_token" value="{{ csrf_token() }}"><input type="hidden" name="_method" value="DELETE"><button type="submit" class="btn btn-sm btn-soft">Putuskan koneksi</button></form>
            <span class="small text-muted">Pemutaran penuh memakai Web Playback SDK (wajib akun Spotify Premium, dukungan DRM browser desktop, dan ketersediaan lagu di wilayah akun).</span>
        @else
            <a class="btn btn-sm btn-soft" href="{{ route('music.spotify.connect') }}"><i class="bi bi-spotify"></i> Hubungkan Spotify Premium</a>
            <span class="small text-muted">Tanpa koneksi akun masing-masing pengguna, Spotify Embed hanya memutar preview (±30 detik) jika browser belum masuk ke sesi Spotify.</span>
        @endif
    </div>
@endif

<form method="GET" action="{{ route('music.index') }}" class="search-bar mb-4" role="search">
    <input type="hidden" name="sumber" value="{{ $source }}">
    <input type="hidden" name="bahasa" value="{{ $language }}">
    <label for="q" class="visually-hidden">Cari lagu atau artis</label>
    <input id="q" type="search" name="q" maxlength="80" value="{{ $query }}" class="form-control" placeholder="Cari judul lagu atau artis..." autocomplete="off">
    <button type="submit" class="btn btn-primary"><i class="bi bi-search"></i><span class="visually-hidden">Cari</span></button>
    <span id="music-search-status" class="visually-hidden" aria-live="polite"></span>
</form>

@if ($source === 'spotify')
    <div class="d-flex flex-wrap align-items-center gap-2 mb-3">
        <span class="small fw-semibold">Bahasa lagu:</span>
        @foreach (['semua' => 'Indonesia dan Inggris', 'id' => 'Indonesia', 'en' => 'Inggris'] as $key => $label)
            <a class="btn btn-sm {{ $language === $key ? 'btn-primary' : 'btn-soft' }}" href="{{ route('music.index', $params(['bahasa' => $key])) }}">{{ $label }}</a>
        @endforeach
    </div>
@endif

<div class="mood-grid mb-4">
    @foreach (\App\Enums\Mood::cases() as $m)
        <a class="mood-link {{ $mood === $m && $query === '' ? 'active' : '' }}" style="--m: {{ $m->color() }}; --ms: {{ $m->soft() }}" href="{{ route('music.index', $params(['mood' => $m->value])) }}"><i class="bi {{ $m->icon() }}"></i>{{ $m->label() }}</a>
    @endforeach
</div>
@if ($mood || $query !== '')
    <div class="mb-4">
        <a class="btn btn-soft btn-sm" href="{{ route('music.index', $params(['q' => $query ?: null, 'acak' => random_int(1, 1000)])) }}"><i class="bi bi-arrow-repeat"></i> Muat rekomendasi lain</a>
    </div>
@endif
@if ($latestMood && ! $mood && $query === '')
    <p class="small text-muted">Check-in terakhirmu: <a href="{{ route('music.index', $params(['mood' => $latestMood->value])) }}">{{ $latestMood->label() }}</a>. Ketuk untuk mencari lagu yang cocok.</p>
@endif

<section class="rr-panel mb-4" aria-labelledby="saved-playlist-heading">
    <h2 id="saved-playlist-heading" class="rr-h h5"><i class="bi bi-music-note-list me-1"></i>Playlist-ku di RuangRasa</h2>
    @if ($savedTracks->isEmpty())
        <p class="small text-muted mb-0">Simpan lagu yang kamu suka dari hasil pencarian. Lagu-lagumu akan muncul di sini.</p>
    @else
        @foreach ($savedTracks as $saved)
            <div class="track">
                @if ($saved->image_url)
                    <img class="track-cover" src="{{ $saved->image_url }}" alt="Sampul {{ $saved->title }}" loading="lazy" referrerpolicy="no-referrer">
                @else
                    <div class="track-cover" aria-hidden="true"></div>
                @endif
                <div>
                    <strong>{{ $saved->title }}</strong>
                    <div class="small text-muted">{{ $saved->artist }}@if ($saved->album), album {{ $saved->album }}@endif · {{ ucfirst($saved->provider) }}</div>
                    @if ($saved->provider === 'spotify')
                        <div class="mt-2">
                            <button type="button" class="btn btn-soft btn-sm" data-spotify-id="{{ $saved->track_id }}" data-title="{{ $saved->title }}" data-artist="{{ $saved->artist }}" data-duration="0"><i class="bi bi-play-fill"></i> Putar di sini</button>
                            <a class="btn btn-sm" href="{{ $saved->source_url }}" target="_blank" rel="noopener noreferrer">Buka di Spotify</a>
                        </div>
                    @else
                        <button type="button" class="btn btn-soft btn-sm mt-2" data-jamendo-play data-track-id="{{ $saved->track_id }}" data-audio="{{ $saved->audio_url }}" data-title="{{ $saved->title }}" data-artist="{{ $saved->artist }}" data-image="{{ $saved->image_url }}" data-from-saved="1"><i class="bi bi-play-fill"></i> Putar</button>
                        <div class="small mt-1">
                            <a href="{{ $saved->source_url }}" target="_blank" rel="noopener noreferrer">Lihat di Jamendo</a>
                            @if ($saved->license_url)
                                <span class="mx-1">/</span><a href="{{ $saved->license_url }}" target="_blank" rel="noopener noreferrer">Lisensi Creative Commons</a>
                            @endif
                        </div>
                    @endif
                    <form method="POST" action="{{ route('music.playlist.destroy', $saved) }}" class="mt-2" data-confirm="Hapus lagu ini dari playlist?" data-preserve-player-navigation><input type="hidden" name="_token" value="{{ csrf_token() }}"><input type="hidden" name="_method" value="DELETE"><button class="btn btn-outline-secondary btn-sm" type="submit"><i class="bi bi-bookmark-x"></i> Hapus dari playlist</button></form>
                </div>
            </div>
        @endforeach
    @endif
</section>

<div id="music-results" aria-live="polite">
@if ($status === 'not_configured')
    @if ($source === 'spotify')
        <div class="rr-alert rr-alert-warn" role="status"><i class="bi bi-info-circle"></i><div><strong>Spotify belum dikonfigurasi.</strong><br>Pemilik aplikasi perlu mengisi <code>SPOTIFY_CLIENT_ID</code> dan <code>SPOTIFY_CLIENT_SECRET</code> di file <code>.env</code> (lihat PANDUAN-INSTALASI.md). Tidak ada daftar lagu contoh yang ditampilkan.</div></div>
    @else
        <div class="rr-alert rr-alert-warn" role="status"><i class="bi bi-info-circle"></i><div><strong>Layanan musik belum dikonfigurasi.</strong><br>Pemilik aplikasi perlu mengisi <code>JAMENDO_CLIENT_ID</code> di file <code>.env</code> (lihat PANDUAN-INSTALASI.md). Tidak ada daftar lagu contoh yang ditampilkan.</div></div>
    @endif
@elseif ($status === 'error')
    <div class="rr-alert rr-alert-err" role="alert"><i class="bi bi-exclamation-triangle"></i><div><strong>Lagu belum bisa dimuat.</strong><br>{{ $error }}@if ($source === 'spotify' && ($jamendoConfigured ?? false))<div class="mt-2"><a class="btn btn-soft btn-sm" href="{{ route('music.index', $params(['sumber' => 'jamendo', 'bahasa' => null])) }}">Coba sumber Jamendo</a></div>@endif</div></div>
@elseif ($status === 'empty')
    <div class="rr-alert rr-alert-warn" role="status"><i class="bi bi-search"></i><div>Tidak ada lagu yang cocok untuk pencarian ini. Coba suasana atau kata kunci lain{{ $source === 'jamendo' ? ', kurangi filter genre, atau matikan "hanya instrumental" di preferensi' : '' }}.</div></div>
@endif

@if ($status === 'ok' && $source === 'spotify')
    <div class="rr-panel mb-4">
        <h2 class="rr-h h5">
            @if ($query !== '')
                Hasil Spotify untuk "{{ $query }}"
            @elseif ($mood)
                Spotify untuk suasana {{ strtolower($mood->label()) }}
            @else
                Hasil Spotify
            @endif
        </h2>
        @if ($query === '')
            <p class="small text-muted">Dicari lewat kata pada judul, artis, atau album, jadi kecocokannya perkiraan. Hasil bisa mencakup lagu yang tidak persis sesuai suasanamu.</p>
        @endif
        @foreach ($tracks as $t)
            <div class="track">
                @if ($t['image'])
                    <img class="track-cover" src="{{ $t['image'] }}" alt="Sampul album {{ $t['album'] ?: $t['name'] }}" loading="lazy" referrerpolicy="no-referrer">
                @else
                    <div class="track-cover" aria-hidden="true"></div>
                @endif
                <div>
                    <strong>{{ $t['name'] }}</strong>
                    @if ($t['explicit'])
                        <span class="explicit-tag" title="Konten eksplisit">E</span>
                    @endif
                    <div class="small text-muted">{{ $t['artist'] }}@if ($t['album']), album {{ $t['album'] }}@endif @if ($t['duration'] > 0)(durasi {{ gmdate('i:s', $t['duration']) }})@endif</div>
                    <div class="mt-2">
                        <button type="button" class="btn btn-soft btn-sm" data-spotify-id="{{ $t['id'] }}" data-title="{{ $t['name'] }}" data-artist="{{ $t['artist'] }}" data-duration="{{ (int) $t['duration'] }}"><i class="bi bi-play-fill"></i> Putar di sini</button>
                        <a class="btn btn-sm" href="{{ $t['url'] }}" target="_blank" rel="noopener noreferrer">Buka di Spotify</a>
                        @if (! isset($savedTrackKeys['spotify|'.$t['id']]))
                            <form method="POST" action="{{ route('music.playlist.store') }}" class="d-inline" data-preserve-player-navigation><input type="hidden" name="_token" value="{{ csrf_token() }}"><input type="hidden" name="provider" value="spotify"><input type="hidden" name="track_id" value="{{ $t['id'] }}"><input type="hidden" name="title" value="{{ $t['name'] }}"><input type="hidden" name="artist" value="{{ $t['artist'] }}"><input type="hidden" name="album" value="{{ $t['album'] }}"><input type="hidden" name="image_url" value="{{ $t['image'] }}"><input type="hidden" name="source_url" value="{{ $t['url'] }}"><button class="btn btn-outline-secondary btn-sm" type="submit"><i class="bi bi-bookmark-plus"></i> Simpan ke Playlist RuangRasa</button></form>
                        @else
                            <span class="small text-success"><i class="bi bi-bookmark-check"></i> Tersimpan</span>
                        @endif
                    </div>
                </div>
            </div>
        @endforeach
        <p class="small text-muted mt-3 mb-0">Akun Spotify Premium yang terhubung memakai Web Playback SDK resmi. Tanpa koneksi, pemutaran memakai Spotify Embed dan mungkin berupa preview, bergantung pada sesi Spotify, browser, dan wilayah. Gunakan Buka Spotify jika pemutaran penuh tidak tersedia. <a href="https://developer.spotify.com/documentation/embeds/tutorials/troubleshooting" target="_blank" rel="noopener noreferrer">Panduan pemecahan masalah Spotify Embed</a>. Playlist hanya menyimpan informasi lagu dan tautan resminya, bukan file musik.</p>
    </div>
@endif

@if ($status === 'ok' && $source === 'jamendo')
    <div class="rr-panel mb-4">
        <h2 class="rr-h h5">{{ $query !== '' ? 'Hasil Jamendo untuk "'.$query.'"' : 'Jamendo untuk suasana '.strtolower($mood->label()) }}</h2>
        @foreach ($tracks as $t)
            <div class="track">
                @if ($t['image'])
                    <img class="track-cover" src="{{ $t['image'] }}" alt="Sampul {{ $t['name'] }}" loading="lazy" referrerpolicy="no-referrer">
                @else
                    <div class="track-cover" aria-hidden="true"></div>
                @endif
                <div>
                    <strong>{{ $t['name'] }}</strong>
                    <div class="small text-muted">{{ $t['artist'] }}@if ($t['album']), album {{ $t['album'] }}@endif @if ($t['duration'] > 0)(durasi {{ gmdate('i:s', $t['duration']) }})@endif</div>
                    <button type="button" class="btn btn-soft btn-sm mt-2" data-jamendo-play data-track-id="{{ $t['id'] }}" data-audio="{{ $t['audio'] }}" data-title="{{ $t['name'] }}" data-artist="{{ $t['artist'] }}" data-image="{{ $t['image'] }}"><i class="bi bi-play-fill"></i> Putar</button>
                    @if (! isset($savedTrackKeys['jamendo|'.$t['id']]))
                        <form method="POST" action="{{ route('music.playlist.store') }}" class="mt-2" data-preserve-player-navigation><input type="hidden" name="_token" value="{{ csrf_token() }}"><input type="hidden" name="provider" value="jamendo"><input type="hidden" name="track_id" value="{{ $t['id'] }}"><input type="hidden" name="title" value="{{ $t['name'] }}"><input type="hidden" name="artist" value="{{ $t['artist'] }}"><input type="hidden" name="album" value="{{ $t['album'] }}"><input type="hidden" name="image_url" value="{{ $t['image'] }}"><input type="hidden" name="audio_url" value="{{ $t['audio'] }}"><input type="hidden" name="source_url" value="{{ $t['share_url'] }}"><input type="hidden" name="license_url" value="{{ $t['license_url'] }}"><button class="btn btn-outline-secondary btn-sm" type="submit"><i class="bi bi-bookmark-plus"></i> Simpan ke Playlist RuangRasa</button></form>
                    @else
                        <span class="small text-success d-inline-block mt-2"><i class="bi bi-bookmark-check"></i> Tersimpan di playlist</span>
                    @endif
                    <div class="small mt-1">
                        <a href="{{ $t['share_url'] }}" target="_blank" rel="noopener noreferrer">Lihat di Jamendo</a>
                        @if ($t['license_url'])
                            <span class="mx-1">/</span><a href="{{ $t['license_url'] }}" target="_blank" rel="noopener noreferrer">Lisensi Creative Commons</a>
                        @endif
                    </div>
                </div>
            </div>
        @endforeach
        <p class="small text-muted mt-3 mb-0">Musik disediakan oleh Jamendo. Hak cipta milik masing-masing artis dan berlisensi sesuai tautan di atas. RuangRasa memutar lewat tautan resmi dan tidak mengunduh atau menyimpan musik.</p>
    </div>
@endif
</div>

<div class="row g-4">
    <div class="col-lg-6">
        <div class="rr-panel h-100">
            <h2 class="rr-h h5">Preferensi musik (Jamendo)</h2>
            <p class="small text-muted">Genre dan pilihan instrumental berlaku untuk sumber Jamendo.</p>
            <form method="POST" action="{{ route('music.preferences') }}" data-preserve-player-navigation>
                @csrf
                @method('PUT')
                @php $selectedGenres = old('genres', $preference?->genres ?? []); @endphp
                <div class="d-flex flex-wrap gap-2 mb-3">
                    @foreach (\App\Models\MusicPreference::GENRES as $key => $label)
                        <div class="form-check form-check-inline m-0">
                            <input class="form-check-input" type="checkbox" name="genres[]" id="g-{{ $key }}" value="{{ $key }}" @checked(in_array($key, (array) $selectedGenres, true))>
                            <label class="form-check-label" for="g-{{ $key }}">{{ $label }}</label>
                        </div>
                    @endforeach
                </div>
                @error('genres')
                    <div class="text-danger small mb-2">{{ $message }}</div>
                @enderror
                <div class="form-check form-switch mb-3">
                    <input class="form-check-input" type="checkbox" role="switch" name="instrumental_only" id="instr" value="1" @checked(old('instrumental_only', $preference?->instrumental_only ?? false))>
                    <label class="form-check-label" for="instr">Hanya instrumental (tanpa vokal)</label>
                </div>
                <button type="submit" class="btn btn-primary btn-sm">Simpan preferensi</button>
            </form>
        </div>
    </div>
    <div class="col-lg-6">
        <div class="rr-panel h-100">
            <h2 class="rr-h h5">Cari sendiri</h2>
            <p class="small text-muted">Tautan resmi ke layanan lain, dibuka di tab baru.</p>
            @php $phrase = $query !== '' ? $query : ($mood?->searchPhrase() ?? 'musik instrumental menenangkan'); @endphp
            <div class="d-flex flex-wrap gap-2">
                <a class="btn btn-soft btn-sm" href="https://open.spotify.com/search/{{ rawurlencode($phrase) }}" target="_blank" rel="noopener noreferrer"><i class="bi bi-spotify"></i> Cari di Spotify</a>
                <a class="btn btn-soft btn-sm" href="https://www.youtube.com/results?search_query={{ rawurlencode($phrase) }}" target="_blank" rel="noopener noreferrer"><i class="bi bi-youtube"></i> Cari di YouTube</a>
                <a class="btn btn-soft btn-sm" href="https://www.jamendo.com/" target="_blank" rel="noopener noreferrer"><i class="bi bi-music-note-list"></i> Jelajahi Jamendo</a>
            </div>
        </div>
    </div>
</div>
@endsection
