<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LocaleController extends Controller
{
    public function update(Request $request)
    {
        $validated = $request->validate(['locale' => ['required', Rule::in(['id', 'en'])]]);
        $request->session()->put('locale', $validated['locale']);

        return back();
    }
}
