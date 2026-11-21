<?php

return [
    // Transactional email over HTTPS (usable on hosts that block SMTP).
    'resend' => [
        'api_key' => env('RESEND_API_KEY'),
    ],

    // Konfigurasi Layanan AI (Teman Curhat)
    'ai' => [
        'provider' => env('AI_PROVIDER', 'auto'), // auto | groq | gemini
    ],

    // Google Gemini API (Teman Curhat). Dipanggil HANYA dari backend Laravel.
    'gemini' => [
        'key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_MODEL', 'gemini-3.8-flash'),
        'base_url' => env('GEMINI_BASE_URL', 'https://generativelanguage.googleapis.com/v1beta'),
        'timeout' => (int) env('GEMINI_TIMEOUT', 10),
        'max_output_tokens' => (int) env('GEMINI_MAX_OUTPUT_TOKENS', 600),
    ],

    // Groq API (Alternatif AI ultra-cepat berbasis LPU: response time < 1 detik).
    // Dapatkan API key gratis tanpa kartu kredit di https://console.groq.com/keys
    'groq' => [
        'key' => env('GROQ_API_KEY'),
        'model' => env('GROQ_MODEL', 'qwen/qwen3.8-27b'),
        'base_url' => env('GROQ_BASE_URL', 'https://api.groq.com/openai/v1'),
        'timeout' => (int) env('GROQ_TIMEOUT', 8),
        'max_tokens' => (int) env('GROQ_MAX_TOKENS', 450),
    ],

    // Jamendo API v3.0 (rekomendasi musik). Gratis hanya untuk penggunaan non-komersial.
    'jamendo' => [
        'client_id' => env('JAMENDO_CLIENT_ID'),
        'base_url' => env('JAMENDO_BASE_URL', 'https://api.jamendo.com/v3.0'),
        'timeout' => (int) env('JAMENDO_TIMEOUT', 10),
        'cache_seconds' => (int) env('JAMENDO_CACHE_SECONDS', 600),
    ],

    // Spotify Web API (Client Credentials) hanya untuk PENCARIAN; pemutaran lewat Embed Spotify.
    // Mode pengembangan Spotify mewajibkan pemilik akun developer berlangganan Premium.
    'spotify' => [
        'client_id' => env('SPOTIFY_CLIENT_ID'),
        'client_secret' => env('SPOTIFY_CLIENT_SECRET'),
        'market' => env('SPOTIFY_MARKET', 'ID'),
        'base_url' => env('SPOTIFY_BASE_URL', 'https://api.spotify.com/v1'),
        'token_url' => env('SPOTIFY_TOKEN_URL', 'https://accounts.spotify.com/api/token'),
        'redirect_uri' => env('SPOTIFY_REDIRECT_URI', rtrim((string) env('APP_URL', 'http://localhost'), '/').'/spotify/callback'),
        'timeout' => (int) env('SPOTIFY_TIMEOUT', 10),
        'cache_seconds' => (int) env('SPOTIFY_CACHE_SECONDS', 600),
    ],

    'webpush' => [
        'public_key' => env('VAPID_PUBLIC_KEY'),
        'private_key' => env('VAPID_PRIVATE_KEY'),
        'subject' => env('VAPID_SUBJECT', env('APP_URL')),
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI', env('APP_URL').'/masuk/google/kembali'),
    ],
];
