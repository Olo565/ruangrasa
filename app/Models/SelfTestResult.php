<?php

namespace App\Models;

use App\Models\Concerns\SafeEncryptedAttributes;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SelfTestResult extends Model
{
    use SafeEncryptedAttributes;

    protected $fillable = [
        'self_test_id', 'test_slug', 'total_score', 'max_score',
        'level_key', 'level_label', 'answers_encrypted',
        'breakdown_json', 'duration_seconds', 'completed_at',
    ];

    protected function casts(): array
    {
        return [
            'total_score' => 'integer',
            'max_score' => 'integer',
            'answers_encrypted' => 'encrypted',
            'breakdown_json' => 'array',
            'duration_seconds' => 'integer',
            'completed_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function test(): BelongsTo
    {
        return $this->belongsTo(SelfTest::class, 'self_test_id');
    }

    public function decodedAnswers(): array
    {
        $decoded = json_decode((string) $this->answers_encrypted, true);

        return is_array($decoded) ? $decoded : [];
    }
}
