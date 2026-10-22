<?php

namespace App\Exceptions;

use RuntimeException;
use Throwable;

/** Kegagalan layanan AI. Pesan sudah aman dan ramah untuk ditampilkan ke pengguna. */
class AiServiceException extends RuntimeException
{
    public function __construct(string $message, public readonly string $reason = 'unknown', ?Throwable $previous = null)
    {
        parent::__construct($message, 0, $previous);
    }
}
