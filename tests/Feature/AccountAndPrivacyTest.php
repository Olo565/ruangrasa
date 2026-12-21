<?php

namespace Tests\Feature;

use App\Models\ChatSession;
use App\Models\JournalEntry;
use App\Models\MoodEntry;
use App\Models\MusicPreference;
use App\Models\Review;
use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AccountAndPrivacyTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->actingAs($this->user);
    }

    private function fillData(User $user): void
    {
        $user->setting();
        MoodEntry::factory()->count(2)->create(['user_id' => $user->id]);
        JournalEntry::factory()->count(2)->create(['user_id' => $user->id]);
        $session = ChatSession::factory()->create(['user_id' => $user->id]);
        $session->messages()->create(['role' => 'user', 'content' => 'halo']);
        $user->musicPreference()->create(['genres' => ['piano'], 'instrumental_only' => false]);
    }

    private function beginGoogleAccountDeletion(User $user): string
    {
        config([
            'services.google.client_id' => 'dummy-client-id',
            'services.google.client_secret' => 'dummy-client-secret',
            'services.google.redirect' => 'http://localhost/masuk/google/kembali',
        ]);

        $this->actingAs($user)->delete('/pengaturan/akun', ['confirm_with_google' => '1'])
            ->assertRedirect(route('google.account-delete.redirect'));

        $response = $this->get(route('google.account-delete.redirect'));
        $response->assertRedirect();
        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $response->headers->get('Location'));
        parse_str((string) parse_url($response->headers->get('Location'), PHP_URL_QUERY), $oauthQuery);
        $this->assertSame('login', $oauthQuery['prompt'] ?? null);
        $this->assertSame('delete-account', session('google_oauth_intent'));

        return (string) session('google_oauth_state');
    }

    public function test_account_deletion_requires_the_correct_password(): void
    {
        $this->fillData($this->user);

        $this->delete('/pengaturan/akun', ['password' => 'salah-banget'])
            ->assertSessionHasErrors(['password'], null, 'deleteAccount');

        $this->assertDatabaseHas('users', ['id' => $this->user->id]);
        $this->assertDatabaseCount('journal_entries', 2);
    }

    public function test_account_deletion_removes_the_user_and_every_related_record(): void
    {
        $other = User::factory()->create();
        $this->fillData($this->user);
        $this->fillData($other);
        $this->user->savedMusicTracks()->create([
            'provider' => 'spotify',
            'track_id' => 'abcdefghijklmnopqrstuv',
            'title' => 'Synthetic track',
            'artist' => 'Synthetic artist',
            'source_url' => 'https://open.spotify.com/track/abcdefghijklmnopqrstuv',
        ]);
        $this->user->spotifyConnection()->create([
            'spotify_user_id' => 'synthetic-spotify-user',
            'access_token' => 'synthetic-access-token',
            'refresh_token' => 'synthetic-refresh-token',
            'expires_at' => now()->addHour(),
        ]);
        $this->user->pushSubscriptions()->create([
            'endpoint' => 'https://push.example.test/audit',
            'endpoint_hash' => hash('sha256', 'synthetic-push-endpoint'),
            'public_key' => 'synthetic-public-key',
            'auth_token' => 'synthetic-auth-token',
        ]);
        $ownReview = Review::create([
            'user_id' => $this->user->id,
            'rating' => 4,
            'review' => 'Ulasan pemilik akun.',
        ]);
        $otherReview = Review::create([
            'user_id' => $other->id,
            'rating' => 3,
            'review' => 'Ulasan pengguna lain.',
        ]);
        $ownReview->likes()->create(['user_id' => $other->id]);
        $otherReview->likes()->create(['user_id' => $this->user->id]);
        $otherReview->reports()->create(['reporter_id' => $this->user->id, 'reason' => 'spam']);
        $otherReview->reply()->create(['admin_id' => $this->user->id, 'reply' => 'Balasan moderator.']);
        $this->delete('/pengaturan/akun', ['password' => UserFactory::TEST_PASSWORD])
            ->assertRedirect('/')
            ->assertSessionHas('status', 'Akun dan seluruh datamu berhasil dihapus. Kamu sudah keluar dari RuangRasa.');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['id' => $this->user->id]);
        foreach (['mood_entries', 'journal_entries', 'chat_sessions', 'music_preferences', 'user_settings', 'saved_music_tracks', 'spotify_connections', 'push_subscriptions'] as $table) {
            $this->assertDatabaseMissing($table, ['user_id' => $this->user->id]);
        }
        $this->assertDatabaseMissing('reviews', ['user_id' => $this->user->id]);
        $this->assertDatabaseHas('reviews', ['id' => $otherReview->id]);
        $this->assertDatabaseMissing('review_likes', ['user_id' => $this->user->id]);
        $this->assertDatabaseMissing('review_reports', ['reporter_id' => $this->user->id]);
        $this->assertDatabaseMissing('review_replies', ['admin_id' => $this->user->id]);
        $this->assertDatabaseCount('chat_messages', 1); // hanya milik pengguna lain
        $this->assertDatabaseHas('users', ['id' => $other->id]);
        $this->assertDatabaseCount('journal_entries', 2);
    }

    public function test_google_account_deletion_requires_reauthentication_and_deletes_all_related_data(): void
    {
        $googleUser = User::factory()->create(['google_id' => 'google-sub-linked']);
        $other = User::factory()->create();
        $this->fillData($googleUser);
        $this->fillData($other);
        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'google-token']),
            'openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'google-sub-linked',
                'email' => $googleUser->email,
                'email_verified' => true,
            ]),
        ]);

        $state = $this->beginGoogleAccountDeletion($googleUser);
        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);

        $this->get(route('google.callback', ['state' => $state, 'code' => 'reauth-code']))
            ->assertRedirect('/pengaturan')
            ->assertSessionHas('status', 'Verifikasi Google berhasil. Konfirmasi terakhir sebelum menghapus akun.');

        $nonce = session('google_account_delete_verified.nonce');
        $this->delete('/pengaturan/akun', [
            'confirm_google_delete' => '1',
            'google_delete_nonce' => $nonce,
        ])->assertRedirect('/')
            ->assertSessionHas('status', 'Akun dan seluruh datamu berhasil dihapus. Kamu sudah keluar dari RuangRasa.');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['id' => $googleUser->id]);
        foreach (['mood_entries', 'journal_entries', 'chat_sessions', 'music_preferences', 'user_settings'] as $table) {
            $this->assertDatabaseMissing($table, ['user_id' => $googleUser->id]);
        }
        $this->assertDatabaseHas('users', ['id' => $other->id]);
        $this->assertDatabaseCount('journal_entries', 2);
    }

    public function test_google_reauthentication_can_be_chosen_even_when_a_password_is_entered(): void
    {
        $googleUser = User::factory()->create(['google_id' => 'google-sub-linked']);
        config([
            'services.google.client_id' => 'dummy-client-id',
            'services.google.client_secret' => 'dummy-client-secret',
            'services.google.redirect' => 'http://localhost/masuk/google/kembali',
        ]);

        $this->actingAs($googleUser)->delete('/pengaturan/akun', [
            'password' => UserFactory::TEST_PASSWORD,
            'confirm_with_google' => '1',
        ])->assertRedirect(route('google.account-delete.redirect'));

        $response = $this->get(route('google.account-delete.redirect'))->assertRedirect();

        $this->assertStringStartsWith('https://accounts.google.com/o/oauth2/v2/auth?', $response->headers->get('Location'));
        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);
    }

    public function test_google_account_deletion_is_cancelled_when_reauthentication_is_cancelled(): void
    {
        $googleUser = User::factory()->create(['google_id' => 'google-sub-linked']);
        $state = $this->beginGoogleAccountDeletion($googleUser);
        Http::fake();

        $this->get(route('google.callback', ['state' => $state, 'error' => 'access_denied']))
            ->assertRedirect('/pengaturan')
            ->assertSessionHasErrors('google');

        $this->assertAuthenticatedAs($googleUser);
        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);
        Http::assertNothingSent();
    }

    public function test_google_account_deletion_fails_if_google_identity_does_not_match(): void
    {
        $googleUser = User::factory()->create(['google_id' => 'google-sub-linked']);
        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['access_token' => 'google-token']),
            'openidconnect.googleapis.com/v1/userinfo' => Http::response([
                'sub' => 'different-google-sub',
                'email' => $googleUser->email,
                'email_verified' => true,
            ]),
        ]);

        $state = $this->beginGoogleAccountDeletion($googleUser);

        $this->get(route('google.callback', ['state' => $state, 'code' => 'reauth-code']))
            ->assertRedirect('/pengaturan')
            ->assertSessionHasErrors('google');

        $this->assertAuthenticatedAs($googleUser);
        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);
    }

    public function test_google_account_deletion_fails_when_google_reauthentication_fails(): void
    {
        $googleUser = User::factory()->create(['google_id' => 'google-sub-linked']);
        Http::fake([
            'oauth2.googleapis.com/token' => Http::response(['error' => 'invalid_grant'], 400),
        ]);

        $state = $this->beginGoogleAccountDeletion($googleUser);

        $this->get(route('google.callback', ['state' => $state, 'code' => 'invalid-code']))
            ->assertRedirect('/pengaturan')
            ->assertSessionHasErrors('google');

        $this->assertAuthenticatedAs($googleUser);
        $this->assertDatabaseHas('users', ['id' => $googleUser->id]);
    }

    public function test_google_linked_email_account_can_still_delete_with_its_ruangrasa_password(): void
    {
        $linkedUser = User::factory()->create([
            'google_id' => 'google-sub-linked',
            'password_set' => true,
        ]);

        $this->actingAs($linkedUser)->delete('/pengaturan/akun', [
            'password' => UserFactory::TEST_PASSWORD,
            'confirm_with_password' => '1',
        ])->assertRedirect('/');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['id' => $linkedUser->id]);
    }

    public function test_user_can_delete_one_category_of_data_at_a_time(): void
    {
        $this->fillData($this->user);

        $this->delete('/pengaturan/data/jurnal')->assertRedirect('/pengaturan');
        $this->assertDatabaseCount('journal_entries', 0);
        $this->assertDatabaseCount('mood_entries', 2);
        $this->assertDatabaseCount('chat_sessions', 1);

        $this->delete('/pengaturan/data/curhat')->assertRedirect('/pengaturan');
        $this->assertDatabaseCount('chat_sessions', 0);
        $this->assertDatabaseCount('chat_messages', 0);
        $this->assertDatabaseCount('mood_entries', 2);

        $this->delete('/pengaturan/data/semua')->assertRedirect('/pengaturan');
        $this->assertDatabaseCount('mood_entries', 0);
        $this->assertDatabaseHas('users', ['id' => $this->user->id]);
    }

    public function test_deleting_data_never_touches_other_users(): void
    {
        $other = User::factory()->create();
        $this->fillData($other);

        $this->delete('/pengaturan/data/semua')->assertRedirect('/pengaturan');

        $this->assertDatabaseCount('journal_entries', 2);
        $this->assertDatabaseCount('mood_entries', 2);
        $this->assertDatabaseCount('chat_sessions', 1);
    }

    public function test_unknown_data_type_is_rejected(): void
    {
        $this->delete('/pengaturan/data/semuanya')->assertNotFound();
    }

    public function test_user_can_export_their_own_data(): void
    {
        JournalEntry::factory()->create(['user_id' => $this->user->id, 'title' => 'JUDUL-SAYA', 'body' => 'ISI-SAYA']);
        Review::create(['user_id' => $this->user->id, 'rating' => 4, 'review' => 'Ulasan saya.']);

        $response = $this->get('/pengaturan/ekspor')->assertOk();
        $data = json_decode($response->streamedContent(), true);

        $this->assertSame('ISI-SAYA', $data['jurnal'][0]['isi']);
        $this->assertSame($this->user->email, $data['akun']['email']);
        $this->assertSame(4, $data['ulasan']['rating']);
        $this->assertSame('Ulasan saya.', $data['ulasan']['review']);
        $this->assertArrayNotHasKey('password', $data['akun']);
    }

    public function test_privacy_settings_can_be_changed(): void
    {
        $this->patch('/pengaturan/privasi', ['ai_consent' => '1'])->assertRedirect('/pengaturan');
        $setting = $this->user->setting()->fresh();
        $this->assertTrue($setting->ai_consent);
        $this->assertFalse($setting->save_chat_history);
        $this->assertNotNull($setting->ai_consent_at);

        $this->patch('/pengaturan/privasi', ['save_chat_history' => '1'])->assertRedirect('/pengaturan');
        $setting = $this->user->setting()->fresh();
        $this->assertFalse($setting->ai_consent);
        $this->assertTrue($setting->save_chat_history);
        $this->assertNull($setting->ai_consent_at);
    }

    public function test_password_can_be_changed_only_with_the_current_password(): void
    {
        $this->put('/pengaturan/password', [
            'current_password' => 'bukan-password-saya',
            'password' => 'PasswordBaru123',
            'password_confirmation' => 'PasswordBaru123',
        ])->assertSessionHasErrors(['current_password'], null, 'updatePassword');

        $this->put('/pengaturan/password', [
            'current_password' => UserFactory::TEST_PASSWORD,
            'password' => 'PasswordBaru123',
            'password_confirmation' => 'PasswordBaru123',
        ])->assertRedirect('/pengaturan');

        $this->assertTrue(Hash::check('PasswordBaru123', $this->user->fresh()->password));
    }

    public function test_user_can_upload_and_remove_profile_photo(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->patch(route('settings.profile'), [
                'name' => 'Nama Profil',
                'profile_photo' => UploadedFile::fake()->image('profil.png', 80, 80),
            ])
            ->assertRedirect(route('settings'));

        $user->refresh();
        $this->assertNotNull($user->profile_photo_path);
        $this->assertFileExists(storage_path('app/private/'.$user->profile_photo_path));
        $photoResponse = $this->actingAs($user)->get(route('profile.photo'));
        $photoResponse->assertOk()->assertHeader('Cache-Control', 'no-store, private');
        $this->actingAs($user)->get(route('profile'))->assertOk()->assertSee(route('profile.photo', ['v' => $user->updated_at?->timestamp]));

        $photoPath = storage_path('app/private/'.$user->profile_photo_path);
        $this->actingAs($user)
            ->patch(route('settings.profile'), [
                'name' => 'Nama Profil',
                'remove_profile_photo' => '1',
            ])
            ->assertRedirect(route('settings'));

        $this->assertNull($user->fresh()->profile_photo_path);
        $this->assertFileDoesNotExist($photoPath);
    }

    public function test_settings_page_renders(): void
    {
        $this->get('/pengaturan')->assertOk()->assertSee('Hapus akun');
    }

    public function test_google_account_settings_offer_google_reauthentication_instead_of_password_confirmation(): void
    {
        $googleUser = User::factory()->create([
            'google_id' => 'google-sub-linked',
            'password_set' => true,
        ]);

        $this->actingAs($googleUser)->get('/pengaturan')
            ->assertOk()
            ->assertSee('Verifikasi dengan Google dan hapus akun')
            ->assertSee('terhubung dengan Google dan memiliki kata sandi RuangRasa')
            ->assertSee('Kata sandi RuangRasa')
            ->assertSee('data-native-navigation', false)
            ->assertDontSee('Masukkan password untuk konfirmasi');
    }

    public function test_google_only_account_does_not_render_a_ruangrasa_password_field(): void
    {
        $googleUser = User::factory()->create([
            'google_id' => 'google-sub-linked',
            'password_set' => false,
        ]);

        $this->actingAs($googleUser)->get('/pengaturan')
            ->assertOk()
            ->assertSee('tidak memiliki kata sandi RuangRasa')
            ->assertSee('Verifikasi dengan Google dan hapus akun')
            ->assertDontSee('id="delete_password"', false);
    }

    public function test_failed_account_deletion_displays_a_visible_error(): void
    {
        $this->from('/pengaturan')
            ->delete('/pengaturan/akun', ['password' => 'salah-banget'])
            ->assertRedirect('/pengaturan')
            ->assertSessionHasErrors(['password'], null, 'deleteAccount');

        $response = $this->get('/pengaturan')->assertOk();
        $response->assertSee('Penghapusan belum dilakukan.', false)
            ->assertSee('role="alert"', false);
    }
}
