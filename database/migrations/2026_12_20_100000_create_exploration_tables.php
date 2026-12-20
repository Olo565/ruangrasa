<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('self_tests', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 50)->unique();
            $table->string('title', 120);
            $table->string('subtitle', 180)->nullable();
            $table->text('description');
            $table->string('instrument', 80)->nullable();
            $table->unsignedTinyInteger('estimated_minutes')->default(3);
            $table->string('icon', 40)->default('bi-compass');
            $table->unsignedSmallInteger('max_score')->default(100);
            $table->boolean('is_validated')->default(false);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('self_test_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('self_test_id')->constrained('self_tests')->cascadeOnDelete();
            $table->unsignedSmallInteger('position');
            $table->text('question_text');
            $table->json('options_json');
            $table->boolean('is_reverse_scored')->default(false);
            $table->string('dimension', 40)->nullable();
            $table->timestamps();

            $table->unique(['self_test_id', 'position']);
        });

        Schema::create('self_test_results', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('self_test_id')->constrained('self_tests')->cascadeOnDelete();
            $table->string('test_slug', 50);
            $table->unsignedSmallInteger('total_score');
            $table->unsignedSmallInteger('max_score');
            $table->string('level_key', 50);
            $table->string('level_label', 120);
            $table->longText('answers_encrypted'); // encrypted JSON for user privacy
            $table->json('breakdown_json')->nullable();
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->timestamp('completed_at');
            $table->timestamps();

            $table->index(['user_id', 'test_slug', 'completed_at']);
        });

        Schema::create('mini_game_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('token', 64)->unique();
            $table->string('game_slug', 40);
            $table->string('difficulty', 20)->default('mudah');
            $table->string('status', 20)->default('active');
            $table->timestamp('started_at');
            $table->timestamp('finished_at')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'game_slug', 'status']);
        });

        Schema::create('mini_game_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('session_id')->nullable()->constrained('mini_game_sessions')->nullOnDelete();
            $table->string('game_slug', 40);
            $table->string('difficulty', 20)->default('mudah');
            $table->unsignedInteger('score')->default(0);
            $table->string('outcome', 20)->default('completed');
            $table->unsignedInteger('duration_seconds')->default(0);
            $table->unsignedInteger('moves')->nullable();
            $table->unsignedSmallInteger('level')->nullable();
            $table->boolean('is_high_score')->default(false);
            $table->timestamp('played_at');
            $table->timestamps();

            $table->index(['user_id', 'game_slug', 'played_at']);
            $table->index(['game_slug', 'played_at']);
        });

        Schema::create('mini_game_high_scores', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('game_slug', 40);
            $table->string('difficulty', 20)->default('mudah');
            $table->unsignedInteger('best_score')->default(0);
            $table->unsignedInteger('best_duration_seconds')->nullable();
            $table->unsignedInteger('best_moves')->nullable();
            $table->timestamp('achieved_at');
            $table->timestamps();

            $table->unique(['user_id', 'game_slug', 'difficulty']);
        });

        Schema::create('daily_challenges', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 60)->unique();
            $table->string('title', 120);
            $table->text('description');
            $table->string('category', 30)->default('refleksi');
            $table->unsignedTinyInteger('duration_minutes')->default(5);
            $table->string('icon', 40)->default('bi-stars');
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('user_daily_challenges', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('daily_challenge_id')->constrained('daily_challenges')->cascadeOnDelete();
            $table->date('challenge_date');
            $table->text('note')->nullable(); // encrypted via SafeEncryptedAttributes
            $table->timestamp('completed_at');
            $table->timestamps();

            $table->unique(['user_id', 'challenge_date', 'daily_challenge_id'], 'user_daily_challenge_unique');
        });

        Schema::create('reflection_responses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('journal_entry_id')->constrained('journal_entries')->cascadeOnDelete();
            $table->date('prompt_date');
            $table->string('prompt_key', 60);
            $table->string('prompt_text', 255);
            $table->timestamps();

            $table->unique(['user_id', 'prompt_date', 'prompt_key']);
        });

        Schema::create('achievements', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 60)->unique();
            $table->string('title', 120);
            $table->string('description', 255);
            $table->string('category', 30);
            $table->string('icon', 40);
            $table->string('metric', 40);
            $table->unsignedInteger('target_value')->default(1);
            $table->unsignedSmallInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('user_achievements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('achievement_id')->constrained('achievements')->cascadeOnDelete();
            $table->timestamp('unlocked_at');
            $table->timestamps();

            $table->unique(['user_id', 'achievement_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_achievements');
        Schema::dropIfExists('achievements');
        Schema::dropIfExists('reflection_responses');
        Schema::dropIfExists('user_daily_challenges');
        Schema::dropIfExists('daily_challenges');
        Schema::dropIfExists('mini_game_high_scores');
        Schema::dropIfExists('mini_game_records');
        Schema::dropIfExists('mini_game_sessions');
        Schema::dropIfExists('self_test_results');
        Schema::dropIfExists('self_test_questions');
        Schema::dropIfExists('self_tests');
    }
};
