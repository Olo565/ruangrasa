<?php

namespace App\Services;

use App\Models\Achievement;
use App\Models\DailyChallenge;
use App\Models\SelfTest;
use App\Models\SelfTestQuestion;
use App\Models\User;
use App\Models\UserAchievement;
use App\Support\ExplorationCatalog;
use App\Support\SelfTestCatalog;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;

class ExplorationService
{
    public const TIMEZONE = 'Asia/Jakarta';

    public function todayJakarta(): Carbon
    {
        return Carbon::now(self::TIMEZONE)->startOfDay();
    }

    /**
     * Memastikan katalog statis (tes, pertanyaan, tantangan harian, pencapaian) selalu tersedia di database.
     */
    public function ensureCatalogSynced(): void
    {
        $expectedTests = count(SelfTestCatalog::all());
        $expectedChallenges = count(ExplorationCatalog::dailyChallenges());
        $expectedAchievements = count(ExplorationCatalog::achievements());

        if (
            SelfTest::whereIn('slug', array_column(SelfTestCatalog::all(), 'slug'))->count() === $expectedTests
            && DailyChallenge::where('is_active', true)->count() === $expectedChallenges
            && Achievement::count() === $expectedAchievements
        ) {
            return;
        }

        $this->syncCatalog();
    }

    public function syncCatalog(): void
    {
        foreach (SelfTestCatalog::all() as $testDef) {
            $test = SelfTest::updateOrCreate(
                ['slug' => $testDef['slug']],
                [
                    'title' => $testDef['title'],
                    'subtitle' => $testDef['subtitle'] ?? null,
                    'description' => $testDef['description'],
                    'instrument' => $testDef['instrument'] ?? null,
                    'estimated_minutes' => $testDef['estimated_minutes'],
                    'icon' => $testDef['icon'],
                    'max_score' => $testDef['max_score'],
                    'is_validated' => (bool) ($testDef['is_validated'] ?? false),
                    'sort_order' => $testDef['sort_order'],
                ]
            );

            foreach ($testDef['questions'] as $index => $q) {
                SelfTestQuestion::updateOrCreate(
                    ['self_test_id' => $test->id, 'position' => $index + 1],
                    [
                        'question_text' => $q['text'],
                        'options_json' => $q['options'],
                        'is_reverse_scored' => (bool) ($q['reverse'] ?? false),
                        'dimension' => $q['dimension'] ?? null,
                    ]
                );
            }
        }

        $challengeCatalog = ExplorationCatalog::dailyChallenges();
        DailyChallenge::whereNotIn('slug', array_column($challengeCatalog, 'slug'))->update(['is_active' => false]);
        foreach ($challengeCatalog as $idx => $challenge) {
            DailyChallenge::updateOrCreate(
                ['slug' => $challenge['slug']],
                [
                    'title' => $challenge['title'],
                    'description' => $challenge['description'],
                    'instructions' => $challenge['instructions'] ?? $challenge['description'],
                    'category' => $challenge['category'],
                    'activity_type' => $challenge['activity_type'] ?? ($challenge['slug'] === 'latihan-pernapasan' ? 'breathing' : 'self_report'),
                    'difficulty' => $challenge['difficulty'] ?? 'ringan',
                    'duration_minutes' => $challenge['duration_minutes'],
                    'icon' => $challenge['icon'],
                    'sort_order' => $idx + 1,
                    'is_active' => true,
                ]
            );
        }

        foreach (ExplorationCatalog::achievements() as $achievement) {
            Achievement::updateOrCreate(
                ['slug' => $achievement['slug']],
                [
                    'title' => $achievement['title'],
                    'description' => $achievement['description'],
                    'category' => $achievement['category'],
                    'icon' => $achievement['icon'],
                    'metric' => $achievement['metric'],
                    'target_value' => $achievement['target_value'],
                    'sort_order' => $achievement['sort_order'],
                ]
            );
        }
    }

