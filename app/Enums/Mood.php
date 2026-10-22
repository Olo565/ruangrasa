<?php

namespace App\Enums;

enum Mood: string
{
    case Sedih = 'sedih';
    case Lelah = 'lelah';
    case Kecewa = 'kecewa';
    case Cemas = 'cemas';
    case Marah = 'marah';
    case Tenang = 'tenang';
    case Bahagia = 'bahagia';

    public function label(): string
    {
        return ucfirst($this->value);
    }

    /** Kelas Bootstrap Icons (bukan emoji). */
    public function icon(): string
    {
        return match ($this) {
            self::Sedih => 'bi-cloud-rain',
            self::Lelah => 'bi-battery-half',
            self::Kecewa => 'bi-emoji-frown',
            self::Cemas => 'bi-wind',
            self::Marah => 'bi-fire',
            self::Tenang => 'bi-moon-stars',
            self::Bahagia => 'bi-sun',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::Sedih => '#6F8FAF',
            self::Lelah => '#9A8FB5',
            self::Kecewa => '#B58B6B',
            self::Cemas => '#5E9C9A',
            self::Marah => '#C0645A',
            self::Tenang => '#82977A',
            self::Bahagia => '#D9A53A',
        };
    }

    public function soft(): string
    {
        return match ($this) {
            self::Sedih => '#E3EBF3',
            self::Lelah => '#EAE6F1',
            self::Kecewa => '#F2E7DD',
            self::Cemas => '#DDEDEC',
            self::Marah => '#F4DFDC',
            self::Tenang => '#E6ECE0',
            self::Bahagia => '#F8EBCB',
        };
    }

    public function hint(): string
    {
        return match ($this) {
            self::Sedih => 'Hati terasa berat atau ingin menangis.',
            self::Lelah => 'Tubuh atau pikiran butuh istirahat.',
            self::Kecewa => 'Ada harapan yang tidak berjalan sesuai rencana.',
            self::Cemas => 'Pikiran sulit tenang dan penuh kekhawatiran.',
            self::Marah => 'Ada yang membuat kesal atau tidak adil.',
            self::Tenang => 'Terasa cukup, damai, atau lega.',
            self::Bahagia => 'Ada hal yang membuat hati ringan.',
        };
    }

    /** Tag bahasa Inggris untuk pencarian Jamendo (disarankan oleh dokumentasi Jamendo). */
    public function musicTags(): array
    {
        return match ($this) {
            self::Sedih => ['piano', 'acoustic', 'ambient'],
            self::Lelah => ['relaxation', 'ambient', 'lounge'],
            self::Kecewa => ['acoustic', 'piano', 'songwriter'],
            self::Cemas => ['ambient', 'relaxation', 'classical'],
            self::Marah => ['ambient', 'instrumental', 'classical'],
            self::Tenang => ['ambient', 'acoustic', 'relaxation'],
            self::Bahagia => ['pop', 'acoustic', 'happy'],
        };
    }

    /** Kata kunci pencarian untuk tautan resmi YouTube / Jamendo. */
    public function searchPhrase(): string
    {
        return match ($this) {
            self::Sedih => 'musik piano lembut menemani sedih',
            self::Lelah => 'musik santai untuk istirahat',
            self::Kecewa => 'musik akustik menemani kecewa',
            self::Cemas => 'musik instrumental menenangkan pikiran',
            self::Marah => 'musik instrumental untuk meredakan emosi',
            self::Tenang => 'musik ambient tenang',
            self::Bahagia => 'musik ceria akustik',
        };
    }

    /**
     * Kata kunci pencarian Spotify (dua per bahasa). Pencarian Spotify mencocokkan kata pada judul/artis/album,
     * jadi ini perkiraan suasana, bukan klasifikasi emosi.
     *
     * @return array{0: string, 1: string}
     */
    public function spotifyKeywords(string $language): array
    {
        if ($language === 'en') {
            return match ($this) {
                self::Sedih => ['sad', 'lonely'],
                self::Lelah => ['tired', 'rest'],
                self::Kecewa => ['disappointed', 'heartbreak'],
                self::Cemas => ['calm', 'breathe'],
                self::Marah => ['patience', 'peace'],
                self::Tenang => ['peaceful', 'calm'],
                self::Bahagia => ['happy', 'joy'],
            };
        }

        return match ($this) {
            self::Sedih => ['sedih', 'rindu'],
            self::Lelah => ['lelah', 'istirahat'],
            self::Kecewa => ['kecewa', 'patah hati'],
            self::Cemas => ['tenang', 'damai'],
            self::Marah => ['sabar', 'damai'],
            self::Tenang => ['tenang', 'senja'],
            self::Bahagia => ['bahagia', 'senang'],
        };
    }

    /** Urutan baris pada grafik (dari terasa berat ke terasa ringan). */
    public static function chartOrder(): array
    {
        return [self::Sedih, self::Cemas, self::Kecewa, self::Marah, self::Lelah, self::Tenang, self::Bahagia];
    }

    public static function values(): array
    {
        return array_map(fn (self $m) => $m->value, self::cases());
    }
}
