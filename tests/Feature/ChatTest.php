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
        config(['services.gemini.key' => 'test-key', 'services.gemini.model' => 'gemini-test']);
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

        $this->get('/curhat')->assertOk()->assertSee('Fitur AI belum dikonfigurasi');
        $this->get("/curhat/{$session->id}")->assertOk()->assertSee('Fitur AI belum dikonfigurasi')->assertDontSee('chat-form', false);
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
            ->assertJson(['reply' => 'Aku mendengarkanmu. Ceritakan saja apa pun yang sedang kamu rasakan atau dialami, nggak ada yang terlalu kecil untuk dibicarakan di sini.']);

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

        Http::assertSent(fn (Request $request) => str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), 'PERHATIAN')
            && str_contains(data_get($request->data(), 'systemInstruction.parts.0.text'), '119'));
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