    /**
     * Mengambil 3 tantangan harian aktif berdasarkan tanggal zona waktu Asia/Jakarta.
     *
     * @return Collection<int, DailyChallenge>
     */
    public function todayChallenges(?Carbon $date = null, ?int $userId = null): Collection
    {
        $this->ensureCatalogSynced();
        $date ??= $this->todayJakarta();
        $all = DailyChallenge::where('is_active', true)->orderBy('sort_order')->get();
        if ($all->isEmpty()) {
            return collect();
        }

        $byCategory = $all->groupBy('category')->sortKeys();
        $categories = $byCategory->keys()->values();
        $dayIndex = (int) floor($date->copy()->startOfDay()->timestamp / 86400);
        $userOffset = max(0, (int) $userId) * 5;
        $selected = collect();

        for ($slot = 0; $slot < min(3, $categories->count()); $slot++) {
            $rotation = ($dayIndex * 3) + $userOffset + $slot;
            $category = $categories[$rotation % $categories->count()];
            $items = $byCategory->get($category)->values();
            $occurrence = intdiv($rotation, $categories->count());
            $selected->push($items[($occurrence + max(0, (int) $userId)) % $items->count()]);
        }

        return $selected->values();
    }

    /**
     * Mengambil pertanyaan refleksi harian berdasarkan tanggal Asia/Jakarta.
     *
     * @return array{key: string, text: string, hint: string, date: string}
     */
    public function todayReflectionPrompt(?Carbon $date = null): array
    {
        $date ??= $this->todayJakarta();
        $prompts = ExplorationCatalog::reflectionPrompts();
        $dayIndex = (int) floor($date->copy()->startOfDay()->timestamp / 86400);
        $prompt = $prompts[$dayIndex % count($prompts)];

        return [
            'key' => $prompt['key'],
            'text' => $prompt['text'],
            'hint' => $prompt['hint'],
            'date' => $date->toDateString(),
        ];
    }

    /**
     * Menghitung statistik nyata pengguna dari database.
     *
     * @return array<string, int>
     */
    public function metricsFor(User $user): array
    {
        $puzzleSlugs = ['block-puzzle', 'number-merge', 'sudoku', 'minesweeper', 'unblock-puzzle'];

        return [
            'tests_completed' => $user->selfTestResults()->count(),
            'challenges_completed' => $user->dailyChallengeCompletions()->count(),
            'games_played' => $user->miniGameRecords()->count(),
            'distinct_games_played' => $user->miniGameRecords()->distinct('game_slug')->count('game_slug'),
            'high_score_records' => $user->miniGameRecords()->where('is_high_score', true)->count(),
            'total_levels_completed' => $user->miniGameLevelCompletions()->count(),
            'puzzle_levels_completed' => $user->miniGameLevelCompletions()->whereIn('game_slug', $puzzleSlugs)->count(),
            'memory_levels_completed' => $user->miniGameLevelCompletions()->where('game_slug', 'memory-cards')->count(),
            'detective_levels_completed' => $user->miniGameLevelCompletions()->where('game_slug', 'detektif-emosi')->count(),
            'reflections_completed' => $user->reflectionResponses()->count(),
            'journals_written' => $user->journalEntries()->count(),
            'moods_logged' => $user->moodEntries()->count(),
        ];
    }

    /**
     * Mengecek dan membuka pencapaian baru yang sudah memenuhi syarat.
     *
     * @return array<int, Achievement>
     */
    public function evaluateAchievements(User $user): array
    {
        $this->ensureCatalogSynced();
        $metrics = $this->metricsFor($user);
        $existingIds = $user->userAchievements()->pluck('achievement_id')->all();
        $newlyUnlocked = [];

        foreach (Achievement::orderBy('sort_order')->get() as $achievement) {
            if (in_array($achievement->id, $existingIds, true)) {
                continue;
            }

            $current = (int) ($metrics[$achievement->metric] ?? 0);
            if ($current >= $achievement->target_value) {
                $user->userAchievements()->firstOrCreate(
                    ['achievement_id' => $achievement->id],
                    ['unlocked_at' => now()]
                );
                $newlyUnlocked[] = $achievement;
            }
        }

        return $newlyUnlocked;
    }

