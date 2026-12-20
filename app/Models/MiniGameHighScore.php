<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGameHighScore extends Model
{
    protected $fillable = [
        'game_slug', 'difficulty', 'best_score',
        'best_duration_seconds', 'best_moves', 'achieved_at',
    ];

    protected function casts(): array
    {
        return [
            'best_score' => 'integer',
            'best_duration_seconds' => 'integer',
            'best_moves' => 'integer',
            'achieved_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
