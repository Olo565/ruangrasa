<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use App\Services\AccountDeletionService;
use App\Services\PushNotificationService;

class SettingsController extends Controller
{
    public function index(Request $request, PushNotificationService $push)
    {
        $user = $request->user();
        $googleVerification = $request->session()->get('google_account_delete_verified');
        $googleDeleteVerified = is_array($googleVerification)
            && (int) ($googleVerification['user_id'] ?? 0) === $user->id
            && (string) ($googleVerification['google_id'] ?? '') === (string) $user->google_id
            && (int) ($googleVerification['expires_at'] ?? 0) >= now()->timestamp;

        return view('settings.index', [
            'user' => $user,
            'setting' => $user->setting(),
            'googleDeleteVerified' => $googleDeleteVerified,
            'googleDeleteNonce' => $googleDeleteVerified ? (string) $googleVerification['nonce'] : null,
            'pushPublicKey' => $push->publicKey(),
            'pushConfigured' => $push->configured(),
            'pushSubscriptionCount' => $user->pushSubscriptions()->count(),
            'counts' => [
                'perasaan' => $user->moodEntries()->count(),
                'jurnal' => $user->journalEntries()->count(),
                'curhat' => $user->chatSessions()->count(),
                'musik' => $user->savedMusicTracks()->count(),
            ],
        ]);
    }

    public function updateNotificationPreferences(Request $request)
    {
        $request->user()->setting()->update([
            'push_mood_reminders' => $request->boolean('push_mood_reminders'),
            'push_chat_reminders' => $request->boolean('push_chat_reminders'),
            'push_journal_reminders' => $request->boolean('push_journal_reminders'),
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Pilihan pengingat disimpan.',
                'preferences' => [
                    'push_mood_reminders' => $request->boolean('push_mood_reminders'),
                    'push_chat_reminders' => $request->boolean('push_chat_reminders'),
                    'push_journal_reminders' => $request->boolean('push_journal_reminders'),
                ],
            ]);
        }

