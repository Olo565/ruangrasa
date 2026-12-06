<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Paginator::useBootstrapFive();

        config(['mail.mailers.resend_http' => ['transport' => 'resend_http']]);
        Mail::extend('resend_http', fn (array $config) => new \App\Mail\Transport\ResendHttpTransport(
            (string) config('services.resend.api_key'),
        ));

        if (app()->environment('production')) {
            URL::forceScheme('https');
        }

        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(6)
            ->by(Str::lower((string) $request->input('email')).'|'.$request->ip()));

        RateLimiter::for('register', fn (Request $request) => Limit::perHour(10)->by('reg|'.$request->ip()));

        RateLimiter::for('chat', function (Request $request) {
            $key = 'chat|'.($request->user()?->id ?? $request->ip());

            return [
                Limit::perMinute((int) config('ruangrasa.chat.per_minute', 8))->by($key.'|m'),
                Limit::perDay((int) config('ruangrasa.chat.per_day', 150))->by($key.'|d'),
            ];
        });

        RateLimiter::for('music', fn (Request $request) => Limit::perMinute(20)
            ->by('music|'.($request->user()?->id ?? $request->ip())));

        RateLimiter::for('contact', function (Request $request) {
            $key = 'contact|'.$request->ip();

            return [
                Limit::perMinutes(10, 3)->by($key.'|10m'),
                Limit::perDay(10)->by($key.'|1d'),
            ];
        });
    }
}
