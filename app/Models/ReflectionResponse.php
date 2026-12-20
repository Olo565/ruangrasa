<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ReflectionResponse extends Model
{
    protected $fillable = ['journal_entry_id', 'prompt_date', 'prompt_key', 'prompt_text'];

    protected function casts(): array
    {
        return [
            'prompt_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function journalEntry(): BelongsTo
    {
        return $this->belongsTo(JournalEntry::class);
    }
}
