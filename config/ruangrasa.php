<?php

return [
    'support_email' => env('RUANGRASA_SUPPORT_EMAIL'),
    'review_moderator_emails' => array_values(array_filter(array_map(
        static fn (string $email): string => strtolower(trim($email)),
        explode(',', (string) env('REVIEW_MODERATOR_EMAILS', ''))
    ))),
    'chat' => [
        'max_message_length' => 1500,   // karakter per pesan
        'history_limit' => 20,          // jumlah pesan terakhir yang dikirim sebagai konteks
        'per_minute' => 8,              // batas pesan per menit per pengguna
        'per_day' => 150,               // batas pesan per hari per pengguna
    ],
    'journal' => [
        'max_length' => 5000,
    ],
    'mood' => [
        'max_note_length' => 500,
    ],
    'emergency' => [
        'national_number' => '112',
        'healing119' => '119 ekstensi 8',
        'healing119_url' => 'https://healing119.id',
    ],
];
