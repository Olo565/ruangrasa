<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyChallenge extends Model
{
    protected $fillable = [
        'slug', 'title', 'description', 'instructions', 'category', 'activity_type', 'difficulty',
        'duration_minutes', 'icon', 'sort_order', 'is_active',
    ];

    protected function casts(): array
    {
        return [
            'duration_minutes' => 'integer',
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function completions(): HasMany
    {
        return $this->hasMany(UserDailyChallenge::class);
    }
}
