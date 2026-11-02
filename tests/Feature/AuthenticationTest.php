<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\EmailDomainChecker;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/masuk');
    }

    public function test_user_can_register(): void
    {
        Notification::fake();

        $response = $this->post('/daftar', [
            'name' => 'Rani',
            'email' => 'Rani@Example.com',
            'password' => 'Rahasia12345',
            'password_confirmation' => 'Rahasia12345',
        ]);

        $response->assertRedirect('/email/verifikasi');
        $this->assertAuthenticated();

        $user = User::where('email', 'rani@example.com')->first();
        $this->assertNotNull($user);
        $this->assertNotSame('Rahasia12345', $user->password);
        $this->assertTrue(Hash::check('Rahasia12345', $user->password));
        $this->assertNull($user->email_verified_at);
        Notification::assertSentTo($user, VerifyEmail::class);
        $this->assertDatabaseHas('user_settings', ['user_id' => $user->id, 'ai_consent' => false]);
    }

    public function test_registration_rejects_email_with_nonexistent_domain(): void
    {
        app()->instance(EmailDomainChecker::class, new class extends EmailDomainChecker
        {
            public function hasMailRecord(string $email): bool
            {
                return ! str_ends_with($email, '.invalid');
            }
        });

        $this->post('/daftar', [
            'name' => 'Rani',
            'email' => 'rani@domain-yang-tidak-ada.invalid',
            'password' => 'Rahasia12345',
            'password_confirmation' => 'Rahasia12345',
        ])->assertSessionHasErrors('email');

        $this->assertDatabaseCount('users', 0);
    }

    public function test_registration_is_validated(): void
    {
        User::factory()->create(['email' => 'a@example.com']);

        $this->post('/daftar', [
            'name' => '',
            'email' => 'a@example.com',
            'password' => 'lemah',
            'password_confirmation' => 'beda',
        ])->assertSessionHasErrors(['name', 'email', 'password']);

        $this->assertGuest();
        $this->assertDatabaseCount('users', 1);
    }

    public function test_password_must_contain_letters_and_numbers(): void
    {
        $this->post('/daftar', [
            'name' => 'Budi',
            'email' => 'budi@example.com',
            'password' => 'hanyahuruf',
            'password_confirmation' => 'hanyahuruf',
        ])->assertSessionHasErrors('password');
    }

    public function test_user_can_login_and_logout(): void
    {
        User::factory()->create(['email' => 'b@example.com']);

        $this->post('/masuk', ['email' => 'B@example.com', 'password' => UserFactory::TEST_PASSWORD])
            ->assertRedirect('/dashboard');
        $this->assertAuthenticated();

        $this->post('/keluar')->assertRedirect('/');
        $this->assertGuest();
    }

    public function test_unverified_user_must_verify_before_using_the_app(): void
    {
        $user = User::factory()->unverified()->create(['email' => 'belum-verified@example.com']);

        $this->post('/masuk', ['email' => $user->email, 'password' => UserFactory::TEST_PASSWORD])
            ->assertRedirect('/email/verifikasi');

        $this->get('/dashboard')->assertRedirect('/email/verifikasi');
        $this->assertAuthenticatedAs($user);
    }

    public function test_signed_verification_link_marks_email_as_verified(): void
    {
        $user = User::factory()->unverified()->create(['email' => 'verify@example.com']);
        $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
            'id' => $user->id,
            'hash' => sha1($user->getEmailForVerification()),
        ]);

        $this->actingAs($user)->get($url)->assertRedirect('/dashboard');
        $this->assertNotNull($user->fresh()->email_verified_at);
    }

    public function test_login_fails_with_wrong_password_without_revealing_which_part_is_wrong(): void
    {
        User::factory()->create(['email' => 'c@example.com']);

        $this->from('/masuk')->post('/masuk', ['email' => 'c@example.com', 'password' => 'salah-total'])
            ->assertSessionHasErrors(['email' => 'Email atau password tidak cocok.']);
        $this->post('/masuk', ['email' => 'tidak-ada@example.com', 'password' => 'apa-saja-123'])
            ->assertSessionHasErrors(['email' => 'Email atau password tidak cocok.']);

        $this->assertGuest();
    }

    public function test_login_is_rate_limited(): void
    {
        User::factory()->create(['email' => 'd@example.com']);

        for ($i = 0; $i < 6; $i++) {
            $this->post('/masuk', ['email' => 'd@example.com', 'password' => 'salah-'.$i])->assertStatus(302);
        }

        $this->post('/masuk', ['email' => 'd@example.com', 'password' => UserFactory::TEST_PASSWORD])->assertStatus(429);
        $this->assertGuest();
    }
}
