<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('mini_game_progress', 'difficulty')) {
            Schema::table('mini_game_progress', function (Blueprint $table) {
                // Existing progress is kept and assigned to the first difficulty.
                $table->string('difficulty', 16)->default('mudah')->after('game_slug');
            });
        }

        if (! Schema::hasColumn('mini_game_level_completions', 'difficulty')) {
            Schema::table('mini_game_level_completions', function (Blueprint $table) {
                // Previous completions remain intact under the first difficulty.
                $table->string('difficulty', 16)->default('mudah')->after('game_slug');
            });
        }

        // Add the replacement indexes before dropping the old ones. On MySQL,
        // the old unique index may also be the only index supporting the
        // user_id foreign key, so dropping it first fails with error 1553.
        $this->replaceUniqueIndex(
            'mini_game_progress',
            'mini_game_progress_user_id_game_slug_unique',
            'mg_progress_difficulty_unique',
            ['user_id', 'game_slug', 'difficulty'],
        );
        $this->replaceUniqueIndex(
            'mini_game_level_completions',
            'mg_lvl_comp_unique',
            'mg_lvl_diff_unique',
            ['user_id', 'game_slug', 'difficulty', 'level'],
        );
    }

    public function down(): void
    {
        $duplicates = DB::table('mini_game_progress')
            ->select('user_id', 'game_slug')
            ->groupBy('user_id', 'game_slug')
            ->havingRaw('COUNT(*) > 1')
            ->exists()
            || DB::table('mini_game_level_completions')
                ->select('user_id', 'game_slug', 'level')
                ->groupBy('user_id', 'game_slug', 'level')
                ->havingRaw('COUNT(*) > 1')
                ->exists();

        if ($duplicates) {
            throw new RuntimeException('Cannot roll back difficulty progress without deleting per-difficulty progress.');
        }

        $this->replaceUniqueIndex(
            'mini_game_progress',
            'mg_progress_difficulty_unique',
            'mini_game_progress_user_id_game_slug_unique',
            ['user_id', 'game_slug'],
        );
        $this->replaceUniqueIndex(
            'mini_game_level_completions',
            'mg_lvl_diff_unique',
            'mg_lvl_comp_unique',
            ['user_id', 'game_slug', 'level'],
        );

        Schema::table('mini_game_progress', function (Blueprint $table) {
            $table->dropColumn('difficulty');
        });
        Schema::table('mini_game_level_completions', function (Blueprint $table) {
            $table->dropColumn('difficulty');
        });
    }

    private function replaceUniqueIndex(string $tableName, string $oldName, string $newName, array $columns): void
    {
        $indexes = collect(Schema::getIndexes($tableName));
        $hasOld = $indexes->contains(fn (array $index) => $index['name'] === $oldName);
        $hasNew = $indexes->contains(fn (array $index) => $index['name'] === $newName);

        if (! $hasNew) {
            Schema::table($tableName, function (Blueprint $table) use ($columns, $newName) {
                $table->unique($columns, $newName);
            });
        }

        if ($hasOld) {
            Schema::table($tableName, function (Blueprint $table) use ($oldName) {
                $table->dropUnique($oldName);
            });
        }
    }
};
