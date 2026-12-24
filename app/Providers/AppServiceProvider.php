<?php

namespace App\Providers;

use App\Models\User;
use App\Support\SeasonalExperience;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Pagination\Paginator;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\View;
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

        View::composer(['layouts.app', 'layouts.guest'], function ($view): void {
            $request = request();
            $view->with('seasonalExperience', app(SeasonalExperience::class)->forRequest(
                routeName: $request->route()?->getName(),
                simulatedDate: $request->query('seasonal-date'),
            ));
        });

        Gate::define('moderate-reviews', fn (User $user): bool => $user->hasVerifiedEmail()
            && in_array(
                Str::lower(trim($user->email)),
                config('ruangrasa.review_moderator_emails', []),
                true
            ));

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

        RateLimiter::for('review-write', fn (Request $request) => [
            Limit::perMinute(5)->by('review-write|m|'.($request->user()?->id ?? $request->ip())),
            Limit::perHour(3)->by('review-write|h|'.($request->user()?->id ?? $request->ip())),
        ]);
        RateLimiter::for('review-like', fn (Request $request) => Limit::perMinute(60)
            ->by('review-like|'.($request->user()?->id ?? $request->ip())));
        RateLimiter::for('review-report', fn (Request $request) => Limit::perHour(5)
            ->by('review-report|'.($request->user()?->id ?? $request->ip())));
        RateLimiter::for('game-submit', fn (Request $request) => Limit::perMinute(30)
            ->by('game|'.($request->user()?->id ?? $request->ip())));
    }
}
