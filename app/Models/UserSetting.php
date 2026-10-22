<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSetting extends Model
{
    protected $fillable = ['save_chat_history', 'ai_consent', 'ai_consent_at'];

    protected function casts(): array
    {
        return [
            'save_chat_history' => 'boolean',
            'ai_consent' => 'boolean',
            'ai_consent_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
