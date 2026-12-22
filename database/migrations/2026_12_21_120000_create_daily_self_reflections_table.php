<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('daily_self_reflections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('reflection_date');
            $table->string('question_key', 60);
            $table->string('category', 40);
            $table->text('answer_encrypted');
            $table->timestamps();
            $table->unique(['user_id', 'reflection_date']);
            $table->index(['user_id', 'reflection_date']);
        });
    }

    public function down(): void { Schema::dropIfExists('daily_self_reflections'); }
};
