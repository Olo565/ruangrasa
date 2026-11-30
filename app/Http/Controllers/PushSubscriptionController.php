<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class PushSubscriptionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'endpoint' => ['required', 'url', 'max:2048', 'regex:/^https:\/\//i'],
            'keys.p256dh' => ['required', 'string', 'max:255'],
            'keys.auth' => ['required', 'string', 'max:255'],
            'contentEncoding' => ['nullable', 'in:aes128gcm,aesgcm'],
        ]);

        $host = strtolower((string) parse_url($data['endpoint'], PHP_URL_HOST));
        $allowedHosts = ['fcm.googleapis.com', 'updates.push.services.mozilla.com', 'web.push.apple.com'];
        $allowedSuffixes = ['.push.services.mozilla.com', '.notify.windows.com'];
        $allowed = in_array($host, $allowedHosts, true);
        foreach ($allowedSuffixes as $suffix) {
            $allowed = $allowed || str_ends_with($host, $suffix);
        }
        if (! $allowed) {
            throw ValidationException::withMessages([
                'endpoint' => 'Alamat notifikasi perangkat tidak didukung.',
            ]);
        }

        $endpointHash = hash('sha256', $data['endpoint']);
        $subscription = \App\Models\PushSubscription::query()->where('endpoint_hash', $endpointHash)->first();
        if ($subscription && (int) $subscription->user_id !== (int) $request->user()->id) {
            return response()->json(['message' => 'Perangkat ini sudah menyatu dengan akun lain.'], 409);
        }

        $request->user()->pushSubscriptions()->updateOrCreate(
            ['endpoint_hash' => $endpointHash],
            [
                'endpoint' => $data['endpoint'],
                'endpoint_hash' => $endpointHash,
                'public_key' => $data['keys']['p256dh'],
                'auth_token' => $data['keys']['auth'],
                'content_encoding' => $data['contentEncoding'] ?? 'aes128gcm',
            ],
        );

        return response()->json(['message' => 'Pengingat telah diaktifkan untuk perangkat ini.']);
    }

    public function destroy(Request $request): JsonResponse
    {
        $data = $request->validate(['endpoint' => ['nullable', 'url', 'max:2048']]);
        $query = $request->user()->pushSubscriptions();

        if (! empty($data['endpoint'])) {
            $query->where('endpoint', $data['endpoint']);
        }

        $query->delete();

        return response()->json(['message' => 'Pengingat telah dinonaktifkan untuk perangkat ini.']);
    }

    public function status(Request $request): JsonResponse
    {
        $subscriptionCount = $request->user()->pushSubscriptions()->count();

        return response()->json([
            'active' => $subscriptionCount > 0,
            'device_count' => $subscriptionCount,
        ]);
    }
}
