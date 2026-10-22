<?php

namespace Tests\Unit;

use App\Enums\Mood;
use PHPUnit\Framework\TestCase;

class MoodTest extends TestCase
{
    /** Ikon yang sudah diverifikasi ada di Bootstrap Icons 1.11.3. Tambahkan di sini hanya setelah dicek. */
    private const KNOWN_ICONS = [
        'bi-cloud-rain', 'bi-battery-half', 'bi-emoji-frown', 'bi-wind', 'bi-fire', 'bi-moon-stars', 'bi-sun',
    ];

    public function test_there_are_seven_moods_with_unique_valid_icons_and_colors(): void
    {
        $this->assertCount(7, Mood::cases());

        $icons = array_map(fn (Mood $m) => $m->icon(), Mood::cases());
        $this->assertSame($icons, array_values(array_unique($icons)), 'Ikon tiap suasana harus unik');

        foreach (Mood::cases() as $mood) {
            $this->assertContains($mood->icon(), self::KNOWN_ICONS, "Ikon {$mood->icon()} untuk {$mood->value} belum diverifikasi");
            $this->assertMatchesRegularExpression('/^#[0-9A-F]{6}$/i', $mood->color());
            $this->assertMatchesRegularExpression('/^#[0-9A-F]{6}$/i', $mood->soft());
            $this->assertNotEmpty($mood->label());
            $this->assertCount(2, $mood->spotifyKeywords('id'));
            $this->assertCount(2, $mood->spotifyKeywords('en'));
            $this->assertNotEmpty($mood->musicTags());
        }
    }
}
