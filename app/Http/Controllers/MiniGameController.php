<?php

namespace App\Http\Controllers;

use App\Models\MiniGameHighScore;
use App\Models\MiniGameRecord;
use App\Models\MiniGameSession;
use App\Services\ExplorationService;
use App\Support\MiniGameCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class MiniGameController extends Controller
{
    public function index(Request $request, ExplorationService $service)
    {
        $service->ensureCatalogSynced();
        $user = $request->user();
        $allGames = collect(MiniGameCatalog::all());

        $category = $request->query('kategori', 'semua');
        if (! array_key_exists($category, MiniGameCatalog::CATEGORIES)) {
            $category = 'semua';
        }
        $search = trim((string) $request->query('cari', ''));

        $filteredGames = $allGames
            ->when($category !== 'semua', fn ($col) => $col->where('category', $category))
            ->when($search !== '', function ($col) use ($search) {
                $needle = Str::lower($search);

                return $col->filter(function (array $game) use ($needle) {
                    return Str::contains(Str::lower($game['title']), $needle)
                        || Str::contains(Str::lower($game['short_desc']), $needle)
                        || Str::contains(Str::lower($game['category_label']), $needle)
                        || collect($game['tags'])->contains(fn ($tag) => Str::contains(Str::lower($tag), $needle));
                });
            })
            ->values();

        // Game populer (berdasarkan jumlah dimainkan di DB; jika belum ada, urutan katalog)
        $playCounts = MiniGameRecord::query()
            ->select('game_slug', DB::raw('COUNT(*) as plays'))
            ->groupBy('game_slug')
            ->pluck('plays', 'game_slug');

        $popularGames = $allGames
            ->sortByDesc(fn ($g) => (int) ($playCounts[$g['slug']] ?? 0))
            ->take(4)
            ->values();

        // Terakhir dimainkan pengguna
        $recentSlugs = $user->miniGameRecords()
            ->orderByDesc('played_at')
            ->limit(20)
            ->pluck('game_slug')
            ->unique()
            ->take(4)
            ->values();

        $recentlyPlayed = $recentSlugs
            ->map(fn ($slug) => MiniGameCatalog::find($slug))
            ->filter()
            ->values();

        // Skor tertinggi pengguna per game
        $highScores = $user->miniGameHighScores()
            ->get()
            ->groupBy('game_slug')
            ->map(fn ($rows) => [
                'best_score' => $rows->max('best_score'),
                'details' => $rows->keyBy('difficulty'),
            ]);

        // Rekomendasi (belum pernah dimainkan, atau acak ringan dari katalog)
        $playedSlugs = $user->miniGameRecords()->distinct('game_slug')->pluck('game_slug')->all();
        $recommendedGames = $allGames
            ->reject(fn ($g) => in_array($g['slug'], $playedSlugs, true))
            ->take(3)
            ->values();
        if ($recommendedGames->isEmpty()) {
            $recommendedGames = $allGames->shuffle()->take(3)->values();
        }

        $history = $user->miniGameRecords()
            ->orderByDesc('played_at')
            ->limit(15)
            ->get();

        return view('exploration.games.index', [
            'categories' => MiniGameCatalog::CATEGORIES,
            'activeCategory' => $category,
            'search' => $search,
            'games' => $filteredGames,
            'allGames' => $allGames,
            'popularGames' => $popularGames,
            'playCounts' => $playCounts,
            'recentlyPlayed' => $recentlyPlayed,
            'recommendedGames' => $recommendedGames,
            'highScores' => $highScores,
            'history' => $history,
            'totalPlayed' => $user->miniGameRecords()->count(),
        ]);
    }

    public function show(Request $request, string $slug, ExplorationService $service)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $service->ensureCatalogSynced();
        $user = $request->user();

        $highScores = $user->miniGameHighScores()
            ->where('game_slug', $slug)
            ->get()
            ->keyBy('difficulty');

        $history = $user->miniGameRecords()
            ->where('game_slug', $slug)
            ->orderByDesc('played_at')
            ->limit(10)
            ->get();

        $otherGames = collect(MiniGameCatalog::all())
            ->reject(fn ($g) => $g['slug'] === $slug)
            ->take(4)
            ->values();

        return view('exploration.games.play', [
            'game' => $game,
            'highScores' => $highScores,
            'history' => $history,
            'otherGames' => $otherGames,
            'startUrl' => route('exploration.games.start', $slug),
            'saveUrl' => route('exploration.games.save', $slug),
        ]);
    }

    public function startSession(Request $request, string $slug)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $allowedDifficulties = array_keys($game['difficulties']);
        $data = $request->validate([
            'difficulty' => ['required', 'string', Rule::in($allowedDifficulties)],
        ]);

        // Tutup sesi aktif lama milik user untuk game yang sama agar token rapi.
        $request->user()->miniGameSessions()
            ->where('game_slug', $slug)
            ->where('status', 'active')
            ->where('started_at', '<', now()->subHours(6))
            ->update(['status' => 'abandoned', 'finished_at' => now()]);

        $session = $request->user()->miniGameSessions()->create([
            'token' => Str::random(48),
            'game_slug' => $slug,
            'difficulty' => $data['difficulty'],
            'status' => 'active',
            'started_at' => now(),
        ]);

        return response()->json([
            'session_token' => $session->token,
            'difficulty' => $session->difficulty,
            'server_time' => now()->toIso8601String(),
        ]);
    }

    public function saveScore(Request $request, string $slug, ExplorationService $service)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $allowedDifficulties = array_keys($game['difficulties']);
        $data = $request->validate([
            'session_token' => ['required', 'string', 'size:48'],
            'difficulty' => ['required', 'string', Rule::in($allowedDifficulties)],
            'score' => ['required', 'integer', 'min:0', 'max:500000'],
            'outcome' => ['required', 'string', Rule::in(['won', 'lost', 'completed'])],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:21600'],
            'moves' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'level' => ['nullable', 'integer', 'min:1', 'max:999'],
        ]);

        $user = $request->user();

        $result = DB::transaction(function () use ($user, $game, $slug, $data, $service) {
            /** @var MiniGameSession|null $session */
            $session = MiniGameSession::where('token', $data['session_token'])
                ->where('user_id', $user->id)
                ->where('game_slug', $slug)
                ->lockForUpdate()
                ->first();

            if (! $session || $session->status !== 'active') {
                return ['error' => 'Sesi permainan tidak valid atau sudah tersimpan.', 'status' => 422];
            }

            if ($session->started_at->lt(now()->subHours(6))) {
                $session->update(['status' => 'abandoned', 'finished_at' => now()]);

                return ['error' => 'Sesi permainan sudah kedaluwarsa. Mulai ulang untuk menyimpan skor baru.', 'status' => 422];
            }

            $serverElapsed = max(1, (int) $session->started_at->diffInSeconds(now()));
            $reportedDuration = isset($data['duration_seconds']) ? (int) $data['duration_seconds'] : $serverElapsed;
            $duration = min($serverElapsed + 5, max(1, $reportedDuration));
            $difficulty = $session->difficulty;

            $check = MiniGameCatalog::validateScore(
                $game,
                (int) $data['score'],
                $serverElapsed,
                $data['outcome'],
                isset($data['moves']) ? (int) $data['moves'] : null,
                $difficulty
            );

            if (! $check['ok']) {
                return ['error' => $check['reason'], 'status' => 422];
            }

            $session->update([
                'status' => 'completed',
                'finished_at' => now(),
            ]);

            $existingBest = MiniGameHighScore::where('user_id', $user->id)
                ->where('game_slug', $slug)
                ->where('difficulty', $difficulty)
                ->lockForUpdate()
                ->first();

            $isNewHighScore = ! $existingBest || (int) $data['score'] > $existingBest->best_score;

            if ($isNewHighScore && (int) $data['score'] > 0) {
                if ($existingBest) {
                    $existingBest->update([
                        'best_score' => (int) $data['score'],
                        'best_duration_seconds' => $duration,
                        'best_moves' => isset($data['moves']) ? (int) $data['moves'] : $existingBest->best_moves,
                        'achieved_at' => now(),
                    ]);
                } else {
                    $user->miniGameHighScores()->create([
                        'game_slug' => $slug,
                        'difficulty' => $difficulty,
                        'best_score' => (int) $data['score'],
                        'best_duration_seconds' => $duration,
                        'best_moves' => isset($data['moves']) ? (int) $data['moves'] : null,
                        'achieved_at' => now(),
                    ]);
                }
            } else {
                $isNewHighScore = false;
            }

            /** @var MiniGameRecord $record */
            $record = $user->miniGameRecords()->create([
                'session_id' => $session->id,
                'game_slug' => $slug,
                'difficulty' => $difficulty,
                'score' => (int) $data['score'],
                'outcome' => $data['outcome'],
                'duration_seconds' => $duration,
                'moves' => isset($data['moves']) ? (int) $data['moves'] : null,
                'level' => isset($data['level']) ? (int) $data['level'] : null,
                'is_high_score' => $isNewHighScore,
                'played_at' => now(),
            ]);

            $unlocked = $service->evaluateAchievements($user);

            $bestScoreNow = $isNewHighScore
                ? $record->score
                : ($existingBest?->best_score ?? $record->score);

            return [
                'status' => 200,
                'record' => [
                    'id' => $record->id,
                    'score' => $record->score,
                    'difficulty' => $record->difficulty,
                    'outcome' => $record->outcome,
                    'duration_seconds' => $record->duration_seconds,
                    'moves' => $record->moves,
                    'level' => $record->level,
                    'is_high_score' => $isNewHighScore,
                    'best_score' => $bestScoreNow,
                    'played_at' => $record->played_at->timezone(ExplorationService::TIMEZONE)->format('d M Y, H:i'),
                ],
                'unlocked' => collect($unlocked)->map(fn ($a) => [
                    'slug' => $a->slug,
                    'title' => $a->title,
                    'icon' => $a->icon,
                ])->values(),
            ];
        });

        if (isset($result['error'])) {
            return response()->json(['message' => $result['error']], $result['status']);
        }

        return response()->json($result);
    }
}
