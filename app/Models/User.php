<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable implements MustVerifyEmail
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    // Authentication, provider identity, and storage paths are assigned only by
    // trusted server-side flows; they must never be accepted from generic input.
    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'password_set' => 'boolean',
        ];
    }

    public function moodEntries(): HasMany
    {
        return $this->hasMany(MoodEntry::class);
    }

    public function journalEntries(): HasMany
    {
        return $this->hasMany(JournalEntry::class);
    }

    public function chatSessions(): HasMany
    {
        return $this->hasMany(ChatSession::class);
    }

    public function musicPreference(): HasOne
    {
        return $this->hasOne(MusicPreference::class);
    }

    public function savedMusicTracks(): HasMany
    {
        return $this->hasMany(SavedMusicTrack::class);
    }

    public function spotifyConnection(): HasOne
    {
        return $this->hasOne(SpotifyConnection::class);
    }

    public function pushSubscriptions(): HasMany
    {
        return $this->hasMany(PushSubscription::class);
    }

    public function review(): HasOne
    {
        return $this->hasOne(Review::class);
    }

    public function reviewLikes(): HasMany
    {
        return $this->hasMany(ReviewLike::class);
    }

    public function reviewReports(): HasMany
    {
        return $this->hasMany(ReviewReport::class, 'reporter_id');
    }

    public function selfTestResults(): HasMany
    {
        return $this->hasMany(SelfTestResult::class);
    }

    public function dailySelfReflections(): HasMany
    {
        return $this->hasMany(DailySelfReflection::class);
    }

    public function miniGameSessions(): HasMany
    {
        return $this->hasMany(MiniGameSession::class);
    }

    public function miniGameRecords(): HasMany
    {
        return $this->hasMany(MiniGameRecord::class);
    }

    public function miniGameHighScores(): HasMany
    {
        return $this->hasMany(MiniGameHighScore::class);
    }

    public function miniGameProgress(): HasMany
    {
        return $this->hasMany(MiniGameProgress::class);
    }

    public function miniGameLevelCompletions(): HasMany
    {
        return $this->hasMany(MiniGameLevelCompletion::class);
    }

    public function miniGamePreference(): HasOne
    {
        return $this->hasOne(MiniGamePreference::class);
    }

    public function dailyChallengeCompletions(): HasMany
    {
        return $this->hasMany(UserDailyChallenge::class);
    }

    public function dailyChallengeAttempts(): HasMany
    {
        return $this->hasMany(UserDailyChallengeAttempt::class);
    }

    public function reflectionResponses(): HasMany
    {
        return $this->hasMany(ReflectionResponse::class);
    }

    public function userAchievements(): HasMany
    {
        return $this->hasMany(UserAchievement::class);
    }

    public function settings(): HasOne
    {
        return $this->hasOne(UserSetting::class);
    }

    /** Pengaturan pengguna; dibuat otomatis dengan nilai bawaan yang aman bila belum ada. */
    public function setting(): UserSetting
    {
        return $this->settings()->firstOrCreate([], [
            'save_chat_history' => true,
            'ai_consent' => false,
        ]);
    }
}
