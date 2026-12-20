<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MiniGamePreference extends Model
{
    protected $fillable = ['muted', 'music_volume', 'sfx_volume'];

    protected function casts(): array
    {
        return [
            'muted' => 'boolean',
            'music_volume' => 'integer',
            'sfx_volume' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
