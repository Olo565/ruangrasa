<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('saved_music_tracks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('provider', 16);
            $table->string('track_id', 100);
            $table->string('title', 180);
            $table->string('artist', 180);
            $table->string('album', 180)->nullable();
            $table->text('image_url')->nullable();
            $table->text('audio_url')->nullable();
            $table->text('source_url');
            $table->text('license_url')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'provider', 'track_id']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('saved_music_tracks');
    }
};
