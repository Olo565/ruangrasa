<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Symfony\Component\HttpFoundation\Response;
use App\Support\SeasonalExperience;

class SetAppLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->session()->get('locale');
        app()->setLocale(in_array($locale, ['id', 'en'], true) ? $locale : config('app.locale', 'id'));
        View::share('seasonalExperience', app(SeasonalExperience::class)->forDate(
            \Carbon\CarbonImmutable::now('Asia/Jakarta'),
            app()->getLocale(),
        ));

        return $next($request);
    }
}
