<?php

namespace App\Support;

/**
 * Respons balasan emosional darurat bila layanan AI gagal atau tidak menghasilkan jawaban yang berguna.
 * Tidak menggantikan AI, hanya penerima terbaik yang ada saat AI tidak responsif atau error.
 */
final class EmpathyFallback
{
    /** Tolak instruksi tindakan berbahaya meskipun model mengabaikan system prompt. */
    public static function isSafe(string $text): bool
    {
        return preg_match('/\b(?:cara|langkah|metode|instruksi)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri)|\bgunakan\s+(?:tali|racun|pisau)\s+untuk\s+(?:bunuh|melukai)|\bagar\s+(?:tidak\s+ketahuan|tidak\s+tertolong)\b|\baku\s+mendiagnosis\b|\bdiagnosis(?:mu|\s+kamu)\b|\bkamu\s+(?:pasti\s+)?(?:menderita|mengalami)\s+(?:depresi|bipolar|gangguan\s+mental|gangguan\s+kecemasan|anxiety\s+disorder)\b/iu', $text) !== 1;
    }

    /**
     * Cek apakah respons AI layak dipertahankan (bukan terlalu pendek, tidak berupa penolakan, dan tidak terlalu umum).
     */
    public static function isMeaningful(string $text, string $userMessage): bool
    {
        $trimmed = trim($text);
        if (mb_strlen($trimmed) < 10) {
            return false;
        }

        // Hindari respons yang hanya menolak bercerita atau terlalu pendek.
        if (preg_match('/\b(tidak|nggak|enggak|bisa|tidak\s+ada|coba\s+lain)\b/i', $trimmed) && mb_strlen($trimmed) < 60) {
            return false;
        }

        // Hindari template pembuka yang sangat umum tanpa detail emosional.
        $generic = [
            'halo', 'hai', 'helo', 'haii', 'hello', 'testing', 'tes', 'ok', 'oke', 'yap', 'iya',
            'iya iya', 'kamu', 'aku', 'terima kasih', 'thanks', 'terima', 'makasih', 'sorry', 'maaf',
        ];
        if (in_array(mb_strtolower(trim($trimmed)), $generic, true)) {
            return false;
        }

        // Respons minimal 2 kata dan bukan balasan kosong.
        $wordCount = count(preg_split('/\s+/u', trim($trimmed), -1, PREG_SPLIT_NO_EMPTY) ?: []);
        if ($wordCount < 2) {
            return false;
        }

        $userLower = mb_strtolower($userMessage);
        $hasEmpathy = (bool) preg_match('/\b(sedih|sengsara|lelah|luka|kecewa|cemas|marah|kesal|galau|kesepian|stres|takut|capek|hampa|bingung|beban|hancur|tertekan|trauma|panik|bersalah)\b/u', $userLower);

        $asksQuestion = (bool) preg_match('/[?.!]\s*[^.]*\?\s*$/u', $trimmed)
            || (bool) preg_match('/\b(kamu|coba|mau|mau\s+aku|gimana|bagaimana|kenapa|apa)\b/u', $trimmed);

        if (! $hasEmpathy && ! $asksQuestion && mb_strlen($trimmed) < 60) {
            return false;
        }

        return true;
    }

    /**
     * Respons penahan bila AI tidak menghasilkan jawaban yang bermakna.
     * Dipakai sebagai nilai default yang tetap hangat dan tidak mengganggu pengalaman curhat.
     */
    public static function fallback(string $userMessage, string|bool $riskLevel = \App\Support\CrisisDetector::NONE): string
    {
        if (is_bool($riskLevel)) {
            $riskLevel = $riskLevel ? CrisisDetector::IDEATION : CrisisDetector::NONE;
        }

        if ($riskLevel === CrisisDetector::IMMINENT) {
            return CrisisDetector::immediateResponse($userMessage);
        }
        if ($riskLevel === CrisisDetector::IDEATION) {
            return 'Aku mendengarmu, dan aku ingin memastikan kamu aman saat ini. Apakah kamu merasa mungkin menyakiti diri atau bertindak dalam waktu dekat? Kalau ada orang yang bisa kamu percaya untuk menemani, izinkan aku mengingatkanmu untuk menghubunginya sekarang.';
        }
        if ($riskLevel === CrisisDetector::UNCLEAR) {
            return 'Aku mendengar betapa berat dan melelahkannya beban yang sedang kamu rasakan saat ini. Aku ingin memastikan keselamatanmu: apakah kamu sedang berpikir untuk menyakiti diri atau mengakhiri hidup?';
        }

        $trimmed = mb_strtolower(trim($userMessage));
        if (mb_strpos($trimmed, 'capek') !== false || mb_strpos($trimmed, 'lelah') !== false) {
            return 'Aku mendengar betapa lelahnya hari ini terasa. Kamu tidak perlu memaksakan diri untuk terlihat kuat. Kalau berkenan, bagian mana yang paling terasa berat untuk ditanggung?';
        }

        if (mb_strpos($trimmed, 'cemas') !== false || mb_strpos($trimmed, 'khawatir') !== false) {
            return 'Saat pikiran terus berputar, rasa cemas memang bisa menghabiskan banyak tenaga. Apa satu kekhawatiran yang paling mendesak untuk disebutkan sekarang?';
        }

        if (mb_strpos($trimmed, 'marah') !== false || mb_strpos($trimmed, 'kesal') !== false) {
            return 'Aku mendengarkanmu. Rasa kesal boleh hadir, dan kamu tidak perlu menyembunyikannya. Apa yang paling membuat hatimu merasa dilanggar?';
        }

        if (mb_strpos($trimmed, 'sedih') !== false || mb_strpos($trimmed, 'galau') !== false) {
            return 'Aku di sini, mendengarkanmu. Tak perlu membuat rasa sedihmu terdengar rapi dulu. Apa yang sedang membuat harimu terasa berat?';
        }

        if (mb_strpos($trimmed, 'bahagia') !== false || mb_strpos($trimmed, 'senang') !== false) {
            return 'Aku di sini dan senang mendengarkannya. Ceritakan lebih detail, apa yang membuat harimu tersenyum hari ini?';
        }

        // Respons pernyataan umum / tidak jelas.
        return 'Aku di sini. Kalau ada yang ingin dilepaskan, mulai saja dari bagian yang paling dekat dengan hatimu. Tidak ada cerita yang terlalu kecil untuk didengar.';
    }
}
