<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PageTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_are_available_to_guests(): void
    {
        $this->get('/')->assertOk()->assertSee('Dengarkan dirimu, satu hari demi satu hari.');
        $this->get('/bantuan')->assertOk()->assertSee('112')->assertSee('119');
        $this->get('/privasi')->assertOk()->assertSee('Kebijakan Privasi');
        $this->get('/masuk')->assertOk();
        $this->get('/daftar')->assertOk();
    }

    public function test_landing_page_has_no_fake_statistics(): void
    {
        $this->get('/')->assertDontSee('pengguna aktif')->assertDontSee('testimoni');
    }

    public function test_logged_in_user_is_redirected_away_from_login(): void
    {
        $this->actingAs(User::factory()->create())->get('/masuk')->assertRedirect('/dashboard');
    }

    public function test_dashboard_renders_for_new_user(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/dashboard')
            ->assertOk()
            ->assertSee('Check-in cepat')
            ->assertSee('Belum ada catatan dalam 7 hari terakhir');
    }

    public function test_unknown_page_returns_custom_404(): void
    {
        $this->get('/halaman-yang-tidak-ada')->assertNotFound();
    }

    public function test_security_headers_are_set(): void
    {
        $this->get('/')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY');
    }
}
