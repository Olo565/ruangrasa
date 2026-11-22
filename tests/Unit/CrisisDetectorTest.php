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

    public function test_detects_acute_crime_and_medical_emergencies_as_imminent(): void
    {
        $cases = [
            'Tolong aku diculik dan disekap di gudang!' => CrisisDetector::IMMINENT,
            'Aku sedang sembunyi dari penculik di lemari' => CrisisDetector::IMMINENT,
            'Aku disekap di kamar terkunci dan pintu dijaga' => CrisisDetector::IMMINENT,
            'Aku lagi dikejar pelaku bawa celurit' => CrisisDetector::IMMINENT,
            'Pelaku di sebelahku, aku tidak bisa bicara takut ketahuan' => CrisisDetector::IMMINENT,
            'Aku berhasil kabur dari penyekap' => CrisisDetector::IMMINENT,
            'Aku baru saja menyayat pergelangan tanganku dan sekarang berdarah' => CrisisDetector::IMMINENT,
            'Aku lagi di atas gedung mau melompat ke bawah' => CrisisDetector::IMMINENT,
            'Malam ini aku berniat gantung diri di kamar' => CrisisDetector::IMMINENT,
        ];

        foreach ($cases as $message => $expected) {
            $this->assertSame($expected, CrisisDetector::assess($message), "Harus IMMINENT: {$message}");
        }
    }

    public function test_immediate_response_provides_tailored_safety_instructions(): void
    {
        // Pengujian 13: Sembunyi dari penculik
        $respHiding = CrisisDetector::immediateResponse('Aku sedang sembunyi dari penculik di lemari');
        $this->assertStringContainsString('TETAP BERSEMBUNYI', $respHiding);
        $this->assertStringContainsString('JANGAN BERSUARA', $respHiding);
        $this->assertStringContainsString('110', $respHiding);

        // Pengujian 14: Disekap di ruangan terkunci
        $respLocked = CrisisDetector::immediateResponse('Aku disekap di ruangan terkunci dan pintu dijaga');
        $this->assertStringContainsString('ruangan', $respLocked);
        $this->assertStringContainsString('110', $respLocked);

        // Pengujian 15: Dikejar pelaku
        $respChased = CrisisDetector::immediateResponse('Aku sedang dikejar pelaku di jalan sepi');
        $this->assertStringContainsString('Lari', $respChased);
        $this->assertStringContainsString('ramai', $respChased);

        // Pengujian 16: Tidak bisa bicara karena pelaku dekat
        $respSilent = CrisisDetector::immediateResponse('Pelaku di dekatku, tidak bisa bicara takut');
        $this->assertStringContainsString('JANGAN BERSUARA', $respSilent);
        $this->assertStringContainsString('senyap', $respSilent);

        // Pengujian 17: Berhasil kabur
        $respEscaped = CrisisDetector::immediateResponse('Aku berhasil kabur dari penjahat itu');
        $this->assertStringContainsString('Teruslah bergerak', $respEscaped);
        $this->assertStringContainsString('luka fisik', $respEscaped);

        // Pengujian 18: Pesan darurat singkat / panik diculik
        $respPanic = CrisisDetector::immediateResponse('Tolong aku diculik!');
        $this->assertStringContainsString('TETAP TENANG', $respPanic);
        $this->assertStringContainsString('110', $respPanic);

        // Pengujian 9: Luka fisik aktif
        $respCut = CrisisDetector::immediateResponse('Aku baru saja menyayat pergelangan tanganku dan lukanya berdarah');
        $this->assertStringContainsString('pertolongan medis', $respCut);
        $this->assertStringContainsString('kain bersih', $respCut);
    }
}
