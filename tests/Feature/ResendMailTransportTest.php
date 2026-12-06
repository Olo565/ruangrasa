<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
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

    public function test_rejected_email_logs_status_without_response_body(): void
    {
        Http::fake([
            'api.resend.com/*' => Http::response([
                'message' => 'Sensitive provider response must not be logged',
            ], 401),
        ]);
        Log::spy();
        config([
            'services.resend.api_key' => 'test-api-key',
            'mail.from.address' => 'noreply@example.com',
            'mail.from.name' => 'RuangRasa',
        ]);

        try {
            Mail::mailer('resend_http')->raw('Isi email uji', function ($message): void {
                $message->to('penerima@example.com')->subject('Verifikasi email');
            });
            $this->fail('A rejected provider request should throw.');
        } catch (\Symfony\Component\Mailer\Exception\TransportException $exception) {
            $this->assertStringContainsString('rejected', $exception->getMessage());
        }

        Log::shouldHaveReceived('warning')
            ->with('Resend API rejected an email request.', [
                'http_status' => 401,
                'reason_code' => 'REJECTED',
            ])
            ->once();
    }
}
