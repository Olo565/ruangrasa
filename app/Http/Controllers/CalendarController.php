<?php

namespace App\Http\Controllers;

use App\Models\JournalEntry;
use App\Models\MoodEntry;
use App\Support\SeasonalExperience;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class CalendarController extends Controller
{
    public function index(Request $request, SeasonalExperience $seasonal)
    {
        $user = $request->user();

        $bulan = (string) $request->query('bulan', now()->format('Y-m'));
        if (preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', $bulan) !== 1) {
            $bulan = now()->format('Y-m');
        }
        $month = Carbon::createFromFormat('!Y-m', $bulan)->startOfMonth();

        $gridStart = $month->copy()->startOfWeek(Carbon::MONDAY);
        $gridEnd = $month->copy()->endOfMonth()->endOfWeek(Carbon::SUNDAY);

        $moods = $user->moodEntries()
            ->betweenDates($gridStart->toDateString(), $gridEnd->toDateString())
            ->orderBy('id')
            ->get()
            ->groupBy(fn (MoodEntry $e) => $e->entry_date->toDateString());

        $journalDays = $user->journalEntries()
            ->betweenDates($gridStart->toDateString(), $gridEnd->toDateString())
            ->get(['entry_date'])
            ->map(fn (JournalEntry $j) => $j->entry_date->toDateString())
            ->unique()
            ->flip();

        $weeks = [];
        $cursor = $gridStart->copy();
        while ($cursor <= $gridEnd) {
            $week = [];
            for ($i = 0; $i < 7; $i++) {
                $key = $cursor->toDateString();
                $dayMoods = $moods->get($key);
                $week[] = [
                    'date' => $cursor->copy(),
                    'in_month' => $cursor->month === $month->month,
                    'mood' => $dayMoods?->last()?->mood,
                    'count' => $dayMoods?->count() ?? 0,
                    'has_journal' => $journalDays->has($key),
                    'is_today' => $cursor->isToday(),
                ];
                $cursor->addDay();
            }
            $weeks[] = $week;
        }

        // Data grafik 30 hari terakhir
        $today = Carbon::today();
        $recent = $user->moodEntries()
            ->betweenDates($today->copy()->subDays(29)->toDateString(), $today->toDateString())
            ->orderBy('entry_date')
            ->orderBy('id')
            ->get();

        $points = $recent->map(fn (MoodEntry $e) => [
            'date' => $e->entry_date->toDateString(),
            'mood' => $e->mood->value,
            'intensity' => $e->intensity,
        ])->values()->all();

        $seasonalYear = filter_var($request->query('tahun'), FILTER_VALIDATE_INT);
        $seasonalYear = $seasonalYear !== false && $seasonalYear >= 1900 && $seasonalYear <= 2200
            ? $seasonalYear
            : now('Asia/Jakarta')->year;
        $seasonalEvents = collect($seasonal->calendarForYear($seasonalYear))
            ->filter(fn (array $event) => $event['date'] !== null)
            ->sortBy(['date', 'priority'])
            ->groupBy('category');
        $seasonalPending = collect($seasonal->calendarForYear($seasonalYear))
            ->filter(fn (array $event) => ($event['calendar'] ?? null) === 'annual-official' && $event['date'] === null)
            ->values();

        return view('mood.calendar', [
            'month' => $month,
            'bulan' => $bulan,
            'prev' => $month->copy()->subMonth()->format('Y-m'),
            'next' => $month->copy()->addMonth()->format('Y-m'),
            'weeks' => $weeks,
            'points' => $points,
            'chartStart' => $today->copy()->subDays(29)->toDateString(),
            'distribution' => $recent->countBy(fn (MoodEntry $e) => $e->mood->value)->all(),
            'total' => $recent->count(),
            'seasonalYear' => $seasonalYear,
            'seasonalEvents' => $seasonalEvents,
            'seasonalPending' => $seasonalPending,
            'seasonalRegistry' => $seasonal->annualRegistry($seasonalYear),
        ]);
    }
}
