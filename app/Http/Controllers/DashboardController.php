<?php

namespace App\Http\Controllers;

use App\Models\MoodEntry;
use App\Services\GeminiService;
use App\Services\ReflectionService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function __invoke(Request $request, ReflectionService $reflection, GeminiService $gemini)
    {
        $user = $request->user();
        $setting = $user->setting();
        $today = Carbon::today();

        $week = $user->moodEntries()
            ->betweenDates($today->copy()->subDays(6)->toDateString(), $today->toDateString())
            ->orderBy('id')
            ->get()
            ->groupBy(fn (MoodEntry $e) => $e->entry_date->toDateString());

        $strip = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = $today->copy()->subDays($i);
            $strip[] = [
                'date' => $day,
                'mood' => $week->get($day->toDateString())?->last()?->mood,
            ];
        }

        $hour = (int) now()->format('G');
        $greeting = match (true) {
            $hour < 11 => 'Selamat pagi',
            $hour < 15 => 'Selamat siang',
            $hour < 18 => 'Selamat sore',
            default => 'Selamat malam',
        };

        return view('dashboard', [
            'greeting' => $greeting,
            'setting' => $setting,
            'aiReady' => $gemini->isConfigured(),
            'strip' => $strip,
            'todayCount' => $user->moodEntries()->whereDate('entry_date', $today->toDateString())->count(),
            'reflection' => $reflection->weekly($user),
            'recentJournals' => $user->journalEntries()->newestFirst()->limit(3)->get(),
            'lastSession' => $user->chatSessions()->orderByDesc('last_message_at')->orderByDesc('id')->first(),
        ]);
    }
}
