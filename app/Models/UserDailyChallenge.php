<?php

namespace App\Models;

use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserDailyChallenge extends Model
{
    use SafeEncryptedAttributes;

    protected $fillable = ['daily_challenge_id', 'challenge_date', 'note', 'completed_at'];

    protected function casts(): array
    {
        return [
            'challenge_date' => 'date',
            'note' => 'encrypted',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function challenge(): BelongsTo
    {
        return $this->belongsTo(DailyChallenge::class, 'daily_challenge_id');
    }
}
