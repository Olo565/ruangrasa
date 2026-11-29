<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;

class SchedulerController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $token = (string) config('services.scheduler.token');
        if (strlen($token) < 32) {
            return response()->json(['message' => 'Pemicu scheduler belum dikonfigurasi.'], 503);
        }

        if (! hash_equals($token, (string) $request->bearerToken())) {
            return response()->json(
                ['message' => 'Token pemicu scheduler tidak valid.'],
                401,
                ['WWW-Authenticate' => 'Bearer realm="RuangRasa scheduler"'],
            );
        }

        if (Artisan::call('schedule:run', ['--no-interaction' => true]) !== 0) {
            return response()->json(['message' => 'Scheduler belum berhasil dijalankan.'], 500);
        }

        return response()->json(['message' => 'Scheduler berhasil dijalankan.']);
    }
}
