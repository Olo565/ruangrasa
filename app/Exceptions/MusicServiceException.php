<?php

namespace App\Exceptions;

use RuntimeException;
use Throwable;

/** Kegagalan layanan musik. Pesan sudah aman untuk ditampilkan ke pengguna. */
class MusicServiceException extends RuntimeException
{
    public function __construct(string $message, public readonly string $reason = 'unknown', ?Throwable $previous = null)
    {
        parent::__construct($message, 0, $previous);
    }
}
