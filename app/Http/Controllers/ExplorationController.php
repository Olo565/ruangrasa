<?php

namespace App\Http\Controllers;

use App\Enums\Mood;
use App\Models\Achievement;
use App\Models\DailyChallenge;
use App\Models\JournalEntry;
use App\Models\ReflectionResponse;
use App\Models\UserDailyChallenge;
use App\Services\ExplorationService;
use App\Support\MiniGameCatalog;
use App\Support\SelfTestCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ExplorationController extends Controller
{
    public function index(Request $request, ExplorationService $service)
    {
        $service->ensureCatalogSynced();
        $user = $request->user();
        $today = $service->todayJakarta();
        $todayStr = $today->toDateString();

        $allowedSections = ['ringkasan', 'tes', 'game', 'tantangan', 'refleksi', 'pencapaian', 'perkembangan'];
        $activeSection = $request->query('bagian', 'ringkasan');
        if (! in_array($activeSection, $allowedSections, true)) {
            $activeSection = 'ringkasan';
        }

        // 1. Tes & Kenali Dirimu
        $tests = collect(SelfTestCatalog::all());
        $latestTestResults = $user->selfTestResults()
            ->orderByDesc('completed_at')
            ->get()
            ->groupBy('test_slug')
            ->map->first();
        $testHistory = $user->selfTestResults()
            ->orderByDesc('completed_at')
            ->limit(8)
            ->get();

        // 2. Mini Games preview
        $games = collect(MiniGameCatalog::all());
        $highScores = $user->miniGameHighScores()
            ->get()
            ->groupBy('game_slug')
            ->map(fn ($rows) => $rows->max('best_score'));
        $recentGames = $user->miniGameRecords()
            ->orderByDesc('played_at')
            ->limit(6)
            ->get();
        $gameProgressMap = $user->miniGameProgress()->get()->groupBy('game_slug')->map(fn ($rows) => (object) [
            'highest_unlocked_level' => $rows->max('highest_unlocked_level'),
            'highest_completed_level' => $rows->max('highest_completed_level'),
        ]);

        // 3. Tantangan Harian (Asia/Jakarta)
        $todayChallenges = $service->todayChallenges($today);
        $todayCompletedIds = $user->dailyChallengeCompletions()
            ->whereDate('challenge_date', $todayStr)
            ->pluck('daily_challenge_id')
            ->all();
        $challengeHistory = $user->dailyChallengeCompletions()
            ->with('challenge')
            ->orderByDesc('completed_at')
            ->limit(15)
            ->get();

        // 4. Pertanyaan Refleksi (terintegrasi dengan Jurnal)
        $prompt = $service->todayReflectionPrompt($today);
        $todayReflection = $user->reflectionResponses()
            ->with('journalEntry')
            ->whereDate('prompt_date', $todayStr)
            ->where('prompt_key', $prompt['key'])
            ->first();
        $reflectionHistory = $user->reflectionResponses()
            ->with('journalEntry')
            ->orderByDesc('prompt_date')
            ->orderByDesc('id')
            ->limit(12)
            ->get();

        // 5. Pencapaian & Statistik (100% real data)
        $service->evaluateAchievements($user);
        $metrics = $service->metricsFor($user);
        $achievements = Achievement::orderBy('sort_order')->get();
        $unlockedMap = $user->userAchievements()
            ->get()
            ->keyBy('achievement_id');

        // 6. Kalender aktivitas 28 hari
        $activityCalendar = $service->activityCalendar($user, 28);
        $activeDaysCount = collect($activityCalendar)->where('total', '>', 0)->count();

        return view('exploration.index', [
            'activeSection' => $activeSection,
            'today' => $today,
            'tests' => $tests,
            'latestTestResults' => $latestTestResults,
            'testHistory' => $testHistory,
            'games' => $games,
            'highScores' => $highScores,
            'gameProgressMap' => $gameProgressMap,
            'recentGames' => $recentGames,
            'todayChallenges' => $todayChallenges,
            'todayCompletedIds' => $todayCompletedIds,
            'challengeHistory' => $challengeHistory,
            'prompt' => $prompt,
            'todayReflection' => $todayReflection,
            'reflectionHistory' => $reflectionHistory,
            'metrics' => $metrics,
            'achievements' => $achievements,
            'unlockedMap' => $unlockedMap,
            'activityCalendar' => $activityCalendar,
            'activeDaysCount' => $activeDaysCount,
            'moods' => Mood::cases(),
        ]);
    }

    public function completeChallenge(Request $request, DailyChallenge $challenge, ExplorationService $service)
    {
        $service->ensureCatalogSynced();
        $user = $request->user();
        $today = $service->todayJakarta();
        $todayStr = $today->toDateString();

        $allowedIds = $service->todayChallenges($today)->pluck('id')->all();
        abort_unless(in_array($challenge->id, $allowedIds, true), 404);

        $data = $request->validate([
            'note' => ['nullable', 'string', 'max:500'],
        ]);

        $completion = $user->dailyChallengeCompletions()->firstOrCreate(
            [
                'challenge_date' => $todayStr,
                'daily_challenge_id' => $challenge->id,
            ],
            [
                'note' => $data['note'] ?? null,
                'completed_at' => now(),
            ]
        );

        if (! $completion->wasRecentlyCreated && array_key_exists('note', $data) && filled($data['note'])) {
            $completion->update(['note' => $data['note']]);
        }

        $unlocked = $service->evaluateAchievements($user);
        $message = 'Tantangan "'.$challenge->title.'" selesai. Terima kasih sudah meluangkan waktu untuk dirimu.';
        if (count($unlocked) > 0) {
            $message .= ' Lencana baru terbuka: '.collect($unlocked)->pluck('title')->implode(', ').'!';
        }

        if ($request->expectsJson()) {
            return response()->json([
                'status' => 'ok',
                'message' => $message,
                'unlocked' => collect($unlocked)->map(fn ($a) => ['slug' => $a->slug, 'title' => $a->title, 'icon' => $a->icon])->values(),
            ]);
        }

        return redirect()
            ->route('exploration.index', ['bagian' => 'tantangan'])
            ->with('status', $message);
    }

    public function storeReflection(Request $request, ExplorationService $service)
    {
        $service->ensureCatalogSynced();
        $user = $request->user();
        $today = $service->todayJakarta();
        $prompt = $service->todayReflectionPrompt($today);

        $data = $request->validate([
            'body' => ['required', 'string', 'min:3', 'max:'.config('ruangrasa.journal.max_length')],
            'mood' => ['nullable', Rule::enum(Mood::class)],
        ], [
            'body.required' => 'Tuliskan jawaban refleksimu terlebih dahulu.',
            'body.min' => 'Jawaban refleksi minimal 3 karakter.',
        ]);

        $unlocked = [];

        $reflection = DB::transaction(function () use ($user, $today, $prompt, $data, &$unlocked, $service) {
            $existing = ReflectionResponse::where('user_id', $user->id)
                ->whereDate('prompt_date', $today->toDateString())
                ->where('prompt_key', $prompt['key'])
                ->first();

            $title = 'Refleksi: '.$prompt['text'];
            if (mb_strlen($title) > 120) {
                $title = mb_substr($title, 0, 117).'...';
            }

            if ($existing && $existing->journalEntry) {
                $existing->journalEntry->update([
                    'title' => $title,
                    'body' => $data['body'],
                    'mood' => $data['mood'] ?? $existing->journalEntry->mood?->value,
                ]);
                $unlocked = $service->evaluateAchievements($user);

                return $existing->fresh('journalEntry');
            }

            /** @var JournalEntry $entry */
            $entry = $user->journalEntries()->create([
                'title' => $title,
                'body' => $data['body'],
                'mood' => $data['mood'] ?? null,
                'entry_date' => $today->toDateString(),
            ]);

            $response = $user->reflectionResponses()->create([
                'journal_entry_id' => $entry->id,
                'prompt_date' => $today->toDateString(),
                'prompt_key' => $prompt['key'],
                'prompt_text' => $prompt['text'],
            ]);

            $unlocked = $service->evaluateAchievements($user);

            return $response;
        });

        $message = 'Jawaban refleksimu tersimpan dan langsung terhubung ke Jurnal Emosi.';
        if (count($unlocked) > 0) {
            $message .= ' Lencana baru terbuka: '.collect($unlocked)->pluck('title')->implode(', ').'!';
        }

        return redirect()
            ->route('exploration.index', ['bagian' => 'refleksi'])
            ->with('status', $message);
    }
}
