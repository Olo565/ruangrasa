<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;

class SetApplicationLocale
{
    public function handle(Request $request, Closure $next)
    {
        $allowed = config('locales.locales', []);
        $userLocale = $request->user()?->locale;
        $remembered = $request->session()->get('locale', $request->cookie('ruangrasa_locale', config('locales.default', 'id')));
        $locale = isset($allowed[$userLocale]) ? $userLocale : $remembered;
        if (! isset($allowed[$locale])) $locale = config('locales.fallback', 'id');
        App::setLocale($locale);
        \Illuminate\Support\Carbon::setLocale($locale);
        $request->attributes->set('app_locale', $locale);
        $response = $next($request);
        if ($request->user() && $request->cookie('ruangrasa_locale') !== $locale) {
            $response->headers->setCookie(cookie('ruangrasa_locale', $locale, 60 * 24 * 365, '/', null, $request->isSecure(), true, false, 'Lax'));
        }
        return $response;
    }
}
