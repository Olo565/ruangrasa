<?php

namespace App\Support;

class EmailDomainChecker
{
    public function hasMailRecord(string $email): bool
    {
        $separator = strrpos($email, '@');
        $domain = $separator === false ? '' : substr($email, $separator + 1);

        if ($domain === '' || ! function_exists('checkdnsrr')) {
            return false;
        }

        return checkdnsrr($domain, 'MX')
            || checkdnsrr($domain, 'A')
            || checkdnsrr($domain, 'AAAA');
    }
}
