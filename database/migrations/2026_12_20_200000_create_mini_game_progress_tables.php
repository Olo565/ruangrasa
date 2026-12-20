<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('mini_game_sessions') && ! Schema::hasColumn('mini_game_sessions', 'level')) {
            Schema::table('mini_game_sessions', function (Blueprint $table) {
                $table->unsignedSmallInteger('level')->default(1)->after('difficulty');
            });
        }

        if (! Schema::hasTable('mini_game_progress')) {
            Schema::create('mini_game_progress', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('game_slug', 40);
                $table->unsignedSmallInteger('highest_unlocked_level')->default(1);
                $table->unsignedSmallInteger('highest_completed_level')->default(0);
                $table->unsignedSmallInteger('last_level')->default(1);
                $table->unsignedInteger('best_score')->default(0);
                $table->unsignedInteger('total_plays')->default(0);
                $table->unsignedInteger('total_wins')->default(0);
                $table->unsignedInteger('total_duration_seconds')->default(0);
                $table->timestamp('last_played_at')->nullable();
                $table->timestamps();

                $table->unique(['user_id', 'game_slug']);
            });
        }

        if (! Schema::hasTable('mini_game_level_completions')) {
            Schema::create('mini_game_level_completions', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->constrained()->cascadeOnDelete();
                $table->string('game_slug', 40);
                $table->unsignedSmallInteger('level');
                $table->unsignedInteger('best_score')->default(0);
                $table->unsignedInteger('best_moves')->nullable();
                $table->unsignedInteger('best_duration_seconds')->nullable();
                $table->unsignedTinyInteger('stars')->default(1);
                $table->unsignedInteger('plays_count')->default(1);
                $table->timestamp('completed_at');
                $table->timestamps();

                $table->unique(['user_id', 'game_slug', 'level'], 'mg_lvl_comp_unique');
                $table->index(['user_id', 'game_slug']);
            });
        }

        if (! Schema::hasTable('mini_game_preferences')) {
            Schema::create('mini_game_preferences', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
                $table->boolean('muted')->default(false);
                $table->unsignedTinyInteger('music_volume')->default(35);
                $table->unsignedTinyInteger('sfx_volume')->default(65);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('mini_game_preferences');
        Schema::dropIfExists('mini_game_level_completions');
        Schema::dropIfExists('mini_game_progress');

        if (Schema::hasTable('mini_game_sessions') && Schema::hasColumn('mini_game_sessions', 'level')) {
            Schema::table('mini_game_sessions', function (Blueprint $table) {
                $table->dropColumn('level');
            });
        }
    }
};
