<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('daily_challenges', function (Blueprint $table): void {
            $table->text('instructions')->nullable();
            $table->string('activity_type', 24)->default('self_report');
            $table->string('difficulty', 20)->default('ringan');
        });

        Schema::create('user_daily_challenge_attempts', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('daily_challenge_id')->constrained('daily_challenges')->cascadeOnDelete();
            $table->date('challenge_date');
            $table->string('status', 16)->default('started');
            $table->timestamp('started_at');
            $table->timestamp('completed_at')->nullable();
            $table->text('evidence_encrypted')->nullable();
            $table->timestamps();
            $table->unique(['user_id', 'challenge_date', 'daily_challenge_id'], 'daily_challenge_attempt_unique');
            $table->index(['user_id', 'challenge_date', 'status'], 'daily_challenge_attempt_status_idx');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_daily_challenge_attempts');
        Schema::table('daily_challenges', function (Blueprint $table): void {
            $table->dropColumn(['instructions', 'activity_type', 'difficulty']);
        });
    }
};
