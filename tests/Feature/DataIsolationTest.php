<?php

namespace Tests\Feature;

use App\Models\ChatSession;
use App\Models\JournalEntry;
use App\Models\MoodEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

/** Pengguna hanya boleh mengakses datanya sendiri; ID milik orang lain harus 404. */
class DataIsolationTest extends TestCase
{
    use RefreshDatabase;

    private User $alice;

    private User $bob;

    protected function setUp(): void
    {
        parent::setUp();

        $this->alice = User::factory()->create(['name' => 'Alice Uji']);
        $this->bob = User::factory()->create(['name' => 'Bob Uji']);
    }

    public function test_guests_cannot_open_private_pages(): void
    {
        foreach (['/dashboard', '/jurnal', '/jurnal/baru', '/perasaan', '/kalender', '/curhat', '/musik', '/riwayat', '/pengaturan'] as $url) {
            $this->get($url)->assertRedirect('/masuk');
        }
    }

    public function test_user_cannot_read_change_or_delete_another_users_journal(): void
    {
        $entry = JournalEntry::factory()->create(['user_id' => $this->alice->id, 'body' => 'RAHASIA-JURNAL-ALICE']);

        $this->actingAs($this->bob);
        $this->get("/jurnal/{$entry->id}")->assertNotFound();
        $this->get("/jurnal/{$entry->id}/ubah")->assertNotFound();
        $this->put("/jurnal/{$entry->id}", ['body' => 'dibajak'])->assertNotFound();
        $this->delete("/jurnal/{$entry->id}")->assertNotFound();

        $this->assertSame('RAHASIA-JURNAL-ALICE', $entry->fresh()->body);
        $this->assertSame($this->alice->id, $entry->fresh()->user_id);
    }

    public function test_user_cannot_change_or_delete_another_users_mood_entry(): void
    {
        $entry = MoodEntry::factory()->create(['user_id' => $this->alice->id, 'mood' => 'sedih']);

        $this->actingAs($this->bob);
        $this->get("/perasaan/{$entry->id}/ubah")->assertNotFound();
        $this->put("/perasaan/{$entry->id}", ['mood' => 'bahagia'])->assertNotFound();
        $this->delete("/perasaan/{$entry->id}")->assertNotFound();

        $this->assertSame('sedih', $entry->fresh()->mood->value);
    }

    public function test_user_cannot_open_message_or_delete_another_users_chat(): void
    {
        $session = ChatSession::factory()->create(['user_id' => $this->alice->id, 'title' => 'Judul Rahasia Alice']);
        $session->messages()->create(['role' => 'user', 'content' => 'PESAN-RAHASIA-ALICE']);

        config(['services.gemini.key' => 'test-key']);
        $this->bob->setting()->update(['ai_consent' => true]);
        Http::fake();

        $this->actingAs($this->bob);
        $this->get("/curhat/{$session->id}")->assertNotFound();
        $this->postJson("/curhat/{$session->id}/pesan", ['message' => 'halo'])->assertNotFound();
        $this->delete("/curhat/{$session->id}")->assertNotFound();

        Http::assertNothingSent();
        $this->assertDatabaseCount('chat_messages', 1);
        $this->assertDatabaseHas('chat_sessions', ['id' => $session->id]);
    }

    public function test_lists_never_leak_other_users_content(): void
    {
        JournalEntry::factory()->create(['user_id' => $this->alice->id, 'title' => 'JUDUL-ALICE', 'body' => 'ISI-ALICE']);
        MoodEntry::factory()->create(['user_id' => $this->alice->id, 'note' => 'CATATAN-ALICE']);
        ChatSession::factory()->create(['user_id' => $this->alice->id, 'title' => 'CERITA-ALICE']);

        $this->actingAs($this->bob);

        foreach (['/jurnal', '/riwayat?tab=jurnal', '/riwayat?tab=perasaan', '/riwayat?tab=curhat', '/curhat', '/perasaan', '/dashboard', '/kalender'] as $url) {
            $response = $this->get($url)->assertOk();
            $response->assertDontSee('JUDUL-ALICE')->assertDontSee('ISI-ALICE')->assertDontSee('CATATAN-ALICE')->assertDontSee('CERITA-ALICE');
        }

        $export = $this->get('/pengaturan/ekspor')->assertOk()->streamedContent();
        $this->assertStringNotContainsString('ISI-ALICE', $export);
        $this->assertStringNotContainsString('CATATAN-ALICE', $export);
        $this->assertStringNotContainsString('CERITA-ALICE', $export);
    }

    public function test_user_cannot_delete_another_users_saved_music_track(): void
    {
        $track = $this->alice->savedMusicTracks()->create([
            'provider' => 'jamendo',
            'track_id' => '12345',
            'title' => 'Lagu Alice',
            'artist' => 'Musisi Alice',
            'source_url' => 'https://www.jamendo.com/track/12345/lagu-alice',
            'audio_url' => 'https://mp3d.jamendo.com/?trackid=12345',
        ]);

        $this->actingAs($this->bob);
        $this->delete("/musik/playlist/{$track->id}")->assertNotFound();

        $this->assertDatabaseHas('saved_music_tracks', ['id' => $track->id, 'user_id' => $this->alice->id]);
    }

    public function test_user_changing_url_id_to_another_users_id_returns_404(): void
    {
        // Simulasi persis: Alice punya data (mis. 12), Bob punya data (mis. 13)
        $aliceJournal = JournalEntry::factory()->create(['user_id' => $this->alice->id, 'title' => 'Alice Data 12']);
        $bobJournal = JournalEntry::factory()->create(['user_id' => $this->bob->id, 'title' => 'Bob Data 13']);

        $aliceMood = MoodEntry::factory()->create(['user_id' => $this->alice->id]);
        $bobMood = MoodEntry::factory()->create(['user_id' => $this->bob->id]);

        $aliceChat = ChatSession::factory()->create(['user_id' => $this->alice->id]);
        $bobChat = ChatSession::factory()->create(['user_id' => $this->bob->id]);

        // Alice login
        $this->actingAs($this->alice);

        // Alice bisa buka datanya sendiri
        $this->get("/jurnal/{$aliceJournal->id}")->assertOk();
        $this->get("/curhat/{$aliceChat->id}")->assertOk();

        // Alice mencoba iseng mengganti ID di URL ke ID milik Bob -> wajib 404
        $this->get("/jurnal/{$bobJournal->id}")->assertNotFound();
        $this->get("/jurnal/{$bobJournal->id}/ubah")->assertNotFound();
        $this->put("/jurnal/{$bobJournal->id}", ['body' => 'coba ubah'])->assertNotFound();
        $this->delete("/jurnal/{$bobJournal->id}")->assertNotFound();

        $this->get("/curhat/{$bobChat->id}")->assertNotFound();
        $this->delete("/curhat/{$bobChat->id}")->assertNotFound();

        $this->get("/perasaan/{$bobMood->id}/ubah")->assertNotFound();
        $this->put("/perasaan/{$bobMood->id}", ['mood' => 'tenang'])->assertNotFound();
        $this->delete("/perasaan/{$bobMood->id}")->assertNotFound();
    }
}
