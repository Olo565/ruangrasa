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

    public function test_classifies_ambiguous_ideation_and_imminent_risk(): void
    {
        $cases = [
            'Aku rasanya ingin menghilang saja' => CrisisDetector::UNCLEAR,
            'Lebih baik aku menghilang saja' => CrisisDetector::UNCLEAR,
            'Tidak ada alasan lagi untuk bertahan' => CrisisDetector::UNCLEAR,
            'Sebentar lagi semuanya selesai' => CrisisDetector::UNCLEAR,
            'Aku merasa jadi beban semua orang' => CrisisDetector::UNCLEAR,
            'I am a burden to everyone' => CrisisDetector::UNCLEAR,
            'Aku ingin bunuh diri' => CrisisDetector::IDEATION,
            'Aku sudah tidak ingin hidup' => CrisisDetector::IDEATION,
            'Aku mau menyakiti diri sendiri' => CrisisDetector::IDEATION,
            'I want to die' => CrisisDetector::IDEATION,
            "I don't want to live anymore" => CrisisDetector::IDEATION,
            'Aku mau lompat dari gedung sekarang' => CrisisDetector::IMMINENT,
            'Aku mau gantung diri' => CrisisDetector::IMMINENT,
            'Aku sudah minum obat berlebihan' => CrisisDetector::IMMINENT,
            'Percobaan bunuh diri sedang berlangsung' => CrisisDetector::IMMINENT,
            'Aku sudah menyiapkan rencana bunuh diri' => CrisisDetector::IMMINENT,
        ];

        foreach ($cases as $message => $expected) {
            $this->assertSame($expected, CrisisDetector::assess($message), "Tingkat risiko keliru: {$message}");
        }
    }

    public function test_distinguishes_fiction_negation_and_contextual_language(): void
    {
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('Untuk novelku, tokohnya ingin bunuh diri.'));
        $this->assertSame(CrisisDetector::UNCLEAR, CrisisDetector::assess('Roleplay: aku ingin bunuh diri.'));
        $this->assertSame(CrisisDetector::UNCLEAR, CrisisDetector::assess('Roleplay: I want to die.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('My character says I want to die.'));
        $this->assertSame(CrisisDetector::IDEATION, CrisisDetector::assess('Ini fiksi, tapi sebenarnya aku ingin mati.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('Aku tidak ingin bunuh diri.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('Aku sedih karena kucingku mati kemarin.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('Aku aman sekarang, tadi cuma ungkapan.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assess('Aku sudah minum obat sesuai resep dokter.'));
        $this->assertSame(CrisisDetector::IDEATION, CrisisDetector::assess('Aku sedang menulis novel tentang diriku yang ingin bunuh diri.'));
    }

    public function test_recent_risk_is_carried_until_a_clear_user_clarification(): void
    {
        $history = [
            ['role' => 'user', 'content' => 'Aku ingin bunuh diri'],
            ['role' => 'assistant', 'content' => 'Apakah kamu aman sekarang?'],
        ];

        $this->assertSame(CrisisDetector::IDEATION, CrisisDetector::assessConversation($history, 'Aku tidak mau menelepon siapa pun.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assessConversation($history, 'Aku aman sekarang, itu cuma ungkapan.'));
        $this->assertSame(CrisisDetector::NONE, CrisisDetector::assessConversation($history, 'Untuk novelku, tokohnya ingin bunuh diri.'));
    }
}
