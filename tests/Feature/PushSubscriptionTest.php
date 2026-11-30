<?php

namespace Tests\Feature;

use App\Models\PushSubscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Tests\TestCase;

class PushSubscriptionTest extends TestCase
{
    use RefreshDatabase;

    public function test_reminder_preferences_are_saved_automatically_via_json(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->putJson('/pengaturan/pengingat', [
                'push_mood_reminders' => 1,
                'push_chat_reminders' => 0,
                'push_journal_reminders' => 1,
            ])
            ->assertOk()
            ->assertJsonPath('preferences.push_chat_reminders', false);

        $this->assertDatabaseHas('user_settings', [
            'user_id' => $user->id,
            'push_mood_reminders' => 1,
            'push_chat_reminders' => 0,
            'push_journal_reminders' => 1,
        ]);
    }

    public function test_push_status_reports_and_removes_the_current_devices_subscription(): void
    {
        $user = User::factory()->create();
        $endpoint = 'https://fcm.googleapis.com/fcm/send/status-device';
        $user->pushSubscriptions()->create([
            'endpoint' => $endpoint,
            'endpoint_hash' => hash('sha256', $endpoint),
            'public_key' => 'test-public-key',
            'auth_token' => 'test-auth-key',
            'content_encoding' => 'aes128gcm',
        ]);

        $this->actingAs($user)
            ->getJson('/pengaturan/notifikasi/status')
            ->assertOk()
            ->assertJsonPath('active', true)
            ->assertJsonPath('device_count', 1);

        $this->actingAs($user)
            ->deleteJson('/pengaturan/notifikasi/perangkat', ['endpoint' => $endpoint])
            ->assertOk();

        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_subscription_rejects_arbitrary_https_hosts(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/pengaturan/notifikasi/perangkat', [
                'endpoint' => 'https://127.0.0.1/admin',
                'keys' => ['p256dh' => 'public-key', 'auth' => 'auth-key'],
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('endpoint');

        $this->assertDatabaseCount('push_subscriptions', 0);
    }

    public function test_subscription_cannot_be_reassigned_to_another_user(): void
    {
        $owner = User::factory()->create();
        $otherUser = User::factory()->create();
        $endpoint = 'https://fcm.googleapis.com/fcm/send/device-token';
        $owner->pushSubscriptions()->create([
            'endpoint' => $endpoint,
            'endpoint_hash' => hash('sha256', $endpoint),
            'public_key' => 'old-public-key',
            'auth_token' => 'old-auth-key',
            'content_encoding' => 'aes128gcm',
        ]);

        $this->actingAs($otherUser)
            ->postJson('/pengaturan/notifikasi/perangkat', [
                'endpoint' => $endpoint,
                'keys' => ['p256dh' => 'new-public-key', 'auth' => 'new-auth-key'],
            ])
            ->assertConflict();

        $stored = PushSubscription::where('endpoint_hash', hash('sha256', $endpoint))->firstOrFail();
        $this->assertSame($owner->id, $stored->user_id);
        $this->assertSame('old-public-key', $stored->public_key);
    }

    public function test_device_timezone_is_validated_and_saved_for_the_user(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->putJson('/pengaturan/zona-waktu', ['timezone' => 'Asia/Tokyo'])
            ->assertOk();

        $this->assertSame('Asia/Tokyo', $user->setting()->fresh()->timezone);

        $this->actingAs($user)
            ->putJson('/pengaturan/zona-waktu', ['timezone' => 'not/a-timezone'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('timezone');
    }

    public function test_scheduler_endpoint_returns_service_unavailable_when_token_is_not_configured(): void
    {
        config(['services.scheduler.token' => '']);

        $this->postJson('/internal/scheduler/run')->assertServiceUnavailable();
    }

    public function test_scheduler_endpoint_rejects_missing_or_invalid_bearer_tokens_as_unauthorized(): void
    {
        config(['services.scheduler.token' => str_repeat('s', 64)]);

        $this->postJson('/internal/scheduler/run')
            ->assertUnauthorized()
            ->assertHeader('WWW-Authenticate', 'Bearer realm="RuangRasa scheduler"');

        $this->withHeader('Authorization', 'Bearer invalid-token')
            ->postJson('/internal/scheduler/run')
            ->assertUnauthorized();
    }

    public function test_scheduler_endpoint_runs_the_laravel_scheduler_with_a_valid_token(): void
    {
        $token = str_repeat('s', 64);
        config(['services.scheduler.token' => $token]);
        Artisan::shouldReceive('call')
            ->once()
            ->with('schedule:run', ['--no-interaction' => true])
            ->andReturn(0);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/internal/scheduler/run')
            ->assertOk();
    }

    public function test_scheduler_endpoint_returns_server_error_when_scheduler_fails(): void
    {
        $token = str_repeat('s', 64);
        config(['services.scheduler.token' => $token]);
        Artisan::shouldReceive('call')
            ->once()
            ->with('schedule:run', ['--no-interaction' => true])
            ->andReturn(1);

        $this->withHeader('Authorization', 'Bearer '.$token)
            ->postJson('/internal/scheduler/run')
            ->assertServerError();
    }
}
