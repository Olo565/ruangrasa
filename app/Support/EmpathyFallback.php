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

        // Hindari respons yang hanya menolak bercerita.
        if (preg_match('/\b(tidak|nggak|enggak|bisa|tidak\s+ada|coba\s+lain)\b/i', $trimmed)) {
            // Penolakan saja atau saran menyarankan bercerita ke orang lain biasanya terlalu pendek.
            if (mb_strlen($trimmed) < 60) {
                return false;
            }
        }

        // Hindari template pembuka/pembuka yang sangat umum tanpa detail emosional.
        $low = mb_strtolower($trimmed);
        $generic = [
            'halo', 'hai', 'helo', 'haii', 'hello', 'testing', 'tes', 'ok', 'oke', 'yap', 'iya',
            'iya iya', 'kamu', 'aku', 'terima kasih', 'thanks', 'terima', 'makasih', 'sorry', 'maaf',
        ];
        if (in_array(mb_strtolower(trim($trimmed)), $generic, true)) {
            return false;
        }

        // Pastikan ada unsur penghargaan atas cerita pengguna atau pertanyaan lanjutan.
        // Respons AI yang baik minimal menyebut isi atau perasaan pengguna.
        $userLower = mb_strtolower($userMessage);
        $hasEmpathy = (bool) preg_match('/\b(sedih|sengsara|lelah|luka|kecewa|kecemasan|cemas|cinta|marah|kesal|galau|sedihnya|beserk|putus|kangen|bahagia|bahagya|sombong|malu|kecewa|kecemasan|gelisah|gelisahnya|galau|sedihnya|kesepian|kesepiannya|stres|stresnya)\b/u', $userLower);

        // Respons minimal dua kata (bukan respons kosong/hanya penolakan).
        $wordCount = count(preg_split('/\s+/u', trim($trimmed), -1, PREG_SPLIT_NO_EMPTY) ?: []);
        if ($wordCount < 2) {
            return false;
        }

        // Harus menyebutkan sesuatu dari cerita atau menanyakan perasaan pengguna.
        // Ini tidak boleh terlalu ketat, tapi tetap memastikan respons bukan liputan kosong.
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
            return CrisisDetector::immediateResponse();
        }
        if ($riskLevel === CrisisDetector::IDEATION) {
            return 'Terima kasih sudah mau menceritakan ini. Aku tidak akan menghakimimu. Aku ingin memastikan kamu aman: apakah kamu merasa mungkin menyakiti diri atau bertindak dalam waktu dekat? Kalau bisa, hubungi seseorang yang kamu percaya agar menemanimu sekarang.';
        }
        if ($riskLevel === CrisisDetector::UNCLEAR) {
            return 'Kedengarannya kamu sedang merasa sangat berat dan ingin menjauh dari semuanya. Aku ingin memastikan kamu aman: apakah kamu sedang berpikir untuk menyakiti diri atau mengakhiri hidup?';
        }

        $trimmed = mb_strtolower(trim($userMessage));
        if (mb_strpos($trimmed, 'capek') !== false || mb_strpos($trimmed, 'lelah') !== false) {
            return 'Aku mendengarkanmu. Rasa lelah itu nyata, dan kamu tidak perlu memaksakan diri terlihat kuat hari ini. Kalau kamu berkenan, apa yang paling membuat harimu terasa berat?';
        }

        if (mb_strpos($trimmed, 'cemas') !== false || mb_strpos($trimmed, 'khawatir') !== false) {
            return 'Rasa cemas bisa melelahkan, apalagi saat pikiran terasa terus bergerak. Apa satu hal yang paling kamu khawatirkan saat ini?';
        }

        if (mb_strpos($trimmed, 'marah') !== false || mb_strpos($trimmed, 'kesal') !== false) {
            return 'Aku mendengarkanmu. Rasa kesal itu valid dan penting untuk kamu ucapkan. Beri dirimu ruang untuk merasakannya, dan ceritakan apa yang membuatmu kesal.';
        }

        if (mb_strpos($trimmed, 'sedih') !== false || mb_strpos($trimmed, 'galau') !== false) {
            return 'Aku di sini, mendengarkanmu. Kamu tidak perlu menyembunyikan rasa sedihmu. Kalau kamu berkenan, ceritakan apa yang membuat harimu terasa berat.';
        }

        if (mb_strpos($trimmed, 'bahagia') !== false || mb_strpos($trimmed, 'senang') !== false) {
            return 'Aku di sini dan senang mendengarkannya. Ceritakan lebih detail, apa yang membuat harimu tersenyum hari ini?';
        }

        // Respons pernyataan umum / tidak jelas.
        return 'Aku mendengarkanmu. Ceritakan saja apa pun yang sedang kamu rasakan atau dialami, nggak ada yang terlalu kecil untuk dibicarakan di sini.';
    }
}
