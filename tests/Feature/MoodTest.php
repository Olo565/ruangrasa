<?php

namespace Tests\Feature;

use App\Models\MoodEntry;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MoodTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->actingAs($this->user);
    }

    public function test_user_can_check_in_with_optional_fields(): void
    {
        $this->post('/perasaan', ['mood' => 'cemas', 'intensity' => 4, 'note' => 'Besok presentasi'])->assertRedirect();
        $this->post('/perasaan', ['mood' => 'tenang'])->assertRedirect();

        $this->assertDatabaseCount('mood_entries', 2);
        $this->assertDatabaseHas('mood_entries', ['user_id' => $this->user->id, 'mood' => 'cemas', 'intensity' => 4]);
        $this->assertDatabaseHas('mood_entries', ['user_id' => $this->user->id, 'mood' => 'tenang', 'intensity' => null]);
    }

    public function test_all_seven_moods_are_accepted(): void
    {
        foreach (['sedih', 'lelah', 'kecewa', 'cemas', 'marah', 'tenang', 'bahagia'] as $mood) {
            $this->post('/perasaan', ['mood' => $mood])->assertSessionHasNoErrors();
        }

        $this->assertDatabaseCount('mood_entries', 7);
    }

    public function test_mood_input_is_validated(): void
    {
        $this->post('/perasaan', [])->assertSessionHasErrors('mood');
        $this->post('/perasaan', ['mood' => 'galau'])->assertSessionHasErrors('mood');
        $this->post('/perasaan', ['mood' => 'sedih', 'intensity' => 6])->assertSessionHasErrors('intensity');
        $this->post('/perasaan', ['mood' => 'sedih', 'intensity' => 0])->assertSessionHasErrors('intensity');
        $this->post('/perasaan', ['mood' => 'sedih', 'note' => str_repeat('x', 501)])->assertSessionHasErrors('note');
        $this->post('/perasaan', ['mood' => 'sedih', 'entry_date' => now()->addDay()->toDateString()])->assertSessionHasErrors('entry_date');

        $this->assertDatabaseCount('mood_entries', 0);
    }

    public function test_user_can_correct_and_delete_a_check_in(): void
    {
        $entry = MoodEntry::factory()->create(['user_id' => $this->user->id, 'mood' => 'sedih', 'intensity' => 2]);

        $this->get("/perasaan/{$entry->id}/ubah")->assertOk();
        $this->put("/perasaan/{$entry->id}", ['mood' => 'lelah', 'intensity' => 3, 'note' => 'Sebenarnya capek'])
            ->assertRedirect();
        $this->assertSame('lelah', $entry->fresh()->mood->value);
        $this->assertSame('Sebenarnya capek', $entry->fresh()->note);

        $this->delete("/perasaan/{$entry->id}")->assertRedirect();
        $this->assertDatabaseMissing('mood_entries', ['id' => $entry->id]);
    }

    public function test_calendar_and_chart_page_render(): void
    {
        MoodEntry::factory()->create(['user_id' => $this->user->id, 'mood' => 'bahagia', 'entry_date' => now()->toDateString()]);

        $this->get('/kalender')->assertOk()->assertSee('mood-chart', false);
        $this->get('/kalender?bulan=2026-10')->assertOk()->assertSee('Oktober 2026');
        $this->get('/kalender?bulan=bukan-bulan')->assertOk();
    }

    public function test_history_filters_by_date(): void
    {
        MoodEntry::factory()->create(['user_id' => $this->user->id, 'mood' => 'marah', 'entry_date' => '2026-09-01']);
        MoodEntry::factory()->create(['user_id' => $this->user->id, 'mood' => 'tenang', 'entry_date' => '2026-09-02']);

        $this->get('/riwayat?tab=perasaan&tanggal=2026-09-01')->assertOk()->assertSee('Marah')->assertDontSee('Tenang');
    }
}
