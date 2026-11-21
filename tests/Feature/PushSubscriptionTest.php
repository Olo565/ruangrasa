<?php

namespace Tests\Feature;

use App\Models\PushSubscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PushSubscriptionTest extends TestCase
{
    use RefreshDatabase;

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
}
