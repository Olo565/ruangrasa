<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Achievement extends Model
{
    protected $fillable = [
        'slug', 'title', 'description', 'category',
        'icon', 'metric', 'target_value', 'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'target_value' => 'integer',
            'sort_order' => 'integer',
        ];
    }

    public function unlocks(): HasMany
    {
        return $this->hasMany(UserAchievement::class);
    }
}
