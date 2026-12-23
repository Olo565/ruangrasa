<?php

namespace App\Support;

use Carbon\CarbonImmutable;

class SeasonalExperience
{
    public function forDate(?CarbonImmutable $date = null, ?string $locale = null): array
    {
        $date = ($date ?? CarbonImmutable::now('Asia/Jakarta'))->setTimezone('Asia/Jakarta')->startOfDay();
        $locale = in_array($locale, ['id', 'en'], true) ? $locale : 'id';
        $items = collect(range($date->year - 1, $date->year + 1))
            ->flatMap(fn (int $year) => $this->calendarForYear($year))
            ->filter(fn (array $event) => ($event['enabled'] ?? true) && $event['date'] !== null)
            ->map(function (array $event) use ($date, $locale) {
                $main = CarbonImmutable::parse($event['date'], 'Asia/Jakarta')->startOfDay();
                $start = $main->subDays((int) ($event['before'] ?? 1));
                $end = $main->addDays((int) ($event['after'] ?? 1));
                if ($date->lt($start) || $date->gt($end)) return null;
                $event['main_date'] = $main->toDateString();
                $event['phase'] = $date->lt($main) ? 'upcoming' : ($date->gt($main) ? 'after' : 'main');
                $event['title'] = $event['title'][$locale] ?? $event['title']['id'];
                $event['message'] = $event['message'][$locale] ?? $event['message']['id'];
                return $event;
            })->filter()->sortByDesc('priority')->values();

        return ['active' => $items->first(), 'also' => $items->slice(1)->values()->all(), 'date' => $date];
    }

    public function calendarForYear(int $year): array
    {
        $yearData = config("seasonal-dates.years.{$year}", []);

        return collect(config('seasonal.events', []))->map(function (array $event) use ($year, $yearData) {
            $date = null;
            $status = 'unverified';
            $source = $yearData['source'] ?? null;

            if (isset($event['date'])) {
                $date = sprintf('%04d-%s', $year, $event['date']);
                $status = 'recurring-rule';
                $source = $event['source'] ?? 'Recurring Gregorian date';
            } elseif (($event['rule'] ?? null) === 'easter') {
                // Compute Gregorian Easter without relying on PHP's optional
                // calendar extension, which is not installed in every runtime.
                $date = $this->westernEasterDate($year);
                $status = 'calculated-gregorian-rule';
                $source = 'Gregorian computus (Western Easter)';
            } elseif (isset($yearData['events'][$event['id']])) {
                $record = $yearData['events'][$event['id']];
                $recordDate = is_array($record) ? ($record['date'] ?? null) : $record;
                $source = is_array($record) ? ($record['source'] ?? $source) : $source;
                $status = is_array($record) && isset($record['status'])
                    ? $record['status']
                    : ($yearData['status'] === 'verified' ? 'verified-official' : 'unverified');
                if (str_starts_with($status, 'pending-')) {
                    $event['proposed_date'] = $recordDate;
                    $date = null;
                } else {
                    $date = $recordDate;
                }
            }

            $event['date'] = $date;
            $event['verification_status'] = $status;
            $event['date_source'] = $source;
            $event['date_source_label'] = $event['source'] ?? $source;
            $event['verified_at'] = $yearData['verified_at'] ?? null;
            $event['calendar_year'] = $year;

            return $event;
        })->filter(fn (array $event) => empty($event['years']) || in_array($year, $event['years'], true))->values()->all();
    }

    private function westernEasterDate(int $year): string
    {
        // Gregorian computus, valid for Gregorian calendar years >= 1583.
        $a = $year % 19;
        $b = intdiv($year, 100);
        $c = $year % 100;
        $d = intdiv($b, 4);
        $e = $b % 4;
        $f = intdiv($b + 8, 25);
        $g = intdiv($b - $f + 1, 3);
        $h = (19 * $a + $b - $d - $g + 15) % 30;
        $i = intdiv($c, 4);
        $k = $c % 4;
        $l = (32 + 2 * $e + 2 * $i - $h - $k) % 7;
        $m = intdiv($a + 11 * $h + 22 * $l, 451);
        $month = intdiv($h + $l - 7 * $m + 114, 31);
        $day = (($h + $l - 7 * $m + 114) % 31) + 1;

        return sprintf('%04d-%02d-%02d', $year, $month, $day);
    }

    public function annualRegistry(int $year): array
    {
        return array_replace([
            'status' => 'no-annual-record', 'verified_at' => null, 'source' => null,
            'events' => [], 'collective_leave' => [],
        ], config("seasonal-dates.years.{$year}", []));
    }
}
