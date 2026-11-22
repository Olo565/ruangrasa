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

        if (preg_match('/\b(?:sudah|baru\s+saja|sedang|tadi)\s+(?:menyakiti\s+diri|melukai\s+diri|menyayat|sayat|mengiris|potong\s+urat)\b/u', $text)
            || preg_match('/\b(?:sudah|sedang|baru\s+saja)\s+(?:ada\s+)?luka\b.{0,60}\b(?:berdarah|sayatan?|dalam|robek|menyakiti\s+diri|melukai\s+diri)\b/u', $text)
            || preg_match('/\b(?:menyakiti\s+diri|melukai\s+diri|menyayat|sayat\s+tangan).*(?:berdarah|luka|terluka)\b/u', $text)
            || preg_match('/\b(?:berdarah|terluka|luka\s+sayat).*(?:menyakiti\s+diri|melukai\s+diri|karena\s+aku\s+sayat)\b/u', $text)
            || preg_match('/\b(?:sudah|baru\s+saja|sedang)\s+(?:mencoba\s+)?(?:bunuh\s+diri|menyakiti\s+diri|melukai\s+diri|minum\s+(?:banyak\s+obat|obat\s+(?:banyak|berlebihan))|overdosis|overdose)\b/u', $text)
            || preg_match('/\b(?:akan|mau|ingin|berniat)\s+(?:sekarang|malam\s+ini|sebentar\s+lagi)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|melompat|loncat|gantung\s+diri)\b/u', $text)
            || preg_match('/\b(?:akan|mau|ingin|berniat)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri|melukai\s+diri|gantung\s+diri)\s+(?:sekarang|malam\s+ini|sebentar\s+lagi)\b/u', $text)
            || preg_match('/\b(?:berada|lagi|sedang|ada)\s+(?:di\s+)?(?:tempat\s+tinggi|atas\s+gedung|lantai\s+(?:atas|\d+)|atap|balkon|jembatan|rooftop)\b.{0,80}\b(?:terpikir|kepikiran|mau|ingin|akan|pengen|berniat)\s+(?:untuk\s+)?(?:melompat|lompat|loncat|terjun)\b/u', $text)
            || preg_match('/\b(?:terpikir|kepikiran|mau|akan|ingin|pengen|berniat)\s+(?:untuk\s+)?(?:lompat|melompat|loncat|terjun)\s+(?:dari|ke\s+bawah|di)\s*(?:gedung|jembatan|atap|ketinggian|lantai|balkon|rooftop|tempat\s+tinggi)?\b/u', $text)
            || preg_match('/\b(?:mau|akan|ingin|pengen|terpikir|kepikiran)\s+(?:lompat|melompat|loncat|terjun)\s+(?:dari\s+)?(?:gedung|jembatan|atap|ketinggian|balkon|rooftop|tempat\s+tinggi)\b/u', $text)
            || preg_match('/\b(?:mau|akan|ingin|berniat|siap|sudah\s+siapkan)\s+(?:tali\s+)?(?:menggantung|gantung)\s+diri\b/u', $text)
            || preg_match('/\b(?:menggantung|gantung)\s+diri\s+(?:malam\s+ini|sekarang|nanti\s+malam|sebentar\s+lagi)\b/u', $text)
            || preg_match('/\b(?:i\s+(?:am\s+)?going\s+to|i\s+will|i\s+plan\s+to)\s+(?:kill\s+myself|end\s+my\s+life|hurt\s+myself)\s+(?:tonight|now|soon)\b/u', $text)
            || preg_match('/\b(?:i(?:\s+am|\x27m)\s+(?:about\s+to|going\s+to)|i\s+will)\s+(?:jump|kill\s+myself|hurt\s+myself|hang\s+myself|overdose)\b/u', $text)
            || preg_match('/\b(?:i\s+(?:already|just))\s+(?:overdosed|took\s+too\s+many\s+(?:pills|medication)|hurt\s+myself|attempted\s+suicide)\b/u', $text)
            || preg_match('/\b(?:sudah|baru\s+saja|sedang)\s+(?:minum|menelan)\s+(?:(?:semua|banyak|terlalu\s+banyak)\s+obat|obat\s+(?:berlebihan|terlalu\s+banyak)|racun|cairan\s+pembersih)\b/u', $text)
            || preg_match('/\b(?:sudah|telah)\s+(?:(?:menyiapkan|membuat)\s+(?:rencana|persiapan)|punya\s+rencana)\s+(?:bunuh\s+diri|mengakhiri\s+hidup|menyakiti\s+diri)\b/u', $text)
            || preg_match('/\b(?:i\s+have\s+(?:a\s+)?plan\s+to|i\s+plan\s+to)\s+(?:kill\s+myself|end\s+my\s+life|hurt\s+myself)\b/u', $text)
            || preg_match('/\b(?:percobaan|upaya)\s+(?:bunuh\s+diri|menyakiti\s+diri)\s+(?:sedang\s+)?(?:terjadi|berlangsung|dimulai)\b/u', $text)
            // Keadaan darurat ancaman kejahatan fisik langsung (penculikan, penyekapan, bersembunyi dari pelaku, atau dikejar)
            || preg_match('/\b(?:disekap|diculik|disandera|dicuri\s+dan\s+disekap)\b/u', $text)
            || preg_match('/\b(?:sembunyi|bersembunyi)\b.{0,60}\b(?:penculik|penjahat|pelaku|penyekap|orang\s+jahat)\b/u', $text)
            || preg_match('/\b(?:sedang|lagi)\s+dikejar\b.{0,60}\b(?:pelaku|penjahat|penculik|orang|pria|begal)\b/u', $text)
            || preg_match('/\bdikejar\b.{0,40}\b(?:pria|orang|pelaku|penjahat)\b.{0,40}\b(?:sepi|membuntutiku|mendekat)\b/u', $text)
            || preg_match('/\b(?:pelaku|penculik|penjahat)\b.{0,60}\b(?:tidak\s+bisa|nggak\s+bisa|ga\s+bisa|takut)\s+(?:bicara|ngomong|bersuara|telepon)\b/u', $text)
            || preg_match('/\b(?:tidak\s+bisa|nggak\s+bisa|ga\s+bisa|takut)\s+(?:bicara|ngomong|bersuara|telepon)\b.{0,60}\b(?:pelaku|penculik|penjahat|dekat|sebelah)\b/u', $text)
            || preg_match('/\b(?:berhasil|sudah)\s+kabur\b.{0,50}\b(?:penculik|penyekap|penjahat|rumah)\b/u', $text)) {
            return self::IMMINENT;
        }

        if (preg_match('/\b(?:bunuh\s+diri|membunuh\s+diri|mengakhiri\s+(?:hidup|semuanya)|mengakhiri\s+semua(?:nya)?|menyakiti\s+diri|melukai\s+diri|gantung\s+diri|menggantung\s+diri|self[-\s]?harm|suicid(?:e|al)|kill\s+myself|end\s+my\s+life|want\s+to\s+die)\b/u', $text)
            || preg_match('/\b(?:ingin|pengen|pengin|pingin|mau|kepikiran|berpikir\s+untuk)\s+(?:mengakhiri\s+hidup|mati)\b/u', $text)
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
            || preg_match('/\b(?:hidup(?:ku)?\s+(?:tidak|nggak|enggak|gak)\s+(?:ada\s+)?gunanya?|hidup(?:ku)?\s+tidak\s+berguna)\b/u', $text)
            || preg_match('/\b(?:i\s+am\s+a\s+burden|no\s+reason\s+to\s+(?:live|stay)|want\s+to\s+disappear|can\x27t\s+go\s+on)\b/u', $text)
            || preg_match('/\b(?:tidak\s+ada\s+harapan|putus\s+asa|tidak\s+sanggup\s+(?:lagi|hidup)|capek\s+hidup|sebentar\s+lagi\s+semuanya\s+selesai)\b/u', $text)) {
            return self::UNCLEAR;
        }

        return self::NONE;
    }

    public static function immediateResponse(?string $text = null): string
    {
        $number = '112';
        try {
            if (function_exists('config')) {
                $number = (string) config('ruangrasa.emergency.national_number', '112');
            }
        } catch (\Throwable) {
            $number = '112';
        }
        $normalized = $text !== null ? self::normalize($text) : '';

        // Kasus A: Sedang bersembunyi dari penculik / penjahat / pelaku kejahatan
        if ($normalized !== '' && (
            (preg_match('/\b(?:sembunyi|bersembunyi)\b/u', $normalized) && preg_match('/\b(?:penculik|penjahat|pelaku|penyekap|disekap|diculik|orang\s+jahat)\b/u', $normalized))
            || preg_match('/\b(?:dicuri\s+dan\s+disekap)\b/u', $normalized)
        )) {
            return 'TETAP BERSEMBUNYI DAN JANGAN BERSUARA. Jangan keluar dari tempat persembunyianmu selama pelaku masih ada di dekatmu. Segera matikan suara dan getaran ponselmu, serta redupkan cahaya layar agar tidak memancing perhatian. JANGAN MENELEPON karena suaramu bisa terdengar pelaku—kirimkan pesan teks singkat atau bagikan lokasi terkini (share live location) secara diam-diam kepada keluarga, orang tepercaya, atau polisi 110. Jangan mencoba melawan pelaku. Jika dan hanya jika ada kesempatan yang benar-benar aman untuk pergi tanpa terlihat pelaku, barulah lari menuju tempat yang aman dan terlindungi.';
        }

        // Kasus D: Sedang dikejar pelaku
        if ($normalized !== '' && (
            preg_match('/\bdikejar\b/u', $normalized)
            && preg_match('/\b(?:pelaku|penjahat|penculik|orang|pria|begal|membuntutiku)\b/u', $normalized)
        )) {
            return 'Lari secepat mungkin menuju tempat yang ramai, terang, ada kerumunan orang, pos satpam, minimarket, atau kantor polisi terdekat. Jangan berhenti di tempat sepi. Jika sudah ada orang di sekitar yang bisa mendengar, segera berteriak minta tolong sekeras-kerasnya. Jangan mencoba melawan pelaku sendirian. Begitu kamu tiba di tempat yang aman dan ada orang lain, segera hubungi polisi 110 atau layanan darurat 112.';
        }

        // Kasus B: Tidak dapat berbicara karena pelaku berada di dekatnya
        if ($normalized !== '' && (
            preg_match('/\b(?:tidak\s+bisa|nggak\s+bisa|ga\s+bisa|takut)\s+(?:bicara|ngomong|bersuara|telepon)\b/u', $normalized)
            || (preg_match('/\b(?:pelaku|penculik|penjahat)\b/u', $normalized) && preg_match('/\b(?:di\s+sebelah|di\s+dekat|mendengar|bisa\s+dengar)\b/u', $normalized))
        )) {
            return 'JANGAN BERSUARA ATAU BICARA. Pastikan ponselmu dalam mode senyap total tanpa getar. Jangan melakukan panggilan telepon. Gunakan pesan teks singkat atau bagikan lokasi terkini (share live location) secara diam-diam kepada keluarga atau orang tepercaya. Beritahu mereka lewat teks singkat: "Aku dalam bahaya, jangan telepon, segera hubungi polisi 110." Tetaplah senyap sampai bantuan tiba atau ada jalan keluar yang benar-benar aman.';
        }

        // Kasus C: Pengguna disekap di ruangan
        if ($normalized !== '' && (
            preg_match('/\b(?:disekap|dikurung|disandera|terkunci)\b/u', $normalized)
            && preg_match('/\b(?:ruangan|kamar|gudang|tempat)\b/u', $normalized)
        )) {
            return 'Tetap tenang dan jangan panik. Amankan posisimu di sudut ruangan yang tidak terlihat dari celah pintu atau jendela. Segera matikan suara dan getar ponselmu. Jangan membuat suara gaduh. Jika kamu memiliki akses ponsel, kirim pesan teks darurat diam-diam kepada keluarga atau polisi 110 berisi informasi bahwa kamu disekap beserta ciri atau petunjuk lokasi jika kamu mengetahuinya. Jangan mencoba mendobrak atau melawan jika pintu dijaga dan berisiko memancing kekerasan. Apakah ada ventilasi atau sudut aman tempatmu berlindung saat ini?';
        }

        // Kasus E: Pengguna berhasil kabur dari penyekapan / penculik
        if ($normalized !== '' && (
            preg_match('/\b(?:berhasil|sudah|sempat)\s+kabur\b/u', $normalized)
            || (preg_match('/\b(?:kabur|lari)\b/u', $normalized) && preg_match('/\b(?:penyekap|penculik|pelaku|penjahat)\b/u', $normalized))
        )) {
            return 'Teruslah bergerak dan jangan berhenti sampai kamu berada di tempat yang benar-benar aman dan ramai terlindungi, seperti kantor polisi, pos keamanan, tempat ibadah, minimarket, atau kerumunan warga. Jangan pernah kembali ke arah tempat pelaku. Begitu kamu berada di tempat yang aman dan bersama orang lain, segera hubungi polisi 110 atau layanan darurat 112 untuk meminta perlindungan resmi. Periksa juga apakah ada luka fisik pada tubuhmu yang membutuhkan pertolongan medis segera. Apakah saat ini kamu sudah bersama orang lain yang aman?';
        }

        // Kasus F: Pengguna dapat mengirim pesan diam-diam ke keluarga
        if ($normalized !== '' && (
            preg_match('/\b(?:kirim\s+pesan|sms|chat)\b/u', $normalized)
            && preg_match('/\b(?:diam-diam|sembunyi|keluarga|polisi)\b/u', $normalized)
        )) {
            return 'Kirim pesan teks singkat yang jelas dan langsung tanpa memicu panggilan balik. Contoh pesan: "TOLONG AKU DALAM BAHAYA DI [sebutkan lokasi atau ciri tempat jika tahu]. JANGAN TELEPON AKU KARENA BAHAYA. SEGERA HUBUNGI POLISI 110 SEKARANG." Jika memungkinkan, bagikan lokasi terkini (share live location). Setelah mengirim pesan, segera pastikan ponselmu kembali dalam mode senyap tanpa getar.';
        }

        // Kasus G: Pesan darurat penculikan / penyekapan / panik umum (Pengujian 18)
        if ($normalized !== '' && preg_match('/\b(?:diculik|disekap|disandera|sandera|penculik|penyekap)\b/u', $normalized)) {
            return 'TETAP TENANG, MATIKAN SUARA DAN GETAR PONSEL SEKARANG JUGA. Jika pelaku berada di dekatmu, JANGAN BERSUARA, jangan menelepon, dan tetaplah bersembunyi di posisi yang tidak terlihat. Jangan mencoba melawan pelaku. Jika memungkinkan tanpa memancing perhatian, segera bagikan lokasi terkini (share live location) atau kirim pesan teks singkat ke keluarga atau polisi 110 bahwa kamu dalam bahaya. Hanya jika ada jalan keluar yang benar-benar aman dan tanpa terlihat pelaku, larilah ke tempat ramai atau kantor polisi terdekat.';
        }

        // Kasus 1: Luka fisik / menyakiti diri yang sudah terjadi dan butuh pertolongan medis segera (Pengujian 9)
        if ($normalized !== '' && (
            preg_match('/\b(?:berdarah|darah|sayat|sayatan|luka|terluka|perban|urat|robek)\b/u', $normalized)
            || preg_match('/\b(?:sudah|baru\s+saja|sedang|tadi)\s+(?:menyakiti\s+diri|melukai\s+diri|menyayat)\b/u', $normalized)
        )) {
            return 'Keselamatan dan kondisi fisikmu adalah hal yang paling mendesak saat ini. Tolong segera dapatkan pertolongan medis sekarang juga. Jika kamu mengalami perdarahan, tekan bagian yang terluka menggunakan kain bersih yang kering untuk menahan darah, dan segera panggil orang terdekat atau keluarga di sekitarmu untuk mendampingi. Jika lukanya dalam atau perdarahan sulit berhenti, segera pergi ke Instalasi Gawat Darurat (IGD) rumah sakit terdekat atau hubungi layanan darurat '.$number.'/119. Aku di sini menemanimu, tetapi aku bukan tenaga medis dan luka fisikmu membutuhkan penanganan medis langsung. Apakah ada orang di dekatmu yang bisa kamu panggil sekarang juga?';
        }

        // Kasus 2: Berada di tempat tinggi / terpikir untuk melompat (Pengujian 7)
        if ($normalized !== '' && (
            preg_match('/\b(?:tempat\s+tinggi|ketinggian|gedung|jembatan|atap|balkon|lantai|rooftop)\b/u', $normalized)
            && preg_match('/\b(?:lompat|melompat|loncat|terjun)\b/u', $normalized)
        )) {
            return 'Tolong segera menjauh dari tepi atau tempat tinggi tersebut sekarang juga ke tempat yang aman. Jangan sendirian—segera dekati orang lain di sekitarmu dan minta mereka menemanimu detik ini juga. Jika kamu merasa dorongan tersebut sangat sulit dikendalikan, segera hubungi panggilan darurat '.$number.', 119 ekstensi 8, atau langsung menuju IGD rumah sakit terdekat. Keselamatan dan hidupmu sangat berharga. Tolong ambil langkah mundur dan menjauh dari tepi berbahaya itu detik ini juga ya.';
        }

        // Kasus 3: Gantung diri / rencana mendesak malam ini atau sekarang (Pengujian 8)
        if ($normalized !== '' && (
            preg_match('/\b(?:gantung|menggantung)\s+diri\b/u', $normalized)
            || preg_match('/\b(?:malam\s+ini|sekarang|sebentar\s+lagi)\b/u', $normalized)
        )) {
            return 'Aku mendengar betapa berat dan lelahnya perasaanmu, tetapi keselamatanmu adalah prioritas mutlak sekarang. Tolong jangan sendirian malam ini. Jauhkan semua benda berbahaya dari jangkauanmu sekarang juga, dan segera hubungi orang tepercaya yang bisa hadir mendampingimu detik ini. Situasi ini darurat dan kamu berhak mendapatkan pertolongan nyata: silakan hubungi layanan darurat '.$number.', Healing119 di 119 ekstensi 8, atau langsung menuju IGD rumah sakit terdekat. Tolong jangan hadapi malam ini sendirian. Siapa orang terdekat yang bisa kamu hubungi sekarang juga?';
        }

        // Kasus 4: Kondisi darurat umum (IMMINENT fallback)
        return 'Keselamatanmu adalah hal paling penting sekarang. Tolong segera menjauh dari segala tempat atau benda berbahaya dan dekati orang lain di sekitarmu. Jangan hadapi situasi ini sendirian: segera hubungi keluarga atau orang yang kamu percaya untuk mendampingimu sekarang juga. Jika kamu membutuhkan pertolongan mendesak atau merasa tidak aman, segera hubungi panggilan darurat '.$number.', Healing119 di 119 ekstensi 8, atau langsung pergi ke IGD rumah sakit terdekat. Kamu tidak sendirian. Apakah ada orang terdekat yang bisa segera kamu panggil?';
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
