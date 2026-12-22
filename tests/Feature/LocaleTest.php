<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_choose_language_and_it_is_kept_in_session_cookie(): void
    {
        $response = $this->post(route('locale.update', 'en'));
        $response->assertRedirect()->assertCookie('ruangrasa_locale', 'en');
        $this->get(route('home'))->assertOk()->assertSee('<html lang="en"', false)->assertSee('Help');
    }

    public function test_authenticated_language_is_saved_on_the_account(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->post(route('locale.update', 'en'))->assertRedirect();
        $this->assertSame('en', $user->fresh()->locale);
        $this->actingAs($user->fresh())->get(route('dashboard'))->assertOk()->assertSee('<html lang="en"', false);
    }

    public function test_unlisted_locale_is_rejected(): void
    {
        $this->post(route('locale.update', 'xx'))->assertNotFound();
    }
}
