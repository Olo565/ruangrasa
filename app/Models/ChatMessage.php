<?php

namespace App\Models;

use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ChatMessage extends Model
{
    use SafeEncryptedAttributes;

    protected $fillable = ['role', 'content'];

    protected function casts(): array
    {
        return [
            'content' => 'encrypted',
        ];
    }

    public function session(): BelongsTo
    {
        return $this->belongsTo(ChatSession::class, 'chat_session_id');
    }
}
