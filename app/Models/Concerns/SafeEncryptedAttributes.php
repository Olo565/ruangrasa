<?php

namespace App\Models\Concerns;

use Illuminate\Contracts\Encryption\DecryptException;

/**
 * Trait untuk mendekripsi atribut model secara aman.
 * Payload Laravel yang gagal didekripsi tidak boleh ditampilkan sebagai teks mentah.
 */
trait SafeEncryptedAttributes
{
    public function fromEncryptedString($value)
    {
        if (is_null($value)) {
            return null;
        }

        try {
            return static::currentEncrypter()->decrypt($value, false);
        } catch (DecryptException $exception) {
            if (is_string($value) && mb_check_encoding($value, 'UTF-8') && ! $this->isLaravelEncryptedPayload($value)) {
                return $value;
            }

            throw $exception;
        }
    }

    private function isLaravelEncryptedPayload(string $value): bool
    {
        $decoded = base64_decode($value, true);
        $payload = $decoded === false ? null : json_decode($decoded, true);

        return is_array($payload)
            && isset($payload['iv'], $payload['value'], $payload['mac'])
            && is_string($payload['iv'])
            && is_string($payload['value'])
            && is_string($payload['mac']);
    }
}
