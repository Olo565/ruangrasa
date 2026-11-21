<?php

namespace App\Console\Commands;

use App\Models\PushSubscription;
use App\Services\PushNotificationService;
use Illuminate\Console\Command;

class SendDailyReminders extends Command
{
    protected $signature = 'ruangrasa:send-reminders';

    protected $description = 'Kirim notifikasi harian untuk check-in, curhat, atau jurnal yang belum dilakukan.';

    public function handle(PushNotificationService $push): int
    {
        if (! $push->configured()) {
            $this->warn('VAPID_PUBLIC_KEY dan VAPID_PRIVATE_KEY belum dikonfigurasi.');
            return self::SUCCESS;
        }

        $today = today();
        $sent = 0;
        PushSubscription::query()->with('user')->select(['id', 'user_id', 'endpoint', 'public_key', 'auth_token', 'content_encoding'])
            ->chunkById(100, function ($subscriptions) use ($push, $today, &$sent): void {
                foreach ($subscriptions->groupBy('user_id') as $userSubscriptions) {
                    $user = $userSubscriptions->first()->user;
                    if (! $user || ! $user->hasVerifiedEmail()) {
                        continue;
                    }

                    $settings = $user->setting();
                    if ($settings->push_last_sent_on?->toDateString() === $today->toDateString()) {
                        continue;
                    }

                    $missing = [];
                    if ($settings->push_mood_reminders && ! $user->moodEntries()->whereDate('entry_date', $today)->exists()) {
                        $missing[] = ['label' => 'check-in perasaan', 'url' => '/perasaan'];
                    }
                    if ($settings->push_chat_reminders && ! $user->chatSessions()->whereNotNull('last_message_at')->whereDate('last_message_at', $today)->exists()) {
                        $missing[] = ['label' => 'curhat', 'url' => '/curhat'];
                    }
                    if ($settings->push_journal_reminders && ! $user->journalEntries()->whereDate('entry_date', $today)->exists()) {
                        $missing[] = ['label' => 'jurnal', 'url' => '/jurnal'];
                    }

                    if ($missing === []) {
                        continue;
                    }

                    $labels = array_column($missing, 'label');
                    $body = count($labels) === 1
                        ? 'Kalau berkenan, luangkan waktu untuk '.$labels[0].' hari ini.'
                        : 'Kalau berkenan, '.$labels[0].' dan '.implode(', ', array_slice($labels, 1)).' masih menunggumu hari ini.';
                    $delivery = $push->send($userSubscriptions->all(), [
                        'title' => 'RuangRasa menyapa 🌿',
                        'body' => $body,
                        'url' => $missing[0]['url'],
                        'icon' => '/favicon.svg',
                    ]);

                    if ($delivery['sent'] > 0) {
                        $settings->update(['push_last_sent_on' => $today]);
                        $sent += $delivery['sent'];
                    }
                }
            });

        $this->info("Notifikasi terkirim: {$sent}");
        return self::SUCCESS;
    }
}