    /**
     * Membangun kalender aktivitas 28 hari terakhir (real DB data, zona waktu Asia/Jakarta).
     *
     * @return array<int, array<string, mixed>>
     */
    public function activityCalendar(User $user, int $days = 28): array
    {
        $today = $this->todayJakarta();
        $from = $today->copy()->subDays($days - 1);
        $fromStr = $from->toDateString();
        $toStr = $today->toDateString();

        $gamesByDate = $user->miniGameRecords()
            ->where('played_at', '>=', $from->copy()->startOfDay()->utc())
            ->get(['played_at'])
            ->groupBy(fn ($r) => $r->played_at->copy()->timezone(self::TIMEZONE)->toDateString());

        $challengesByDate = $user->dailyChallengeCompletions()
            ->whereDate('challenge_date', '>=', $fromStr)
            ->whereDate('challenge_date', '<=', $toStr)
            ->get(['challenge_date'])
            ->groupBy(fn ($r) => $r->challenge_date->toDateString());

        $reflectionsByDate = $user->reflectionResponses()
            ->whereDate('prompt_date', '>=', $fromStr)
            ->whereDate('prompt_date', '<=', $toStr)
            ->get(['prompt_date'])
            ->groupBy(fn ($r) => $r->prompt_date->toDateString());

        $testsByDate = $user->selfTestResults()
            ->where('completed_at', '>=', $from->copy()->startOfDay()->utc())
            ->get(['completed_at'])
            ->groupBy(fn ($r) => $r->completed_at->copy()->timezone(self::TIMEZONE)->toDateString());

        $journalsByDate = $user->journalEntries()
            ->whereDate('entry_date', '>=', $fromStr)
            ->whereDate('entry_date', '<=', $toStr)
            ->get(['entry_date'])
            ->groupBy(fn ($r) => $r->entry_date->toDateString());

        $calendar = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $d = $today->copy()->subDays($i);
            $key = $d->toDateString();
            $games = $gamesByDate->get($key)?->count() ?? 0;
            $challenges = $challengesByDate->get($key)?->count() ?? 0;
            $reflections = $reflectionsByDate->get($key)?->count() ?? 0;
            $tests = $testsByDate->get($key)?->count() ?? 0;
            $journals = $journalsByDate->get($key)?->count() ?? 0;
            $total = $games + $challenges + $reflections + $tests + $journals;

            $calendar[] = [
                'date' => $key,
                'label' => $d->translatedFormat('d M'),
                'weekday' => $d->translatedFormat('D'),
                'games' => $games,
                'challenges' => $challenges,
                'reflections' => $reflections,
                'tests' => $tests,
                'journals' => $journals,
                'total' => $total,
                'level' => match (true) {
                    $total === 0 => 0,
                    $total === 1 => 1,
                    $total <= 3 => 2,
                    default => 3,
                },
            ];
        }

        return $calendar;
    }

    /**
     * Menghitung hasil tes berdasarkan definisi instrumen.
     *
     * @param array<string, mixed> $testDef
     * @param array<int, int> $answers
     * @return array<string, mixed>
     */
    public function scoreTest(array $testDef, array $answers): array
    {
        $questions = $testDef['questions'];
        $mode = $testDef['scoring_mode'] ?? 'sum';
        $total = 0;
        $rawScore = 0;
        $breakdown = [];

        if ($mode === 'archetype') {
            $traits = ['pengamat' => 0, 'pendengar' => 0, 'eksplorer' => 0, 'penata' => 0];
            foreach ($questions as $idx => $q) {
                $val = (int) ($answers[$idx] ?? 0);
                foreach ($q['options'] as $opt) {
                    if ((int) $opt['value'] === $val && isset($opt['trait'])) {
                        $traits[$opt['trait']] = ($traits[$opt['trait']] ?? 0) + 1;
                    }
                }
            }
            $breakdown = ['traits' => $traits];
            $total = max($traits);
        } elseif ($mode === 'who5') {
            foreach ($questions as $idx => $q) {
                $rawScore += (int) ($answers[$idx] ?? 0);
            }
            $total = $rawScore * 4;
            $breakdown = ['raw_score' => $rawScore, 'index_score' => $total];
        } else {
            $dimensions = [];
            foreach ($questions as $idx => $q) {
                $val = (int) ($answers[$idx] ?? 0);
                $maxOpt = max(array_column($q['options'], 'value'));
                $minOpt = min(array_column($q['options'], 'value'));
                $scored = ! empty($q['reverse']) ? ($maxOpt + $minOpt - $val) : $val;
                $total += $scored;
                $dim = $q['dimension'] ?? 'umum';
                $dimensions[$dim] = ($dimensions[$dim] ?? 0) + $scored;
            }
            $breakdown = ['dimensions' => $dimensions];
        }

        $interpretation = ($testDef['interpret'])($total, $breakdown);

        return [
            'total_score' => $total,
            'max_score' => (int) $testDef['max_score'],
            'breakdown' => $breakdown,
            'interpretation' => $interpretation,
        ];
    }
}
