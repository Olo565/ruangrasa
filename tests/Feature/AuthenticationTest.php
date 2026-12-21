<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\EmailDomainChecker;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\URL;
use Illuminate\Auth\SessionGuard;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    public function test_user_mass_assignment_cannot_set_authentication_or_storage_fields(): void
    {
        $user = new User([
            'name' => 'Mass Assignment',
            'email' => 'mass-assignment@example.test',
            'password' => 'Valid-password-123',
            'email_verified_at' => now(),
            'google_id' => 'untrusted-google-id',
            'password_set' => false,
            'profile_photo_path' => 'users/other/private.jpg',
        ]);

        $this->assertNull($user->email_verified_at);
        $this->assertNull($user->google_id);
        $this->assertNull($user->password_set);
        $this->assertNull($user->profile_photo_path);
    }

    use RefreshDatabase;

    public function test_guest_is_redirected_to_login(): void
    {
        $this->get('/dashboard')->assertRedirect('/masuk');
    }

    public function test_password_reset_flow_uses_generic_response_and_updates_password(): void
    {
        $user = User::factory()->create(['email' => 'reset@example.com']);
        Notification::fake();
        $genericStatus = 'Jika email tersebut terdaftar, jalan untuk mengatur ulang kata sandi akan dikirim ke sana.';

        $this->from('/lupa-password')->post('/lupa-password', ['email' => $user->email])
            ->assertRedirect('/lupa-password')
            ->assertSessionHas('status', $genericStatus);
        $this->from('/lupa-password')->post('/lupa-password', ['email' => 'not-registered@example.com'])
            ->assertRedirect('/lupa-password')
            ->assertSessionHas('status', $genericStatus);

        $token = Password::broker()->createToken($user);
        $newPassword = 'ResetPassword2026';

        $this->post('/reset-password', [
            'email' => $user->email,
            'token' => $token,
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ])->assertRedirect('/masuk')
            ->assertSessionHas('status', 'Kata sandimu telah diperbarui. Kamu bisa melanjutkan perjalananmu kembali.');

        $this->assertTrue(Hash::check($newPassword, $user->fresh()->password));
        $this->assertDatabaseMissing('password_reset_tokens', ['email' => $user->email]);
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

    public function test_verification_notification_renders_successfully(): void
    {
        $user = User::factory()->unverified()->create();
        URL::forceRootUrl('http://127.0.0.1:8000');
        URL::forceScheme('http');

        $mail = (new VerifyEmail())->toMail($user)->render();

        $this->assertNotSame('', $mail);
        $this->assertStringContainsString('Verify Email Address', $mail);
        $this->assertStringContainsString('http://127.0.0.1:8000/email/verifikasi/', $mail);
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

    public function test_remember_me_issues_a_persistent_httponly_cookie(): void
    {
        $user = User::factory()->create(['email' => 'remember@example.com']);
        $cookieName = 'remember_web_'.sha1(SessionGuard::class);

        $response = $this->post('/masuk', [
            'email' => $user->email,
            'password' => UserFactory::TEST_PASSWORD,
            'remember' => '1',
        ])->assertRedirect('/dashboard');

        $cookie = $response->getCookie($cookieName, false);
        $this->assertNotNull($cookie, 'Laravel should issue its encrypted remember recaller cookie.');
        $this->assertGreaterThan(now()->timestamp, $cookie->getExpiresTime());
        $this->assertTrue($cookie->isHttpOnly());
        $this->assertNotEmpty($user->fresh()->getRememberToken());
        $this->assertAuthenticatedAs($user);
    }

    public function test_remember_cookie_restores_authentication_without_the_session_cookie(): void
    {
        $user = User::factory()->create(['email' => 'remember-restore@example.com']);
        $cookieName = 'remember_web_'.sha1(SessionGuard::class);

        $login = $this->post('/masuk', [
            'email' => $user->email,
            'password' => UserFactory::TEST_PASSWORD,
            'remember' => '1',
        ])->assertRedirect('/dashboard');
        $rememberCookie = $login->getCookie($cookieName, false);
        $this->assertNotNull($rememberCookie);

        // Model a fresh browser session: the session cookie is absent, while the
        // persistent Laravel recaller cookie remains available to the browser.
        auth()->forgetGuards();
        $this->withCookie(config('session.cookie'), '')
            ->withCookie($cookieName, $rememberCookie->getValue())
            ->get('/dashboard')
            ->assertOk();

        $this->assertAuthenticatedAs($user);
    }

    public function test_login_without_remember_does_not_issue_a_persistent_auth_cookie(): void
    {
        $user = User::factory()->create(['email' => 'session-only@example.com']);
        $originalToken = $user->getRememberToken();
        $cookieName = 'remember_web_'.sha1(SessionGuard::class);

        $response = $this->post('/masuk', [
            'email' => $user->email,
            'password' => UserFactory::TEST_PASSWORD,
        ])->assertRedirect('/dashboard');

        $this->assertNull($response->getCookie($cookieName, false));
        $this->assertSame($originalToken, $user->fresh()->getRememberToken());
        $this->assertAuthenticatedAs($user);
    }

    public function test_logout_clears_remember_cookie_and_rotates_its_token(): void
    {
        $user = User::factory()->create(['email' => 'remember-logout@example.com']);
        $cookieName = 'remember_web_'.sha1(SessionGuard::class);

        $login = $this->post('/masuk', [
            'email' => $user->email,
            'password' => UserFactory::TEST_PASSWORD,
            'remember' => '1',
        ])->assertRedirect('/dashboard');
        $oldToken = $user->fresh()->getRememberToken();
        $this->assertNotEmpty($oldToken);

        $logout = $this->withCookie($cookieName, $login->getCookie($cookieName)->getValue())
            ->post('/keluar')->assertRedirect('/');

        $this->assertGuest();
        $this->assertNotSame($oldToken, $user->fresh()->getRememberToken());
        $logout->assertCookieExpired($cookieName);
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
            ->assertSessionHasErrors(['email' => 'Sepertinya alamat email atau kata sandi belum sesuai. Coba periksa kembali, ya.']);
        $this->post('/masuk', ['email' => 'tidak-ada@example.com', 'password' => 'apa-saja-123'])
            ->assertSessionHasErrors(['email' => 'Sepertinya alamat email atau kata sandi belum sesuai. Coba periksa kembali, ya.']);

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

    public function test_guest_can_verify_email_via_signed_link_and_is_logged_in(): void
    {
        $user = User::factory()->unverified()->create(['email' => 'guestverify@example.com']);
        $url = URL::temporarySignedRoute('verification.verify', now()->addMinutes(60), [
            'id' => $user->id,
            'hash' => sha1($user->getEmailForVerification()),
        ]);

        $this->get($url)->assertRedirect('/dashboard');
        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->assertAuthenticatedAs($user);
    }

    public function test_already_verified_user_accessing_verification_notice_redirects_to_dashboard(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/email/verifikasi')->assertRedirect('/dashboard');
    }

    public function test_login_clears_stale_verification_intended_url(): void
    {
        $user = User::factory()->create(['email' => 'cleartarget@example.com']);

        $this->withSession(['url.intended' => route('verification.notice')])
            ->post('/masuk', ['email' => $user->email, 'password' => UserFactory::TEST_PASSWORD])
            ->assertRedirect('/dashboard');
    }

    public function test_google_login_auto_registers_and_marks_email_verified_even_in_login_mode(): void
    {
        config([
            'services.google.client_id' => 'dummy-client-id',
            'services.google.client_secret' => 'dummy-client-secret',
            'services.google.redirect' => 'http://localhost/masuk/google/kembali',
        ]);

        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'dummy-token']),
            'openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-sub-12345',
                'email' => 'googlenew@example.com',
                'email_verified' => true,
                'name' => 'Google User',
            ]),
        ]);

        $state = 'teststate123456789012345678901234567890';

        $response = $this->withSession([
            'google_oauth_state' => $state,
            'google_oauth_intent' => 'login',
            'url.intended' => route('verification.notice'),
        ])->get('/masuk/google/kembali?state='.$state.'&code=testcode');

        $response->assertRedirect('/dashboard');
        $user = User::where('email', 'googlenew@example.com')->first();
        $this->assertNotNull($user);
        $this->assertSame('google-sub-12345', $user->google_id);
        $this->assertNotNull($user->email_verified_at);
        $this->assertAuthenticatedAs($user);
    }

    public function test_google_login_links_existing_unverified_email_and_marks_verified(): void
    {
        config([
            'services.google.client_id' => 'dummy-client-id',
            'services.google.client_secret' => 'dummy-client-secret',
            'services.google.redirect' => 'http://localhost/masuk/google/kembali',
        ]);

        $user = User::factory()->unverified()->create(['email' => 'existing@example.com']);

        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'dummy-token']),
            'openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-sub-99999',
                'email' => 'existing@example.com',
                'email_verified' => true,
                'name' => 'Existing User',
            ]),
        ]);

        $state = 'teststate123456789012345678901234567890';

        $response = $this->withSession([
            'google_oauth_state' => $state,
            'google_oauth_intent' => 'login',
        ])->get('/masuk/google/kembali?state='.$state.'&code=testcode');

        $response->assertRedirect('/dashboard');
        $this->assertSame('google-sub-99999', $user->fresh()->google_id);
        $this->assertNotNull($user->fresh()->email_verified_at);
        $this->assertAuthenticatedAs($user);
    }
}
