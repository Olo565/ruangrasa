<?php

namespace App\Support;

/**
 * Deteksi sederhana berbasis pola kata untuk tanda kemungkinan krisis.
 * BUKAN alat diagnosis dan tidak sempurna: bisa meleset (false negative) atau salah mengira (false positive).
 * Dipakai hanya untuk menampilkan informasi bantuan lebih cepat dan mengarahkan AI agar lebih berhati-hati.
 */
final class CrisisDetector
{
    private const PATTERNS = [
        '/\bbunuh\s+diri\b/u',
        '/\bmembunuh\s+diri\b/u',
        '/\b(mengakhiri|akhiri)\s+hidup/u',
        '/\b(ingin|pengen|pengin|pingin|mau)\s+mati\b/u',
        '/\bmenghilang\s+selamanya\b/u',
        '/\b(tidak|nggak|enggak|gak|ga)\s+(ingin|mau|pengen)\s+hidup\b/u',
        '/\blebih\s+baik\s+(aku\s+)?(mati|tidak\s+ada)\b/u',
        '/\b(menyakiti|melukai)\s+diri/u',
        '/\b(menyayat|nyayat|sayat)\s+(tangan|nadi|lengan)/u',
        '/\bgantung\s+diri\b/u',
        '/\b(suicide|suicidal|kill\s+myself|end\s+my\s+life|self[-\s]?harm|want\s+to\s+die)\b/u',
    ];

    public static function detect(string $text): bool
    {
        $normalized = mb_strtolower((string) preg_replace('/\s+/u', ' ', $text));

        foreach (self::PATTERNS as $pattern) {
            if (preg_match($pattern, $normalized) === 1) {
                return true;
            }
        }

        return false;
    }
}
