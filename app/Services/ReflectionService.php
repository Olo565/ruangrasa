<?php

namespace App\Services;

use App\Enums\Mood;
use App\Models\MoodEntry;
use App\Models\User;
use Illuminate\Support\Carbon;

/**
 * Ringkasan refleksi mingguan. Hanya merangkum angka yang benar-benar ada di catatan pengguna.
 * Tidak mendiagnosis dan tidak membuat kesimpulan medis.
 */
class ReflectionService
{
    public function weekly(User $user): array
    {
        $to = Carbon::today();
        $from = $to->copy()->subDays(6);
        $prevTo = $from->copy()->subDay();
        $prevFrom = $prevTo->copy()->subDays(6);

        $entries = $user->moodEntries()->betweenDates($from->toDateString(), $to->toDateString())->get();
        $prevEntries = $user->moodEntries()->betweenDates($prevFrom->toDateString(), $prevTo->toDateString())->get();
        $journals = $user->journalEntries()->betweenDates($from->toDateString(), $to->toDateString())->count();

        $counts = $entries->countBy(fn (MoodEntry $e) => $e->mood->value);
        $distribution = [];
        foreach (Mood::cases() as $mood) {
            $distribution[$mood->value] = (int) ($counts[$mood->value] ?? 0);
        }

        $top = $this->topMood($entries);
        $prevTop = $this->topMood($prevEntries);
        $days = $entries->map(fn (MoodEntry $e) => $e->entry_date->toDateString())->unique()->count();
        $avg = $entries->whereNotNull('intensity')->avg('intensity');

        $lines = [];
        if ($entries->isEmpty() && $journals === 0) {
            $lines[] = 'Belum ada catatan dalam 7 hari terakhir. Satu check-in singkat sudah cukup untuk memulai.';
        } else {
            $lines[] = 'Dalam 7 hari terakhir kamu melakukan '.$entries->count().' check-in di '.$days.' dari 7 hari.';
            if ($top) {
                $lines[] = 'Perasaan yang paling sering kamu catat: '.$top->label().' ('.$distribution[$top->value].' kali).';
            }
            if ($avg !== null) {
                $lines[] = 'Rata-rata intensitas yang kamu isi: '.number_format((float) $avg, 1, ',', '.').' dari 5.';
            }
            if ($journals > 0) {
                $lines[] = 'Kamu menulis '.$journals.' jurnal.';
            }
            if ($top && $prevTop && $top !== $prevTop) {
                $lines[] = 'Pekan sebelumnya, yang paling sering kamu catat adalah '.$prevTop->label().'.';
            }
            if ($entries->count() < 3) {
                $lines[] = 'Datanya masih sedikit, jadi gambaran ini belum bisa bercerita banyak.';
            }
        }

        return [
            'from' => $from,
            'to' => $to,
            'checkins' => $entries->count(),
            'days' => $days,
            'journals' => $journals,
            'top' => $top,
            'avg_intensity' => $avg !== null ? round((float) $avg, 1) : null,
            'distribution' => $distribution,
            'lines' => $lines,
        ];
    }

    private function topMood($entries): ?Mood
    {
        if ($entries->isEmpty()) {
            return null;
        }

        $counts = $entries->countBy(fn (MoodEntry $e) => $e->mood->value)->sortDesc();

        return Mood::from((string) $counts->keys()->first());
    }
}
