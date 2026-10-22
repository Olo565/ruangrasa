<?php

namespace Database\Factories;

use App\Models\JournalEntry;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<JournalEntry> */
class JournalEntryFactory extends Factory
{
    protected $model = JournalEntry::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => 'Judul uji',
            'body' => 'Isi jurnal rahasia '.fake()->unique()->numerify('########'),
            'mood' => null,
            'entry_date' => now()->toDateString(),
        ];
    }
}
