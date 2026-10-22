<?php

namespace Database\Factories;

use App\Enums\Mood;
use App\Models\MoodEntry;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<MoodEntry> */
class MoodEntryFactory extends Factory
{
    protected $model = MoodEntry::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'mood' => fake()->randomElement(Mood::values()),
            'intensity' => fake()->numberBetween(1, 5),
            'note' => null,
            'entry_date' => now()->toDateString(),
        ];
    }
}
