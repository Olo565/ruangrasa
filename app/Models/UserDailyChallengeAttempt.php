<?php

namespace App\Models;

use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserDailyChallengeAttempt extends Model
{
    use SafeEncryptedAttributes;

    protected $fillable = [
        'daily_challenge_id', 'challenge_date', 'status', 'started_at', 'completed_at', 'evidence_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'challenge_date' => 'date',
            'started_at' => 'datetime',
            'completed_at' => 'datetime',
            'evidence_encrypted' => 'encrypted',
        ];
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(DailyChallenge::class, 'daily_challenge_id');
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
