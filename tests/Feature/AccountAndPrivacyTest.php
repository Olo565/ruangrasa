<?php

namespace Tests\Feature;

use App\Models\ChatSession;
use App\Models\JournalEntry;
use App\Models\MoodEntry;
use App\Models\MusicPreference;
use App\Models\User;
use Database\Factories\UserFactory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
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

        $this->delete('/pengaturan/akun', ['password' => UserFactory::TEST_PASSWORD])->assertRedirect('/');

        $this->assertGuest();
        $this->assertDatabaseMissing('users', ['id' => $this->user->id]);
        foreach (['mood_entries', 'journal_entries', 'chat_sessions', 'music_preferences', 'user_settings'] as $table) {
            $this->assertDatabaseMissing($table, ['user_id' => $this->user->id]);
        }
        $this->assertDatabaseCount('chat_messages', 1); // hanya milik pengguna lain
        $this->assertDatabaseHas('users', ['id' => $other->id]);
        $this->assertDatabaseCount('journal_entries', 2);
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

        $response = $this->get('/pengaturan/ekspor')->assertOk();
        $data = json_decode($response->streamedContent(), true);

        $this->assertSame('ISI-SAYA', $data['jurnal'][0]['isi']);
        $this->assertSame($this->user->email, $data['akun']['email']);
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

    public function test_settings_page_renders(): void
    {
        $this->get('/pengaturan')->assertOk()->assertSee('Hapus akun');
    }
}
