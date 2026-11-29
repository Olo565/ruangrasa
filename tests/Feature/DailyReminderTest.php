<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\PushNotificationService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Mockery;
use Tests\TestCase;

class DailyReminderTest extends TestCase
{
    use RefreshDatabase;

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    public function test_reminders_are_separate_local_date_specific_and_not_duplicated(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-03-11 06:00:00', 'Asia/Jakarta'));

        $user = User::factory()->create();
        $user->setting()->update([
            'timezone' => 'America/New_York',
            'push_mood_reminders' => true,
            'push_chat_reminders' => true,
            'push_journal_reminders' => true,
        ]);
        $user->moodEntries()->create(['mood' => 'bahagia', 'entry_date' => '2026-03-10']);
        $user->chatSessions()->create(['last_message_at' => Carbon::parse('2026-03-10 05:00:00', 'Asia/Jakarta')]);
        $user->pushSubscriptions()->create([
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/test-device',
            'endpoint_hash' => hash('sha256', 'https://fcm.googleapis.com/fcm/send/test-device'),
            'public_key' => 'test-public-key',
            'auth_token' => 'test-auth-key',
            'content_encoding' => 'aes128gcm',
        ]);

        $messages = [];
        $push = Mockery::mock(PushNotificationService::class);
        $push->shouldReceive('configured')->twice()->andReturn(true);
        $push->shouldReceive('send')->twice()->andReturnUsing(function (array $subscriptions, array $message) use (&$messages): array {
            $messages[] = $message;
            return ['sent' => 1, 'expired' => 0, 'failed' => 0];
        });
        $this->app->instance(PushNotificationService::class, $push);

        $this->artisan('ruangrasa:send-reminders')->assertSuccessful();
        $this->artisan('ruangrasa:send-reminders')->assertSuccessful();

        $this->assertEqualsCanonicalizing(['/curhat', '/jurnal'], array_column($messages, 'url'));
        $this->assertSame(2, count($messages));
        $this->assertDatabaseCount('reminder_deliveries', 2);
        $this->assertDatabaseHas('reminder_deliveries', [
            'user_id' => $user->id,
            'reminder_type' => 'chat',
            'local_date' => '2026-03-10',
            'status' => 'sent',
        ]);
    }

    public function test_reminder_waits_until_the_users_habitual_local_activity_time(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-11-29 09:59:00', 'Asia/Jakarta'));

        $user = User::factory()->create();
        $user->setting()->update([
            'timezone' => 'Asia/Jakarta',
            'push_mood_reminders' => true,
            'push_chat_reminders' => false,
            'push_journal_reminders' => false,
        ]);
        $user->moodEntries()->create(['mood' => 'bahagia', 'entry_date' => '2026-11-15']);
        DB::table('mood_entries')->where('user_id', $user->id)->update([
            'created_at' => '2026-11-15 10:00:00',
            'updated_at' => '2026-11-15 10:00:00',
        ]);
        $user->pushSubscriptions()->create([
            'endpoint' => 'https://fcm.googleapis.com/fcm/send/habitual-time-device',
            'endpoint_hash' => hash('sha256', 'https://fcm.googleapis.com/fcm/send/habitual-time-device'),
            'public_key' => 'test-public-key',
            'auth_token' => 'test-auth-key',
            'content_encoding' => 'aes128gcm',
        ]);

        $push = Mockery::mock(PushNotificationService::class);
        $push->shouldReceive('configured')->twice()->andReturn(true);
        $push->shouldReceive('send')->once()->andReturn(['sent' => 1, 'expired' => 0, 'failed' => 0]);
        $this->app->instance(PushNotificationService::class, $push);

        $this->artisan('ruangrasa:send-reminders')->assertSuccessful();
        $this->assertDatabaseCount('reminder_deliveries', 0);

        Carbon::setTestNow(Carbon::parse('2026-11-29 10:00:00', 'Asia/Jakarta'));
        $this->artisan('ruangrasa:send-reminders')->assertSuccessful();

        $this->assertDatabaseHas('reminder_deliveries', [
            'user_id' => $user->id,
            'reminder_type' => 'mood',
            'local_date' => '2026-11-29',
            'status' => 'sent',
        ]);
    }
}
