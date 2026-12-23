<?php

use App\Http\Controllers\AuthController;
use App\Models\User;
use Illuminate\Auth\Events\Verified;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\ChatController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExplorationController;
use App\Http\Controllers\HistoryController;
use App\Http\Controllers\KenaliDirimuController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\MiniGameController;
use App\Http\Controllers\MoodController;
use App\Http\Controllers\MusicController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PushSubscriptionController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\SelfTestController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\SchedulerController;
use App\Http\Controllers\SpotifyAuthController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\SitemapController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\ReviewModerationController;
use App\Http\Controllers\LocaleController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Http;

Route::get('/', [PageController::class, 'landing'])->name('home');
Route::get('/bantuan', [PageController::class, 'help'])->name('help');
Route::get('/rating-ulasan', [ReviewController::class, 'index'])->name('reviews.index');
Route::get('/tentang', [PageController::class, 'about'])->name('about');
Route::get('/panduan/jurnal-emosi', [PageController::class, 'journalGuide'])->name('guide.journal');
Route::get('/sitemap.xml', SitemapController::class)->name('sitemap');
Route::post('/bantuan/kirim', [ContactController::class, 'store'])
    ->middleware('throttle:contact')
    ->name('contact.store');
Route::get('/privasi', [PageController::class, 'privacy'])->name('privacy');
Route::post('/internal/scheduler/run', SchedulerController::class)->middleware('throttle:5,1')->name('scheduler.run');

if (app()->environment('local', 'testing')) {
    Route::get('/tes-route-ruangrasa', function () {
        return 'ROUTE RUANGRASA BERHASIL TERBACA';
    });
}

