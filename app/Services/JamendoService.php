<?php

namespace App\Services;

use App\Enums\Mood;
use App\Exceptions\MusicNotConfiguredException;
use App\Exceptions\MusicServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/**
 * Integrasi Jamendo API v3.0 (endpoint /tracks).
 * - Semua data lagu berasal dari respons API; tidak ada judul/tautan yang dikarang.
 * - Pemutaran memakai URL streaming resmi dari API (tidak mengunduh atau meng-host ulang musik).
 * - Cache hanya singkat (default 10 menit) sesuai ketentuan Jamendo: tidak boleh dirancang untuk menyimpan konten.
 */
class JamendoService
{
    public function isConfigured(): bool
    {
        return filled(config('services.jamendo.client_id'));
    }

    /**
     * @param  array<int, string>  $genres  tag tambahan pilihan pengguna
     * @return array<int, array<string, mixed>>
     *
     * @throws MusicNotConfiguredException
     * @throws MusicServiceException
     */
    public function searchByMood(Mood $mood, array $genres = [], bool $instrumentalOnly = false, int $limit = 30, int $offset = 0): array
    {
        $tags = array_values(array_unique([...$mood->musicTags(), ...array_map('strval', $genres)]));

        $params = [
            'format' => 'json',
            'limit' => max(1, min(50, $limit)),
            'fuzzytags' => implode(' ', $tags),   // OR antar-tag; yang cocok banyak tag diurutkan lebih dulu
            'imagesize' => 200,
            'audioformat' => 'mp31',
            'boost' => 'popularity_month',
            'groupby' => 'artist_id',
        ];

        if ($offset > 0) {
            $params['offset'] = $offset;
        }

        if ($instrumentalOnly) {
            $params['vocalinstrumental'] = 'instrumental';
        }

        return $this->fetch($params);
    }

    /**
     * Pencarian bebas teks lagu Jamendo berdasarkan judul lagu atau nama artis.
     *
     * @return array<int, array<string, mixed>>
     *
     * @throws MusicNotConfiguredException
     * @throws MusicServiceException
     */
    public function searchText(string $query, int $limit = 30, int $offset = 0): array
    {
        $params = [
            'format' => 'json',
            'limit' => max(1, min(50, $limit)),
            'namesearch' => $query,
            'imagesize' => 200,
            'audioformat' => 'mp31',
            'boost' => 'popularity_month',
            'groupby' => 'artist_id',
        ];

        if ($offset > 0) {
            $params['offset'] = $offset;
        }

        return $this->fetch($params);
    }

    /**
     * Ambil metadata dan URL audio terbaru untuk satu ID lagu Jamendo agar tidak memakai URL kedaluwarsa.
     *
     * @return array<string, mixed>|null
     *
     * @throws MusicNotConfiguredException
     * @throws MusicServiceException
     */
    public function findTrack(string $trackId): ?array
    {
        if (! $this->isConfigured()) {
            throw new MusicNotConfiguredException('JAMENDO_CLIENT_ID belum diisi.');
        }

        $tracks = $this->request([
            'format' => 'json',
            'id' => $trackId,
            'imagesize' => 200,
            'audioformat' => 'mp31',
        ]);

        if ($tracks === []) {
            $tracks = $this->request([
                'format' => 'json',
                'id' => $trackId,
                'audioformat' => 'mp31',
            ]);
        }

        return $tracks[0] ?? null;
    }

    private function fetch(array $params): array
    {
        if (! $this->isConfigured()) {
            throw new MusicNotConfiguredException('JAMENDO_CLIENT_ID belum diisi.');
        }

        $cacheKey = 'jamendo:tracks:'.md5((string) json_encode($params));
        $cached = Cache::get($cacheKey);
        if (is_array($cached)) {
            return $cached;
        }

        $tracks = $this->request($params);

        // Jamendo API terkadang mengembalikan hasil kosong bila kombinasi boost/groupby terlalu sempit.
        if ($tracks === [] && (isset($params['boost']) || isset($params['groupby']))) {
            $fallbackParams = $params;
            unset($fallbackParams['boost'], $fallbackParams['groupby']);
            $tracks = $this->request($fallbackParams);
        }

        $ttl = (int) config('services.jamendo.cache_seconds', 600);
        if ($ttl > 0 && $tracks !== []) {
            Cache::put($cacheKey, $tracks, $ttl);
        }

        return $tracks;
    }

    private function request(array $params): array
    {
        $url = rtrim((string) config('services.jamendo.base_url'), '/').'/tracks/';

        try {
            $response = Http::acceptJson()
                ->connectTimeout(6)
                ->timeout((int) config('services.jamendo.timeout', 10))
                ->get($url, ['client_id' => (string) config('services.jamendo.client_id')] + $params);
        } catch (ConnectionException $e) {
            Log::warning('Jamendo: gagal terhubung.', ['detail' => Str::limit($e->getMessage(), 200)]);

            throw new MusicServiceException('Tidak dapat terhubung ke layanan musik. Coba lagi nanti.', 'network', $e);
        }

        if (! $response->successful()) {
            Log::warning('Jamendo: respons gagal.', ['http_status' => $response->status()]);

            throw new MusicServiceException('Layanan musik sedang bermasalah (kode '.$response->status().'). Coba lagi nanti.', 'server');
        }

        $data = $response->json();

        if (! is_array($data) || ! isset($data['headers']) || ! is_array($data['headers'])) {
            throw new MusicServiceException('Respons dari layanan musik tidak valid.', 'invalid_response');
        }

        if (($data['headers']['status'] ?? null) !== 'success' || (int) ($data['headers']['code'] ?? -1) !== 0) {
            Log::warning('Jamendo: permintaan ditolak.', ['code' => $data['headers']['code'] ?? null]);

            throw new MusicServiceException('Layanan musik menolak permintaan. Pemilik aplikasi perlu memeriksa JAMENDO_CLIENT_ID.', 'rejected');
        }

        if (! isset($data['results']) || ! is_array($data['results'])) {
            throw new MusicServiceException('Respons dari layanan musik tidak valid.', 'invalid_response');
        }

        return $this->normalize($data['results']);
    }

    /** Hanya meloloskan lagu dengan data lengkap dan tautan https yang valid. */
    private function normalize(array $results): array
    {
        $tracks = [];

        foreach ($results as $row) {
            if (! is_array($row)) {
                continue;
            }

            $id = (string) ($row['id'] ?? '');
            $name = trim((string) ($row['name'] ?? ''));
            $artist = trim((string) ($row['artist_name'] ?? ''));
            $audio = (string) ($row['audio'] ?? '');
            $share = (string) ($row['shareurl'] ?? '');
            $image = (string) ($row['image'] ?? $row['album_image'] ?? '');
            $license = (string) ($row['license_ccurl'] ?? '');

            if ($id === '' || $name === '' || $artist === '' || ! $this->isHttps($audio) || ! $this->isHttps($share)) {
                continue;
            }

            $tracks[] = [
                'id' => $id,
                'name' => $name,
                'artist' => $artist,
                'album' => trim((string) ($row['album_name'] ?? '')),
                'duration' => (int) ($row['duration'] ?? 0),
                'image' => $this->isHttps($image) ? $image : null,
                'audio' => $audio,
                'share_url' => $share,
                'license_url' => preg_match('#^https?://#i', $license) === 1 ? $license : null,
            ];
        }

        return $tracks;
    }

    private function isHttps(string $url): bool
    {
        return preg_match('#^https://[^\s"\'<>]+$#i', $url) === 1;
    }
}
