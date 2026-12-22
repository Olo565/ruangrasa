<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class LocaleController extends Controller
{
    public function update(Request $request, string $locale)
    {
        abort_unless(array_key_exists($locale, config('locales.locales', [])), 404);
        $request->session()->put('locale', $locale);
        if ($request->user()) {
            $request->user()->forceFill(['locale' => $locale])->save();
        }
        return redirect()->back()->withCookie(cookie('ruangrasa_locale', $locale, 60 * 24 * 365, '/', null, $request->isSecure(), true, false, 'Lax'));
    }
}
