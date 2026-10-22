<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ResendMailTransportTest extends TestCase
{
    use RefreshDatabase;

    public function test_mail_is_sent_to_resend_over_https(): void
    {
        Http::fake(['api.resend.com/*' => Http::response(['id' => 'email-id'], 200)]);
        config([
            'services.resend.api_key' => 'test-api-key',
            'mail.from.address' => 'noreply@example.com',
            'mail.from.name' => 'RuangRasa',
        ]);

        Mail::mailer('resend_http')->raw('Isi email uji', function ($message): void {
            $message->to('penerima@example.com')->subject('Verifikasi email');
        });

        Http::assertSent(fn (Request $request): bool =>
            $request->url() === 'https://api.resend.com/emails'
            && $request->hasHeader('Authorization', 'Bearer test-api-key')
            && $request['to'] === ['penerima@example.com']
            && $request['subject'] === 'Verifikasi email'
            && $request['text'] === 'Isi email uji'
        );
    }
}
