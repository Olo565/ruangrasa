<?php

namespace Tests\Feature;

use App\Enums\Mood;
use App\Models\JournalEntry;
use App\Models\MoodEntry;
use App\Models\User;
use App\Services\ReflectionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReflectionServiceTest extends TestCase
{
    use RefreshDatabase;

    public function test_summary_uses_only_real_data(): void
    {
        $user = User::factory()->create();
        MoodEntry::factory()->count(3)->create(['user_id' => $user->id, 'mood' => 'cemas', 'intensity' => 4, 'entry_date' => now()->subDay()->toDateString()]);
        MoodEntry::factory()->create(['user_id' => $user->id, 'mood' => 'tenang', 'intensity' => 2, 'entry_date' => now()->toDateString()]);
        MoodEntry::factory()->create(['user_id' => $user->id, 'mood' => 'sedih', 'entry_date' => now()->subDays(10)->toDateString()]);
        JournalEntry::factory()->create(['user_id' => $user->id, 'entry_date' => now()->toDateString()]);

        $result = app(ReflectionService::class)->weekly($user);

        $this->assertSame(4, $result['checkins']);
        $this->assertSame(2, $result['days']);
        $this->assertSame(1, $result['journals']);
        $this->assertSame(Mood::Cemas, $result['top']);
        $this->assertEquals(3.5, $result['avg_intensity']);
        $this->assertSame(3, $result['distribution']['cemas']);
        $this->assertSame(0, $result['distribution']['sedih']);
    }

    public function test_summary_is_honest_when_there_is_no_data(): void
    {
        $result = app(ReflectionService::class)->weekly(User::factory()->create());

        $this->assertSame(0, $result['checkins']);
        $this->assertNull($result['top']);
        $this->assertNull($result['avg_intensity']);
        $this->assertStringContainsString('Belum ada catatan', $result['lines'][0]);
    }

    public function test_summary_never_contains_diagnostic_language(): void
    {
        $user = User::factory()->create();
        MoodEntry::factory()->count(5)->create(['user_id' => $user->id, 'mood' => 'sedih', 'intensity' => 5, 'entry_date' => now()->toDateString()]);

        $text = strtolower(implode(' ', app(ReflectionService::class)->weekly($user)['lines']));

        foreach (['depresi', 'gangguan', 'diagnosis', 'penyakit'] as $word) {
            $this->assertStringNotContainsString($word, $text);
        }
    }
}
