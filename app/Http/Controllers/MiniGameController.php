<?php

namespace App\Http\Controllers;

use App\Models\MiniGameHighScore;
use App\Models\MiniGameLevelCompletion;
use App\Models\MiniGameProgress;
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

        $playCounts = MiniGameRecord::query()
            ->select('game_slug', DB::raw('COUNT(*) as plays'))
            ->groupBy('game_slug')
            ->pluck('plays', 'game_slug');

        $popularGames = $allGames
            ->sortByDesc(fn ($g) => (int) ($playCounts[$g['slug']] ?? 0))
            ->take(4)
            ->values();

        $recentSlugs = $user->miniGameRecords()
            ->orderByDesc('played_at')
            ->limit(25)
            ->pluck('game_slug')
            ->unique()
            ->take(4)
            ->values();

        $recentlyPlayed = $recentSlugs
            ->map(fn ($slug) => MiniGameCatalog::find($slug))
            ->filter()
            ->values();

        $highScores = $user->miniGameHighScores()
            ->get()
            ->groupBy('game_slug')
            ->map(fn ($rows) => [
                'best_score' => $rows->max('best_score'),
                'details' => $rows->keyBy('difficulty'),
            ]);

        $progressMap = $user->miniGameProgress()->get()->groupBy('game_slug')->map(fn ($rows) => (object) [
            'highest_unlocked_level' => $rows->max('highest_unlocked_level'),
            'highest_completed_level' => $rows->max('highest_completed_level'),
        ]);

        $playedSlugs = $user->miniGameRecords()->distinct('game_slug')->pluck('game_slug')->all();
        $recommendedGames = $allGames
            ->reject(fn ($g) => in_array($g['slug'], $playedSlugs, true))
            ->sortByDesc(fn ($g) => ! empty($g['featured']) ? 1 : 0)
            ->take(3)
            ->values();
        if ($recommendedGames->isEmpty()) {
            $recommendedGames = $allGames->take(3)->values();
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
            'playedSlugs' => $playedSlugs,
            'recentlyPlayed' => $recentlyPlayed,
            'recommendedGames' => $recommendedGames,
            'highScores' => $highScores,
            'progressMap' => $progressMap,
            'history' => $history,
            'totalPlayed' => $user->miniGameRecords()->count(),
            'totalLevelsCompleted' => $user->miniGameLevelCompletions()->count(),
        ]);
    }

    public function show(Request $request, string $slug, ExplorationService $service)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $service->ensureCatalogSynced();
        $user = $request->user();
        $activeDifficulty = (string) $request->query('difficulty', array_key_first($game['difficulties']));
        if (! array_key_exists($activeDifficulty, $game['difficulties'])) {
            $activeDifficulty = array_key_first($game['difficulties']);
        }

        $highScores = $user->miniGameHighScores()
            ->where('game_slug', $slug)
            ->get()
            ->keyBy('difficulty');

        /** @var MiniGameProgress $progress */
        $progress = $user->miniGameProgress()->firstOrCreate(
            ['game_slug' => $slug, 'difficulty' => $activeDifficulty],
            [
                'highest_unlocked_level' => 1,
                'highest_completed_level' => 0,
                'last_level' => 1,
                'best_score' => (int) ($highScores->get($activeDifficulty)?->best_score ?? 0),
                'total_plays' => $user->miniGameRecords()->where('game_slug', $slug)->count(),
                'total_wins' => $user->miniGameRecords()->where('game_slug', $slug)->where('outcome', 'won')->count(),
            ]
        );

        $allLevelCompletions = $user->miniGameLevelCompletions()
            ->where('game_slug', $slug)
            ->get()
            ->groupBy('difficulty');
        $completionData = $allLevelCompletions->map(fn ($rows) => $rows->keyBy('level')->map(fn (MiniGameLevelCompletion $c) => [
            'level' => $c->level,
            'best_score' => $c->best_score,
            'stars' => $c->stars,
            'best_moves' => $c->best_moves,
            'best_duration_seconds' => $c->best_duration_seconds,
            'plays_count' => $c->plays_count,
        ]));
        $difficultyProgress = $user->miniGameProgress()
            ->where('game_slug', $slug)
            ->get()
            ->keyBy('difficulty')
            ->map(fn (MiniGameProgress $p) => [
                'highest_unlocked_level' => $p->highest_unlocked_level,
                'highest_completed_level' => $p->highest_completed_level,
                'last_level' => $p->last_level,
            ]);

        $audioPref = $user->miniGamePreference()->firstOrCreate([], [
            'muted' => false,
            'music_volume' => 65,
            'sfx_volume' => 65,
        ]);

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
            'progress' => $progress,
            'activeDifficulty' => $activeDifficulty,
            'gameRank' => $this->gameRank((int) $user->id, $slug),
            'levelCompletions' => $completionData->get($activeDifficulty, collect()),
            'completionsByDifficulty' => $completionData,
            'difficultyProgress' => $difficultyProgress,
            'audioPref' => $audioPref,
            'history' => $history,
            'otherGames' => $otherGames,
            'startUrl' => route('exploration.games.start', $slug),
            'saveUrl' => route('exploration.games.save', $slug),
            'audioPrefUrl' => route('exploration.games.audio'),
        ]);
    }

    public function startSession(Request $request, string $slug)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $maxLevel = (int) ($game['max_level'] ?? 15);
        $allowedDifficulties = array_keys($game['difficulties']);
        $data = $request->validate([
            'difficulty' => ['required', 'string', Rule::in($allowedDifficulties)],
            'level' => ['nullable', 'integer', 'min:1', 'max:'.$maxLevel],
        ]);

        $user = $request->user();
        $requestedLevel = (int) ($data['level'] ?? 1);

        $progress = $user->miniGameProgress()->firstOrCreate(
            ['game_slug' => $slug, 'difficulty' => $data['difficulty']],
            ['highest_unlocked_level' => 1, 'highest_completed_level' => 0, 'last_level' => 1]
        );

        if ($requestedLevel > $progress->highest_unlocked_level) {
            return response()->json([
                'message' => 'Level '.$requestedLevel.' masih terkunci. Selesaikan level sebelumnya terlebih dahulu.',
                'highest_unlocked_level' => $progress->highest_unlocked_level,
            ], 422);
        }

        $progress->update([
            'last_level' => $requestedLevel,
            'last_played_at' => now(),
        ]);

        $user->miniGameSessions()
            ->where('game_slug', $slug)
            ->where('status', 'active')
            ->where('started_at', '<', now()->subHours(6))
            ->update(['status' => 'abandoned', 'finished_at' => now()]);

        $session = $user->miniGameSessions()->create([
            'token' => Str::random(48),
            'game_slug' => $slug,
            'difficulty' => $data['difficulty'],
            'level' => $requestedLevel,
            'status' => 'active',
            'started_at' => now(),
        ]);

        return response()->json([
            'session_token' => $session->token,
            'difficulty' => $session->difficulty,
            'level' => $session->level,
            'server_time' => now()->toIso8601String(),
        ]);
    }

    public function saveScore(Request $request, string $slug, ExplorationService $service)
    {
        $game = MiniGameCatalog::find($slug);
        abort_if($game === null, 404);

        $maxLevel = (int) ($game['max_level'] ?? 15);
        $allowedDifficulties = array_keys($game['difficulties']);
        $data = $request->validate([
            'session_token' => ['required', 'string', 'size:48'],
            'difficulty' => ['required', 'string', Rule::in($allowedDifficulties)],
            'score' => ['required', 'integer', 'min:0', 'max:500000'],
            'outcome' => ['required', 'string', Rule::in(['won', 'lost', 'completed'])],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:21600'],
            'moves' => ['nullable', 'integer', 'min:0', 'max:100000'],
            'level' => ['nullable', 'integer', 'min:1', 'max:'.$maxLevel],
            'stars' => ['nullable', 'integer', 'min:1', 'max:3'],
            'lives_remaining' => ['nullable', 'integer', 'min:0', 'max:5'],
        ]);

        $user = $request->user();

        $result = DB::transaction(function () use ($user, $game, $slug, $data, $service, $maxLevel) {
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
            $level = max(1, min($maxLevel, (int) ($session->level ?: ($data['level'] ?? 1))));

            $check = MiniGameCatalog::validateScore(
                $game,
                (int) $data['score'],
                $serverElapsed,
                $data['outcome'],
                isset($data['moves']) ? (int) $data['moves'] : null,
                $difficulty,
                $level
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

            /** @var MiniGameProgress $progress */
            $progress = MiniGameProgress::where('user_id', $user->id)
                ->where('game_slug', $slug)
                ->where('difficulty', $difficulty)
                ->lockForUpdate()
                ->first();

            if (! $progress) {
                $progress = $user->miniGameProgress()->create([
                    'game_slug' => $slug,
                    'difficulty' => $difficulty,
                    'highest_unlocked_level' => 1,
                    'highest_completed_level' => 0,
                    'last_level' => $level,
                    'best_score' => 0,
                    'total_plays' => 0,
                    'total_wins' => 0,
                    'total_duration_seconds' => 0,
                ]);
            }

            $levelUnlocked = false;
            $nextLevel = $level;
            $stars = 0;
            if ($data['outcome'] === 'won') {
                if (array_key_exists('lives_remaining', $data)) {
                    $remainingLives = (int) $data['lives_remaining'];
                    $stars = $remainingLives >= 4 ? 3 : ($remainingLives >= 2 ? 2 : 1);
                } else {
                    $stars = max(1, min(3, (int) ($data['stars'] ?? 2)));
                }
            }

            if ($data['outcome'] === 'won') {
                $lvlComp = MiniGameLevelCompletion::where('user_id', $user->id)
                    ->where('game_slug', $slug)
                    ->where('difficulty', $difficulty)
                    ->where('level', $level)
                    ->lockForUpdate()
                    ->first();

                if ($lvlComp) {
                    $lvlComp->update([
                        'best_score' => max($lvlComp->best_score, (int) $data['score']),
                        'best_moves' => isset($data['moves'])
                            ? ($lvlComp->best_moves !== null ? min($lvlComp->best_moves, (int) $data['moves']) : (int) $data['moves'])
                            : $lvlComp->best_moves,
                        'best_duration_seconds' => $lvlComp->best_duration_seconds !== null
                            ? min($lvlComp->best_duration_seconds, $duration)
                            : $duration,
                        'stars' => max($lvlComp->stars, $stars),
                        'plays_count' => $lvlComp->plays_count + 1,
                        'completed_at' => now(),
                    ]);
                } else {
                    $user->miniGameLevelCompletions()->create([
                        'game_slug' => $slug,
                        'difficulty' => $difficulty,
                        'level' => $level,
                        'best_score' => (int) $data['score'],
                        'best_moves' => isset($data['moves']) ? (int) $data['moves'] : null,
                        'best_duration_seconds' => $duration,
                        'stars' => $stars,
                        'plays_count' => 1,
                        'completed_at' => now(),
                    ]);
                }
                if ($level > $progress->highest_completed_level) {
                    $progress->highest_completed_level = $level;
                }
                if ($level >= $progress->highest_unlocked_level && $level < $maxLevel) {
                    $progress->highest_unlocked_level = $level + 1;
                    $levelUnlocked = true;
                }
                $nextLevel = min($maxLevel, $level + 1);
            }

            $progress->best_score = max($progress->best_score, (int) $data['score']);
            $progress->total_plays += 1;
            $progress->total_wins += $data['outcome'] === 'won' ? 1 : 0;
            $progress->total_duration_seconds += $duration;
            $progress->last_level = $data['outcome'] === 'won' ? $nextLevel : $level;
            $progress->last_played_at = now();
            $progress->save();

            /** @var MiniGameRecord $record */
            $record = $user->miniGameRecords()->create([
                'session_id' => $session->id,
                'game_slug' => $slug,
                'difficulty' => $difficulty,
                'score' => (int) $data['score'],
                'outcome' => $data['outcome'],
                'duration_seconds' => $duration,
                'moves' => isset($data['moves']) ? (int) $data['moves'] : null,
                'level' => $level,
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
                    'stars' => $stars,
                    'is_high_score' => $isNewHighScore,
                    'best_score' => $bestScoreNow,
                    'played_at' => $record->played_at->timezone(ExplorationService::TIMEZONE)->format('d M Y, H:i'),
                ],
                'progress' => [
                    'difficulty' => $difficulty,
                    'highest_unlocked_level' => $progress->highest_unlocked_level,
                    'highest_completed_level' => $progress->highest_completed_level,
                    'last_level' => $progress->last_level,
                    'best_score' => $progress->best_score,
                    'total_plays' => $progress->total_plays,
                    'total_wins' => $progress->total_wins,
                    'stars' => $stars,
                    'level_unlocked' => $levelUnlocked,
                    'next_level' => $nextLevel,
                ],
                'ranking' => $this->gameRank((int) $user->id, $slug),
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

    public function updateAudioPreference(Request $request)
    {
        $data = $request->validate([
            'muted' => ['required', 'boolean'],
            'music_volume' => ['required', 'integer', 'min:0', 'max:100'],
            'sfx_volume' => ['required', 'integer', 'min:0', 'max:100'],
        ]);

        $pref = $request->user()->miniGamePreference()->updateOrCreate([], [
            'muted' => (bool) $data['muted'],
            'music_volume' => (int) $data['music_volume'],
            'sfx_volume' => (int) $data['sfx_volume'],
        ]);

        return response()->json([
            'status' => 'ok',
            'preferences' => [
                'muted' => $pref->muted,
                'music_volume' => $pref->music_volume,
                'sfx_volume' => $pref->sfx_volume,
            ],
        ]);
    }

    private function gameRank(int $userId, string $slug): array
    {
        $rankedPlayers = DB::table('mini_game_level_completions as completions')
            ->join('users', 'users.id', '=', 'completions.user_id')
            ->where('completions.game_slug', $slug)
            ->select('completions.user_id', 'users.name')
            ->selectRaw('COUNT(*) as completed_levels, COALESCE(SUM(completions.stars), 0) as total_stars')
            ->groupBy('completions.user_id', 'users.name')
            ->get()
            ->map(function (object $row): object {
                $row->completed_levels = (int) $row->completed_levels;
                $row->total_stars = (int) $row->total_stars;
                $row->points = ($row->completed_levels * 10) + ($row->total_stars * 5);
                return $row;
            })
            ->sort(function (object $a, object $b): int {
                return ($b->points <=> $a->points)
                    ?: ($b->total_stars <=> $a->total_stars)
                    ?: ($b->completed_levels <=> $a->completed_levels)
                    ?: ($a->user_id <=> $b->user_id);
            })
            ->values();

        $playerIndex = $rankedPlayers->search(fn (object $player) => (int) $player->user_id === $userId);
        $position = $playerIndex === false ? null : $playerIndex + 1;
        $player = $position === null ? null : $rankedPlayers[$playerIndex];
        $benefitForPosition = static fn (?int $rank): string => match (true) {
            $rank === 1 => 'Lencana kosmetik Juara #1',
            $rank !== null && $rank <= 3 => 'Lencana kosmetik Podium',
            $rank !== null && $rank <= 10 => 'Lencana kosmetik 10 Besar',
            default => 'Terus kumpulkan poin untuk masuk 10 besar',
        };
        $entry = static fn (object $row, int $rank): array => [
            'position' => $rank,
            'user_id' => (int) $row->user_id,
            'name' => $row->name,
            'points' => (int) $row->points,
            'completed_levels' => (int) $row->completed_levels,
            'total_stars' => (int) $row->total_stars,
            'benefit' => $benefitForPosition($rank),
        ];
        $top = $rankedPlayers->take(10)->values()->map(fn (object $row, int $index) => $entry($row, $index + 1))->all();
        $currentPlayer = $player ? $entry($player, $position) : null;
        $completed = (int) ($player?->completed_levels ?? 0);
        $stars = (int) ($player?->total_stars ?? 0);
        $points = (int) ($player?->points ?? 0);

        return [
            'number' => $position,
            'total_ranks' => $rankedPlayers->count(),
            'title' => $position === null ? 'Belum Berperingkat' : 'Peringkat #' . $position,
            'points' => $points,
            'completed_levels' => $completed,
            'total_stars' => $stars,
            'benefit' => $benefitForPosition($position),
            'participants' => $rankedPlayers->count(),
            'player' => $currentPlayer,
            'top' => $top,
        ];
    }
}
