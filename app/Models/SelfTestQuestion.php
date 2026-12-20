<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SelfTestQuestion extends Model
{
    protected $fillable = [
        'self_test_id', 'position', 'question_text', 'options_json',
        'is_reverse_scored', 'dimension',
    ];

    protected function casts(): array
    {
        return [
            'position' => 'integer',
            'options_json' => 'array',
            'is_reverse_scored' => 'boolean',
        ];
    }

    public function test(): BelongsTo
    {
        return $this->belongsTo(SelfTest::class, 'self_test_id');
    }
}
