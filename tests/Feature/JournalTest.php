<?php

namespace Tests\Feature;

use App\Models\JournalEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class JournalTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->actingAs($this->user);
    }

    public function test_user_can_create_and_read_a_journal(): void
    {
        $this->post('/jurnal', [
            'title' => 'Hari yang panjang',
            'body' => 'Hari ini aku belajar menarik napas pelan-pelan.',
            'mood' => 'tenang',
            'entry_date' => now()->toDateString(),
        ])->assertRedirect();

        $entry = JournalEntry::first();
        $this->assertSame($this->user->id, $entry->user_id);
        $this->assertSame('tenang', $entry->mood->value);

        $this->get("/jurnal/{$entry->id}")->assertOk()->assertSee('Hari yang panjang')->assertSee('menarik napas pelan-pelan');
        $this->get('/jurnal')->assertOk()->assertSee('Hari yang panjang');
    }

    public function test_journal_form_can_start_with_a_selected_writing_prompt(): void
    {
        $user = User::factory()->create(['email_verified_at' => now()]);

        $this->actingAs($user)
            ->get(route('journal.create', ['prompt' => 'Hal yang paling memenuhi pikiranku hari ini...']))
            ->assertOk()
            ->assertSeeText('Hal yang paling memenuhi pikiranku hari ini...');
    }

    public function test_journal_content_is_encrypted_at_rest(): void
    {
        $this->post('/jurnal', ['title' => 'JUDUL-UNIK-XYZ', 'body' => 'ISI-UNIK-XYZ'])->assertRedirect();

        $raw = DB::table('journal_entries')->first();
        $this->assertStringNotContainsString('ISI-UNIK-XYZ', $raw->body);
        $this->assertStringNotContainsString('JUDUL-UNIK-XYZ', (string) $raw->title);
        $this->assertSame('ISI-UNIK-XYZ', JournalEntry::first()->body);
    }

    public function test_journal_input_is_validated(): void
    {
        $this->post('/jurnal', ['body' => ''])->assertSessionHasErrors('body');
        $this->post('/jurnal', ['body' => str_repeat('a', 5001)])->assertSessionHasErrors('body');
        $this->post('/jurnal', ['body' => 'ok', 'mood' => 'galau'])->assertSessionHasErrors('mood');
        $this->post('/jurnal', ['body' => 'ok', 'entry_date' => now()->addDays(2)->toDateString()])->assertSessionHasErrors('entry_date');
        $this->post('/jurnal', ['body' => 'ok', 'title' => str_repeat('b', 121)])->assertSessionHasErrors('title');

        $this->assertDatabaseCount('journal_entries', 0);
    }

    public function test_user_can_update_and_delete_a_journal(): void
    {
        $entry = JournalEntry::factory()->create(['user_id' => $this->user->id, 'body' => 'isi lama']);

        $this->put("/jurnal/{$entry->id}", ['body' => 'isi baru yang sudah dikoreksi', 'title' => 'Judul baru'])
            ->assertRedirect("/jurnal/{$entry->id}");
        $this->assertSame('isi baru yang sudah dikoreksi', $entry->fresh()->body);

        $this->delete("/jurnal/{$entry->id}")->assertRedirect('/jurnal');
        $this->assertDatabaseMissing('journal_entries', ['id' => $entry->id]);
    }

    public function test_script_tags_in_journal_are_escaped(): void
    {
        $entry = JournalEntry::factory()->create(['user_id' => $this->user->id, 'body' => '<script>alert(1)</script>']);

        $this->get("/jurnal/{$entry->id}")->assertOk()
            ->assertDontSee('<script>alert(1)</script>', false)
            ->assertSee('&lt;script&gt;alert(1)&lt;/script&gt;', false);
    }
}
