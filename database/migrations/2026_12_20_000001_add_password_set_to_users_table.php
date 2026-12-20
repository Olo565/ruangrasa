<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->boolean('password_set')->nullable()->default(true)->after('password');
        });

        // Historical Google accounts cannot be distinguished reliably from the
        // hashed placeholder password. Treat them as Google-only until the
        // application explicitly records a password being set.
        if (Schema::hasColumn('users', 'google_id')) {
            DB::table('users')->whereNotNull('google_id')->update(['password_set' => false]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('password_set');
        });
    }
};
