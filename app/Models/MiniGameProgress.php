<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGameProgress extends Model
{
    protected $table = 'mini_game_progress';

    protected $fillable = [
        'game_slug', 'difficulty', 'highest_unlocked_level', 'highest_completed_level',
        'last_level', 'best_score', 'total_plays', 'total_wins',
        'total_duration_seconds', 'last_played_at',
    ];

    protected function casts(): array
    {
        return [
            'highest_unlocked_level' => 'integer',
            'highest_completed_level' => 'integer',
            'last_level' => 'integer',
            'best_score' => 'integer',
            'total_plays' => 'integer',
            'total_wins' => 'integer',
            'total_duration_seconds' => 'integer',
            'last_played_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
