<?php

namespace App\Console\Commands;

use App\Support\SeasonalExperience;
use Illuminate\Console\Command;

class SeasonalCalendarStatus extends Command
{
    protected $signature = 'seasonal:calendar-status {year? : Calendar year to inspect}';
    protected $description = 'Show verified and missing seasonal dates for annual calendar maintenance.';

    public function handle(SeasonalExperience $seasonal): int
    {
        $year = (int) ($this->argument('year') ?: now('Asia/Jakarta')->year + 1);
        if ($year < 1900 || $year > 2200) {
            $this->error('Year must be between 1900 and 2200.');
            return self::FAILURE;
        }

        $data = $seasonal->annualRegistry($year);
        $events = collect($seasonal->calendarForYear($year));
        $moving = $events->filter(fn (array $event) => ($event['calendar'] ?? null) === 'annual-official');
        $missing = $moving->filter(fn (array $event) => $event['date'] === null)->pluck('id')->all();

        $this->info("Seasonal calendar {$year}: ".($data['status'] ?? 'no annual record'));
        $this->line('Registry updated: '.(config('seasonal-dates.updated_at') ?? 'unknown'));
        $this->line('Source: '.($data['source'] ?? 'not published / not recorded'));
        $this->line('Collective leave dates: '.count($data['collective_leave'] ?? []));
        $this->line('Official-date entries: '.$moving->whereNotNull('date')->count().'/'.$moving->count());
        if ($missing) $this->warn('Needs official date entry: '.implode(', ', $missing));
        else $this->info('All annual official date events have a date.');

        return self::SUCCESS;
    }
}
