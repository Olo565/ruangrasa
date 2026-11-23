<?php

namespace App\Services;

use App\Enums\Mood;
use App\Exceptions\MusicNotConfiguredException;
use App\Exceptions\MusicServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Integrasi Spotify Web API untuk PENCARIAN lagu (alur Client Credentials, tanpa login pengguna).
 * - Service ini hanya mencari metadata; pemutaran ditangani Web Playback SDK atau Spotify Embed di browser.
 * - Lagu tidak diunduh atau di-host ulang. Cache hanya singkat (default 10 menit).
 * - Batas Spotify (Feb 2026): maksimal 10 hasil per permintaan pencarian.
 */
class SpotifyService
{
    private const TOKEN_CACHE_KEY = 'spotify:client-credentials-token';

    public function isConfigured(): bool
    {
        return filled(config('services.spotify.client_id')) && filled(config('services.spotify.client_secret'));
    }

    /**
     * @param  string  $language  semua|id|en
     * @return array<int, array<string, mixed>>
     *
     * @throws MusicNotConfiguredException
     * @throws MusicServiceException
     */
    public function searchByMood(Mood $mood, string $language = 'semua', int $offset = 0): array
    {
        $id = $mood->spotifyKeywords('id');
        $en = $mood->spotifyKeywords('en');

        $keywords = match ($language) {
            'id' => [$id[0], $id[1]],
            'en' => [$en[0], $en[1]],
            default => [$id[0], $en[0]],
        };

        $batches = [];
        foreach ($keywords as $keyword) {
            $batches[] = $this->search($keyword, 15, $offset);
        }

        return $this->interleave($batches, 30);
    }

    /** Pencarian bebas oleh pengguna (judul lagu atau artis, bahasa apa pun). */
    public function searchText(string $query, int $limit = 30, int $offset = 0): array
    {
        return $this->search($query, $limit, $offset);
    }

    public function search(string $query, int $limit = 30, int $offset = 0): array
    {
        if (! $this->isConfigured()) {
            throw new MusicNotConfiguredException('SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET belum diisi.');
        }

        $limit = max(1, min(100, $limit));
        $market = strtoupper((string) config('services.spotify.market', 'ID'));

        $cacheKey = 'spotify:search:'.md5($market.'|'.$limit.'|'.$offset.'|'.mb_strtolower($query));
        $cached = Cache::get($cacheKey);
        if (is_array($cached)) {
            return $cached;
        }

        $tracks = [];
        // Spotify limits each search request to 10 tracks; fetch successive pages for a longer list.
        for ($fetched = 0; $fetched < $limit; $fetched += 10) {
            $pageLimit = min(10, $limit - $fetched);
            $page = $this->normalize($this->fetchSearch($query, $pageLimit, $market, $offset + $fetched));
            $tracks = [...$tracks, ...$page];
            if (count($page) < $pageLimit) {
                break;
            }
        }

        $ttl = (int) config('services.spotify.cache_seconds', 600);
        if ($ttl > 0 && $tracks !== []) {
            Cache::put($cacheKey, $tracks, $ttl);
        }

        return $tracks;
    }

    private function fetchSearch(string $query, int $limit, string $market, int $offset = 0, bool $retry = true): array
    {
        $limit = max(1, min(10, $limit));
        $token = $this->token();

        $params = [
            'q' => $query,
            'type' => 'track',
            'market' => $market,
            'limit' => $limit,
        ];
        if ($offset > 0) {
            $params['offset'] = $offset;
        }

        try {
            $response = Http::withToken($token)
                ->acceptJson()
                ->connectTimeout(6)
                ->timeout((int) config('services.spotify.timeout', 10))
                ->get(rtrim((string) config('services.spotify.base_url'), '/').'/search', $params);
        } catch (ConnectionException $e) {
            Log::warning('Spotify: gagal terhubung.', ['detail' => Str::limit($e->getMessage(), 200)]);

            throw new MusicServiceException('Tidak dapat terhubung ke Spotify. Coba lagi nanti.', 'network', $e);
        }

        if ($response->status() === 401 && $retry) {
            Cache::forget(self::TOKEN_CACHE_KEY); // token kedaluwarsa: ambil baru, coba sekali lagi

            return $this->fetchSearch($query, $limit, $market, $offset, false);
        }

        if (! $response->successful()) {
            throw $this->httpError($response);
        }

        $items = $response->json('tracks.items');

        if (! is_array($items)) {
            throw new MusicServiceException('Respons dari Spotify tidak valid.', 'invalid_response');
        }

        return $items;
    }

