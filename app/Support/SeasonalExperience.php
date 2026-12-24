<?php

namespace App\Support;

use Carbon\CarbonImmutable;
use DateTimeInterface;

class SeasonalExperience
{
    public function forRequest(?DateTimeInterface $at = null, ?string $routeName = null, ?string $simulatedDate = null): array
    {
        $timezone = (string) config('seasonal.timezone', 'Asia/Jakarta');
        $now = $at ? CarbonImmutable::instance($at)->setTimezone($timezone) : CarbonImmutable::now($timezone);
        $simulation = null;

        if ($simulatedDate && app()->environment(['local', 'testing'])) {
            try {
                $candidate = CarbonImmutable::createFromFormat('!Y-m-d', $simulatedDate, $timezone);
                if ($candidate && $candidate->format('Y-m-d') === $simulatedDate) {
                    $now = $candidate;
                    $simulation = $candidate->toDateString();
                }
            } catch (\Throwable) {
                // Invalid preview dates fall back to the real Jakarta date.
            }
        }

        return [
            'theme' => $this->activeTheme($now),
            'context' => $this->contextFor($routeName),
            'date' => $now->toDateString(),
            'timezone' => $timezone,
            'simulation' => $simulation,
            'announced' => $simulation !== null,
        ];
    }

    public function activeTheme(DateTimeInterface $at): ?array
    {
        $timezone = (string) config('seasonal.timezone', 'Asia/Jakarta');
        $today = CarbonImmutable::instance($at)->setTimezone($timezone)->startOfDay();
        $calendar = config('seasonal.calendar', []);
        $events = [];

        foreach (($calendar['annual'] ?? []) as $event) {
            foreach ([$today->year - 1, $today->year, $today->year + 1] as $year) {
                $events[] = $event + [
                    'start' => sprintf('%04d-%s', $year, $event['month_day']),
                    'end' => sprintf('%04d-%s', $year, $event['month_day']),
                    'status' => 'recurring',
                    'source_year' => null,
                ];
            }
        }

        foreach (($calendar['years'] ?? []) as $year => $schedule) {
            foreach (($schedule['events'] ?? []) as $event) {
                $event['source_year'] = (int) $year;
                $events[] = $event;
            }
        }

        $active = [];
        foreach ($events as $event) {
            if (empty($event['start']) || empty($event['end'])) {
                continue;
            }

            try {
                $start = CarbonImmutable::parse($event['start'], $timezone)->startOfDay();
                $end = CarbonImmutable::parse($event['end'], $timezone)->startOfDay();
            } catch (\Throwable) {
                continue;
            }

            $windowStart = $start->subDays((int) ($event['before'] ?? 0));
            $windowEnd = $end->addDays((int) ($event['after'] ?? 0));
            if ($today->lt($windowStart) || $today->gt($windowEnd)) {
                continue;
            }

            $phase = $today->lt($start) ? 'preparation' : ($today->gt($end) ? 'transition' : 'celebration');
            $distance = $today->lt($start) ? $today->diffInDays($start) : ($today->gt($end) ? $end->diffInDays($today) : 0);
            $active[] = $event + ['phase' => $phase, 'distance' => $distance, 'window_start' => $windowStart->toDateString(), 'window_end' => $windowEnd->toDateString()];
        }

        usort($active, static fn (array $left, array $right): int =>
            ((int) ($right['priority'] ?? 0) <=> (int) ($left['priority'] ?? 0))
            ?: ((int) $left['distance'] <=> (int) $right['distance'])
            ?: strcmp((string) $left['theme'], (string) $right['theme'])
        );

        if (! $active) {
            return null;
        }

        $winner = $active[0];
        unset($winner['distance'], $winner['month_day']);

        return $winner;
    }

    public function contextFor(?string $routeName): string
    {
        return match (true) {
            $routeName === 'home' => 'home',
            $routeName === 'dashboard' => 'dashboard',
            is_string($routeName) && str_starts_with($routeName, 'chat.') => 'chat',
            is_string($routeName) && str_starts_with($routeName, 'journal.') => 'journal',
            is_string($routeName) && str_starts_with($routeName, 'music.') => 'music',
            is_string($routeName) && str_starts_with($routeName, 'exploration.games.') => 'game',
            is_string($routeName) && str_starts_with($routeName, 'exploration.') => 'exploration',
            is_string($routeName) && str_starts_with($routeName, 'mood.') => 'mood',
            in_array($routeName, ['login', 'login.attempt', 'register', 'register.store', 'password.request', 'password.email', 'password.reset', 'password.update'], true) => 'auth',
            in_array($routeName, ['profile', 'settings', 'settings.privacy', 'settings.reminders', 'settings.timezone'], true) => 'account',
            default => 'page',
        };
    }
}
