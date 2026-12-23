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
        $this->get('/')->assertOk()->assertSee('Ruang untuk mengenali perasaan dan menulis jurnal.');
        $this->get('/bantuan')->assertOk()->assertSee('112')->assertSee('119');
        $this->get('/tentang')->assertOk()->assertSee('Tentang RuangRasa');
        $this->get('/panduan/jurnal-emosi')->assertOk()->assertSee('Panduan Menulis Jurnal Emosi');
        $this->get('/privasi')->assertOk()->assertSee('Kebijakan Privasi');
        $this->get('/masuk')->assertOk();
        $this->get('/daftar')
            ->assertOk()
            ->assertSee('css/app.css?v='.md5_file(public_path('css/app.css')), false);
    }

    public function test_bootstrap_and_icon_font_are_served_locally(): void
    {
        $this->get('/')->assertOk()
            ->assertSee('vendor/bootstrap/css/bootstrap.min.css?v=5.3.3', false)
            ->assertSee('vendor/bootstrap-icons/font/bootstrap-icons.min.css?v=1.11.3', false)
            ->assertSee('vendor/bootstrap/js/bootstrap.bundle.min.js?v=5.3.3', false);

        $this->assertFileExists(public_path('vendor/bootstrap/css/bootstrap.min.css'));
        $this->assertFileExists(public_path('vendor/bootstrap/js/bootstrap.bundle.min.js'));
        $this->assertFileExists(public_path('vendor/bootstrap-icons/font/fonts/bootstrap-icons.woff2'));
        $this->assertStringContainsString('--bs-blue', file_get_contents(public_path('vendor/bootstrap/css/bootstrap.min.css')));
        $this->assertStringContainsString('bootstrap-icons.woff2', file_get_contents(public_path('vendor/bootstrap-icons/font/bootstrap-icons.min.css')));
    }

    public function test_render_container_keeps_the_configured_postgres_driver(): void
    {
        $dockerfile = file_get_contents(base_path('Dockerfile'));
        $entrypoint = file_get_contents(base_path('docker/render-entrypoint.sh'));

        $this->assertStringContainsString('pdo_pgsql', $dockerfile);
        $this->assertStringContainsString('ENV SESSION_DRIVER=file SESSION_ENCRYPT=true SESSION_SECURE_COOKIE=true', $dockerfile);
        $this->assertStringContainsString('export DB_CONNECTION="${DB_CONNECTION:-mysql}"', $entrypoint);
        $this->assertStringContainsString('export SESSION_DRIVER="${SESSION_DRIVER:-file}"', $entrypoint);
        $this->assertStringContainsString('export SESSION_SECURE_COOKIE="${SESSION_SECURE_COOKIE:-true}"', $entrypoint);
    }

    public function test_christmas_seasonal_experience_renders_in_guest_and_app_layouts(): void
    {
        $this->travelTo(\Carbon\CarbonImmutable::parse('2026-12-23 12:00:00', 'Asia/Jakarta'));

        foreach (['/', '/masuk', '/daftar', '/lupa-password', '/bantuan', '/panduan/jurnal-emosi'] as $path) {
            $this->get($path)
                ->assertOk()
                ->assertSee('rr-seasonal-christmas', false)
                ->assertSee('rr-seasonal-logo-christmas', false);
        }

        $user = User::factory()->create();
        foreach (['/dashboard', '/eksplorasi/games', '/jurnal/baru', '/curhat'] as $path) {
            $this->actingAs($user)->get($path)
                ->assertOk()
                ->assertSee('rr-seasonal-christmas', false)
                ->assertSee('rr-seasonal-logo-christmas', false);
        }
    }

    public function test_public_seo_pages_have_canonical_social_and_language_metadata(): void
    {
        foreach (['/', '/bantuan', '/privasi', '/tentang', '/panduan/jurnal-emosi'] as $path) {
            $this->get($path)
                ->assertOk()
                ->assertSee('<html lang="id-ID">', false)
                ->assertSee('rel="canonical"', false)
                ->assertSee('og:image', false)
                ->assertSee('summary_large_image', false)
                ->assertSee('application/ld+json', false);
        }

        $this->get('/masuk')
            ->assertOk()
            ->assertSee('noindex,nofollow', false)
            ->assertDontSee('rel="canonical"', false);
    }

    public function test_public_indexable_pages_have_unique_complete_metadata_and_valid_json_ld(): void
    {
        $paths = ['/', '/bantuan', '/privasi', '/tentang', '/panduan/jurnal-emosi', '/rating-ulasan'];
        $titles = [];
        $descriptions = [];

        foreach ($paths as $path) {
            $html = $this->get($path)->assertOk()->getContent();
            $document = new \DOMDocument();
            $this->assertTrue(@$document->loadHTML($html, LIBXML_NOERROR | LIBXML_NOWARNING));
            $xpath = new \DOMXPath($document);
            $title = trim($xpath->evaluate('string(//title)'));
            $description = trim($xpath->evaluate('string(//meta[@name="description"]/@content)'));
            $canonical = trim($xpath->evaluate('string(//link[@rel="canonical"]/@href)'));

            $this->assertNotSame('', $title, $path.' must have a title.');
            $this->assertNotSame('', $description, $path.' must have a description.');
            $this->assertGreaterThanOrEqual(60, mb_strlen($description));
            $this->assertSame($path, parse_url($canonical, PHP_URL_PATH));
            $this->assertSame(1, $xpath->query('//h1')->length, $path.' must have one primary heading.');
            $this->assertSame(0, $xpath->query('//script[contains(@src, "minigames.js")] | //script[contains(@src, "game-audio.js")]')->length);
            $this->assertSame('index,follow,max-image-preview:large', $xpath->evaluate('string(//meta[@name="robots"]/@content)'));

            foreach ($xpath->query('//script[@type="application/ld+json"]') as $script) {
                $schema = json_decode($script->textContent, true);
                $this->assertSame(JSON_ERROR_NONE, json_last_error(), $path.' has invalid JSON-LD.');
                $this->assertIsArray($schema);
            }
            $titles[] = $title;
            $descriptions[] = $description;
        }

        $this->assertCount(count($paths), array_unique($titles), 'Public page titles must be unique.');
        $this->assertCount(count($paths), array_unique($descriptions), 'Public page descriptions must be unique.');
    }

    public function test_public_pages_include_organization_schema(): void
    {
        $html = $this->get('/')->assertOk()->getContent();

        $this->assertStringContainsString('"@type":"Organization"', str_replace([' ', "\n"], '', $html));
        $this->assertStringContainsString('"@type":"WebApplication"', str_replace([' ', "\n"], '', $html));
        $this->assertStringContainsString('"@type":"FAQPage"', str_replace([' ', "\n"], '', $html));
        $this->assertStringNotContainsString('Jurnal Emosi dan Refleksi Diri | RuangRasa', $html);
        $this->get('/masuk')->assertHeader('X-Robots-Tag', 'noindex, nofollow');
    }

    public function test_sitemap_lists_only_canonical_public_pages(): void
    {
        $response = $this->get('/sitemap.xml')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/xml; charset=UTF-8')
            ->assertHeaderMissing('X-Robots-Tag');

        foreach (['/bantuan', '/privasi', '/tentang', '/panduan/jurnal-emosi', '/rating-ulasan'] as $entry) {
            $response->assertSee($entry);
        }

        $response->assertDontSee('/masuk')->assertDontSee('/dashboard');

        $document = new \DOMDocument();
        $this->assertTrue($document->loadXML($response->getContent()));
        $this->assertSame(
            6,
            $document->getElementsByTagNameNS('http://www.sitemaps.org/schemas/sitemap/0.9', 'url')->length
        );
    }

    public function test_public_page_structured_data_is_valid_json(): void
    {
        $html = $this->get('/panduan/jurnal-emosi')->assertOk()->getContent();
        preg_match_all('~<script type="application/ld\+json">(.*?)</script>~s', $html, $matches);

        $this->assertCount(2, $matches[1]);
        $pageData = json_decode($matches[1][0], true);
        $this->assertSame(JSON_ERROR_NONE, json_last_error());
        $this->assertArrayHasKey('@graph', $pageData);

        $breadcrumbData = json_decode($matches[1][1], true);
        $this->assertSame(JSON_ERROR_NONE, json_last_error());
        $this->assertSame('BreadcrumbList', $breadcrumbData['@type']);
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
            'Bagaimana cara membuat check-in perasaan?',
            'Bagaimana cara mulai menulis jurnal?',
            'Bagaimana cara membuat akun?',
            'Bagaimana cara memakai latihan napas?',
            'Apakah catatan saya dapat dihapus?',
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

    public function test_dashboard_seasonal_simulation_switches_theme_phase_and_locale(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/dashboard?seasonal_date=2026-12-15')
            ->assertOk()
            ->assertSee('rr-seasonal-christmas', false)
            ->assertSee('rr-seasonal-phase-upcoming', false)
            ->assertSee('Menyambut hari istimewa');

        $this->get('/dashboard?seasonal_date=2026-12-25')
            ->assertOk()
            ->assertSee('rr-seasonal-phase-main', false)
            ->assertSee('Selamat Natal');

        config(['app.locale' => 'en']);
        $this->get('/dashboard?seasonal_date=2026-12-25')
            ->assertOk()
            ->assertSee('Merry Christmas');

        config(['app.locale' => 'id']);
        $this->get('/dashboard?seasonal_date=2026-07-21')
            ->assertOk()
            ->assertDontSee('id="rr-seasonal-title"', false);
    }

    public function test_authenticated_language_choice_persists_across_dashboard_requests(): void
    {
        $this->actingAs(User::factory()->create())
            ->from('/dashboard')
            ->post('/pengaturan/bahasa', ['locale' => 'en'])
            ->assertRedirect('/dashboard');

        $this->get('/dashboard?seasonal_date=2026-12-25')
            ->assertOk()
            ->assertSee('<html lang="en">', false)
            ->assertSee('Merry Christmas');

        $this->post('/pengaturan/bahasa', ['locale' => 'fr'])->assertSessionHasErrors('locale');
    }

    public function test_calendar_lists_verified_annual_dates_and_marks_future_dates_pending(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/kalender?tahun=2027')
            ->assertOk()
            ->assertSee('Momen tahunan dan peringatan')
            ->assertSee('Hari Raya Waisak')
            ->assertSee('Tanggal cuti bersama')
            ->assertSee('terverifikasi')
            ->assertSee('Tanggal menunggu penetapan resmi')
            ->assertSee('Tanggal tercantum di SKB');

        $this->get('/kalender?tahun=2026')->assertOk()->assertSee('Cuti bersama ASN (Keppres)');

        $this->get('/kalender?tahun=2028')
            ->assertOk()
            ->assertSee('menunggu penetapan resmi')
            ->assertSee('Tahun Baru Imlek');

        $this->post('/pengaturan/bahasa', ['locale' => 'en']);
        $this->get('/kalender?tahun=2027')
            ->assertOk()
            ->assertSee('Annual moments and observances')
            ->assertSee('Vesak Day');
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
