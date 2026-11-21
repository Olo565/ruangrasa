<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('user_settings', function (Blueprint $table) {
            $table->boolean('push_mood_reminders')->default(true);
            $table->boolean('push_chat_reminders')->default(true);
            $table->boolean('push_journal_reminders')->default(false);
            $table->date('push_last_sent_on')->nullable();
        });

        Schema::create('push_subscriptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->text('endpoint');
            $table->char('endpoint_hash', 64)->unique();
            $table->text('public_key');
            $table->text('auth_token');
            $table->string('content_encoding', 32)->default('aes128gcm');
            $table->timestamps();
            $table->index('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('push_subscriptions');
        Schema::table('user_settings', function (Blueprint $table) {
            $table->dropColumn(['push_mood_reminders', 'push_chat_reminders', 'push_journal_reminders', 'push_last_sent_on']);
        });
    }
};
