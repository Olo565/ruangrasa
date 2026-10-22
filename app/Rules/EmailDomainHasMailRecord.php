<?php

namespace App\Rules;

use App\Support\EmailDomainChecker;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

class EmailDomainHasMailRecord implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! app(EmailDomainChecker::class)->hasMailRecord($value)) {
            $fail('Domain email tidak ditemukan atau tidak menerima email.');
        }
    }
}
