<?php

namespace App\Http\Controllers;

use App\Models\DailySelfReflection;
use App\Support\DailySelfReflectionCatalog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class KenaliDirimuController extends Controller
{
    public function index(Request $request)
    {
        $today = Carbon::now('Asia/Jakarta')->startOfDay();
        return view('kenali-dirimu.index', [
            'today' => $today,
            'prompt' => DailySelfReflectionCatalog::forDate($today),
            'todayReflection' => $request->user()->dailySelfReflections()->whereDate('reflection_date', $today)->first(),
            'history' => $request->user()->dailySelfReflections()->orderByDesc('reflection_date')->limit(30)->get(),
            'assessmentHistory' => $request->user()->selfTestResults()->with('test')->orderByDesc('completed_at')->limit(20)->get(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate(['answer' => ['required','string','min:3','max:5000']]);
        $today = Carbon::now('Asia/Jakarta')->startOfDay();
        $prompt = DailySelfReflectionCatalog::forDate($today);
        DB::transaction(function () use ($request, $today, $prompt, $data) {
            $reflection = $request->user()->dailySelfReflections()
                ->whereDate('reflection_date', $today->toDateString())->first();
            $attributes = [
                'question_key' => $prompt['key'],
                'category' => $prompt['category'],
                'answer_encrypted' => $data['answer'],
            ];
            if ($reflection) {
                $reflection->update($attributes);
                return;
            }
            $request->user()->dailySelfReflections()->create($attributes + ['reflection_date' => $today->toDateString()]);
        });
        return redirect()->route('kenali-dirimu.index')->with('status', 'Refleksi harian tersimpan di riwayat pribadimu.');
    }
}
