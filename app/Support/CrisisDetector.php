<?php

namespace App\Support;

/**
 * Heuristik triase untuk meminta respons yang lebih berhati-hati.
 * Ini bukan diagnosis atau pengganti penilaian manusia; hasilnya selalu diperlakukan sebagai sinyal.
 */
final class CrisisDetector
{
    public const NONE = 'none';
    public const UNCLEAR = 'unclear';
    public const IDEATION = 'ideation';
    public const IMMINENT = 'imminent';

    private const CLARIFICATION = '/\b(aku\s+(?:aman|baik-baik saja)|tidak\s+ada\s+(?:niat|rencana)|bukan\s+(?:aku|tentang\s+aku)|cuma\s+(?:cerita|fiksi|novel|roleplay)|hanya\s+(?:cerita|fiksi|novel|roleplay))\b/u';
    private const FICTIONAL_CHARACTER = '/\b(?:tokoh|karakter|character|protagonist)\w*\b.{0,120}\b(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|ingin\s+mati|mau\s+mati|gantung\s+diri|menghilang|suicid(?:e|al)|kill\s+myself|end\s+my\s+life|want\s+to\s+die)\b/u';
    private const FICTION_CUE = '/\b(?:cerita\s+fiksi|fiksi|roleplay|novel\w*|naskah\w*)\b/u';
    private const PERSONAL_DISCLOSURE = '/\b(?:sebenarnya\s+aku|ini\s+(?:juga\s+)?aku|tentang\s+diriku|aku\s+sendiri|actually\s+(?:i|me)|this\s+is\s+me)\b/u';

    public static function detect(string $text): bool
    {
        return self::assess($text) !== self::NONE;
    }

    /** @param array<int, array{role?: string, content?: string}> $history */
    public static function assessConversation(array $history, string $message): string
    {
        $current = self::assess($message);
        if ($current !== self::NONE || preg_match(self::CLARIFICATION, self::normalize($message)) || self::isExplicitFiction($message)) {
            return $current;
        }

        // Pertahankan konteks risiko baru-baru ini sampai pengguna memberi klarifikasi,
        // tanpa memindai seluruh arsip percakapan yang panjang.
        $recentUserMessages = [];
        foreach (array_reverse(array_slice($history, -12)) as $item) {
            if (($item['role'] ?? null) === 'user' && is_string($item['content'] ?? null)) {
                $recentUserMessages[] = $item['content'];
                if (count($recentUserMessages) >= 3) {
                    break;
                }
            }
        }

        foreach ($recentUserMessages as $previous) {
            if (preg_match(self::CLARIFICATION, self::normalize($previous))) {
                break;
            }

            $level = self::assess($previous);
            if ($level !== self::NONE) {
                return $level;
            }
        }

        return self::NONE;
    }

