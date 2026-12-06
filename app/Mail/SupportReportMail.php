<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use Illuminate\Http\UploadedFile;

class SupportReportMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public array $data,
        private readonly ?UploadedFile $attachment,
    ) {}

    public function envelope(): Envelope
    {
        return (new Envelope(
            subject: '[RuangRasa] '.$this->data['category'].' - '.$this->data['subject'],
            replyTo: [$this->data['email']],
        ));
    }

    public function content(): Content
    {
        return new Content(view: 'emails.support-report');
    }

    public function attachments(): array
    {
        if (! $this->attachment) {
            return [];
        }

        $extension = strtolower($this->attachment->getClientOriginalExtension());
        $filename = str()->random(40).'.'.$extension;

        return [
            Attachment::fromPath($this->attachment->getRealPath())
                ->as($filename)
                ->withMime($this->attachment->getMimeType()),
        ];
    }
}
