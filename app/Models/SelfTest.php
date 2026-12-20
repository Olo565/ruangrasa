<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SelfTest extends Model
{
    protected $fillable = [
        'slug', 'title', 'subtitle', 'description', 'instrument',
        'estimated_minutes', 'icon', 'max_score', 'is_validated', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'estimated_minutes' => 'integer',
            'max_score' => 'integer',
            'is_validated' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    public function questions(): HasMany
    {
        return $this->hasMany(SelfTestQuestion::class)->orderBy('position');
    }

    public function results(): HasMany
    {
        return $this->hasMany(SelfTestResult::class);
    }
}