        return redirect()->route('settings')->with('status', 'Preferensi pengingat disimpan.');
    }

    public function updateTimezone(Request $request)
    {
        $data = $request->validate([
            'timezone' => ['required', 'string', 'max:64', 'timezone'],
        ]);

        $request->user()->setting()->update(['timezone' => $data['timezone']]);

        return response()->json(['message' => 'Zona waktu perangkat tersimpan.']);
    }

    public function updatePrivacy(Request $request)
    {
        $consent = $request->boolean('ai_consent');
        $setting = $request->user()->setting();

        $setting->update([
            'save_chat_history' => $request->boolean('save_chat_history'),
            'ai_consent' => $consent,
            'ai_consent_at' => $consent ? ($setting->ai_consent ? $setting->ai_consent_at : now()) : null,
        ]);

        return redirect()->route('settings')->with('status', 'Pengaturan privasi disimpan.');
    }

    public function updateProfile(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'profile_photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048', 'dimensions:max_width=4000,max_height=4000'],
            'remove_profile_photo' => ['nullable', 'boolean'],
        ]);

        $user = $request->user();
        $oldPhotoPath = $user->profile_photo_path;
        $newPhotoPath = null;

        if ($request->hasFile('profile_photo')) {
            $photo = $request->file('profile_photo');
            $extension = match ($photo->getMimeType()) {
                'image/jpeg' => 'jpg',
                'image/png' => 'png',
                'image/webp' => 'webp',
                default => abort(422, 'Format foto profil tidak didukung.'),
            };
            $relativeDirectory = 'avatars/'.$user->id;
            $directory = storage_path('app/private/'.$relativeDirectory);
            File::ensureDirectoryExists($directory, 0755, true);
            $filename = Str::uuid().'.'.$extension;
            $photo->move($directory, $filename);
            $newPhotoPath = $relativeDirectory.'/'.$filename;
            $user->profile_photo_path = $newPhotoPath;
        } elseif ($request->boolean('remove_profile_photo')) {
            $user->profile_photo_path = null;
        }

        $user->name = $data['name'];
        $user->save();

        if ($oldPhotoPath && $oldPhotoPath !== $user->profile_photo_path) {
            $this->deleteProfilePhoto($oldPhotoPath, $user->id);
        }

        return redirect()->route('settings')->with('status', $newPhotoPath
            ? 'Profil dan foto berhasil diperbarui.'
            : ($request->boolean('remove_profile_photo') ? 'Profil diperbarui dan foto dihapus.' : 'Nama diperbarui.'));
    }

    private function deleteProfilePhoto(string $relativePath, int $userId): void
    {
        $prefix = 'avatars/'.$userId.'/';
        if (! str_starts_with($relativePath, $prefix)) {
            return;
        }
        $filename = substr($relativePath, strlen($prefix));
        if ($filename === '' || basename($filename) !== $filename) { return; }

        $path = storage_path('app/private/'.$relativePath);
        if (is_file($path)) {
            File::delete($path);
        }
    }

    public function updatePassword(Request $request)
    {
        $data = $request->validateWithBag('updatePassword', [
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', 'different:current_password', Password::min(12)->letters()->numbers()],
        ]);

        Auth::logoutOtherDevices($data['current_password']);
        $request->user()->forceFill([
            'password' => $data['password'],
            'password_set' => true,
        ])->save();

        return redirect()->route('settings')->with('status', 'Kata sandimu telah diperbarui. Sesi di perangkat lain sudah dilepaskan.');
    }

    /** Unduh semua data milik pengguna dalam format JSON. */
    public function export(Request $request)
    {
        $user = $request->user();

        $data = [
            'diekspor_pada' => now()->toIso8601String(),
            'akun' => [
                'nama' => $user->name,
                'email' => $user->email,
                'foto_profil' => $user->profile_photo_path ? route('profile.photo', ['v' => $user->updated_at?->timestamp]) : null,
            ],
            'perasaan' => $user->moodEntries()->newestFirst()->get()->map(fn ($e) => [
                'tanggal' => $e->entry_date->toDateString(),
                'perasaan' => $e->mood->value,
                'intensitas' => $e->intensity,
                'catatan' => $e->note,
            ])->all(),
            'jurnal' => $user->journalEntries()->newestFirst()->get()->map(fn ($j) => [
                'tanggal' => $j->entry_date->toDateString(),
                'judul' => $j->title,
                'isi' => $j->body,
                'perasaan' => $j->mood?->value,
            ])->all(),
            'percakapan' => $user->chatSessions()->with('messages')->get()->map(fn ($s) => [
                'judul' => $s->title,
                'pesan' => $s->messages->map(fn ($m) => [
                    'peran' => $m->role,
                    'isi' => $m->content,
                    'waktu' => $m->created_at?->toIso8601String(),
                ])->all(),
            ])->all(),
            'playlist_musik' => $user->savedMusicTracks()->latest()->get()->map(fn ($track) => [
                'sumber' => $track->provider,
                'id_lagu' => $track->track_id,
                'judul' => $track->title,
                'artis' => $track->artist,
                'album' => $track->album,
                'tautan' => $track->source_url,
            ])->all(),
            'ulasan' => $user->review()->first()?->only(['rating', 'review', 'status', 'created_at', 'updated_at']),
            'hasil_tes' => $user->selfTestResults()->orderByDesc('completed_at')->get()->map(fn ($r) => [
                'tes' => $r->test_slug,
                'skor' => $r->total_score,
                'skor_maksimal' => $r->max_score,
                'hasil' => $r->level_label,
                'waktu' => $r->completed_at?->toIso8601String(),
            ])->all(),
            'daily_self_reflection' => $user->dailySelfReflections()->orderByDesc('reflection_date')->get()->map(fn ($r) => [
                'tanggal' => $r->reflection_date->toDateString(),
                'kategori' => $r->category,
                'jawaban' => $r->answer_encrypted,
            ])->all(),
            'riwayat_game' => $user->miniGameRecords()->orderByDesc('played_at')->get()->map(fn ($g) => [
                'game' => $g->game_slug,
                'level' => $g->level,
                'kesulitan' => $g->difficulty,
                'skor' => $g->score,
                'hasil' => $g->outcome,
                'durasi_detik' => $g->duration_seconds,
                'waktu' => $g->played_at?->toIso8601String(),
            ])->all(),
            'progres_game' => $user->miniGameProgress()->get()->map(fn ($p) => [
                'game' => $p->game_slug,
                'kesulitan' => $p->difficulty,
                'level_tertinggi_terbuka' => $p->highest_unlocked_level,
                'level_tertinggi_selesai' => $p->highest_completed_level,
                'skor_tertinggi' => $p->best_score,
                'total_main' => $p->total_plays,
                'total_menang' => $p->total_wins,
            ])->all(),
            'tantangan_harian' => $user->dailyChallengeCompletions()->with('challenge')->orderByDesc('completed_at')->get()->map(fn ($c) => [
                'tantangan' => $c->challenge?->title,
                'tanggal' => $c->challenge_date?->toDateString(),
                'catatan' => $c->note,
                'selesai_pada' => $c->completed_at?->toIso8601String(),
            ])->all(),
            'refleksi_harian' => $user->reflectionResponses()->orderByDesc('prompt_date')->get()->map(fn ($r) => [
                'tanggal' => $r->prompt_date?->toDateString(),
                'pertanyaan' => $r->prompt_text,
                'id_jurnal' => $r->journal_entry_id,
            ])->all(),
            'pencapaian' => $user->userAchievements()->with('achievement')->orderByDesc('unlocked_at')->get()->map(fn ($a) => [
                'lencana' => $a->achievement?->title,
                'terbuka_pada' => $a->unlocked_at?->toIso8601String(),
            ])->all(),
        ];

        return response()->streamDownload(function () use ($data) {
            echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        }, 'ruangrasa-data-'.now()->format('Ymd').'.json', ['Content-Type' => 'application/json']);
    }

    public function destroyData(Request $request, string $type)
    {
        abort_unless(in_array($type, ['curhat', 'jurnal', 'perasaan', 'playlist', 'daily-self-reflection', 'semua'], true), 404);

        $user = $request->user();

        if (in_array($type, ['curhat', 'semua'], true)) {
            $user->chatSessions()->delete(); // pesan ikut terhapus lewat foreign key cascade
            $request->session()->forget('temp_chat');
        }
        if (in_array($type, ['jurnal', 'semua'], true)) {
            $user->journalEntries()->delete();
        }
        if (in_array($type, ['perasaan', 'semua'], true)) {
            $user->moodEntries()->delete();
        }
        if ($type === 'playlist' || $type === 'semua') {
            $user->savedMusicTracks()->delete();
        }
        if ($type === 'daily-self-reflection') {
            $user->dailySelfReflections()->delete();
        }
        if ($type === 'semua') {
            $user->musicPreference()->delete();
            $user->selfTestResults()->delete();
            $user->dailySelfReflections()->delete();
            $user->miniGameRecords()->delete();
            $user->miniGameHighScores()->delete();
            $user->miniGameSessions()->delete();
            $user->miniGameProgress()->delete();
            $user->miniGameLevelCompletions()->delete();
            $user->miniGamePreference()->delete();
            $user->dailyChallengeCompletions()->delete();
            $user->reflectionResponses()->delete();
            $user->userAchievements()->delete();
        }

        return redirect()->route('settings')->with('status', 'Data yang kamu pilih sudah dihapus.');
    }

    public function destroyAccount(Request $request, AccountDeletionService $accountDeletion)
    {
        $user = $request->user();

        if ($request->boolean('confirm_with_google') && $user->google_id) {
            $request->session()->forget('google_account_delete_verified');
            $request->session()->put('google_oauth_delete_user_id', $user->id);

            return redirect()->route('google.account-delete.redirect');
        }

        if ($request->boolean('confirm_google_delete')) {
            $verified = $request->session()->get('google_account_delete_verified');
            $nonce = (string) $request->input('google_delete_nonce');
            $valid = is_array($verified)
                && (int) ($verified['user_id'] ?? 0) === $user->id
                && (string) ($verified['google_id'] ?? '') === (string) $user->google_id
                && (int) ($verified['expires_at'] ?? 0) >= now()->timestamp
                && $nonce !== ''
                && hash_equals((string) ($verified['nonce'] ?? ''), $nonce);

            abort_unless($valid, 419);
            $request->session()->forget('google_account_delete_verified');
            $accountDeletion->delete($request, $user);

            return redirect()->route('home')->with('status', 'Akun dan seluruh datamu berhasil dihapus. Kamu sudah keluar dari RuangRasa.');
        }

        if ($user->google_id && ! $user->password_set && $request->filled('password')) {
            return redirect()->route('settings')->withErrors(['password' => 'Akun ini tidak memiliki kata sandi RuangRasa. Gunakan verifikasi Google.'], 'deleteAccount');
        }

        $request->validateWithBag('deleteAccount', [
            'password' => ['required', 'current_password'],
        ]);

        $accountDeletion->delete($request, $user);

        return redirect()->route('home')->with('status', 'Akun dan seluruh datamu berhasil dihapus. Kamu sudah keluar dari RuangRasa.');
    }

    public function cancelGoogleDeletion(Request $request)
    {
        $request->session()->forget('google_account_delete_verified');

        return redirect()->route('settings')->with('status', 'Penghapusan akun dibatalkan.');
    }
}
