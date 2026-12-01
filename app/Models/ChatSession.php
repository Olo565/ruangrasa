<?php

namespace App\Models;

use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ChatSession extends Model
{
    use HasFactory, SafeEncryptedAttributes;

    protected $fillable = ['title', 'last_message_at'];

    protected function casts(): array
    {
        return [
            'title' => 'encrypted',
            'last_message_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function messages(): HasMany
    {
        return $this->hasMany(ChatMessage::class)->orderBy('id');
    }

    public function displayTitle(): string
    {
        return filled($this->title) ? $this->title : 'Cerita baru';
    }
}
