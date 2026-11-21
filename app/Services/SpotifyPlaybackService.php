<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class SpotifyPlaybackService
{
    public function isConfigured(): bool
    {
        return filled(config('services.spotify.client_id')) && filled(config('services.spotify.redirect_uri'));
    }

    public function authorizationUrl(string $state, string $challenge): string
    {
        return 'https://accounts.spotify.com/authorize?'.http_build_query([
            'client_id' => config('services.spotify.client_id'),
            'response_type' => 'code',
            'redirect_uri' => config('services.spotify.redirect_uri'),
            'scope' => 'streaming user-modify-playback-state',
            'state' => $state,
            'code_challenge_method' => 'S256',
            'code_challenge' => $challenge,
        ], '', '&', PHP_QUERY_RFC3986);
    }

    public function exchangeCode(string $code, string $verifier): array
    {
        $response = Http::asForm()->acceptJson()->connectTimeout(6)->timeout(15)
            ->post((string) config('services.spotify.token_url'), [
                'client_id' => (string) config('services.spotify.client_id'),
                'grant_type' => 'authorization_code',
                'code' => $code,
                'redirect_uri' => (string) config('services.spotify.redirect_uri'),
                'code_verifier' => $verifier,
            ]);

        if (! $response->successful() || ! is_string($response->json('access_token')) || ! is_string($response->json('refresh_token'))) {
            throw new RuntimeException('Spotify tidak menerima proses izin. Periksa Redirect URI pada Spotify Developer Dashboard.');
        }

        return $response->json();
    }

    public function accessToken(User $user): ?string
    {
        if (! filled($user->spotify_refresh_token)) {
            return null;
        }

        if (filled($user->spotify_access_token) && $user->spotify_token_expires_at?->isFuture()) {
            return $user->spotify_access_token;
        }

        try {
            $response = Http::asForm()->acceptJson()->connectTimeout(6)->timeout(15)
                ->post((string) config('services.spotify.token_url'), [
                    'client_id' => (string) config('services.spotify.client_id'),
                    'grant_type' => 'refresh_token',
                    'refresh_token' => $user->spotify_refresh_token,
                ]);
        } catch (\Throwable $exception) {
            report($exception);

            return null;
        }

        $accessToken = $response->json('access_token');
        if (! $response->successful() || ! is_string($accessToken) || $accessToken === '') {
            return null;
        }

        $user->spotify_access_token = $accessToken;
        if (is_string($response->json('refresh_token'))) {
            $user->spotify_refresh_token = $response->json('refresh_token');
        }
        $user->spotify_token_expires_at = now()->addSeconds(max(60, (int) $response->json('expires_in', 3600) - 30));
        $user->save();

        return $accessToken;
    }
}
