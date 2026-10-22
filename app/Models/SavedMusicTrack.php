<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SavedMusicTrack extends Model
{
    protected $fillable = [
        'provider', 'track_id', 'title', 'artist', 'album',
        'image_url', 'audio_url', 'source_url', 'license_url',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
