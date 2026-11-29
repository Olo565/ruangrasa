<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserSetting extends Model
{
    protected $fillable = ['save_chat_history', 'ai_consent', 'ai_consent_at', 'push_mood_reminders', 'push_chat_reminders', 'push_journal_reminders', 'push_last_sent_on', 'timezone'];

    protected function casts(): array
    {
        return [
            'save_chat_history' => 'boolean',
            'ai_consent' => 'boolean',
            'ai_consent_at' => 'datetime',
            'push_mood_reminders' => 'boolean',
            'push_chat_reminders' => 'boolean',
            'push_journal_reminders' => 'boolean',
            'push_last_sent_on' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
