<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class ContactTest extends TestCase
{
    use RefreshDatabase;

    private function validPayload(array $override = []): array
    {
        return array_merge([
            'name' => 'Pengguna Uji',
            'email' => 'pengguna@example.com',
            'category' => 'Pertanyaan Umum',
            'subject' => 'Pertanyaan tentang RuangRasa',
            'message' => 'Ini adalah isi pesan uji yang cukup panjang untuk pengujian.',
        ], $override);
    }

    public function test_guest_can_send_report_and_confirmation(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $this->post(route('contact.store'), $this->validPayload())
            ->assertRedirect(route('help').'#laporkan-masalah')
            ->assertSessionHas('status');

        Mail::assertSent(\App\Mail\SupportReportMail::class, 1);
        Mail::assertSent(\App\Mail\SupportConfirmationMail::class, 1);
    }

    public function test_invalid_input_is_rejected_without_sending_mail(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $this->from('/bantuan')
            ->post(route('contact.store'), $this->validPayload([
                'subject' => "Header\nBcc: attacker@example.com",
                'message' => 'pendek',
            ]))
            ->assertRedirect('/bantuan')
            ->assertSessionHasErrors(['subject', 'message']);

        Mail::assertNothingSent();
    }

    public function test_honeypot_is_rejected(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $this->post(route('contact.store'), $this->validPayload(['website' => 'spam']))
            ->assertSessionHasErrors('email_delivery');

        Mail::assertNothingSent();
    }

    public function test_file_must_match_allowed_mime_type(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $file = UploadedFile::fake()->create('malware.exe', 100, 'application/x-msdownload');

        $this->post(route('contact.store'), $this->validPayload(['attachment' => $file]))
            ->assertSessionHasErrors('attachment');

        Mail::assertNothingSent();
    }

    public function test_recipient_cannot_be_manipulated_by_input(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $this->post(route('contact.store'), $this->validPayload([
            'recipient' => 'attacker@example.com',
        ]))->assertRedirect();

        Mail::assertSent(\App\Mail\SupportReportMail::class, function ($mail): bool {
            return $mail->hasTo('support@example.com');
        });
        Mail::assertSent(\App\Mail\SupportConfirmationMail::class, function ($mail): bool {
            return $mail->hasTo('pengguna@example.com');
        });
    }

    public function test_support_email_must_be_configured(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => null]);

        $this->post(route('contact.store'), $this->validPayload())
            ->assertSessionHasErrors('email_delivery');

        Mail::assertNothingSent();
    }

    public function test_resend_testing_domain_rejection_shows_safe_diagnostic_code(): void
    {
        Http::fake([
            'api.resend.com/*' => Http::response([
                'name' => 'validation_error',
                'message' => 'You can only send testing emails to your own email address (owner@example.com).',
            ], 403),
        ]);
        config([
            'ruangrasa.support_email' => 'support@example.com',
            'services.resend.api_key' => 'test-api-key',
            'mail.default' => 'resend_http',
            'mail.from.address' => 'noreply@example.com',
            'mail.from.name' => 'RuangRasa',
        ]);

        $this->from('/bantuan')
            ->post(route('contact.store'), $this->validPayload())
            ->assertRedirect('/bantuan')
            ->assertSessionHasErrors([
                'email_delivery' => 'Pesan belum berhasil dikirim. Kode diagnostik: RR-MAIL-403-TEST_DOMAIN.',
            ])
            ->assertSessionDoesntHaveErrors(['message' => 'owner@example.com']);
    }

    public function test_allowed_pdf_attachment_is_accepted(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        $file = UploadedFile::fake()->createWithContent(
            'screenshot.pdf',
            "%PDF-1.4\n% fake test attachment",
        );

        $this->post(route('contact.store'), $this->validPayload(['attachment' => $file]))
            ->assertSessionHas('status');

        Mail::assertSent(\App\Mail\SupportReportMail::class, function ($mail): bool {
            return count($mail->attachments()) === 1;
        });
    }

    public function test_ten_minute_rate_limit_returns_too_many_requests(): void
    {
        Mail::fake();
        config(['ruangrasa.support_email' => 'support@example.com']);

        for ($attempt = 1; $attempt <= 3; $attempt++) {
            $this->post(route('contact.store'), $this->validPayload())->assertSessionHas('status');
        }

        $this->post(route('contact.store'), $this->validPayload())
            ->assertStatus(429);
    }

    public function test_content_is_not_treated_as_header_by_mailable(): void
    {
        $report = new \App\Mail\SupportReportMail([
            'name' => "Nama\r\nBcc: attacker@example.com",
            'email' => 'pengguna@example.com',
            'category' => 'Pertanyaan Umum',
            'subject' => 'Subjek aman',
            'message' => '<script>alert(1)</script>',
            'sent_at' => now(),
        ], null);

        $this->assertStringNotContainsString("\r", $report->envelope()->subject);
    }
}
