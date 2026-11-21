<?php

namespace App\Services;

use App\Models\PushSubscription as StoredSubscription;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\WebPush;
use Throwable;

class PushNotificationService
{
    public function configured(): bool
    {
        return filled(config('services.webpush.public_key')) && filled(config('services.webpush.private_key'));
    }

    /** @return array{sent:int, expired:int, failed:int} */
    public function send(array $subscriptions, array $message): array
    {
        $counts = ['sent' => 0, 'expired' => 0, 'failed' => 0];
        if (! $this->configured()) {
            return $counts;
        }

        try {
            $webPush = new WebPush(['VAPID' => [
                'subject' => (string) config('services.webpush.subject'),
                'publicKey' => (string) config('services.webpush.public_key'),
                'privateKey' => (string) config('services.webpush.private_key'),
            ]]);

            foreach ($subscriptions as $stored) {
                try {
                    $subscription = Subscription::create([
                        'endpoint' => $stored->endpoint,
                        'publicKey' => $stored->public_key,
                        'authToken' => $stored->auth_token,
                        'contentEncoding' => $stored->content_encoding,
                    ]);
                    $report = $webPush->sendOneNotification($subscription, json_encode($message, JSON_THROW_ON_ERROR), ['TTL' => 86400]);
                    if ($report->isSuccess()) {
                        $counts['sent']++;
                    } elseif ($report->isSubscriptionExpired()) {
                        $stored->delete();
                        $counts['expired']++;
                    } else {
                        $counts['failed']++;
                        Log::warning('Web push delivery failed.', ['user_id' => $stored->user_id, 'reason' => $report->getReason()]);
                    }
                } catch (Throwable $e) {
                    $counts['failed']++;
                    Log::warning('Web push delivery error.', ['user_id' => $stored->user_id, 'exception' => $e::class]);
                }
            }
        } catch (Throwable $e) {
            Log::error('Web push is not available.', ['exception' => $e::class]);
            $counts['failed'] += count($subscriptions);
        }

        return $counts;
    }
}
