<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGameSession extends Model
{
    protected $fillable = [
        'token', 'game_slug', 'difficulty', 'level', 'status', 'started_at', 'finished_at',
    ];

    protected function casts(): array
    {
        return [
            'level' => 'integer',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
