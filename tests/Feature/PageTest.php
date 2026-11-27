<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PageTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_pages_are_available_to_guests(): void
    {
        $this->get('/')->assertOk()->assertSee('Dengarkan dirimu, satu hari demi satu hari.');
        $this->get('/bantuan')->assertOk()->assertSee('112')->assertSee('119');
        $this->get('/privasi')->assertOk()->assertSee('Kebijakan Privasi');
        $this->get('/masuk')->assertOk();
        $this->get('/daftar')
            ->assertOk()
            ->assertSee('css/app.css?v='.md5_file(public_path('css/app.css')), false);
    }

    public function test_help_page_preserves_existing_faq_and_explains_music_limits(): void
    {
        $response = $this->get('/bantuan')->assertOk();

        foreach ([
            '112',
            '119',
            'Laporkan masalah atau sampaikan pengaduan',
            'Bagaimana cara memakai Teman Curhat?',
            'Apakah Teman Curhat itu psikolog?',
            'Kenapa Teman Curhat tidak membalas?',
            'Apa bedanya check-in dan jurnal?',
            'Bagaimana musiknya dipilih?',
            'Bagaimana cara menghapus akun, dan apa yang terjadi setelahnya?',
            'Saya lupa password.',
            'Apakah saya harus memiliki Spotify Premium untuk mendengarkan musik?',
            'Mengapa beberapa lagu hanya dapat diputar sebagai preview?',
            'Apakah saya harus menghubungkan akun Spotify?',
            'Apakah musik di RuangRasa berasal dari Spotify, Jamendo, dan YouTube?',
            'Mengapa beberapa lagu tidak tersedia?',
            'pemutaran penuh untuk akun Free tidak dijamin',
            'YouTube belum menjadi sumber atau pemutar terintegrasi',
            'Hapus satu catatan lewat menu Riwayat',
            'Verifikasi dengan Google',
            'kembali ke halaman awal',
            'pesan kesalahan muncul di Pengaturan',
        ] as $text) {
            $response->assertSee($text);
        }
    }

    public function test_privacy_page_describes_music_data_and_token_handling(): void
    {
        $response = $this->get('/privasi')->assertOk();

        foreach ([
            'layanan dari luar',
            'alamat email dan isi email',
            'Google Gemini atau Groq',
            'pesan dapat diteruskan ke layanan cadangan',
            'preferensi genre atau instrumental',
            'Setiap lagu memiliki lisensi sendiri',
            'Kamu bisa mencari lagu tanpa menghubungkan akun Spotify',
            'Spotify juga meminta izin terkait email dan informasi dasar akun',
            'RuangRasa tidak mengambil atau menyimpan email maupun informasi profil Spotify',
            'dua kode sementara dari Spotify',
            'Kode tersebut dienkripsi menggunakan kunci rahasia aplikasi',
            'tidak mencabut izin RuangRasa dari akun Spotify-mu',
            'bukan pemutar',
        ] as $text) {
            $response->assertSee($text);
        }

        foreach (['user-read-email', 'APP_KEY', 'OAuth scope', 'Web Playback SDK', 'Spotify Embed'] as $term) {
            $response->assertDontSee($term);
        }
    }

    public function test_landing_page_has_no_fake_statistics(): void
    {
        $this->get('/')->assertDontSee('pengguna aktif')->assertDontSee('testimoni');
    }

    public function test_logged_in_user_is_redirected_away_from_login(): void
    {
        $this->actingAs(User::factory()->create())->get('/masuk')->assertRedirect('/dashboard');
    }

    public function test_dashboard_renders_for_new_user(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/dashboard')
            ->assertOk()
            ->assertSee('Check-in cepat')
            ->assertSee('Belum ada catatan dalam 7 hari terakhir');
    }

    public function test_unknown_page_returns_custom_404(): void
    {
        $this->get('/halaman-yang-tidak-ada')->assertNotFound();
    }

    public function test_security_headers_are_set(): void
    {
        $this->get('/')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY');
    }
}
