<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DailySelfReflection extends Model
{
    protected $fillable = ['user_id', 'reflection_date', 'question_key', 'category', 'answer_encrypted'];
    protected function casts(): array { return ['reflection_date' => 'date', 'answer_encrypted' => 'encrypted']; }
    public function user(): BelongsTo { return $this->belongsTo(User::class); }
}
