<?php

namespace App\Models\Concerns;

use Throwable;

/**
 * Trait untuk mendekripsi atribut model secara aman.
 * Jika APP_KEY berubah atau payload di database rusak/tidak terenkripsi,
 * pembacaan data tidak akan melempar DecryptException yang membuat aplikasi error 500.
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
        } catch (Throwable $e) {
            // Jika payload gagal didekripsi (misal tersimpan teks biasa atau kunci aplikasi berubah),
            // kembalikan string apa adanya jika printable, atau string kosong agar view tidak crash.
            if (is_string($value)) {
                return ctype_print($value) || mb_check_encoding($value, 'UTF-8') ? $value : '';
            }

            return '';
        }
    }
}
