<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MusicPreference extends Model
{
    /** Genre/tag yang boleh dipilih pengguna (tag bahasa Inggris untuk pencarian Jamendo). */
    public const GENRES = [
        'acoustic' => 'Akustik',
        'piano' => 'Piano',
        'ambient' => 'Ambient',
        'lounge' => 'Lounge',
        'classical' => 'Klasik',
        'jazz' => 'Jazz',
        'electronic' => 'Elektronik',
        'folk' => 'Folk',
        'pop' => 'Pop',
        'rock' => 'Rock',
    ];

    protected $fillable = ['genres', 'instrumental_only'];

    protected function casts(): array
    {
        return [
            'genres' => 'array',
            'instrumental_only' => 'boolean',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
