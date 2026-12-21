<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Rules\EmailDomainHasMailRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function showLogin()
    {
        return view('auth.login');
    }

    public function login(Request $request)
    {
        $email = $request->input('email');
        $request->merge(['email' => is_string($email) ? Str::lower(trim($email)) : '']);

        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:190'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'boolean'],
        ]);
        $remember = (bool) ($data['remember'] ?? false);
        unset($data['remember']);

        if (! Auth::attempt($data, $remember)) {
            // Pesan sama untuk email tidak terdaftar maupun password salah.
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        $request->session()->regenerate();

        if (! $request->user()->hasVerifiedEmail()) {
            return redirect()->route('verification.notice');
        }

        $intended = (string) $request->session()->get('url.intended');
        if ($intended !== '' && (str_contains($intended, '/email/verifikasi') || str_contains($intended, '/masuk') || str_contains($intended, '/daftar'))) {
            $request->session()->forget('url.intended');
        }

        return redirect()->intended(route('dashboard'));
    }

    public function showRegister()
    {
        return view('auth.register');
    }

    public function redirectToGoogle(Request $request)
    {
        $intent = $request->query('mode') === 'login' ? 'login' : 'register';
        if (! filled(config('services.google.client_id')) || ! filled(config('services.google.client_secret'))) {
            return redirect()->route($intent)->withErrors(['google' => 'Masuk lewat Google belum dikonfigurasi oleh pengelola aplikasi.']);
        }

        return $this->startGoogleOAuth($request, $intent);
    }

    public function redirectToGoogleForAccountDeletion(Request $request)
    {
        $user = $request->user();
        $expectedUserId = $request->session()->get('google_oauth_delete_user_id');

        if (! $user || ! $user->google_id || (int) $expectedUserId !== $user->id) {
            $request->session()->forget('google_oauth_delete_user_id');

            return redirect()->route('settings')->withErrors(['google' => 'Mulai penghapusan akun dari halaman pengaturan.']);
        }

        if (! filled(config('services.google.client_id')) || ! filled(config('services.google.client_secret'))) {
            $request->session()->forget('google_oauth_delete_user_id');

            return redirect()->route('settings')->withErrors(['google' => 'Masuk lewat Google belum dikonfigurasi oleh pengelola aplikasi.']);
        }

        return $this->startGoogleOAuth($request, 'delete-account');
    }

    private function startGoogleOAuth(Request $request, string $intent)
    {
        $state = Str::random(40);
        $request->session()->put('google_oauth_state', $state);
        $request->session()->put('google_oauth_intent', $intent);

        return redirect()->away('https://accounts.google.com/o/oauth2/v2/auth?'.http_build_query([
            'client_id' => config('services.google.client_id'),
            'redirect_uri' => config('services.google.redirect'),
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'prompt' => $intent === 'delete-account' ? 'login' : 'select_account',
        ]));
    }

    public function handleGoogleCallback(Request $request)
    {
        $state = (string) $request->session()->pull('google_oauth_state');
        $intent = $request->session()->pull('google_oauth_intent', 'register');
        $isAccountDeletion = $intent === 'delete-account';
        $returnRoute = $isAccountDeletion ? 'settings' : ($intent === 'login' ? 'login' : 'register');
        abort_unless($state !== '' && hash_equals($state, (string) $request->query('state')), 419);

        if ($request->filled('error') || ! $request->filled('code')) {
            if ($isAccountDeletion) {
                $request->session()->forget('google_oauth_delete_user_id');
            }

            return redirect()->route($returnRoute)->withErrors(['google' => 'Proses Google dibatalkan atau gagal.']);
        }

        try {
            $token = Http::asForm()->timeout(10)->post('https://oauth2.googleapis.com/token', [
                'code' => $request->query('code'),
                'client_id' => config('services.google.client_id'),
                'client_secret' => config('services.google.client_secret'),
                'redirect_uri' => config('services.google.redirect'),
                'grant_type' => 'authorization_code',
            ])->throw()->json();

            if (! is_array($token) || ! filled($token['access_token'] ?? null)) {
                throw new \UnexpectedValueException('Google did not return an access token.');
            }

            $profile = Http::withToken($token['access_token'])->timeout(10)
                ->get('https://openidconnect.googleapis.com/v1/userinfo')->throw()->json();
        } catch (\Throwable) {
            if ($isAccountDeletion) {
                $request->session()->forget('google_oauth_delete_user_id');
            }

            return redirect()->route($returnRoute)->withErrors(['google' => 'Google sedang tidak bisa dihubungi. Coba lagi nanti.']);
        }

        if (! is_array($profile)
            || empty($profile['email_verified'])
            || ! filter_var($profile['email'] ?? null, FILTER_VALIDATE_EMAIL)
            || ! is_string($profile['sub'] ?? null)
            || $profile['sub'] === '') {
            if ($isAccountDeletion) {
                $request->session()->forget('google_oauth_delete_user_id');
            }

            return redirect()->route($returnRoute)->withErrors(['google' => 'Google harus memverifikasi alamat email sebelum melanjutkan.']);
        }

        if ($isAccountDeletion) {
            $expectedUserId = $request->session()->pull('google_oauth_delete_user_id');
            $user = $request->user();

            if (! $user
                || (int) $expectedUserId !== $user->id
                || ! $user->google_id
                || ! hash_equals((string) $user->google_id, (string) $profile['sub'])) {
                return redirect()->route('settings')->withErrors(['google' => 'Akun Google tidak cocok dengan akun RuangRasa ini. Akun tidak dihapus.']);
            }

            $nonce = Str::random(64);
            $request->session()->put('google_account_delete_verified', [
                'nonce' => $nonce,
                'user_id' => $user->id,
                'google_id' => (string) $profile['sub'],
                'expires_at' => now()->addMinutes(10)->timestamp,
            ]);

            return redirect()->route('settings')->with('status', 'Verifikasi Google berhasil. Konfirmasi terakhir sebelum menghapus akun.');
        }

        $email = Str::lower(trim((string) $profile['email']));
        $googleId = (string) $profile['sub'];
        $user = User::where('google_id', $googleId)->first();
        if (! $user) {
            $user = User::where('email', $email)->first();
            if ($user && $user->google_id && $user->google_id !== $googleId) {
                return redirect()->route($returnRoute)->withErrors(['google' => 'Email ini sudah terhubung dengan akun Google lain.']);
            }
            if (! $user) {
                $user = User::create([
                    'name' => Str::limit(trim((string) ($profile['name'] ?? '')) ?: Str::before($email, '@'), 100, ''),
                    'email' => $email,
                    'password' => Str::random(48),
                ]);
                $user->forceFill([
                    'password_set' => false,
                    'google_id' => $googleId,
                ])->save();
                $user->setting();
            }
        }

        $user->forceFill([
            'google_id' => $googleId,
            'email_verified_at' => $user->email_verified_at ?? now(),
        ])->save();

        Auth::login($user);
        $request->session()->regenerate();

        $intended = (string) $request->session()->get('url.intended');
        if ($intended !== '' && (str_contains($intended, '/email/verifikasi') || str_contains($intended, '/masuk') || str_contains($intended, '/daftar'))) {
            $request->session()->forget('url.intended');
        }

        return redirect()->intended(route('dashboard'))->with('status', 'Kamu berhasil masuk lewat Google.');
    }

    public function register(Request $request)
    {
        $email = $request->input('email');
        $request->merge(['email' => is_string($email) ? Str::lower(trim($email)) : '']);

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:190', 'unique:users,email', new EmailDomainHasMailRecord],
            'password' => ['required', 'confirmed', Password::min(12)->letters()->numbers()],
        ]);

        $user = User::create($data);
        $user->setting();

        Auth::login($user);
        $request->session()->regenerate();

        try {
            $user->sendEmailVerificationNotification();
        } catch (\Throwable $exception) {
            Log::warning('Email verification delivery failed.', ['exception' => $exception::class]);

            return redirect()->route('verification.notice')->withErrors([
                'email_delivery' => 'Akun sudah dibuat, tetapi email verifikasi belum berhasil dikirim. Coba kirim ulang beberapa saat lagi.',
            ]);
        }

        return redirect()->route('verification.notice')->with('status', 'Selamat datang. Semoga kamu menemukan banyak hal baik di sini. Periksa emailmu dan ikuti tautan verifikasi sebelum memulai.');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