Route::middleware('guest')->group(function () {
    Route::get('/masuk', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/masuk', [AuthController::class, 'login'])->middleware('throttle:login')->name('login.attempt');
    Route::get('/daftar', [AuthController::class, 'showRegister'])->name('register');
    Route::post('/daftar', [AuthController::class, 'register'])->middleware('throttle:register')->name('register.store');
    Route::get('/lupa-password', [PasswordResetController::class, 'requestForm'])->name('password.request');
    Route::post('/lupa-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:login')->name('password.email');
    Route::get('/reset-password/{token}', [PasswordResetController::class, 'resetForm'])->name('password.reset');
    Route::post('/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:login')->name('password.update');
    Route::get('/masuk/google', [AuthController::class, 'redirectToGoogle'])->name('google.redirect');
});

Route::get('/masuk/google/kembali', [AuthController::class, 'handleGoogleCallback'])->middleware('throttle:6,1')->name('google.callback');

Route::get('/email/verifikasi/{id}/{hash}', function (Request $request, $id, $hash) {
    $user = User::findOrFail($id);

    if (! hash_equals((string) $hash, sha1($user->getEmailForVerification()))) {
        abort(403, 'Tautan verifikasi tidak valid.');
    }

    if (! $user->hasVerifiedEmail()) {
        $user->markEmailAsVerified();
        event(new Verified($user));
    }

    $request->session()->forget('url.intended');

    if (! Auth::check() || Auth::id() !== $user->id) {
        Auth::login($user);
        $request->session()->regenerate();
    }

    return redirect()->route('dashboard')->with('status', 'Email berhasil diverifikasi. Selamat datang di RuangRasa.');
})->middleware(['signed', 'throttle:6,1'])->name('verification.verify');

Route::middleware('auth')->group(function () {
    Route::post('/pengaturan/bahasa', [LocaleController::class, 'update'])->name('settings.locale');
    Route::post('/keluar', [AuthController::class, 'logout'])->name('logout');

    Route::get('/email/verifikasi', function (Request $request) {
        if ($request->user() && $request->user()->hasVerifiedEmail()) {
            return redirect()->route('dashboard');
        }

        return view('auth.verify-email');
    })->name('verification.notice');

    Route::post('/email/verifikasi-kirim', function (Request $request) {
        if ($request->user() && $request->user()->hasVerifiedEmail()) {
            return redirect()->route('dashboard');
        }

        try {
            $request->user()->sendEmailVerificationNotification();
        } catch (\Throwable $exception) {
            Log::warning('Email verification resend failed.', ['exception' => $exception::class]);

            return back()->withErrors([
                'email_delivery' => 'Email verifikasi belum berhasil dikirim. Coba lagi beberapa saat lagi.',
            ]);
        }

        return back()->with('status', 'Tautan verifikasi baru sudah dikirim. Periksa kotak masuk dan folder Spam.');
    })->middleware('throttle:6,1')->name('verification.send');

    Route::middleware('verified')->group(function () {
    Route::get('/dashboard', DashboardController::class)->name('dashboard');
    Route::get('/eksplorasi/kenali-dirimu', [KenaliDirimuController::class, 'index'])->name('kenali-dirimu.index');
    Route::post('/eksplorasi/kenali-dirimu/refleksi', [KenaliDirimuController::class, 'store'])->middleware('throttle:6,1')->name('kenali-dirimu.reflection.store');
    Route::get('/profil', ProfileController::class)->name('profile');
    Route::get('/profil/foto', [ProfileController::class, 'photo'])->name('profile.photo');

    Route::post('/rating-ulasan', [ReviewController::class, 'store'])->middleware('throttle:review-write')->name('reviews.store');
    Route::delete('/rating-ulasan', [ReviewController::class, 'destroy'])->middleware('throttle:review-write')->name('reviews.destroy');
    Route::put('/rating-ulasan/{review}/suka', [ReviewController::class, 'like'])->whereNumber('review')->middleware('throttle:review-like')->name('reviews.like');
    Route::delete('/rating-ulasan/{review}/suka', [ReviewController::class, 'unlike'])->whereNumber('review')->middleware('throttle:review-like')->name('reviews.unlike');
    Route::post('/rating-ulasan/{review}/laporkan', [ReviewController::class, 'report'])->whereNumber('review')->middleware('throttle:review-report')->name('reviews.report');

    Route::middleware('can:moderate-reviews')->prefix('moderasi/ulasan')->name('reviews.moderation.')->group(function () {
        Route::get('/', [ReviewModerationController::class, 'index'])->name('index');
        Route::put('/{review}/balasan', [ReviewModerationController::class, 'saveReply'])->whereNumber('review')->name('reply.save');
        Route::delete('/{review}/balasan', [ReviewModerationController::class, 'destroyReply'])->whereNumber('review')->name('reply.destroy');
        Route::patch('/{review}/status', [ReviewModerationController::class, 'setReviewStatus'])->whereNumber('review')->name('review.status');
        Route::delete('/{review}', [ReviewModerationController::class, 'destroyReview'])->whereNumber('review')->name('review.destroy');
        Route::patch('/laporan/{report}', [ReviewModerationController::class, 'updateReport'])->whereNumber('report')->name('report.update');
    });

    // Teman Curhat
    Route::get('/curhat', [ChatController::class, 'index'])->name('chat.index');
    Route::post('/curhat', [ChatController::class, 'store'])->name('chat.store');
    Route::post('/curhat/persetujuan', [ChatController::class, 'consent'])->name('chat.consent');
    Route::get('/curhat/sementara', [ChatController::class, 'temporary'])->name('chat.temporary');
    Route::post('/curhat/sementara/pesan', [ChatController::class, 'sendTemporary'])->middleware('throttle:chat')->name('chat.temporary.send');
    Route::delete('/curhat/sementara', [ChatController::class, 'resetTemporary'])->name('chat.temporary.reset');
    Route::get('/curhat/{id}', [ChatController::class, 'show'])->whereNumber('id')->name('chat.show');
    Route::post('/curhat/{id}/pesan', [ChatController::class, 'send'])->whereNumber('id')->middleware('throttle:chat')->name('chat.send');
    Route::delete('/curhat/{id}', [ChatController::class, 'destroy'])->whereNumber('id')->name('chat.destroy');

    // Perjalanan Perasaan: check-in, kalender, jurnal
    Route::get('/perasaan', [MoodController::class, 'index'])->name('mood.index');
    Route::post('/perasaan', [MoodController::class, 'store'])->name('mood.store');
    Route::get('/perasaan/{id}/ubah', [MoodController::class, 'edit'])->whereNumber('id')->name('mood.edit');
    Route::put('/perasaan/{id}', [MoodController::class, 'update'])->whereNumber('id')->name('mood.update');
    Route::delete('/perasaan/{id}', [MoodController::class, 'destroy'])->whereNumber('id')->name('mood.destroy');
    Route::get('/kalender', [CalendarController::class, 'index'])->name('calendar');

    Route::get('/jurnal', [JournalController::class, 'index'])->name('journal.index');
    Route::get('/jurnal/baru', [JournalController::class, 'create'])->name('journal.create');
    Route::post('/jurnal', [JournalController::class, 'store'])->name('journal.store');
    Route::get('/jurnal/{id}', [JournalController::class, 'show'])->whereNumber('id')->name('journal.show');
    Route::get('/jurnal/{id}/ubah', [JournalController::class, 'edit'])->whereNumber('id')->name('journal.edit');
    Route::put('/jurnal/{id}', [JournalController::class, 'update'])->whereNumber('id')->name('journal.update');
    Route::delete('/jurnal/{id}', [JournalController::class, 'destroy'])->whereNumber('id')->name('journal.destroy');

    // Musik
    Route::get('/musik/spotify/hubungkan', [SpotifyAuthController::class, 'connect'])->name('music.spotify.connect');
    Route::get('/musik/spotify/kembali', [SpotifyAuthController::class, 'callback'])->name('music.spotify.callback');
    Route::get('/musik/spotify/token', [SpotifyAuthController::class, 'token'])->middleware('throttle:music')->name('music.spotify.token');
    Route::delete('/musik/spotify', [SpotifyAuthController::class, 'disconnect'])->name('music.spotify.disconnect');
    Route::get('/musik/jamendo/track/{trackId}', [MusicController::class, 'jamendoTrack'])->where('trackId', '[A-Za-z0-9_-]+')->middleware('throttle:music')->name('music.jamendo.track');
    Route::get('/musik', [MusicController::class, 'index'])->middleware('throttle:music')->name('music.index');
    Route::put('/musik/preferensi', [MusicController::class, 'updatePreferences'])->name('music.preferences');
    Route::post('/musik/playlist', [MusicController::class, 'saveTrack'])->middleware('throttle:music')->name('music.playlist.store');
    Route::delete('/musik/playlist/{track}', [MusicController::class, 'removeTrack'])->whereNumber('track')->name('music.playlist.destroy');

    // Riwayat pribadi
    Route::get('/riwayat', [HistoryController::class, 'index'])->name('history');

    // Eksplorasi: Tes, Mini Games, Tantangan Harian, Refleksi, Pencapaian, Perkembangan Diri
    Route::prefix('eksplorasi')->name('exploration.')->group(function () {
        Route::get('/', [ExplorationController::class, 'index'])->name('index');
        Route::post('/tantangan/{challenge}/mulai', [ExplorationController::class, 'startChallenge'])
            ->whereNumber('challenge')->middleware('throttle:30,1')->name('challenges.start');
        Route::post('/tantangan/{challenge}/selesai', [ExplorationController::class, 'completeChallenge'])
            ->whereNumber('challenge')->middleware('throttle:10,1')
            ->name('challenges.complete');
        Route::get('/tantangan/hasil/{attempt}', [ExplorationController::class, 'challengeResult'])
            ->whereNumber('attempt')->name('challenges.result');
        Route::post('/refleksi', [ExplorationController::class, 'storeReflection'])->name('reflections.store');

        // Tes dan Kenali Dirimu
        Route::get('/tes/{slug}', [SelfTestController::class, 'show'])
            ->where('slug', '[a-z0-9-]+')
            ->name('tests.show');
        Route::post('/tes/{slug}', [SelfTestController::class, 'submit'])
            ->where('slug', '[a-z0-9-]+')
            ->middleware('throttle:10,1')
            ->name('tests.submit');
        Route::get('/tes/{slug}/hasil/{resultId}', [SelfTestController::class, 'result'])
            ->where('slug', '[a-z0-9-]+')
            ->whereNumber('resultId')
            ->name('tests.result');

        // 11 Mini Games & Game Center
        Route::get('/games', [MiniGameController::class, 'index'])->name('games.index');
        Route::put('/games/preferensi-audio', [MiniGameController::class, 'updateAudioPreference'])
            ->middleware('throttle:game-submit')
            ->name('games.audio');
        Route::get('/game/{slug}', [MiniGameController::class, 'show'])
            ->where('slug', '[a-z0-9-]+')
            ->name('games.show');
        Route::post('/game/{slug}/mulai', [MiniGameController::class, 'startSession'])
            ->where('slug', '[a-z0-9-]+')
            ->middleware('throttle:game-submit')
            ->name('games.start');
        Route::post('/game/{slug}/simpan', [MiniGameController::class, 'saveScore'])
            ->where('slug', '[a-z0-9-]+')
            ->middleware('throttle:game-submit')
            ->name('games.save');
    });

    // Pengaturan, privasi, penghapusan
    Route::get('/pengaturan', [SettingsController::class, 'index'])->name('settings');
    Route::patch('/pengaturan/privasi', [SettingsController::class, 'updatePrivacy'])->name('settings.privacy');
    Route::put('/pengaturan/pengingat', [SettingsController::class, 'updateNotificationPreferences'])->name('settings.reminders');
    Route::put('/pengaturan/zona-waktu', [SettingsController::class, 'updateTimezone'])->name('settings.timezone');
    Route::post('/pengaturan/notifikasi/perangkat', [PushSubscriptionController::class, 'store'])->name('settings.push.store');
    Route::delete('/pengaturan/notifikasi/perangkat', [PushSubscriptionController::class, 'destroy'])->name('settings.push.destroy');
    Route::get('/pengaturan/notifikasi/status', [PushSubscriptionController::class, 'status'])->name('settings.push.status');
    Route::patch('/pengaturan/profil', [SettingsController::class, 'updateProfile'])->name('settings.profile');
    Route::put('/pengaturan/password', [SettingsController::class, 'updatePassword'])->name('settings.password');
    Route::get('/pengaturan/ekspor', [SettingsController::class, 'export'])->name('settings.export');
    Route::delete('/pengaturan/data/{type}', [SettingsController::class, 'destroyData'])->name('settings.data.destroy');
    Route::delete('/pengaturan/akun', [SettingsController::class, 'destroyAccount'])->name('settings.account.destroy');
    Route::post('/pengaturan/akun/google/batal', [SettingsController::class, 'cancelGoogleDeletion'])->name('settings.account.google.cancel');
    Route::get('/pengaturan/akun/google', [AuthController::class, 'redirectToGoogleForAccountDeletion'])->middleware('throttle:6,1')->name('google.account-delete.redirect');

    // ROUTE TES KONEKSI GEMINI (Hanya aktif di local/testing untuk mencegah kebocoran/penyalahgunaan di production)
    if (app()->environment('local', 'testing')) {
        Route::get('/tes-gemini-ruangrasa', function () {
            $key = config('services.gemini.key');
            $model = config('services.gemini.model');
            $baseUrl = rtrim(
                config('services.gemini.base_url', 'https://generativelanguage.googleapis.com/v1beta'),
                '/'
            );

            if (empty($key)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'GEMINI_API_KEY tidak terbaca.'
                ], 500);
            }

            try {
                $response = Http::withHeaders([
                    'x-goog-api-key' => $key,
                ])
                ->acceptJson()
                ->asJson()
                ->connectTimeout(10)
                ->timeout(45)
                ->post($baseUrl.'/models/'.rawurlencode($model).':generateContent', [
                    'contents' => [
                        [
                            'role' => 'user',
                            'parts' => [
                                ['text' => 'Balas singkat: Koneksi RuangRasa berhasil.']
                            ]
                        ]
                    ],
                    'generationConfig' => [
                        'maxOutputTokens' => 100,
                    ],
                ]);

                return response()->json([
                    'status' => $response->successful() ? 'berhasil' : 'gagal',
                    'http_status' => $response->status(),
                    'model' => $model,
                    'response' => $response->successful()
                        ? $response->json('candidates.0.content.parts.0.text')
                        : $response->json('error.message'),
                ]);

            } catch (\Throwable $e) {
                return response()->json([
                    'status' => 'error',
                    'exception' => get_class($e),
                    'message' => $e->getMessage(),
                ], 500);
            }
        })->middleware('throttle:5,1');
    }
    });
});
