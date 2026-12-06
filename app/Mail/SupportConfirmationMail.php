<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SupportConfirmationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public array $data) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: 'Pesan kamu telah diterima oleh RuangRasa');
    }

    public function content(): Content
    {
        return new Content(view: 'emails.support-confirmation');
    }

    public function attachments(): array
    {
        return [];
    }
}
