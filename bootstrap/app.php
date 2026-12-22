<?php

use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SetApplicationLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withSchedule(function (\Illuminate\Console\Scheduling\Schedule $schedule): void {
        $schedule->command('ruangrasa:send-reminders')->everyMinute()->withoutOverlapping(10);
    })
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [SetApplicationLocale::class, SecurityHeaders::class]);
        $middleware->validateCsrfTokens(except: ['internal/scheduler/run']);
        // Store a password fingerprint in authenticated sessions so a password
        // change can invalidate sessions on other devices.
        $middleware->authenticateSessions();
        // Render terminates TLS at its proxy; trust forwarded HTTPS headers so
        // URL generation and secure session cookies use the public HTTPS scheme.
        $middleware->trustProxies(at: '*');
        $middleware->redirectGuestsTo(fn (Request $request) => route('login'));
        $middleware->redirectUsersTo(fn (Request $request) => route('dashboard'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })
    ->create();
