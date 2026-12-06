<?php

namespace App\Http\Controllers;

use App\Mail\Transport\ResendApiRejectedException;
use App\Mail\SupportReportMail;
use App\Mail\SupportConfirmationMail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class ContactController extends Controller
{
    public const CATEGORIES = [
        'Laporan Bug atau Gangguan Aplikasi',
        'Masalah Akun dan Login',
        'Laporan Keamanan Akun',
        'Permasalahan Privasi dan Data',
        'Masalah Fitur Curhat (AI)',
        'Masalah Musik dan Spotify',
        'Laporan Konten Tidak Pantas',
        'Saran, Kritik, dan Masukan',
        'Pertanyaan Umum',
        'Pengajuan Kerja Sama',
        'Lainnya',
    ];

    public function store(Request $request): RedirectResponse
    {
        if ($request->filled('website')) {
            return back()->withInput()->withErrors([
                'email_delivery' => 'Pesan tidak dapat diproses. Silakan coba kembali.',
            ]);
        }

        $validator = Validator::make($request->all(), [
            'name' => ['required', 'string', 'min:2', 'max:100'],
            'email' => ['required', 'email:rfc', 'max:254'],
            'category' => ['required', 'string', Rule::in(self::CATEGORIES)],
            'subject' => ['required', 'string', 'min:3', 'max:150', 'not_regex:/[\x00-\x1F\x7F]/'],
            'message' => ['required', 'string', 'min:10', 'max:5000'],
            'attachment' => ['nullable', 'file', 'max:2048', 'mimetypes:image/jpeg,image/png,application/pdf'],
            'turnstile_token' => ['nullable', 'string', 'max:2048'],
        ]);

        if ($validator->fails()) {
            return back()->withInput($request->except(['attachment', 'turnstile_token']))->withErrors($validator);
        }

        $captchaSecret = (string) config('services.turnstile.secret');
        if ($captchaSecret !== '') {
            $token = (string) $request->input('turnstile_token');
            if ($token === '') {
                return back()->withInput($request->except(['attachment', 'turnstile_token']))
                    ->withErrors(['captcha' => 'Verifikasi keamanan wajib diselesaikan.']);
            }

            try {
                $response = Http::asForm()->timeout(10)->post(
                    'https://challenges.cloudflare.com/turnstile/v0/siteverify',
                    [
                        'secret' => $captchaSecret,
                        'response' => $token,
                        'remoteip' => $request->ip(),
                    ],
                );
                if (! $response->successful() || ! $response->boolean('success')) {
                    return back()->withInput($request->except(['attachment', 'turnstile_token']))
                        ->withErrors(['captcha' => 'Verifikasi keamanan gagal. Silakan coba lagi.']);
                }
            } catch (\Throwable $exception) {
                Log::warning('Contact CAPTCHA verification could not be completed.', [
                    'exception' => $exception::class,
                ]);
                return back()->withInput($request->except(['attachment', 'turnstile_token']))
                    ->withErrors(['captcha' => 'Verifikasi keamanan sementara tidak dapat dijalankan. Silakan coba lagi.']);
            }
        }

        $supportEmail = (string) config('ruangrasa.support_email');
        if ($supportEmail === '' || ! filter_var($supportEmail, FILTER_VALIDATE_EMAIL)) {
            Log::error('Contact support email is not configured.');
            return back()->withInput($request->except(['attachment', 'turnstile_token']))->withErrors([
                'email_delivery' => 'Layanan kontak belum siap. Silakan coba lagi beberapa saat lagi.',
            ]);
        }

        $data = $validator->validated();
        $data['name'] = trim(preg_replace('/[\r\n\t]/', ' ', $data['name']) ?? '');
        $data['subject'] = trim(preg_replace('/[\r\n\t]/', ' ', $data['subject']) ?? '');
        $data['message'] = trim($data['message']);
        $data['sent_at'] = now();

        $attachment = $request->file('attachment');

        try {
            Mail::to($supportEmail)->send(new SupportReportMail($data, $attachment));
        } catch (\Throwable $exception) {
            Log::warning('Contact email delivery failed.', [
                'exception' => $exception::class,
                'support_configured' => $supportEmail !== '',
            ]);
            $diagnosticCode = $exception instanceof ResendApiRejectedException
                ? 'RR-MAIL-'.$exception->statusCode.'-'.$exception->reasonCode
                : 'RR-MAIL-UNAVAILABLE';

            return back()->withInput($request->except(['attachment', 'turnstile_token']))->withErrors([
                'email_delivery' => 'Pesan belum berhasil dikirim. Kode diagnostik: '.$diagnosticCode.'.',
            ]);
        }

        try {
            Mail::to($data['email'])->send(new SupportConfirmationMail($data));
            $status = 'Pesan berhasil dikirim. Konfirmasi telah dikirim ke alamat email kamu.';
        } catch (\Throwable $exception) {
            Log::warning('Contact confirmation email delivery failed after report delivery.', [
                'exception' => $exception::class,
            ]);
            $status = 'Pesan berhasil dikirim kepada pengelola. Konfirmasi email belum berhasil dikirim.';
        }

        return redirect()->route('help')
            ->withFragment('laporkan-masalah')
            ->with('status', $status);
    }
}
