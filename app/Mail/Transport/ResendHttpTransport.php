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
            Log::warning('Resend API rejected an email request.', [
                'http_status' => $response->status(),
            ]);
            throw new TransportException('The email API rejected the message (HTTP '.$response->status().').');
        }
    }

    public function __toString(): string
    {
        return 'resend-http';
    }
}
