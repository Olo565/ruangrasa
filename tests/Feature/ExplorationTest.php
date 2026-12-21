<?php

namespace Tests\Feature;

use App\Models\JournalEntry;
use App\Models\SelfTestResult;
use App\Models\User;
use App\Services\ExplorationService;
use App\Support\MiniGameCatalog;
use App\Support\SelfTestCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class ExplorationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_from_exploration_routes(): void
    {
        $this->get('/eksplorasi')->assertRedirect('/masuk');
        $this->get('/eksplorasi/games')->assertRedirect('/masuk');
        $this->get('/eksplorasi/tes/who-5')->assertRedirect('/masuk');
        $this->get('/eksplorasi/game/snake')->assertRedirect('/masuk');
    }

    public function test_navigation_updates_bottom_bar_and_preserves_checkin_on_dashboard(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/dashboard')->assertOk();

        // Bottom nav displays Beranda, Curhat, Eksplorasi, Jurnal, Musik
        $html = $response->getContent();
        $this->assertMatchesRegularExpression('~<nav class="rr-bottom.*?</nav>~s', $html);
        preg_match('~<nav class="rr-bottom.*?</nav>~s', $html, $matches);
        $bottomNav = $matches[0];

        $this->assertStringContainsString('Beranda', $bottomNav);
        $this->assertStringContainsString('Curhat', $bottomNav);
        $this->assertStringContainsString('Eksplorasi', $bottomNav);
        $this->assertStringContainsString('Jurnal', $bottomNav);
        $this->assertStringContainsString('Musik', $bottomNav);
        $this->assertStringNotContainsString('Check-in', $bottomNav);

        // Check-in remains directly accessible on Beranda card and /perasaan
        $response->assertSee('Check-in cepat');
        $this->actingAs($user)->get('/perasaan')->assertOk();
    }

    public function test_exploration_hub_renders_all_six_sections_with_real_zero_stats_for_new_user(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get('/eksplorasi')
            ->assertOk()
            ->assertSee('Tes & Kenali Dirimu', false)
            ->assertSee('11 Mini Games')
            ->assertSee('Tantangan Harian')
            ->assertSee('Pertanyaan Refleksi')
            ->assertSee('Pencapaian')
            ->assertSee('Perkembangan Diri')
            ->assertSee('0/')
            ->assertSee('terbuka');
    }

    public function test_all_five_self_tests_render_and_score_accurately(): void
    {
        $user = User::factory()->create();

        foreach (SelfTestCatalog::all() as $test) {
            $this->actingAs($user)
                ->get(route('exploration.tests.show', $test['slug']))
                ->assertOk()
                ->assertSee($test['title'])
                ->assertSee('bukan', false);
        }

        // WHO-5: raw 3+4+3+2+3 = 15 => index 15 * 4 = 60
        $whoRes = $this->actingAs($user)->post(route('exploration.tests.submit', 'who-5'), [
            'answers' => [3, 4, 3, 2, 3],
            'duration_seconds' => 45,
        ]);
        $whoRecord = SelfTestResult::where('user_id', $user->id)->where('test_slug', 'who-5')->firstOrFail();
        $whoRes->assertRedirect(route('exploration.tests.result', ['who-5', $whoRecord->id]));
        $this->assertSame(60, $whoRecord->total_score);
        $this->assertSame(100, $whoRecord->max_score);
        $this->assertSame('cukup', $whoRecord->level_key);

        // Verify answers are encrypted at rest in DB
        $rawEncrypted = \DB::table('self_test_results')->where('id', $whoRecord->id)->value('answers_encrypted');
        $this->assertNotSame('[3,4,3,2,3]', $rawEncrypted);

        // PSS-10: reverse items at indices 3,4,6,7 (questions 4,5,7,8).
        // Answer 0 for pressure items (0,1,2,5,8,9 -> 0) and 4 for coping items (3,4,6,7 -> reversed to 0) => total 0 (rendah)
        $this->actingAs($user)->post(route('exploration.tests.submit', 'pss-10'), [
            'answers' => [0, 0, 0, 4, 4, 0, 4, 4, 0, 0],
        ])->assertRedirect();
        $pssLow = SelfTestResult::where('user_id', $user->id)->where('test_slug', 'pss-10')->firstOrFail();
        $this->assertSame(0, $pssLow->total_score);
        $this->assertSame('rendah', $pssLow->level_key);

        // Inverse: answer 4 for pressure items and 0 for coping items => total 40 (tinggi)
        $this->actingAs($user)->post(route('exploration.tests.submit', 'pss-10'), [
            'answers' => [4, 4, 4, 0, 0, 4, 0, 0, 4, 4],
        ])->assertRedirect();
        $pssHigh = SelfTestResult::where('user_id', $user->id)->where('test_slug', 'pss-10')->orderByDesc('id')->firstOrFail();
        $this->assertSame(40, $pssHigh->total_score);
        $this->assertSame('tinggi', $pssHigh->level_key);

        // Achievement unlocked for first test
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'tes-pertama'))->exists());
    }

    public function test_test_results_are_isolated_between_users(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($owner)->post(route('exploration.tests.submit', 'who-5'), [
            'answers' => [4, 4, 4, 4, 4],
        ]);
        $result = $owner->selfTestResults()->firstOrFail();

        $this->flushSession();
        $this->actingAs($other)
            ->get(route('exploration.tests.result', ['who-5', $result->id]))
            ->assertNotFound();
    }

    public function test_all_eleven_mini_games_and_catalog_filters_render(): void
    {
        $user = User::factory()->create();
        $games = MiniGameCatalog::all();
        $this->assertCount(11, $games);
        foreach ($games as $game) {
            $this->assertSame(30, $game['max_level'], $game['title'].' should retain its 30-level catalog target.');
        }

        $this->actingAs($user)
            ->get(route('exploration.games.index'))
            ->assertOk()
            ->assertSee('Block Puzzle')
            ->assertSee('Number Merge')
            ->assertSee('Sudoku')
            ->assertSee('Minesweeper')
            ->assertSee('Memory Cards')
            ->assertSee('Flow Connect')
            ->assertSee('Unblock Puzzle')
            ->assertSee('Word Search')
            ->assertSee('Color Sort')
            ->assertSee('Snake');

        $this->actingAs($user)
            ->get(route('exploration.games.index', ['kategori' => 'strategi']))
            ->assertOk()
            ->assertSee('Flow Connect')
            ->assertSee('Color Sort')
            ->assertDontSee('id="catalog-title">Puzzle');

        $this->actingAs($user)
            ->get(route('exploration.games.index', ['cari' => 'Sudoku']))
            ->assertOk()
            ->assertSee('Sudoku');

        foreach ($games as $game) {
            $this->actingAs($user)
                ->get(route('exploration.games.show', $game['slug']))
                ->assertOk()
                ->assertSee($game['title'])
                ->assertSee('id="game-board"', false)
                ->assertSee('data-module-url=', false)
                ->assertSee('data-audio-module-url=', false)
                ->assertSee('Petunjuk Bermain');
        }
    }

    public function test_game_page_exposes_a_lazy_module_url_for_spa_navigation(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('exploration.games.show', 'block-puzzle'))
            ->assertOk()
            ->assertSee('data-module-url=', false)
            ->assertSee('js/game-loader.js');
    }

    public function test_mini_game_session_score_validation_and_user_isolation(): void
    {
        $user = User::factory()->create();
        $other = User::factory()->create();

        // Start session
        $startRes = $this->actingAs($user)
            ->postJson(route('exploration.games.start', 'snake'), ['difficulty' => 'mudah'])
            ->assertOk()
            ->assertJsonStructure(['session_token', 'difficulty', 'server_time']);

        $token = $startRes->json('session_token');

        // Other user (separate browser session) cannot submit using owner's token
        $this->flushSession();
        $this->actingAs($other)
            ->postJson(route('exploration.games.save', 'snake'), [
                'session_token' => $token,
                'difficulty' => 'mudah',
                'score' => 60,
                'outcome' => 'lost',
                'duration_seconds' => 10,
            ])
            ->assertStatus(422);

        // Reject impossibly high score (owner's separate session)
        $this->flushSession();
        $this->actingAs($user)
            ->postJson(route('exploration.games.save', 'snake'), [
                'session_token' => $token,
                'difficulty' => 'mudah',
                'score' => 99999,
                'outcome' => 'won',
                'duration_seconds' => 2,
            ])
            ->assertStatus(422);

        // Save valid score
        $this->actingAs($user)
            ->postJson(route('exploration.games.save', 'snake'), [
                'session_token' => $token,
                'difficulty' => 'mudah',
                'score' => 90,
                'outcome' => 'lost',
                'duration_seconds' => 18,
                'moves' => 6,
            ])
            ->assertOk()
            ->assertJsonPath('record.is_high_score', true)
            ->assertJsonPath('record.score', 90)
            ->assertJsonStructure(['ranking' => ['number', 'total_ranks', 'title', 'points', 'participants', 'benefit', 'player', 'top']]);

        // Replaying the same token must fail (single-use)
        $this->actingAs($user)
            ->postJson(route('exploration.games.save', 'snake'), [
                'session_token' => $token,
                'difficulty' => 'mudah',
                'score' => 120,
                'outcome' => 'lost',
                'duration_seconds' => 20,
            ])
            ->assertStatus(422);

        // Achievements unlocked (first game + high score)
        $this->assertDatabaseHas('mini_game_high_scores', [
            'user_id' => $user->id,
            'game_slug' => 'snake',
            'difficulty' => 'mudah',
            'best_score' => 90,
        ]);
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'game-pertama'))->exists());
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'skor-tertinggi-baru'))->exists());
    }

    public function test_game_difficulty_progress_is_independent_and_lives_set_stars(): void
    {
        $user = User::factory()->create();

        $easySession = $this->actingAs($user)
            ->postJson(route('exploration.games.start', 'snake'), ['difficulty' => 'mudah', 'level' => 1])
            ->assertOk()
            ->json('session_token');

        $this->postJson(route('exploration.games.save', 'snake'), [
            'session_token' => $easySession,
            'difficulty' => 'mudah',
            'score' => 30,
            'outcome' => 'won',
            'duration_seconds' => 4,
            'moves' => 2,
            'level' => 1,
            'lives_remaining' => 2,
        ])->assertOk()
            ->assertJsonPath('record.stars', 2)
            ->assertJsonPath('progress.highest_unlocked_level', 2)
            ->assertJsonPath('ranking.number', 1);

        $this->postJson(route('exploration.games.start', 'snake'), ['difficulty' => 'sedang', 'level' => 2])
            ->assertStatus(422)
            ->assertJsonPath('highest_unlocked_level', 1);

        $this->postJson(route('exploration.games.start', 'snake'), ['difficulty' => 'sedang', 'level' => 1])
            ->assertOk()
            ->assertJsonPath('difficulty', 'sedang')
            ->assertJsonPath('level', 1);

        $this->assertDatabaseHas('mini_game_progress', [
            'user_id' => $user->id,
            'game_slug' => 'snake',
            'difficulty' => 'mudah',
            'highest_unlocked_level' => 2,
        ]);
        $this->assertDatabaseHas('mini_game_progress', [
            'user_id' => $user->id,
            'game_slug' => 'snake',
            'difficulty' => 'sedang',
            'highest_unlocked_level' => 1,
        ]);
        $this->assertDatabaseHas('mini_game_level_completions', [
            'user_id' => $user->id,
            'game_slug' => 'snake',
            'difficulty' => 'mudah',
            'level' => 1,
            'stars' => 2,
        ]);
    }

    public function test_five_game_lives_are_accepted_and_full_lives_award_three_stars(): void
    {
        $user = User::factory()->create();
        $sessionToken = $this->actingAs($user)
            ->postJson(route('exploration.games.start', 'memory-cards'), ['difficulty' => 'mudah', 'level' => 1])
            ->assertOk()
            ->json('session_token');

        $this->postJson(route('exploration.games.save', 'memory-cards'), [
            'session_token' => $sessionToken,
            'difficulty' => 'mudah',
            'score' => 100,
            'outcome' => 'won',
            'duration_seconds' => 3,
            'moves' => 6,
            'level' => 1,
            'lives_remaining' => 5,
        ])->assertOk()->assertJsonPath('record.stars', 3);

        $themes = collect(MiniGameCatalog::all())->pluck('audio_theme');
        $this->assertCount(11, $themes->unique(), 'Each mini game should have its own music theme.');
    }

    public function test_game_ranking_is_global_per_game_and_shows_cosmetic_rewards(): void
    {
        $player = User::factory()->create(['name' => 'Pemain Aktif']);
        $leader = User::factory()->create(['name' => 'Pemain Juara']);

        $leader->miniGameLevelCompletions()->create([
            'game_slug' => 'snake',
            'difficulty' => 'mudah',
            'level' => 1,
            'best_score' => 50,
            'stars' => 3,
            'completed_at' => now(),
        ]);
        $player->miniGameLevelCompletions()->create([
            'game_slug' => 'snake',
            'difficulty' => 'mudah',
            'level' => 1,
            'best_score' => 20,
            'stars' => 1,
            'completed_at' => now(),
        ]);

        $this->actingAs($player)
            ->get(route('exploration.games.show', 'snake'))
            ->assertOk()
            ->assertSeeText('Peringkat #2 dari 2')
            ->assertSeeText('Pemain Juara')
            ->assertSeeText('Pemain Aktif (kamu)')
            ->assertSeeText('Lencana kosmetik Podium')
            ->assertSeeText('#1 Lencana Juara')
            ->assertSeeText('#2–3 Lencana Podium')
            ->assertSeeText('#4–10 Lencana 10 Besar');
    }

    public function test_daily_challenges_rotate_in_asia_jakarta_and_complete_safely(): void
    {
        $service = app(ExplorationService::class);
        $user = User::factory()->create();

        $day1 = Carbon::create(2026, 12, 20, 10, 0, 0, 'Asia/Jakarta');
        $day2 = Carbon::create(2026, 12, 21, 10, 0, 0, 'Asia/Jakarta');
        $c1 = $service->todayChallenges($day1);
        $c2 = $service->todayChallenges($day2);

        $this->assertCount(3, $c1);
        $this->assertNotSame($c1->pluck('id')->all(), $c2->pluck('id')->all());

        Carbon::setTestNow($day1);
        $target = $c1->first();

        $this->actingAs($user)
            ->post(route('exploration.challenges.complete', $target), ['note' => 'Sudah minum air dan istirahat.'])
            ->assertRedirect(route('exploration.index', ['bagian' => 'tantangan']));

        $this->assertDatabaseHas('user_daily_challenges', [
            'user_id' => $user->id,
            'daily_challenge_id' => $target->id,
        ]);
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'tantangan-pertama'))->exists());

        // Non-today challenge rejected
        $otherChallenge = $c2->first();
        if (! $c1->contains('id', $otherChallenge->id)) {
            $this->actingAs($user)
                ->post(route('exploration.challenges.complete', $otherChallenge))
                ->assertNotFound();
        }

        Carbon::setTestNow();
    }

    public function test_reflection_integrates_directly_with_existing_journal_without_duplication(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('exploration.reflections.store'), [
                'body' => 'Hari ini aku bersyukur bisa menyelesaikan tugas dengan tenang.',
                'mood' => 'tenang',
            ])
            ->assertRedirect(route('exploration.index', ['bagian' => 'refleksi']));

        $this->assertSame(1, $user->journalEntries()->count());
        $this->assertSame(1, $user->reflectionResponses()->count());

        // Updating reflection same day updates existing JournalEntry instead of duplicating
        $this->actingAs($user)
            ->post(route('exploration.reflections.store'), [
                'body' => 'Hari ini aku bersyukur dan juga sempat beristirahat sore.',
                'mood' => 'bahagia',
            ])
            ->assertRedirect(route('exploration.index', ['bagian' => 'refleksi']));

        $this->assertSame(1, $user->journalEntries()->count());
        $this->assertSame(1, $user->reflectionResponses()->count());
        $this->assertSame('Hari ini aku bersyukur dan juga sempat beristirahat sore.', $user->journalEntries()->first()->body);
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'refleksi-pertama'))->exists());
    }

    public function test_settings_export_and_delete_all_include_exploration_data(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post(route('exploration.tests.submit', 'who-5'), [
            'answers' => [3, 3, 3, 3, 3],
        ]);
        $this->actingAs($user)->post(route('exploration.reflections.store'), [
            'body' => 'Catatan refleksi untuk pengujian ekspor.',
        ]);

        $export = $this->actingAs($user)->get(route('settings.export'))->assertOk();
        $json = $export->streamedContent();
        $decoded = json_decode($json, true);

        $this->assertArrayHasKey('hasil_tes', $decoded);
        $this->assertArrayHasKey('riwayat_game', $decoded);
        $this->assertArrayHasKey('tantangan_harian', $decoded);
        $this->assertArrayHasKey('refleksi_harian', $decoded);
        $this->assertArrayHasKey('pencapaian', $decoded);
        $this->assertCount(1, $decoded['hasil_tes']);
        $this->assertCount(1, $decoded['refleksi_harian']);

        $this->actingAs($user)->delete(route('settings.data.destroy', 'semua'))->assertRedirect();
        $this->assertSame(0, $user->selfTestResults()->count());
        $this->assertSame(0, $user->journalEntries()->count());
        $this->assertSame(0, $user->reflectionResponses()->count());
        $this->assertSame(0, $user->userAchievements()->count());
    }

    public function test_pwa_manifest_icons_and_offline_page_exist_and_are_valid(): void
    {
        $manifest = json_decode(file_get_contents(public_path('manifest.webmanifest')), true);
        $this->assertSame(JSON_ERROR_NONE, json_last_error());
        $this->assertSame('standalone', $manifest['display']);
        $this->assertFileExists(public_path('offline.html'));
        $this->assertFileExists(public_path('sw.js'));
        $this->assertFileExists(public_path('images/icons/icon-192.png'));
        $this->assertFileExists(public_path('images/icons/icon-512.png'));
        $this->assertFileExists(public_path('images/icons/icon-maskable-512.png'));

        $sw = file_get_contents(public_path('sw.js'));
        $this->assertStringContainsString('/curhat', $sw);
        $this->assertStringContainsString('/jurnal', $sw);
        $this->assertStringContainsString('offline.html', $sw);
        $this->assertStringContainsString("addEventListener('push'", $sw);
    }
}
