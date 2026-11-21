<?php

namespace App\Services;

use App\Models\PushSubscription as StoredSubscription;
use Illuminate\Support\Facades\Log;
use Minishlink\WebPush\Subscription;
use Minishlink\WebPush\VAPID;
use Minishlink\WebPush\WebPush;
use Throwable;

class PushNotificationService
{
    private ?array $resolvedVapidKeys = null;

    public function publicKey(): string
    {
        return $this->vapidKeys()['publicKey'] ?? '';
    }

    public function configured(): bool
    {
        $keys = $this->vapidKeys();
        return filled($keys['publicKey'] ?? null) && filled($keys['privateKey'] ?? null);
    }

    /** @return array{sent:int, expired:int, failed:int} */
    public function send(array $subscriptions, array $message): array
    {
        $counts = ['sent' => 0, 'expired' => 0, 'failed' => 0];
        if (! $this->configured()) {
            return $counts;
        }

        try {
            $keys = $this->vapidKeys();
            $webPush = new WebPush(['VAPID' => [
                'subject' => (string) config('services.webpush.subject'),
                'publicKey' => $keys['publicKey'],
                'privateKey' => $keys['privateKey'],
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

    /** Keep a stable VAPID identity across deploys without storing its private key in the repository. */
    private function vapidKeys(): array
    {
        if ($this->resolvedVapidKeys !== null) {
            return $this->resolvedVapidKeys;
        }

        $public = (string) config('services.webpush.public_key');
        $private = (string) config('services.webpush.private_key');
        if (filled($public) && filled($private)) {
            return $this->resolvedVapidKeys = ['publicKey' => $public, 'privateKey' => $private];
        }

        $appKey = (string) config('app.key');
        if (str_starts_with($appKey, 'base64:')) {
            $decoded = base64_decode(substr($appKey, 7), true);
            $appKey = is_string($decoded) ? $decoded : '';
        }
        if (strlen($appKey) < 32 || ! function_exists('openssl_pkey_get_private')) {
            return $this->resolvedVapidKeys = [];
        }

        // Domain-separated HMAC gives this installation one repeatable P-256 scalar.
        $scalar = hash_hmac('sha256', 'ruangrasa:web-push:vapid:v1', $appKey, true);
        $oid = hex2bin('06082A8648CE3D030107'); // prime256v1
        $der = "\x30\x31\x02\x01\x01\x04\x20".$scalar."\xA0\x0A".$oid;
        $pem = "-----BEGIN EC PRIVATE KEY-----\n".chunk_split(base64_encode($der), 64, "\n")."-----END EC PRIVATE KEY-----\n";
        $resource = openssl_pkey_get_private($pem);
        $details = $resource ? openssl_pkey_get_details($resource) : false;
        $ec = is_array($details) ? ($details['ec'] ?? []) : [];
        if (! is_string($ec['x'] ?? null) || ! is_string($ec['y'] ?? null)) {
            return $this->resolvedVapidKeys = [];
        }

        $base64Url = static fn (string $value): string => rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
        $pair = [
            'publicKey' => $base64Url("\x04".str_pad($ec['x'], 32, "\0", STR_PAD_LEFT).str_pad($ec['y'], 32, "\0", STR_PAD_LEFT)),
            'privateKey' => $base64Url($scalar),
        ];

        try {
            VAPID::validate(['subject' => (string) config('services.webpush.subject')] + $pair);
        } catch (Throwable $e) {
            Log::error('Could not derive stable VAPID keys from APP_KEY.', ['exception' => $e::class]);
            return $this->resolvedVapidKeys = [];
        }

        return $this->resolvedVapidKeys = $pair;
    }
}