    private function token(): string
    {
        $cached = Cache::get(self::TOKEN_CACHE_KEY);
        if (is_string($cached) && $cached !== '') {
            return $cached;
        }

        try {
            $response = Http::asForm()
                ->withBasicAuth((string) config('services.spotify.client_id'), (string) config('services.spotify.client_secret'))
                ->acceptJson()
                ->connectTimeout(6)
                ->timeout((int) config('services.spotify.timeout', 10))
                ->post((string) config('services.spotify.token_url'), ['grant_type' => 'client_credentials']);
        } catch (ConnectionException $e) {
            Log::warning('Spotify: gagal terhubung saat meminta token.', ['detail' => Str::limit($e->getMessage(), 200)]);

            throw new MusicServiceException('Tidak dapat terhubung ke Spotify. Coba lagi nanti.', 'network', $e);
        }

        if (! $response->successful()) {
            Log::warning('Spotify: token ditolak.', ['http_status' => $response->status(), 'error' => $response->json('error')]);

            if (in_array($response->status(), [400, 401], true)) {
                throw new MusicServiceException('Spotify menolak Client ID/Secret. Pemilik aplikasi perlu memeriksa SPOTIFY_CLIENT_ID dan SPOTIFY_CLIENT_SECRET.', 'auth');
            }

            throw new MusicServiceException('Spotify sedang bermasalah (kode '.$response->status().'). Coba lagi nanti.', 'server');
        }

        $token = $response->json('access_token');
        if (! is_string($token) || $token === '') {
            throw new MusicServiceException('Respons dari Spotify tidak valid.', 'invalid_response');
        }

        $ttl = max(60, (int) $response->json('expires_in', 3600) - 60);
        Cache::put(self::TOKEN_CACHE_KEY, $token, $ttl);

        return $token;
    }

    private function httpError(Response $response): MusicServiceException
    {
        $status = $response->status();
        Log::warning('Spotify: respons gagal.', ['http_status' => $status]);

        return match (true) {
            $status === 401 => new MusicServiceException('Spotify menolak akses. Pemilik aplikasi perlu memeriksa Client ID/Secret.', 'auth'),
            $status === 403 => new MusicServiceException('Spotify menolak akses pencarian. Pada mode pengembangan, pemilik akun developer harus berlangganan Spotify Premium dan sebagian endpoint dibatasi. Pemilik aplikasi perlu memeriksanya.', 'forbidden'),
            $status === 429 => new MusicServiceException('Batas penggunaan Spotify sedang tercapai. Coba lagi beberapa saat lagi.', 'quota'),
            $status >= 500 => new MusicServiceException('Spotify sedang bermasalah (kode '.$status.'). Coba lagi nanti.', 'server'),
            default => new MusicServiceException('Spotify menolak permintaan (kode '.$status.').', 'bad_request'),
        };
    }

    /** Hanya meloloskan lagu dengan ID Spotify valid (22 karakter alfanumerik) dan tautan https. */
    private function normalize(array $items): array
    {
        $tracks = [];

        foreach ($items as $row) {
            if (! is_array($row)) {
                continue;
            }

            $id = (string) ($row['id'] ?? '');
            $name = trim((string) ($row['name'] ?? ''));

            if (preg_match('/^[A-Za-z0-9]{22}$/', $id) !== 1 || $name === '' || ($row['is_playable'] ?? true) === false) {
                continue;
            }

            $artists = [];
            if (is_array($row['artists'] ?? null)) {
                foreach ($row['artists'] as $artist) {
                    if (is_array($artist) && is_string($artist['name'] ?? null) && $artist['name'] !== '') {
                        $artists[] = $artist['name'];
                    }
                }
            }
            if ($artists === []) {
                continue;
            }

            $images = is_array($row['album']['images'] ?? null) ? $row['album']['images'] : [];
            $image = (string) ($images[1]['url'] ?? $images[0]['url'] ?? '');
            $url = (string) ($row['external_urls']['spotify'] ?? '');

            $tracks[] = [
                'id' => $id,
                'name' => $name,
                'artist' => implode(', ', $artists),
                'album' => trim((string) ($row['album']['name'] ?? '')),
                'image' => preg_match('#^https://[^\s"\'<>]+$#i', $image) === 1 ? $image : null,
                'url' => preg_match('#^https://open\.spotify\.com/[^\s"\'<>]+$#i', $url) === 1 ? $url : 'https://open.spotify.com/track/'.$id,
                'duration' => (int) round(((int) ($row['duration_ms'] ?? 0)) / 1000),
                'explicit' => (bool) ($row['explicit'] ?? false),
            ];
        }

        return $tracks;
    }

    /** Gabungkan beberapa daftar secara bergantian tanpa duplikat. */
    private function interleave(array $batches, int $limit): array
    {
        $result = [];
        $seen = [];
        $max = max(array_map('count', $batches) ?: [0]);

        for ($i = 0; $i < $max; $i++) {
            foreach ($batches as $batch) {
                if (isset($batch[$i]) && ! isset($seen[$batch[$i]['id']])) {
                    $seen[$batch[$i]['id']] = true;
                    $result[] = $batch[$i];
                }
            }
        }

        return array_slice($result, 0, $limit);
    }
}
