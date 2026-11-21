<?php

namespace App\Http\Controllers;

use App\Services\SpotifyPlaybackService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Throwable;

class SpotifyOAuthController extends Controller
{
    public function connect(Request $request, SpotifyPlaybackService $spotify): RedirectResponse
    {
        abort_unless($spotify->isConfigured(), 503, 'Spotify belum dikonfigurasi.');

        $verifier = rtrim(strtr(base64_encode(random_bytes(64)), '+/', '-_'), '=');
        $challenge = rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
        $state = Str::random(48);
        $request->session()->put('spotify_oauth', ['verifier' => $verifier, 'state' => $state]);
        $musicParams = array_filter($request->only(['mood', 'q', 'bahasa', 'acak']), fn ($value) => filled($value));
        $request->session()->put('spotify_oauth_return', route('music.index', ['sumber' => 'spotify', ...$musicParams]));

        return redirect()->away($spotify->authorizationUrl($state, $challenge));
    }

    public function callback(Request $request, SpotifyPlaybackService $spotify): RedirectResponse
    {
        $pending = $request->session()->pull('spotify_oauth');
        if (! is_array($pending) || ! is_string($pending['state'] ?? null)
            || ! hash_equals($pending['state'], (string) $request->query('state', ''))
            || ! is_string($request->query('code'))) {
            return redirect()->to($request->session()->pull('spotify_oauth_return', route('music.index', ['sumber' => 'spotify'])))->withErrors(['spotify' => 'Izin Spotify tidak berhasil diverifikasi. Coba hubungkan lagi.']);
        }

        try {
            $tokens = $spotify->exchangeCode((string) $request->query('code'), $pending['verifier']);
        } catch (Throwable $e) {
            report($e);
            return redirect()->to($request->session()->pull('spotify_oauth_return', route('music.index', ['sumber' => 'spotify'])))->withErrors(['spotify' => 'Spotify belum berhasil dihubungkan. Periksa Redirect URI aplikasi Spotify lalu coba lagi.']);
        }

        if (! str_contains(' '.($tokens['scope'] ?? '').' ', ' streaming ')) {
            return redirect()->to($request->session()->pull('spotify_oauth_return', route('music.index', ['sumber' => 'spotify'])))->withErrors(['spotify' => 'Izin streaming belum diberikan. Hubungkan Spotify lagi dan setujui izin pemutaran.']);
        }

        $request->user()->forceFill([
            'spotify_access_token' => $tokens['access_token'],
            'spotify_refresh_token' => $tokens['refresh_token'],
            'spotify_scopes' => $tokens['scope'] ?? '',
            'spotify_token_expires_at' => now()->addSeconds(max(60, (int) $tokens['expires_in'] - 30)),
        ])->save();

        return redirect()->to($request->session()->pull('spotify_oauth_return', route('music.index', ['sumber' => 'spotify'])))->with('status', 'Spotify berhasil dihubungkan. Putar lagu penuh dari pemutar RuangRasa.');
    }

    public function token(Request $request, SpotifyPlaybackService $spotify): JsonResponse
    {
        $accessToken = $spotify->accessToken($request->user());
        if (! $accessToken) {
            return response()->json(['error' => 'Spotify perlu dihubungkan ulang.'], 401);
        }

        return response()->json(['access_token' => $accessToken])->header('Cache-Control', 'no-store, private');
    }

    public function disconnect(Request $request): RedirectResponse
    {
        $request->user()->forceFill([
            'spotify_access_token' => null,
            'spotify_refresh_token' => null,
            'spotify_scopes' => null,
            'spotify_token_expires_at' => null,
        ])->save();

        return redirect()->route('music.index', ['sumber' => 'spotify'])->with('status', 'Akun Spotify diputus dari RuangRasa.');
    }
}
