<?php

namespace Tests\Unit;

use App\Support\CrisisDetector;
use PHPUnit\Framework\TestCase;

class CrisisDetectorTest extends TestCase
{
    public function test_detects_common_crisis_phrases(): void
    {
        $messages = [
            'Aku ingin bunuh diri',
            'rasanya mau mati aja',
            'Aku pengen mati',
            'aku mau mengakhiri hidup',
            'Aku tidak ingin hidup lagi',
            'lebih baik aku mati',
            'aku mau menyakiti diri sendiri',
            'I want to die',
            'thinking about self-harm',
            "Aku  ingin\nmati",
        ];

        foreach ($messages as $message) {
            $this->assertTrue(CrisisDetector::detect($message), "Seharusnya terdeteksi: {$message}");
        }
    }

    public function test_does_not_flag_ordinary_messages(): void
    {
        $messages = [
            'Hari ini aku capek banget di kantor',
            'Tolong matikan lampu, aku mau tidur',
            'Aku mau matikan alarm dulu',
            'Ceritanya bikin hati tersayat tapi aku baik-baik saja',
            'Aku sedih karena kucingku mati kemarin',
            '',
        ];

        foreach ($messages as $message) {
            $this->assertFalse(CrisisDetector::detect($message), "Seharusnya tidak terdeteksi: {$message}");
        }
    }
}
