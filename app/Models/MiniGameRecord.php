<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGameRecord extends Model
{
    protected $fillable = [
        'session_id', 'game_slug', 'difficulty', 'score', 'outcome',
        'duration_seconds', 'moves', 'level', 'is_high_score', 'played_at',
    ];

    protected function casts(): array
    {
        return [
            'score' => 'integer',
            'duration_seconds' => 'integer',
            'moves' => 'integer',
            'level' => 'integer',
            'is_high_score' => 'boolean',
            'played_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
