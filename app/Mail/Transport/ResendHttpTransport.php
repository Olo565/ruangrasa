<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Mailer\Envelope;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\MessageConverter;

/** Sends Laravel mail through Resend's HTTPS API (SMTP ports are often blocked on free hosts). */
class ResendHttpTransport extends AbstractTransport
{
    public function __construct(private readonly string $apiKey)
    {
        parent::__construct();
    }

    protected function doSend(SentMessage $message): void
    {
        if ($this->apiKey === '') {
            Log::error('Resend email delivery is not configured.', [
                'reason' => 'missing_api_key',
            ]);
            throw new TransportException('The email API key is not configured.');
        }

        $email = MessageConverter::toEmail($message->getOriginalMessage());
        $envelope = $message->getEnvelope();
        $recipients = array_map(
            static fn (Address $address): string => $address->toString(),
            $envelope->getRecipients(),
        );

        $payload = [
            'from' => $envelope->getSender()->toString(),
            'to' => $recipients,
            'subject' => $email->getSubject() ?? '',
        ];

        if ($email->getHtmlBody() !== null) {
            $payload['html'] = $email->getHtmlBody();
        }

        if ($email->getTextBody() !== null) {
            $payload['text'] = $email->getTextBody();
        }

        if ($email->getReplyTo() !== []) {
            $payload['reply_to'] = array_map(
                static fn (Address $address): string => $address->toString(),
                $email->getReplyTo(),
            );
        }

        if ($email->getAttachments() !== []) {
            $payload['attachments'] = [];
            foreach ($email->getAttachments() as $attachment) {
                $payload['attachments'][] = [
                    'filename' => $attachment->getName() ?? 'lampiran',
                    'content' => base64_encode($attachment->getBody()),
                ];
            }
        }

        try {
            $response = Http::withToken($this->apiKey)
                ->acceptJson()
                ->asJson()
                ->timeout(15)
                ->post('https://api.resend.com/emails', $payload);
        } catch (\Throwable $exception) {
            Log::warning('Resend API request could not be completed.', [
                'exception' => $exception::class,
            ]);
            throw new TransportException('The email API could not be reached.', 0, $exception);
        }

        if ($response->failed()) {
            $reasonCode = $this->getSafeRejectionCode(
                $response->status(),
                (string) $response->json('name', ''),
                (string) $response->json('message', ''),
            );
            Log::warning('Resend API rejected an email request.', [
                'http_status' => $response->status(),
                'reason_code' => $reasonCode,
            ]);
            throw new ResendApiRejectedException($response->status(), $reasonCode);
        }
    }

    private function getSafeRejectionCode(int $status, string $name, string $message): string
    {
        $name = strtolower($name);
        $message = strtolower($message);

        if ($name === 'suspended_api_key' || str_contains($message, 'api key is suspended')) {
            return 'KEY_SUSPENDED';
        }

        if ($name === 'restricted_api_key' || str_contains($message, 'api key is not active')) {
            return 'KEY_INACTIVE';
        }

        if ($name === 'invalid_permission') {
            return 'PERMISSION';
        }

        if (str_contains($message, 'testing emails to your own email address')) {
            return 'TEST_DOMAIN';
        }

        if (str_contains($message, 'domain is not verified')) {
            return 'DOMAIN_NOT_VERIFIED';
        }

        return $status === 403 ? 'FORBIDDEN' : 'REJECTED';
    }

    public function __toString(): string
    {
        return 'resend-http';
    }
}
