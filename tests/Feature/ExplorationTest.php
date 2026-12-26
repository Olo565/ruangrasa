<?php

namespace Tests\Feature;

use App\Models\JournalEntry;
use App\Models\SelfTestResult;
use App\Models\User;
use App\Services\ExplorationService;
use App\Support\MiniGameExpansionCatalog;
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
            ->assertSee('30 Mini Games')
            ->assertSee('Tantangan Harian')
            ->assertSee('Pertanyaan Refleksi')
            ->assertSee('Pencapaian')
            ->assertSee('Perkembangan Diri')
            ->assertSee('0/')
            ->assertSee('terbuka');
    }

    public function test_every_game_tutorial_has_steps_that_match_the_current_mechanic(): void
    {
        $games = collect(MiniGameCatalog::all())->merge(MiniGameExpansionCatalog::all())->keyBy('slug');
        $this->assertCount(30, $games);
        foreach ($games as $game) {
            $this->assertNotEmpty($game['instructions'], $game['slug'].' must have tutorial steps.');
            $this->assertGreaterThanOrEqual(3, count($game['instructions']), $game['slug'].' tutorial is too short.');
            $this->assertNotEmpty($game['short_desc'], $game['slug'].' must have a gameplay-specific menu description.');
        }

        $cipher = implode(' ', $games['cipher-cove']['instructions']);
        $this->assertStringContainsString('pemetaan satu-ke-satu', strtolower($cipher));
        $this->assertStringNotContainsString('sandi caesar', strtolower($cipher));
        $this->assertStringContainsString('substitusi huruf satu-ke-satu', strtolower($games['cipher-cove']['short_desc']));

        $breath = implode(' ', $games['breath-orbit']['instructions']);
        $this->assertStringContainsString('mengembang', strtolower($breath));
        $this->assertStringContainsString('menahan napas', strtolower($breath));
        $this->assertStringNotContainsString('zona tengah', strtolower($breath));
        $this->assertStringContainsString('jeda atau hentikan', strtolower($games['breath-orbit']['short_desc']));

        $rescue = implode(' ', $games['wildlife-rescue']['instructions']);
        $this->assertStringContainsString('hubungi penolong', strtolower($rescue));
        $this->assertStringNotContainsString('jelajahi peta', strtolower($rescue));

        $treasure = implode(' ', $games['treasure-map']['instructions']);
        $this->assertStringContainsString('fragmen peta', strtolower($treasure));
        $this->assertStringNotContainsString('sudut tenggara', strtolower($treasure));
        $this->assertStringContainsString('petunjuk baris dan kolom', strtolower($games['treasure-map']['short_desc']));

        $signal = implode(' ', $games['signal-sleuth']['instructions']);
        $this->assertStringContainsString('frekuensi', strtolower($signal));
        $this->assertStringContainsString('keempat ciri', strtolower($signal));

        $light = implode(' ', $games['light-weaver']['instructions']);
        $this->assertStringContainsString('cermin', strtolower($light));
        $this->assertStringContainsString('target', strtolower($light));

        $market = implode(' ', $games['market-maker']['instructions']);
        $this->assertStringContainsString('kasir', strtolower($market));
        $this->assertStringContainsString('pemasok', strtolower($market));
    }

    public function test_current_self_discovery_tests_can_be_opened_and_legacy_pss_cannot_be_restarted(): void
    {
        $user = User::factory()->create();

        foreach (SelfTestCatalog::all() as $test) {
            $this->actingAs($user)
                ->get(route('exploration.tests.show', $test['slug']))
                ->assertOk()
                ->assertSee($test['title'])
                ->assertSee('Mulai Tes');
        }
        $this->actingAs($user)->post(route('exploration.tests.submit', 'pss-10'), ['answers' => array_fill(0, 10, 2)])
            ->assertNotFound();
        $this->assertSame(0, $user->selfTestResults()->count());
    }

    public function test_who5_score_is_raw_sum_multiplied_by_four_and_reflection_has_no_clinical_cutoffs(): void
    {
        $service = app(ExplorationService::class);
        $who5 = SelfTestCatalog::find('who-5');
        $scored = $service->scoreTest($who5, [5, 4, 3, 2, 1]);
        $this->assertSame(60, $scored['total_score']);
        $this->assertSame(100, $scored['max_score']);
        $this->assertSame('wellbeing_index', $scored['interpretation']['level_key']);

        $reflection = SelfTestCatalog::find('refleksi-stres');
        $result = $service->scoreTest($reflection, array_fill(0, count($reflection['questions']), 2));
        $this->assertSame(16, $result['total_score']);
        $this->assertSame('refleksi', $result['interpretation']['level_key']);
        $this->assertStringNotContainsString('tinggi', strtolower($result['interpretation']['level_label']));
    }

    public function test_every_active_test_can_be_completed_and_results_are_saved_from_all_answers(): void
    {
        $user = User::factory()->create();

        foreach (SelfTestCatalog::all() as $test) {
            $answers = [];
            foreach ($test['questions'] as $question) {
                $answers[] = $question['options'][count($question['options']) - 1]['value'];
            }
            $response = $this->actingAs($user)->post(route('exploration.tests.submit', $test['slug']), [
                'answers' => $answers,
                'duration_seconds' => 90,
            ]);
            $response->assertRedirect();
            $result = $user->selfTestResults()->where('test_slug', $test['slug'])->latest('id')->firstOrFail();
            $this->actingAs($user)->get(route('exploration.tests.result', [$test['slug'], $result->id]))
                ->assertOk()->assertSee($test['title']);
        }

        $this->assertSame(count(SelfTestCatalog::all()), $user->selfTestResults()->count());
    }

    public function test_test_results_are_isolated_between_users(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create(['email_verified_at' => now()]);

        $test = \App\Models\SelfTest::create(['slug'=>'who-5','title'=>'WHO-5','description'=>'Legacy','instrument'=>'legacy','estimated_minutes'=>2,'icon'=>'bi-heart','max_score'=>100,'is_validated'=>false,'sort_order'=>1]);
        $result = $owner->selfTestResults()->create(['self_test_id'=>$test->id,'test_slug'=>'who-5','total_score'=>40,'max_score'=>100,'level_key'=>'legacy','level_label'=>'Legacy','answers_encrypted'=>json_encode([1,2,3,4,5]),'completed_at'=>now()]);

        $this->flushSession();
        $this->actingAs($other)
            ->get(route('exploration.tests.result', ['who-5', $result->id]))
            ->assertNotFound();
    }

    public function test_all_thirty_mini_games_and_catalog_filters_render(): void
    {
        $user = User::factory()->create();
        $games = MiniGameCatalog::all();
        $this->assertCount(30, $games);
        $this->assertCount(30, collect($games)->pluck('slug')->unique());
        $this->assertSame([
            'puzzle-logika' => 12,
            'memori-konsentrasi' => 6,
            'strategi' => 7,
            'kata-bahasa' => 2,
            'refleksi-emosi' => 3,
        ], collect($games)->countBy('category')->all());
        $newGames = collect($games)->where('new_game', true);
        $this->assertCount(19, $newGames);
        $this->assertCount(19, $newGames->pluck('mechanic')->unique());
        $sudoku = MiniGameCatalog::find('sudoku');
        $this->assertSame(['mudah', 'sedang', 'sulit', 'ahli'], array_keys($sudoku['difficulties']));
        $numberRiddle = MiniGameCatalog::find('number-riddle');
        $this->assertSame(['mudah', 'sedang', 'sulit', 'ahli'], array_keys($numberRiddle['difficulties']));
        foreach ($games as $game) {
            $this->assertSame(60, $game['max_level'], $game['title'].' should expose sixty levels.');
            $this->assertCount(3, $game['worlds'], $game['title'].' should define three worlds.');
            $this->assertSame(['mudah', 'sedang', 'sulit', 'ahli'], array_keys($game['difficulties']), $game['title'].' should expose four difficulties.');
            $this->assertTrue((bool) $game['has_pause'], $game['title'].' should support pause.');
        }
        $this->assertContains('60 Level', $numberRiddle['tags']);
        foreach (collect($games)->where('new_game', true) as $game) {
            $this->actingAs($user)->get(route('exploration.games.show', $game['slug']))
                ->assertOk()->assertSee('data-game-slug="'.$game['slug'].'"', false);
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

        $catalogResponse = $this->actingAs($user)->get(route('exploration.games.index'))->assertOk();
        foreach ($games as $game) {
            $catalogResponse->assertSee(asset('images/mini-games/'.$game['slug'].'.svg'));
        }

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

    public function test_game_shell_has_pause_and_interactive_tutorial_controls(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('exploration.games.show', 'market-maker'))
            ->assertOk()
            ->assertSee('game-tutorial-dialog', false)
            ->assertSee('game-tutorial-track', false)
            ->assertSee('overlay-tutorial-btn', false)
            ->assertSee('game-pause-btn', false)
            ->assertSee('<details class="rr-game-controls-guide">', false)
            ->assertSee('<details class="rr-game-rank" aria-live="polite">', false)
            ->assertSee('Periksa modal, stok, pesanan pelanggan', false);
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

    public function test_number_riddle_expansion_preserves_an_existing_level_thirty_progress_record(): void
    {
        $user = User::factory()->create();
        $user->miniGameProgress()->create([
            'game_slug' => 'number-riddle',
            'difficulty' => 'mudah',
            'highest_unlocked_level' => 31,
            'highest_completed_level' => 30,
            'last_level' => 30,
            'best_score' => 420,
            'total_plays' => 18,
            'total_wins' => 12,
            'total_duration_seconds' => 900,
        ]);

        $this->actingAs($user)
            ->postJson(route('exploration.games.start', 'number-riddle'), ['difficulty' => 'mudah', 'level' => 31])
            ->assertOk()
            ->assertJsonPath('level', 31);

        $this->get(route('exploration.games.show', 'number-riddle'))
            ->assertOk()
            ->assertSee('data-max-level="60"', false);
        $this->assertDatabaseHas('mini_game_progress', [
            'user_id' => $user->id,
            'game_slug' => 'number-riddle',
            'highest_unlocked_level' => 31,
            'highest_completed_level' => 30,
            'best_score' => 420,
            'total_plays' => 18,
        ]);

        $user->miniGameProgress()->where('game_slug', 'number-riddle')->where('difficulty', 'mudah')
            ->update(['highest_unlocked_level' => 60]);
        $this->postJson(route('exploration.games.start', 'number-riddle'), ['difficulty' => 'mudah', 'level' => 60])
            ->assertOk()
            ->assertJsonPath('level', 60);

        $this->postJson(route('exploration.games.start', 'number-riddle'), ['difficulty' => 'mudah', 'level' => 61])
            ->assertStatus(422);

        $this->assertDatabaseHas('mini_game_progress', [
            'user_id' => $user->id,
            'game_slug' => 'number-riddle',
            'highest_unlocked_level' => 60,
            'highest_completed_level' => 30,
            'best_score' => 420,
            'total_plays' => 18,
        ]);
    }

    public function test_expanded_games_accept_legacy_progress_and_level_sixty(): void
    {
        $user = User::factory()->create();
        foreach ([
            'word-forge', 'cipher-cove', 'memory-cards', 'light-weaver', 'echo-rhythm', 'story-choices',
            'sudoku', 'minesweeper', 'flow-connect', 'maze-garden', 'color-sort',
            'tile-tactician', 'signal-sleuth', 'logic-lock', 'treasure-map', 'wildlife-rescue',
            'block-puzzle', 'number-merge', 'unblock-puzzle', 'word-search', 'snake', 'detektif-emosi',
            'pattern-pulse', 'memory-trail', 'star-route', 'quick-catch', 'balance-bridge', 'breath-orbit', 'market-maker',
        ] as $slug) {
            // Clear only this synthetic test user's hashed game-submit window so
            // the full compatibility matrix exercises routes without weakening limits.
            \Illuminate\Support\Facades\RateLimiter::clear(md5('game-submitgame|'.$user->id));
            $user->miniGameProgress()->create([
                'game_slug' => $slug,
                'difficulty' => 'mudah',
                'highest_unlocked_level' => 31,
                'highest_completed_level' => 30,
                'last_level' => 30,
                'best_score' => 875,
                'total_plays' => 14,
                'total_wins' => 10,
                'total_duration_seconds' => 620,
            ]);

            $gamePage = $this->actingAs($user)->get(route('exploration.games.show', $slug));
            $this->assertTrue($gamePage->isOk(), $slug.' redirected to '.($gamePage->headers->get('Location') ?? 'unknown'));
            $gamePage->assertSee('data-max-level="60"', false);
            $this->postJson(route('exploration.games.start', $slug), ['difficulty' => 'mudah', 'level' => 31])
                ->assertOk()
                ->assertJsonPath('level', 31);

            $user->miniGameProgress()->where('game_slug', $slug)->where('difficulty', 'mudah')
                ->update(['highest_unlocked_level' => 60]);
            $this->postJson(route('exploration.games.start', $slug), ['difficulty' => 'mudah', 'level' => 60])
                ->assertOk()
                ->assertJsonPath('level', 60);
            $this->postJson(route('exploration.games.start', $slug), ['difficulty' => 'mudah', 'level' => 61])
                ->assertStatus(422);

            $this->assertDatabaseHas('mini_game_progress', [
                'user_id' => $user->id,
                'game_slug' => $slug,
                'highest_unlocked_level' => 60,
                'highest_completed_level' => 30,
                'best_score' => 875,
                'total_plays' => 14,
            ]);
        }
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
        $this->assertCount(30, $themes->unique(), 'Each mini game should have its own music theme.');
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
        $c1 = $service->todayChallenges($day1, $user->id);
        $c2 = $service->todayChallenges($day2, $user->id);

        $this->assertCount(3, $c1);
        $this->assertNotSame($c1->pluck('id')->all(), $c2->pluck('id')->all());

        Carbon::setTestNow($day1);
        $target = $c1->firstWhere('activity_type', '!=', 'breathing');

        $this->actingAs($user)
            ->post(route('exploration.challenges.complete', $target), ['note' => 'Sudah mencoba aktivitas ini.', 'activity_confirmed' => '1'])
            ->assertStatus(409);

        $this->actingAs($user)
            ->post(route('exploration.challenges.start', $target))
            ->assertRedirect(route('exploration.index', ['bagian' => 'tantangan']));

        $this->actingAs($user)
            ->post(route('exploration.challenges.complete', $target), ['note' => str_repeat(' ', 20), 'activity_confirmed' => '1'])
            ->assertRedirect()
            ->assertSessionHasErrors('note');

        $this->actingAs($user)
            ->post(route('exploration.challenges.complete', $target), ['note' => 'Saya sudah melakukan aktivitas ini.', 'activity_confirmed' => '1'])
            ->assertRedirect(route('exploration.index', ['bagian' => 'tantangan']));

        $attempt = $user->dailyChallengeAttempts()->where('daily_challenge_id', $target->id)->firstOrFail();
        $this->actingAs($user)->get(route('exploration.challenges.result', $attempt))->assertOk()->assertSee('Saya sudah melakukan aktivitas ini.');
        $other = User::factory()->create(['email_verified_at' => now()]);
        $this->flushSession();
        $otherResult = $this->actingAs($other)->get(route('exploration.challenges.result', $attempt));
        $this->assertSame(404, $otherResult->status(), (string) $otherResult->headers->get('Location'));

        $this->assertDatabaseHas('user_daily_challenges', [
            'user_id' => $user->id,
            'daily_challenge_id' => $target->id,
        ]);
        $this->assertTrue($user->userAchievements()->whereHas('achievement', fn ($q) => $q->where('slug', 'tantangan-pertama'))->exists());
        $this->assertSame(1, $user->dailyChallengeCompletions()->count(), 'Repeated completion must not add another record.');

        // Non-today challenge rejected
        $otherChallenge = $c2->first();
        if (! $c1->contains('id', $otherChallenge->id)) {
            $this->flushSession();
            $this->actingAs($user)
                ->post(route('exploration.challenges.complete', $otherChallenge))
                ->assertNotFound();
        }

        Carbon::setTestNow();
    }

    public function test_daily_challenge_bank_has_one_hundred_distinct_items_and_personal_rotation_is_stable(): void
    {
        $catalog = \App\Support\DailyChallengeCatalog::all();
        $this->assertCount(100, $catalog);
        $this->assertCount(100, collect($catalog)->pluck('slug')->unique());
        $this->assertCount(100, collect($catalog)->pluck('description')->unique());

        $service = app(ExplorationService::class);
        $date = Carbon::create(2026, 12, 22, 0, 0, 0, 'Asia/Jakarta');
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $a1 = $service->todayChallenges($date, $userA->id);
        $a2 = $service->todayChallenges($date->copy(), $userA->id);
        $b = $service->todayChallenges($date, $userB->id);

        $this->assertCount(3, $a1);
        $this->assertSame($a1->pluck('id')->all(), $a2->pluck('id')->all());
        $this->assertNotSame($a1->pluck('id')->all(), $b->pluck('id')->all());
        $this->assertSame(3, $a1->pluck('category')->unique()->count());
    }

    public function test_breath_challenge_uses_server_start_time_before_completion(): void
    {
        $service = app(ExplorationService::class);
        $user = User::factory()->create();
        $day = Carbon::create(2026, 12, 22, 10, 0, 0, 'Asia/Jakarta');
        $challenge = null;
        for ($offset = 0; $offset < 40 && $challenge === null; $offset++) {
            $challenge = $service->todayChallenges($day->copy()->addDays($offset), $user->id)
                ->firstWhere('slug', 'latihan-pernapasan');
            if ($challenge) { $day->addDays($offset); }
        }
        $this->assertNotNull($challenge, 'The breathing activity should appear in the deterministic rotation.');

        Carbon::setTestNow($day);
        $this->actingAs($user)->post(route('exploration.challenges.start', $challenge))->assertRedirect();
        $payload = ['note' => 'Saya mengikuti napas alami dengan nyaman.', 'activity_confirmed' => '1'];
        $this->actingAs($user)->postJson(route('exploration.challenges.complete', $challenge), $payload)->assertStatus(422);

        Carbon::setTestNow($day->copy()->addMinutes($challenge->duration_minutes));
        $this->actingAs($user)->postJson(route('exploration.challenges.complete', $challenge), $payload)->assertOk()->assertJsonPath('status', 'ok');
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

        $test = \App\Models\SelfTest::create(['slug'=>'who-5','title'=>'WHO-5','description'=>'Legacy','instrument'=>'legacy','estimated_minutes'=>2,'icon'=>'bi-heart','max_score'=>100,'is_validated'=>false,'sort_order'=>1]);
        $user->selfTestResults()->create(['self_test_id'=>$test->id,'test_slug'=>'who-5','total_score'=>60,'max_score'=>100,'level_key'=>'legacy','level_label'=>'Legacy','answers_encrypted'=>json_encode([3,3,3,3,3]),'completed_at'=>now()]);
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
