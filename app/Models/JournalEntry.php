<?php

namespace App\Models;

use App\Enums\Mood;
use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class JournalEntry extends Model
{
    use HasFactory, SafeEncryptedAttributes;

    protected $fillable = ['title', 'body', 'mood', 'entry_date'];

    protected function casts(): array
    {
        return [
            'title' => 'encrypted',
            'body' => 'encrypted',
            'mood' => Mood::class,
            'entry_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function scopeBetweenDates(Builder $query, string $from, string $to): Builder
    {
        return $query->whereDate('entry_date', '>=', $from)->whereDate('entry_date', '<=', $to);
    }

    public function scopeNewestFirst(Builder $query): Builder
    {
        return $query->orderByDesc('entry_date')->orderByDesc('id');
    }

    public function displayTitle(): string
    {
        return filled($this->title) ? $this->title : 'Jurnal tanpa judul';
    }

    public function excerpt(int $limit = 140): string
    {
        return Str::limit((string) $this->body, $limit);
    }
}
