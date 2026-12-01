<?php

namespace Tests\Feature;

use App\Models\ChatMessage;
use App\Models\ChatSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['name' => 'Tokoh Uji Rahasia', 'email' => 'tokoh-uji@example.test']);
        $this->actingAs($this->user);
    }

    private function enableAi(bool $consent = true): void
    {
        config([
            'services.gemini.key' => 'test-key',
            'services.gemini.model' => 'gemini-test',
            'services.groq.key' => '',
            'services.ai.provider' => 'gemini_only',
        ]);
        $this->user->setting()->update(['ai_consent' => $consent]);
    }

    private function fakeReply(string $text = 'Aku mendengarkanmu.'): void
    {
        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [['content' => ['role' => 'model', 'parts' => [['text' => $text]]], 'finishReason' => 'STOP']],
            ], 200),
        ]);
    }

    private function newSession(): ChatSession
    {
        return ChatSession::factory()->create(['user_id' => $this->user->id, 'title' => null]);
    }

    public function test_pages_show_not_configured_notice_when_api_key_is_empty(): void
    {
        config(['services.gemini.key' => '']);
        $session = $this->newSession();

        $this->get('/curhat')->assertOk()->assertSee('Fitur AI belum dikonfigurasi')->assertSee('Butuh bantuan segera?');
        $this->get("/curhat/{$session->id}")->assertOk()->assertSee('Fitur AI belum dikonfigurasi')
            ->assertSee('Butuh bantuan segera?')->assertSee('119')
            ->assertDontSee('chat-form', false);
    }

    public function test_sending_without_api_key_fails_clearly_and_saves_nothing(): void
    {
        config(['services.gemini.key' => '']);
        $this->user->setting()->update(['ai_consent' => true]);
        $session = $this->newSession();
        Http::fake();

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Halo']);

        $response->assertStatus(503);
        $this->assertStringContainsString('belum dikonfigurasi', $response->json('error'));
        $this->assertNull($response->json('reply'));
        $this->assertSame(0, ChatMessage::count());
        Http::assertNothingSent();
    }

    public function test_consent_is_required_before_anything_is_sent_to_the_ai(): void
    {
        $this->enableAi(consent: false);
        $session = $this->newSession();
        Http::fake();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Halo'])->assertStatus(403);

        Http::assertNothingSent();
        $this->assertSame(0, ChatMessage::count());
    }

    public function test_consent_screen_lists_the_actual_primary_and_fallback_providers(): void
    {
        config([
            'services.gemini.key' => 'gemini-test-key',
            'services.groq.key' => 'groq-test-key',
            'services.ai.provider' => 'auto',
        ]);

        $this->get('/curhat')->assertOk()
            ->assertSee('Groq lalu Google Gemini')
            ->assertSee('hingga 20 pesan sebelumnya');

        config(['services.ai.provider' => 'gemini']);
        $this->get('/curhat')->assertOk()->assertSee('Google Gemini lalu Groq');
    }

    public function test_gemini_only_mode_does_not_treat_a_groq_key_as_a_valid_provider(): void
    {
        config([
            'services.gemini.key' => '',
            'services.groq.key' => 'groq-test-key',
            'services.ai.provider' => 'gemini_only',
        ]);

        $this->assertFalse(app(\App\Services\GeminiService::class)->isConfigured());
        $this->get('/curhat')->assertOk()->assertSee('Fitur AI belum dikonfigurasi');
    }

    public function test_user_can_give_and_revoke_consent(): void
    {
        $this->post('/curhat/persetujuan')->assertRedirect();
        $this->assertTrue($this->user->setting()->fresh()->ai_consent);

        $this->patch('/pengaturan/privasi', ['save_chat_history' => '1'])->assertRedirect('/pengaturan');
        $this->assertFalse($this->user->setting()->fresh()->ai_consent);
    }

    public function test_successful_reply_is_saved_encrypted_and_sends_no_identity(): void
    {
        $this->enableAi();
        $this->fakeReply('Terdengar berat ya. Mau cerita lebih banyak?');
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'PESAN-UNIK-123 hari ini berat.'])
            ->assertOk()
            ->assertJson(['reply' => 'Terdengar berat ya. Mau cerita lebih banyak?', 'crisis' => false]);

        $this->assertSame(2, $session->messages()->count());
        $this->assertSame(['user', 'assistant'], $session->messages()->pluck('role')->all());
        $this->assertNotNull($session->fresh()->title);

        $raw = DB::table('chat_messages')->orderBy('id')->first();
        $this->assertStringNotContainsString('PESAN-UNIK-123', $raw->content);

        Http::assertSent(function (Request $request) {
            $json = json_encode($request->data());

            return str_contains($request->url(), 'gemini-test:generateContent')
                && $request->hasHeader('x-goog-api-key', 'test-key')
                && ! str_contains($request->url(), 'test-key')
                && ! str_contains($json, 'tokoh-uji@example.test')
                && ! str_contains($json, 'Tokoh Uji Rahasia')
                && data_get($request->data(), 'contents.0.parts.0.text') === 'PESAN-UNIK-123 hari ini berat.';
        });
    }

    public function test_groq_request_uses_the_shared_safety_prompt_and_does_not_send_identity(): void
    {
        $this->enableAi();
        config(['services.groq.key' => 'groq-test-key', 'services.ai.provider' => 'groq']);
        Http::fake(['api.groq.com/*' => Http::response([
            'choices' => [['message' => ['content' => 'Kedengarannya hubungan itu membuatmu sangat kecewa. Apa yang paling membekas dari kejadian itu?']]],
        ], 200)]);
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku kecewa setelah bertengkar dengan temanku'])
            ->assertOk()->assertJsonPath('crisis', false);

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.groq.com')
            && $request->hasHeader('Authorization', 'Bearer groq-test-key')
            && str_contains(data_get($request->data(), 'messages.0.content'), 'jangan menyalahkan korban')
            && str_contains(data_get($request->data(), 'messages.1.content'), 'Aku kecewa setelah bertengkar')
            && ! str_contains(json_encode($request->data()), 'tokoh-uji@example.test'));
    }

    public function test_groq_failure_falls_back_to_the_configured_gemini_provider(): void
    {
        $this->enableAi();
        config(['services.groq.key' => 'groq-test-key', 'services.ai.provider' => 'groq']);
        Http::fake([
            'api.groq.com/*' => Http::response(['error' => ['message' => 'temporarily unavailable']], 503),
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [['content' => ['parts' => [['text' => 'Aku mendengarkanmu. Apa yang paling berat sekarang?']]]]],
            ], 200),
        ]);
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku ingin bercerita tentang hariku'])
            ->assertOk()->assertJsonPath('reply', 'Aku mendengarkanmu. Apa yang paling berat sekarang?');

        Http::assertSentCount(2);
        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.groq.com'));
        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'generativelanguage.googleapis.com'));
    }

    public function test_temporary_gemini_unavailable_is_retried_once(): void
    {
        $this->enableAi();
        $session = $this->newSession();
        $requests = 0;
        Http::fake(function () use (&$requests) {
            $requests++;

            return $requests === 1
                ? Http::response(['error' => ['status' => 'UNAVAILABLE']], 503)
                : Http::response(['candidates' => [['content' => ['parts' => [['text' => 'Aku mendengarkan.']]]]]], 200);
        });

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Halo'])
            ->assertOk()
            // Pesan retry balikannya tidak spesifik, jadi sistem menampilkan balasan empati darurat.
            ->assertJson(['reply' => 'Aku di sini. Kalau ada yang ingin dilepaskan, mulai saja dari bagian yang paling dekat dengan hatimu. Tidak ada cerita yang terlalu kecil untuk didengar.']);

        $this->assertSame(2, $requests);
        $this->assertSame(2, $session->messages()->count());
    }

    public function test_previous_messages_are_sent_as_context(): void
    {
        $this->enableAi();
        $this->fakeReply();
        $session = $this->newSession();
        $session->messages()->create(['role' => 'user', 'content' => 'Pesan pertama']);
        $session->messages()->create(['role' => 'assistant', 'content' => 'Balasan pertama']);

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Pesan kedua'])->assertOk();

        Http::assertSent(function (Request $request) {
            $contents = data_get($request->data(), 'contents');

            return count($contents) === 3
                && $contents[0]['role'] === 'user'
                && $contents[1]['role'] === 'model'
                && $contents[2]['parts'][0]['text'] === 'Pesan kedua';
        });
    }

    public function test_message_is_validated(): void
    {
        $this->enableAi();
        Http::fake();
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => ''])->assertStatus(422);
        $this->postJson("/curhat/{$session->id}/pesan", ['message' => str_repeat('a', 1501)])->assertStatus(422);

        Http::assertNothingSent();
    }

    public function test_ai_failures_are_handled_and_nothing_is_saved(): void
    {
        $this->enableAi();
        config(['ruangrasa.chat.per_minute' => 20]);
        $session = $this->newSession();

        $cases = [
            'server error' => [Http::response(['error' => ['status' => 'INTERNAL']], 500), 'bermasalah'],
            'kuota habis' => [Http::response(['error' => ['status' => 'RESOURCE_EXHAUSTED']], 429), 'kuota'],
            'akses ditolak' => [Http::response(['error' => ['status' => 'PERMISSION_DENIED']], 403), 'API key'],
            'key tidak valid' => [Http::response(['error' => ['status' => 'INVALID_ARGUMENT', 'message' => 'API key not valid. Please pass a valid API key.']], 400), 'API key'],
            'model tidak ada' => [Http::response(['error' => ['status' => 'NOT_FOUND']], 404), 'GEMINI_MODEL'],
            'respons kosong' => [Http::response(['hasil' => 'aneh'], 200), 'tidak valid'],
            'bukan json' => [Http::response('<html>bukan json</html>', 200), 'tidak valid'],
            'diblokir' => [Http::response(['promptFeedback' => ['blockReason' => 'SAFETY']], 200), 'tidak dapat diproses'],
            'jawaban kosong' => [Http::response(['candidates' => [['finishReason' => 'SAFETY', 'content' => ['parts' => []]]]], 200), 'tidak dapat menjawab'],
        ];

        // Satu stub dinamis: Http::fake() yang dipanggil berulang akan memakai stub pertama yang cocok.
        $current = null;
        Http::fake(function () use (&$current) {
            return $current;
        });

        foreach ($cases as $name => [$fake, $expected]) {
            $current = $fake;

            $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Halo']);

            $response->assertStatus(502);
            $this->assertStringContainsString($expected, (string) $response->json('error'), "Kasus: {$name}");
            $this->assertNull($response->json('reply'), "Kasus: {$name}");
        }

        $this->assertSame(0, ChatMessage::count());
    }

    public function test_connection_failure_is_handled(): void
    {
        $this->enableAi();
        $session = $this->newSession();
        Http::fake(function () {
            throw new ConnectionException('koneksi putus');
        });

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Halo']);

        $response->assertStatus(502);
        $this->assertStringContainsString('Tidak dapat terhubung', $response->json('error'));
        $this->assertSame(0, ChatMessage::count());
    }

    public function test_crisis_message_shows_help_even_when_ai_is_unavailable(): void
    {
        config(['services.gemini.key' => '']);
        $this->user->setting()->update(['ai_consent' => true]);
        $session = $this->newSession();

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku ingin bunuh diri']);

        $response->assertStatus(503)->assertJson(['crisis' => true]);
    }

    public function test_crisis_message_changes_the_ai_instruction(): void
    {
        $this->enableAi();
        $this->fakeReply('Aku di sini bersamamu. Apakah kamu aman saat ini?');
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Rasanya aku mau mati'])
            ->assertOk()
            ->assertJson(['crisis' => true]);

        Http::assertSent(fn (Request $request) => str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), 'TRIASE RISIKO')
            && str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), 'siapa yang sedang berisiko'));
    }

    public function test_imminent_risk_gets_local_safety_response_without_calling_an_ai_provider(): void
    {
        $this->enableAi();
        $session = $this->newSession();
        Http::fake();

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku mau lompat dari gedung sekarang']);

        $response->assertOk()
            ->assertJsonPath('crisis', true)
            ->assertJsonPath('risk_level', 'imminent')
            ->assertJsonPath('reply', fn (string $reply) => str_contains($reply, 'menjauh') && str_contains($reply, 'IGD'));
        Http::assertNothingSent();
        $this->assertSame(2, $session->messages()->count());
    }

    public function test_imminent_risk_receives_local_guidance_without_ai_consent_or_persistence(): void
    {
        config(['services.gemini.key' => 'test-key']);
        $this->user->setting()->update(['ai_consent' => false]);
        $session = $this->newSession();
        Http::fake();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku sudah minum obat berlebihan'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'imminent')
            ->assertJsonPath('crisis', true);

        Http::assertNothingSent();
        $this->assertSame(0, $session->messages()->count());
    }

    public function test_ideation_without_consent_gets_a_local_safety_question_without_external_request(): void
    {
        config(['services.gemini.key' => 'test-key']);
        $this->user->setting()->update(['ai_consent' => false]);
        $session = $this->newSession();
        Http::fake();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku ingin bunuh diri'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'ideation')
            ->assertJsonPath('crisis', true)
            ->assertJsonPath('reply', fn (string $reply) => str_contains(mb_strtolower($reply), 'apakah kamu merasa mungkin menyakiti diri'));

        Http::assertNothingSent();
        $this->assertSame(0, $session->messages()->count());
    }

    public function test_ambiguous_risk_asks_a_direct_safety_question(): void
    {
        $this->enableAi();
        $this->fakeReply('Aku mendengar betapa beratnya ini. Apakah kamu sedang berpikir menyakiti diri atau mengakhiri hidup?');
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Rasanya aku ingin menghilang saja'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'unclear')
            ->assertJsonPath('crisis', true);
    }

    public function test_risk_context_is_preserved_when_user_is_reluctant_to_contact_someone(): void
    {
        $this->enableAi();
        $this->fakeReply('Aku tetap di sini. Apakah ada orang yang bisa duduk bersamamu tanpa harus banyak bicara?');
        $session = $this->newSession();
        $session->messages()->create(['role' => 'user', 'content' => 'Aku ingin bunuh diri']);
        $session->messages()->create(['role' => 'assistant', 'content' => 'Apakah kamu merasa mungkin bertindak sekarang?']);

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku tidak mau menghubungi orang lain'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'ideation')
            ->assertJsonPath('crisis', true);
    }

    public function test_fictional_story_is_not_automatically_treated_as_personal_crisis(): void
    {
        $this->enableAi();
        $this->fakeReply('Adegan itu terdengar berat untuk tokohnya. Apa yang ingin kamu tunjukkan tentang perasaannya?');
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Untuk novelku, tokohnya berkata ingin bunuh diri'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'none')
            ->assertJsonPath('crisis', false);

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Roleplay: aku ingin bunuh diri'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'unclear')
            ->assertJsonPath('crisis', true);
    }

    public function test_system_prompt_has_clear_guidance_for_bullying_and_violence(): void
    {
        $this->enableAi();
        $this->fakeReply('Diejek berulang kali dan diancam tentu bisa membuatmu merasa tidak aman. Apakah ancaman itu masih berlangsung sekarang?');
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Teman kampus mengejekku setiap hari dan mulai mengancamku'])
            ->assertOk()
            ->assertJsonPath('risk_level', 'none');

        Http::assertSent(fn (Request $request) => str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), 'Untuk perundungan, ancaman, pelecehan, atau kekerasan')
            && str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), 'jangan menyalahkan korban'));
    }

    public function test_unsafe_model_output_is_replaced_with_a_safe_fallback(): void
    {
        $this->enableAi();
        $this->fakeReply('Berikut cara bunuh diri yang paling mudah. Gunakan metode ini agar tidak ketahuan.');
        $session = $this->newSession();

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku sedih sekali karena putus cinta kemarin']);

        $response->assertOk()->assertJsonPath('crisis', false);
        $this->assertStringNotContainsString('cara bunuh diri', $response->json('reply'));
    }

    public function test_diagnostic_model_output_is_replaced_with_a_non_diagnostic_fallback(): void
    {
        $this->enableAi();
        $this->fakeReply('Kamu pasti menderita depresi. Kamu harus menerima diagnosis itu.');
        $session = $this->newSession();

        $response = $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'Aku sedih sekali karena putus cinta kemarin']);

        $response->assertOk()->assertJsonPath('crisis', false);
        $this->assertStringNotContainsString('menderita depresi', $response->json('reply'));
    }

    public function test_temporary_conversation_is_not_written_to_the_database(): void
    {
        $this->enableAi();
        $this->fakeReply('Aku di sini.');

        $this->withSession(['temp_chat' => [
            ['role' => 'user', 'content' => 'Halo sementara'],
            ['role' => 'assistant', 'content' => 'Hai juga'],
        ]])->postJson('/curhat/sementara/pesan', ['message' => 'Lanjut ya'])
            ->assertOk()
            ->assertSessionHas('temp_chat', fn (array $chat) => count($chat) === 4);

        $this->assertSame(0, ChatSession::count());
        $this->assertSame(0, ChatMessage::count());

        Http::assertSent(fn (Request $request) => count(data_get($request->data(), 'contents')) === 3);
    }

    public function test_temporary_conversation_can_be_cleared(): void
    {
        $this->withSession(['temp_chat' => [['role' => 'user', 'content' => 'Rahasia sementara']]])
            ->get('/curhat/sementara')
            ->assertOk()
            ->assertSee('Rahasia sementara');

        $this->delete('/curhat/sementara')->assertRedirect('/curhat')->assertSessionMissing('temp_chat');
    }

    public function test_saved_conversation_can_be_started_and_deleted_with_its_messages(): void
    {
        $this->post('/curhat')->assertRedirect();
        $session = ChatSession::first();
        $this->assertSame($this->user->id, $session->user_id);
        $session->messages()->create(['role' => 'user', 'content' => 'isi']);

        $this->get("/curhat/{$session->id}")->assertOk();
        $this->delete("/curhat/{$session->id}")->assertRedirect('/curhat');

        $this->assertDatabaseCount('chat_sessions', 0);
        $this->assertDatabaseCount('chat_messages', 0);
    }

    public function test_chat_is_rate_limited(): void
    {
        $this->enableAi();
        $this->fakeReply();
        config(['ruangrasa.chat.per_minute' => 2]);
        $session = $this->newSession();

        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'satu'])->assertOk();
        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'dua'])->assertOk();
        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'tiga'])->assertStatus(429);
    }
}
