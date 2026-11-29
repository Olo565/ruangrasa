<?php

namespace App\Http\Controllers;

use App\Enums\Mood;
use App\Exceptions\MusicServiceException;
use App\Models\MusicPreference;
use App\Models\SavedMusicTrack;
use App\Services\JamendoService;
use App\Services\SpotifyService;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MusicController extends Controller
{
    public function __construct(private JamendoService $jamendo, private SpotifyService $spotify)
    {
    }

    public function index(Request $request)
    {
        $validated = $request->validate([
            'mood' => ['nullable', Rule::enum(Mood::class)],
            'sumber' => ['nullable', Rule::in(['spotify', 'jamendo'])],
            'bahasa' => ['nullable', Rule::in(['semua', 'id', 'en'])],
            'q' => ['nullable', 'string', 'max:80'],
            'acak' => ['nullable', 'integer', 'min:0', 'max:1000'],
        ]);

        $mood = isset($validated['mood']) ? Mood::from($validated['mood']) : null;
        $language = $validated['bahasa'] ?? 'semua';
        $source = $validated['sumber'] ?? ($this->spotify->isConfigured() || ! $this->jamendo->isConfigured() ? 'spotify' : 'jamendo');
        $query = trim((string) ($validated['q'] ?? ''));
        $refreshSeed = (int) ($validated['acak'] ?? 0);
        $offset = $refreshSeed > 0 ? (($refreshSeed % 6) * 15) : 0;

        $preference = $request->user()->musicPreference;
        $configured = $source === 'spotify' ? $this->spotify->isConfigured() : $this->jamendo->isConfigured();

        $status = 'idle';
        $tracks = [];
        $error = null;

        if (! $configured) {
            $status = 'not_configured';
        } elseif ($query !== '' || $mood) {
            try {
                if ($source === 'spotify') {
                    $tracks = $query !== ''
                        ? $this->spotify->searchText($query, 30, $offset)
                        : $this->spotify->searchByMood($mood, $language, $offset);
                } else {
                    $tracks = $query !== ''
                        ? $this->jamendo->searchText($query, 30, $offset)
                        : $this->jamendo->searchByMood(
                            $mood,
                            $preference?->genres ?? [],
                            (bool) ($preference?->instrumental_only ?? false),
                            30,
                            $offset
                        );
                }
                $status = $tracks === [] ? 'empty' : 'ok';
            } catch (MusicServiceException $e) {
                $status = 'error';
                $error = $e->getMessage();
            }
        }

        if ($request->wantsJson()) {
            return response()->json([
                'status' => $status,
                'tracks' => $tracks,
                'source' => $source,
                'offset' => $offset,
                'error' => $error,
            ]);
        }

        return view('music.index', [
            'mood' => $mood,
            'source' => $source,
            'language' => $language,
            'query' => $query,
            'refreshSeed' => $refreshSeed,
            'status' => $status,
            'tracks' => $tracks,
            'error' => $error,
            'preference' => $preference,
            'savedTracks' => $request->user()->savedMusicTracks()->latest()->get(),
            'savedTrackKeys' => $request->user()->savedMusicTracks()
                ->get(['provider', 'track_id'])
                ->mapWithKeys(fn (SavedMusicTrack $track) => [$track->provider.'|'.$track->track_id => true])
                ->all(),
            'spotifyConnected' => $request->user()->spotifyConnection()->exists(),
            'jamendoConfigured' => $this->jamendo->isConfigured(),
            'latestMood' => $request->user()->moodEntries()->newestFirst()->first()?->mood,
        ]);
    }

    public function jamendoTrack(string $trackId)
    {
        if (preg_match('/^[A-Za-z0-9_-]{1,64}$/', $trackId) !== 1) {
            return response()->json(['error' => 'ID lagu tidak valid.'], 422);
        }

        if (! $this->jamendo->isConfigured()) {
            return response()->json(['error' => 'Layanan Jamendo belum dikonfigurasi.'], 503);
        }

        try {
            $track = $this->jamendo->findTrack($trackId);
        } catch (MusicServiceException $e) {
            return response()->json(['error' => $e->getMessage()], 503);
        }

        if (! $track) {
            return response()->json(['error' => 'Lagu Jamendo tidak ditemukan atau sudah tidak tersedia.'], 404);
        }

        return response()->json(['track' => $track])
            ->header('Cache-Control', 'no-store, private')
            ->header('Pragma', 'no-cache');
    }

    public function saveTrack(Request $request)
    {
        $data = $request->validate([
            'provider' => ['required', Rule::in(['spotify', 'jamendo'])],
            'track_id' => ['required', 'string', 'max:100', 'regex:/^[A-Za-z0-9_-]+$/'],
            'title' => ['required', 'string', 'max:180'],
            'artist' => ['required', 'string', 'max:180'],
            'album' => ['nullable', 'string', 'max:180'],
            'image_url' => ['nullable', 'url', 'max:2000', 'regex:/^https:\/\//i'],
            'audio_url' => ['nullable', 'url', 'max:2000', 'regex:/^https:\/\//i'],
            'source_url' => ['required', 'url', 'max:2000', 'regex:/^https:\/\//i'],
            'license_url' => ['nullable', 'url', 'max:2000', 'regex:/^https:\/\//i'],
        ]);

        if ($data['provider'] === 'spotify') {
            if (preg_match('/^[A-Za-z0-9]{22}$/', $data['track_id']) !== 1
                || ! $this->hasAllowedHost($data['source_url'], ['open.spotify.com'])
                || preg_match('#^/track/'.preg_quote($data['track_id'], '#').'/?$#', (string) parse_url($data['source_url'], PHP_URL_PATH)) !== 1) {
                return back()->withErrors(['track_id' => 'Data lagu Spotify tidak valid.']);
            }
            $data['audio_url'] = null;
            $data['license_url'] = null;
        } else {
            if (! $this->hasJamendoHost($data['source_url'])
                || ! $this->hasJamendoHost((string) ($data['audio_url'] ?? ''))) {
                return back()->withErrors(['track_id' => 'Tautan lagu Jamendo tidak valid.']);
            }
        }

        $request->user()->savedMusicTracks()->updateOrCreate(
            ['provider' => $data['provider'], 'track_id' => $data['track_id']],
            collect($data)->except(['_token'])->all(),
        );

        return back()->with('status', 'Lagu ini telah disimpan sebagai teman perjalananmu.');
    }

    public function removeTrack(Request $request, int $track)
    {
        $request->user()->savedMusicTracks()->findOrFail($track)->delete();

        return back()->with('status', 'Lagu telah dilepaskan dari playlistmu.');
    }

    public function updatePreferences(Request $request)
    {
        $data = $request->validate([
            'genres' => ['nullable', 'array', 'max:6'],
            'genres.*' => ['string', Rule::in(array_keys(MusicPreference::GENRES))],
            'instrumental_only' => ['nullable', 'boolean'],
        ]);

        $request->user()->musicPreference()->updateOrCreate([], [
            'genres' => array_values($data['genres'] ?? []),
            'instrumental_only' => $request->boolean('instrumental_only'),
        ]);

        return redirect()->back()->with('status', 'Preferensi musikmu telah tersimpan.');
    }

    private function hasAllowedHost(string $url, array $allowed): bool
    {
        return in_array(strtolower((string) parse_url($url, PHP_URL_HOST)), $allowed, true);
    }

    private function hasJamendoHost(string $url): bool
    {
        return preg_match('/(?:^|\.)jamendo\.com$/i', (string) parse_url($url, PHP_URL_HOST)) === 1;
    }
}
