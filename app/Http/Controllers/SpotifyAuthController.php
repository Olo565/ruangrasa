<?php

namespace App\Http\Controllers;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class SpotifyAuthController extends Controller
{
    private const SESSION_KEY = 'spotify.oauth';

    private function redirectUri(): string
    {
        $configured = trim((string) config('services.spotify.redirect_uri'));
        $parts = $configured !== '' ? parse_url($configured) : false;
        $route = route('music.spotify.callback');

        if ($configured !== ''
            && filter_var($configured, FILTER_VALIDATE_URL) !== false
            && is_array($parts)
            && in_array($parts['scheme'] ?? null, ['http', 'https'], true)
            && filled($parts['host'] ?? null)
            && ($parts['path'] ?? null) === parse_url($route, PHP_URL_PATH)
            && ! isset($parts['query'])
            && ! isset($parts['fragment'])) {
            return $configured;
        }

        if ($configured !== '') {
            Log::warning('Spotify OAuth redirect URI is invalid; using the application callback route.');
        }

        return $route;
    }

    public function connect(Request $request)
    {
        $clientId = (string) config('services.spotify.client_id');
        abort_if($clientId === '', 503, 'Spotify belum dikonfigurasi.');

        $verifier = rtrim(strtr(base64_encode(random_bytes(64)), '+/', '-_'), '=');
        $state = Str::random(48);
        $request->session()->put(self::SESSION_KEY, [
            'state' => $state,
            'verifier' => $verifier,
        ]);

        $query = http_build_query([
            'client_id' => $clientId,
            'response_type' => 'code',
            'redirect_uri' => $this->redirectUri(),
            'scope' => 'streaming user-read-email user-read-private user-read-playback-state user-modify-playback-state',
            'state' => $state,
            'code_challenge_method' => 'S256',
            'code_challenge' => rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '='),
        ]);

        return redirect('https://accounts.spotify.com/authorize?'.$query);
    }

    public function callback(Request $request)
    {
        $oauth = $request->session()->pull(self::SESSION_KEY);
        if (! is_array($oauth) || ! is_string($oauth['state'] ?? null)
            || ! hash_equals($oauth['state'], (string) $request->query('state'))
            || ! is_string($oauth['verifier'] ?? null)) {
            return redirect()->route('music.index')->withErrors(['spotify' => 'Koneksi Spotify kedaluwarsa atau tidak valid. Coba hubungkan lagi.']);
        }

        if ($request->filled('error') || ! $request->filled('code')) {
            return redirect()->route('music.index')->withErrors(['spotify' => 'Izin Spotify tidak diberikan. Kamu bisa menghubungkannya kapan saja.']);
        }

        try {
            $response = Http::asForm()->acceptJson()->connectTimeout(6)
                ->timeout((int) config('services.spotify.timeout', 10))
                ->post((string) config('services.spotify.token_url'), [
                    'client_id' => (string) config('services.spotify.client_id'),
                    'grant_type' => 'authorization_code',
                    'code' => (string) $request->query('code'),
                    'redirect_uri' => $this->redirectUri(),
                    'code_verifier' => $oauth['verifier'],
                ]);
        } catch (ConnectionException $e) {
            Log::warning('Spotify OAuth callback connection failed.', ['exception' => $e::class]);

            return redirect()->route('music.index')->withErrors(['spotify' => 'Spotify tidak dapat dihubungi. Coba lagi.']);
        }

        $data = $response->json();
        if (! $response->successful() || ! is_array($data)
            || ! is_string($data['access_token'] ?? null)
            || ! is_string($data['refresh_token'] ?? null)) {
            Log::warning('Spotify OAuth token exchange rejected.', ['http_status' => $response->status()]);

            return redirect()->route('music.index')->withErrors(['spotify' => 'Spotify belum berhasil dihubungkan. Periksa konfigurasi aplikasi Spotify dan coba lagi.']);
        }

        $request->user()->spotifyConnection()->updateOrCreate([], [
            'access_token' => $data['access_token'],
            'refresh_token' => $data['refresh_token'],
            'expires_at' => now()->addSeconds(max(60, (int) ($data['expires_in'] ?? 3600) - 30)),
        ]);

        return redirect()->route('music.index')->with('status', 'Spotify berhasil dihubungkan. Pemutar penuh siap digunakan jika akun Premium dan lagu mendukungnya.');
    }

    public function token(Request $request)
    {
        $connection = $request->user()->spotifyConnection;
        if (! $connection) {
            return response()->json(['error' => 'spotify_not_connected'], 401)->header('Cache-Control', 'no-store');
        }

        $needsRefresh = $request->boolean('refresh') || now()->addSeconds(30)->greaterThanOrEqualTo($connection->expires_at);

        if ($needsRefresh) {
            try {
                $response = Http::asForm()->acceptJson()->connectTimeout(6)
                    ->timeout((int) config('services.spotify.timeout', 10))
                    ->post((string) config('services.spotify.token_url'), [
                        'client_id' => (string) config('services.spotify.client_id'),
                        'grant_type' => 'refresh_token',
                        'refresh_token' => $connection->refresh_token,
                    ]);
            } catch (ConnectionException $e) {
                Log::warning('Spotify token refresh connection failed.', ['exception' => $e::class]);

                return response()->json(['error' => 'spotify_temporarily_unavailable'], 503)->header('Cache-Control', 'no-store');
            }

            $data = $response->json();
            if (! $response->successful() || ! is_array($data) || ! is_string($data['access_token'] ?? null)) {
                Log::warning('Spotify token refresh rejected.', ['http_status' => $response->status()]);

                if (in_array($response->status(), [400, 401], true)) {
                    $connection->delete();

                    return response()->json(['error' => 'spotify_reconnect_required'], 401)->header('Cache-Control', 'no-store');
                }

                return response()->json(['error' => 'spotify_temporarily_unavailable'], 503)->header('Cache-Control', 'no-store');
            }

            $connection->access_token = $data['access_token'];
            if (is_string($data['refresh_token'] ?? null)) {
                $connection->refresh_token = $data['refresh_token'];
            }
            $connection->expires_at = now()->addSeconds(max(60, (int) ($data['expires_in'] ?? 3600) - 30));
            $connection->save();
        }

        return response()->json([
            'access_token' => $connection->access_token,
            'expires_in' => max(0, (int) now()->diffInSeconds($connection->expires_at, false)),
        ])
            ->header('Cache-Control', 'no-store, private')
            ->header('Pragma', 'no-cache');
    }

    public function disconnect(Request $request)
    {
        $request->user()->spotifyConnection()->delete();

        return redirect()->route('music.index')->with('status', 'Koneksi Spotify RuangRasa telah dihapus.');
    }
}
