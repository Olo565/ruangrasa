<?php

namespace Tests\Feature;

use App\Models\DailySelfReflection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KenaliDirimuTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_cannot_open_kenali_dirimu(): void
    {
        $this->get(route('kenali-dirimu.index'))->assertRedirect('/masuk');
    }

    public function test_user_can_save_and_view_encrypted_daily_reflection(): void
    {
        $user = User::factory()->create();
        $answer = 'Saya merasa terbantu setelah beristirahat.';

        $this->actingAs($user)->get(route('kenali-dirimu.index'))->assertOk()->assertSee('Belum tersedia');
        $this->post(route('kenali-dirimu.reflection.store'), ['answer' => $answer])->assertRedirect(route('kenali-dirimu.index'));

        $reflection = DailySelfReflection::where('user_id', $user->id)->firstOrFail();
        $this->assertSame($answer, $reflection->answer_encrypted);
        $this->assertNotSame($answer, $reflection->getRawOriginal('answer_encrypted'));
        $this->actingAs($user)->get(route('kenali-dirimu.index'))->assertOk()->assertSee($answer);
    }

    public function test_user_can_only_have_one_reflection_per_day_and_cannot_read_another_users_history(): void
    {
        $this->withoutMiddleware(\Illuminate\Auth\Middleware\EnsureEmailIsVerified::class);
        $first = User::factory()->create();
        $second = User::factory()->create();
        $first->forceFill(['email_verified_at' => now()])->save();
        $second->forceFill(['email_verified_at' => now()])->save();
        $this->actingAs($first)->post(route('kenali-dirimu.reflection.store'), ['answer' => 'Catatan milik pengguna pertama.'])->assertRedirect();
        $this->actingAs($first)->post(route('kenali-dirimu.reflection.store'), ['answer' => 'Catatan yang diperbarui.'])->assertRedirect();
        $this->assertDatabaseCount('daily_self_reflections', 1);
        $this->assertCount(0, $second->dailySelfReflections()->get());
    }

    public function test_invalid_reflection_is_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('kenali-dirimu.reflection.store'), ['answer' => 'x'])
            ->assertSessionHasErrors('answer');
    }
}
