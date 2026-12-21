<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGameLevelCompletion extends Model
{
    protected $fillable = [
        'game_slug', 'difficulty', 'level', 'best_score', 'best_moves',
        'best_duration_seconds', 'stars', 'plays_count', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'best_score' => 'integer',
            'best_moves' => 'integer',
            'best_duration_seconds' => 'integer',
            'stars' => 'integer',
            'plays_count' => 'integer',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
