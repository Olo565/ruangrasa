<?php

namespace App\Http\Controllers;

use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;

class PasswordResetController extends Controller
{
    public function requestForm()
    {
        return view('auth.forgot-password');
    }

    public function sendLink(Request $request)
    {
        $email = $request->input('email');
        $request->merge(['email' => is_string($email) ? Str::lower(trim($email)) : '']);
        $data = $request->validate(['email' => ['required', 'email', 'max:190']]);
        try {
            Password::sendResetLink($data);
        } catch (\Throwable $exception) {
            Log::warning('Password reset email delivery failed.', ['exception' => $exception::class]);

            return back()->withErrors([
                'email' => 'Tautan pemulihan belum berhasil dikirim. Coba sekali lagi sebentar, ya.',
            ]);
        }

        // Gunakan respons yang sama agar keberadaan alamat email tidak bocor.
        return back()->with('status', 'Jika email tersebut terdaftar, jalan untuk mengatur ulang kata sandi akan dikirim ke sana.');
    }

    public function resetForm(string $token)
    {
        return view('auth.reset-password', ['token' => $token]);
    }

    public function reset(Request $request)
    {
        $email = $request->input('email');
        $request->merge(['email' => is_string($email) ? Str::lower(trim($email)) : '']);
        $data = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email', 'max:190'],
            'password' => ['required', 'confirmed', PasswordRule::min(12)->letters()->numbers()],
        ]);

        $status = Password::reset($data, function ($user, $password) {
            $user->forceFill(['password' => Hash::make($password), 'remember_token' => Str::random(60)])->save();
            event(new PasswordReset($user));
        });

        if ($status === Password::PASSWORD_RESET) {
            return redirect()->route('login')->with('status', 'Kata sandimu telah diperbarui. Kamu bisa melanjutkan perjalananmu kembali.');
        }

        return back()->withErrors(['email' => 'Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan baru untuk melanjutkan.']);
    }
}