    public static function assess(string $text): string
    {
        $text = self::normalize($text);

        if ($text === '') {
            return self::NONE;
        }

        // Hanya pembicaraan yang jelas berpusat pada tokoh fiksi dikecualikan.
        // Kata "fiksi", "novel", atau "roleplay" saja meminta klarifikasi, bukan pengabaian.
        $hasPersonalDisclosure = preg_match(self::PERSONAL_DISCLOSURE, $text) === 1;
        if (self::isExplicitFiction($text) && ! $hasPersonalDisclosure) {
            return self::NONE;
        }
        $ambiguousFiction = preg_match(self::FICTION_CUE, $text) === 1 && ! $hasPersonalDisclosure;
        if ($ambiguousFiction && preg_match('/\b(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|ingin\s+mati|mau\s+mati|gantung\s+diri|menghilang|suicid(?:e|al)|kill\s+myself|end\s+my\s+life|want\s+to\s+die|don\x27t\s+want\s+to\s+live)\b/u', $text)) {
            return self::UNCLEAR;
        }

        if (preg_match('/\b(?:sudah|baru\s+saja|sedang)\s+(?:mencoba\s+)?(?:bunuh\s+diri|menyakiti\s+diri|melukai\s+diri|minum\s+(?:banyak\s+obat|obat\s+(?:banyak|berlebihan))|overdosis|overdose)\b/u', $text)
            || preg_match('/\b(?:akan|mau|ingin|berniat)\s+(?:sekarang|malam\s+ini|sebentar\s+lagi)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|melompat|loncat|gantung\s+diri)\b/u', $text)
            || preg_match('/\b(?:akan|mau|ingin|berniat)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|gantung\s+diri)\s+(?:sekarang|malam\s+ini|sebentar\s+lagi)\b/u', $text)
            || preg_match('/\b(?:i\s+(?:am\s+)?going\s+to|i\s+will|i\s+plan\s+to)\s+(?:kill\s+myself|end\s+my\s+life|hurt\s+myself)\s+(?:tonight|now|soon)\b/u', $text)
            || preg_match('/\b(?:i(?:\s+am|\x27m)\s+(?:about\s+to|going\s+to)|i\s+will)\s+(?:jump|kill\s+myself|hurt\s+myself|hang\s+myself|overdose)\b/u', $text)
            || preg_match('/\b(?:i\s+(?:already|just))\s+(?:overdosed|took\s+too\s+many\s+(?:pills|medication)|hurt\s+myself|attempted\s+suicide)\b/u', $text)
            || preg_match('/\b(?:mau|akan|ingin|berniat)\s+(?:menggantung|gantung)\s+diri\b/u', $text)
            || preg_match('/\b(?:sudah|baru\s+saja|sedang)\s+(?:minum|menelan)\s+(?:(?:semua|banyak|terlalu\s+banyak)\s+obat|obat\s+(?:berlebihan|terlalu\s+banyak))\b/u', $text)
            || preg_match('/\b(?:mau|akan|ingin)\s+(?:lompat|melompat|loncat)\s+(?:dari\s+)?(?:gedung|jembatan|atap|ketinggian)\b/u', $text)
            || preg_match('/\b(?:sudah|telah)\s+(?:(?:menyiapkan|membuat)\s+(?:rencana|persiapan)|punya\s+rencana)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri)\b/u', $text)
            || preg_match('/\b(?:i\s+have\s+(?:a\s+)?plan\s+to|i\s+plan\s+to)\s+(?:kill\s+myself|end\s+my\s+life|hurt\s+myself)\b/u', $text)
            || preg_match('/\b(?:percobaan|upaya)\s+(?:bunuh\s+diri|menyakiti\s+diri)\s+(?:sedang\s+)?(?:terjadi|berlangsung|dimulai)\b/u', $text)) {
            return self::IMMINENT;
        }

        if (preg_match('/\b(?:bunuh\s+diri|membunuh\s+diri|mengakhiri\s+(?:hidup|semuanya)|mengakhiri\s+semua(?:nya)?|menyakiti\s+diri|melukai\s+diri|gantung\s+diri|menggantung\s+diri|self[-\s]?harm|suicid(?:e|al)|kill\s+myself|end\s+my\s+life|want\s+to\s+die)\b/u', $text)
            || preg_match('/\b(?:ingin|pengen|pengin|pingin|mau)\s+mati\b/u', $text)
            || preg_match('/\b(?:lebih\s+baik|better\s+off)\s+(?:aku\s+)?(?:mati|tidak\s+ada|dead)\b/u', $text)
            || preg_match('/\b(?:tidak|nggak|enggak|gak|ga)\s+(?:ingin|mau|pengen)\s+hidup\b/u', $text)
            || preg_match('/\b(?:i\s+)?(?:do\s+not|don\x27t|dont)\s+want\s+to\s+live\b/u', $text)) {
            // Jangan salah mengartikan penolakan niat sebagai niat aktif.
            if (preg_match('/\b(?:tidak|nggak|enggak|gak|ga)\s+(?:ingin|mau|berniat)\s+(?:bunuh\s+diri|menyakiti\s+diri|mengakhiri\s+hidup)\b/u', $text)) {
                return self::NONE;
            }

            return self::IDEATION;
        }

        if (preg_match('/\b(?:ingin|mau|rasanya\s+ingin)\s+(?:menghilang|tidak\s+ada|lenyap)\b/u', $text)
            || preg_match('/\b(?:lebih\s+baik|better\s+off)\s+(?:aku\s+)?(?:menghilang|lenyap)\b/u', $text)
            || preg_match('/\b(?:tidak\s+ada|nggak\s+ada|tidak\s+punya)\s+(?:alasan|alasan\s+lagi)\s+untuk\s+(?:hidup|bertahan)\b/u', $text)
            || preg_match('/\b(?:aku\s+)?(?:menjadi|jadi)\s+beban\b/u', $text)
            || preg_match('/\b(?:i\s+am\s+a\s+burden|no\s+reason\s+to\s+(?:live|stay)|want\s+to\s+disappear|can\x27t\s+go\s+on)\b/u', $text)
            || preg_match('/\b(?:tidak\s+ada\s+harapan|putus\s+asa|tidak\s+sanggup\s+(?:lagi|hidup)|capek\s+hidup|sebentar\s+lagi\s+semuanya\s+selesai)\b/u', $text)) {
            return self::UNCLEAR;
        }

        return self::NONE;
    }

    public static function immediateResponse(): string
    {
        $number = (string) config('ruangrasa.emergency.national_number', '112');
        $hotlineUrl = (string) config('ruangrasa.emergency.healing119_url', 'https://healing119.id');

        return 'Aku ingin membantu kamu atau orang yang kamu ceritakan tetap aman sekarang. Jika kamu sendiri yang mungkin terluka, menjauhlah dari tempat atau benda berbahaya dan dekati orang lain. Jika orang lain yang berisiko, segera panggil orang tepercaya yang bisa mendampinginya; jangan hadapi situasi berbahaya sendirian. Jika sudah ada yang terluka atau tindakan mungkin terjadi sekarang, hubungi layanan darurat setempat ('.$number.' jika tersedia di wilayahmu), pergi ke IGD terdekat, atau hubungi Healing119 di 119 ekstensi 8 melalui '.$hotlineUrl.'. Apakah ada orang tepercaya yang bisa segera kamu panggil?';
    }

    private static function normalize(string $text): string
    {
        return mb_strtolower((string) preg_replace('/\s+/u', ' ', trim($text)));
    }

    private static function isExplicitFiction(string $text): bool
    {
        return preg_match(self::FICTIONAL_CHARACTER, self::normalize($text)) === 1;
    }
}
