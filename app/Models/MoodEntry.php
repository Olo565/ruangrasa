<?php

namespace App\Models;

use App\Enums\Mood;
use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MoodEntry extends Model
{
    use HasFactory, SafeEncryptedAttributes;

    protected $fillable = ['mood', 'intensity', 'note', 'entry_date'];

    protected function casts(): array
    {
        return [
            'mood' => Mood::class,
            'intensity' => 'integer',
            'note' => 'encrypted',
            'entry_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** Rentang tanggal inklusif (format Y-m-d). Memakai whereDate agar aman di MySQL maupun SQLite. */
    public function scopeBetweenDates(Builder $query, string $from, string $to): Builder
    {
        return $query->whereDate('entry_date', '>=', $from)->whereDate('entry_date', '<=', $to);
    }

    public function scopeNewestFirst(Builder $query): Builder
    {
        return $query->orderByDesc('entry_date')->orderByDesc('id');
    }
}
