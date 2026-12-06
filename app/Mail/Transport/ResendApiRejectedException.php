<?php

namespace App\Mail\Transport;

use Symfony\Component\Mailer\Exception\TransportException;

class ResendApiRejectedException extends TransportException
{
    public function __construct(
        public readonly int $statusCode,
        public readonly string $reasonCode,
    ) {
        parent::__construct('The email API rejected the message (HTTP '.$statusCode.').');
    }
}
