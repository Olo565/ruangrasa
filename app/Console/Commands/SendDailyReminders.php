<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Services\PushNotificationService;
use Carbon\CarbonImmutable;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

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

        $sent = 0;
        User::query()->whereHas('pushSubscriptions')->with('pushSubscriptions')
            ->chunkById(100, function ($users) use ($push, &$sent): void {
                foreach ($users as $user) {
                    if (! $user->hasVerifiedEmail()) {
                        continue;
                    }

                    $userSubscriptions = $user->pushSubscriptions;
                    $settings = $user->setting();
                    $timezone = $settings->timezone ?: config('app.timezone', 'UTC');
                    $localNow = CarbonImmutable::now($timezone);
                    if (! $this->isWithinReminderWindow($localNow)) {
                        continue;
                    }

                    $localDate = $localNow->toDateString();
                    $appTimezone = config('app.timezone', 'UTC');
                    $dayStart = CarbonImmutable::parse($localDate, $timezone)->startOfDay()->setTimezone($appTimezone);
                    $dayEnd = CarbonImmutable::parse($localDate, $timezone)->addDay()->startOfDay()->setTimezone($appTimezone);
                    $reminders = [];

                    if ($settings->push_mood_reminders && ! $user->moodEntries()->whereDate('entry_date', $localDate)->exists()) {
                        $reminders[] = [
                            'type' => 'mood',
                            'url' => '/perasaan',
                        ];
                    }
                    if ($settings->push_chat_reminders && ! $user->chatSessions()
                        ->whereNotNull('last_message_at')
                        ->where('last_message_at', '>=', $dayStart)
                        ->where('last_message_at', '<', $dayEnd)
                        ->exists()) {
                        $reminders[] = [
                            'type' => 'chat',
                            'url' => '/curhat',
                        ];
                    }
                    if ($settings->push_journal_reminders && ! $user->journalEntries()->whereDate('entry_date', $localDate)->exists()) {
                        $reminders[] = [
                            'type' => 'journal',
                            'url' => '/jurnal',
                        ];
                    }

                    foreach ($reminders as $reminderIndex => $reminder) {
                        $sendAt = $this->preferredSendTime($user, $reminder['type'], $localNow)
                            ->addMinutes($reminderIndex * 10);
                        $sendAt = $sendAt->setTime(
                            min(20, $sendAt->hour),
                            $sendAt->hour >= 20 ? 0 : $sendAt->minute,
                        );
                        if ($localNow->lessThan($sendAt)) {
                            continue;
                        }

                        if (! $this->claimDelivery((int) $user->id, $reminder['type'], $localDate)) {
                            continue;
                        }

                        $message = $this->notificationContent($reminder['type'], $localDate);
                        $delivery = $push->send($userSubscriptions->all(), [
                            'title' => $message['title'],
                            'body' => $message['body'],
                            'url' => $reminder['url'],
                            'icon' => '/images/logo.svg',
                            'badge' => '/favicon.svg',
                            'tag' => 'ruangrasa-'.$reminder['type'].'-'.$localDate,
                        ]);

                        if ($delivery['sent'] > 0) {
                            DB::table('reminder_deliveries')
                                ->where('user_id', $user->id)
                                ->where('reminder_type', $reminder['type'])
                                ->where('local_date', $localDate)
                                ->update(['status' => 'sent', 'sent_at' => now()]);
                            $sent += $delivery['sent'];
                        } elseif ((int) DB::table('reminder_deliveries')
                            ->where('user_id', $user->id)
                            ->where('reminder_type', $reminder['type'])
                            ->where('local_date', $localDate)
                            ->value('attempts') >= 3) {
                            DB::table('reminder_deliveries')
                                ->where('user_id', $user->id)
                                ->where('reminder_type', $reminder['type'])
                                ->where('local_date', $localDate)
                                ->update(['status' => 'failed']);
                            Log::warning('Daily reminder delivery exhausted retries.', [
                                'user_id' => $user->id,
                                'reminder_type' => $reminder['type'],
                                'local_date' => $localDate,
                            ]);
                        }
                    }
                }
            });

        $this->info("Notifikasi terkirim: {$sent}");
        return self::SUCCESS;
    }

    private function notificationContent(string $type, string $localDate): array
    {
        $variant = hexdec(substr(hash('sha256', $localDate), 0, 2)) % 2;

        return match ($type) {
            'mood' => [
                'title' => 'Waktunya untuk dirimu 🌿',
                'body' => $variant === 0
                    ? 'Bagaimana perasaanmu hari ini? Luangkan sedikit waktu untuk mengenali dan memahami dirimu.'
                    : 'Ada ruang sebentar untuk mendengar isi hatimu hari ini.',
            ],
            'chat' => [
                'title' => 'RuangRasa siap mendengarkan 💚',
                'body' => $variant === 0
                    ? 'Jangan pendam semuanya sendiri. Jika ada yang ingin kamu ceritakan, kami siap mendengarkan.'
                    : 'Cerita apa pun yang menunggu di hatimu boleh didengarkan di RuangRasa.',
            ],
            'journal' => [
                'title' => 'Simpan cerita hari ini ✨',
                'body' => $variant === 0
                    ? 'Setiap hari punya cerita. Luangkan sedikit waktu untuk menuliskan apa yang kamu rasakan.'
                    : 'Ada satu cerita hari ini yang layak kamu simpan untuk diri sendiri.',
            ],
            default => [
                'title' => 'RuangRasa menyapa',
                'body' => 'Luangkan sedikit waktu untuk diri sendiri.',
            ],
        };
    }

    private function preferredSendTime(User $user, string $type, CarbonImmutable $localNow): CarbonImmutable
    {
        $relation = match ($type) {
            'mood' => $user->moodEntries(),
            'chat' => $user->chatSessions(),
            'journal' => $user->journalEntries(),
        };
        $column = $type === 'chat' ? 'last_message_at' : 'created_at';
        $appTimezone = config('app.timezone', 'UTC');
        $historyStart = $localNow->subDays(30)->setTimezone($appTimezone);
        $historyEnd = $localNow->setTimezone($appTimezone);
        $activityTimes = $relation
            ->whereNotNull($column)
            ->where($column, '>=', $historyStart)
            ->where($column, '<', $historyEnd)
            ->orderByDesc($column)
            ->limit(60)
            ->get([$column])
            ->map(function ($activity) use ($column, $localNow, $appTimezone): int {
                $activityTime = CarbonImmutable::parse($activity->{$column}, $appTimezone)
                    ->setTimezone($localNow->getTimezone());

                return $activityTime->hour * 60 + $activityTime->minute;
            })
            ->sort()
            ->values();

        if ($activityTimes->isEmpty()) {
            $preferredMinute = 18 * 60;
        } else {
            $middle = intdiv($activityTimes->count(), 2);
            $preferredMinute = $activityTimes->count() % 2 === 1
                ? $activityTimes[$middle]
                : (int) round(($activityTimes[$middle - 1] + $activityTimes[$middle]) / 2);
        }

        $preferredMinute = max(9 * 60, min(20 * 60, $preferredMinute));

        return $localNow->startOfDay()->addMinutes($preferredMinute);
    }

    private function isWithinReminderWindow(CarbonImmutable $localNow): bool
    {
        return $localNow->hour >= 9
            && ($localNow->hour < 20 || ($localNow->hour === 20 && $localNow->minute === 0));
    }

    private function claimDelivery(int $userId, string $type, string $localDate): bool
    {
        $now = now();
        DB::table('reminder_deliveries')->insertOrIgnore([
            'user_id' => $userId,
            'reminder_type' => $type,
            'local_date' => $localDate,
            'status' => 'pending',
            'attempts' => 0,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $delivery = DB::table('reminder_deliveries')
            ->where('user_id', $userId)
            ->where('reminder_type', $type)
            ->where('local_date', $localDate)
            ->first();

        if (! $delivery) {
            Log::error('Daily reminder delivery record could not be loaded.', [
                'user_id' => $userId,
                'reminder_type' => $type,
                'local_date' => $localDate,
            ]);
            return false;
        }

        $retryBefore = $now->copy()->subMinutes(15);

        return DB::table('reminder_deliveries')
            ->where('id', $delivery->id)
            ->where('status', 'pending')
            ->where('attempts', '<', 3)
            ->where(function ($query) use ($retryBefore): void {
                $query->whereNull('last_attempt_at')->orWhere('last_attempt_at', '<=', $retryBefore);
            })
            ->update([
                'attempts' => DB::raw('attempts + 1'),
                'last_attempt_at' => $now,
                'updated_at' => $now,
            ]) === 1;
    }
}
