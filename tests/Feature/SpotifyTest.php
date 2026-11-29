<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SpotifyTest extends TestCase
{
    use RefreshDatabase;

    private const TRACK_ID = '4uLU6hMCjMI75M1A2tKUQC';

    protected function setUp(): void
    {
        parent::setUp();

        $this->actingAs(User::factory()->create());
    }

    private function configured(): void
    {
        config(['services.spotify.client_id' => 'spotify-id', 'services.spotify.client_secret' => 'spotify-secret']);
    }

    private function track(array $override = []): array
    {
        return array_merge([
            'id' => self::TRACK_ID,
            'name' => 'Lagu Spotify Uji',
            'explicit' => false,
            'duration_ms' => 201000,
            'artists' => [['name' => 'Artis Satu'], ['name' => 'Artis Dua']],
            'album' => [
                'name' => 'Album Spotify Uji',
                'images' => [
                    ['url' => 'https://i.scdn.co/image/besar', 'width' => 640],
                    ['url' => 'https://i.scdn.co/image/sedang', 'width' => 300],
                ],
            ],
            'external_urls' => ['spotify' => 'https://open.spotify.com/track/'.self::TRACK_ID],
        ], $override);
    }

    private function fakeSpotify(array $items): void
    {
        Http::fake([
            'accounts.spotify.com/*' => Http::response(['access_token' => 'token-uji', 'token_type' => 'Bearer', 'expires_in' => 3600], 200),
            'api.spotify.com/*' => Http::response(['tracks' => ['items' => $items]], 200),
        ]);
    }

    private function searchRequests()
    {
        return Http::recorded(fn (Request $request) => str_contains($request->url(), 'api.spotify.com/v1/search'));
    }

    public function test_spotify_shows_status_when_not_configured(): void
    {
        config(['services.spotify.client_id' => '', 'services.spotify.client_secret' => '']);
        Http::fake();

        $this->get('/musik?sumber=spotify&mood=sedih')
            ->assertOk()
            ->assertSee('Spotify belum dikonfigurasi')
            ->assertDontSee('Lagu Spotify Uji');

        Http::assertNothingSent();
    }

    public function test_tracks_come_only_from_the_api_and_embed_loads_on_demand(): void
    {
        $this->configured();
        $this->fakeSpotify([$this->track(['explicit' => true])]);

        $this->get('/musik?sumber=spotify&mood=sedih&bahasa=id')
            ->assertOk()
            ->assertSee('Lagu Spotify Uji')
            ->assertSee('Artis Satu, Artis Dua')
            ->assertSee('data-spotify-id="'.self::TRACK_ID.'"', false)
            ->assertSee('https://open.spotify.com/track/'.self::TRACK_ID, false)
            ->assertSee('id="spotify-open-player"', false)
            ->assertSee('Buka Spotify')
            ->assertSee('id="music-player-previous"', false)
            ->assertSee('id="music-player-next"', false)
            ->assertDontSee('<iframe', false);

        // 1 token + 2 pencarian (dua kata kunci)
        $this->assertCount(2, $this->searchRequests());

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'accounts.spotify.com')
            && $request->hasHeader('Authorization', 'Basic '.base64_encode('spotify-id:spotify-secret'))
            && data_get($request->data(), 'grant_type') === 'client_credentials');

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.spotify.com/v1/search')
            && $request->hasHeader('Authorization', 'Bearer token-uji')
            && str_contains($request->url(), 'market=ID')
            && str_contains($request->url(), 'type=track')
            && str_contains($request->url(), 'limit=10'));
    }

    public function test_language_changes_the_keywords_used(): void
    {
        $this->configured();
        $this->fakeSpotify([$this->track()]);

        $this->get('/musik?sumber=spotify&mood=sedih&bahasa=id')->assertOk();
        $this->get('/musik?sumber=spotify&mood=sedih&bahasa=en')->assertOk();

        $urls = $this->searchRequests()->map(fn ($pair) => urldecode($pair[0]->url()))->all();
        $this->assertTrue(collect($urls)->contains(fn ($u) => str_contains($u, 'q=sedih')));
        $this->assertTrue(collect($urls)->contains(fn ($u) => str_contains($u, 'q=sad')));
    }

    public function test_access_token_is_reused_between_searches(): void
    {
        $this->configured();
        $this->fakeSpotify([$this->track()]);

        $this->get('/musik?sumber=spotify&mood=sedih')->assertOk();
        $this->get('/musik?sumber=spotify&mood=lelah')->assertOk();

        $tokenCalls = Http::recorded(fn (Request $request) => str_contains($request->url(), 'accounts.spotify.com'));
        $this->assertCount(1, $tokenCalls);
    }

    public function test_free_text_search_is_sent_to_spotify_with_the_max_limit(): void
    {
        $this->configured();
        $this->fakeSpotify([$this->track()]);

        $this->get('/musik?sumber=spotify&q=Tulus')->assertOk()->assertSee('Hasil Spotify untuk')->assertSee('Lagu Spotify Uji');

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.spotify.com/v1/search')
            && str_contains($request->url(), 'q=Tulus')
            && str_contains($request->url(), 'limit=10'));
    }

    public function test_invalid_or_unplayable_tracks_are_dropped(): void
    {
        $this->configured();
        $this->fakeSpotify([
            $this->track(),
            $this->track(['id' => 'pendek', 'name' => 'ID Rusak']),
            $this->track(['id' => '5uLU6hMCjMI75M1A2tKUQC', 'name' => 'Tidak Bisa Diputar', 'is_playable' => false]),
            $this->track(['id' => '6uLU6hMCjMI75M1A2tKUQC', 'name' => 'Tanpa Artis', 'artists' => []]),
            null,
            'bukan-array',
        ]);

        $this->get('/musik?sumber=spotify&q=uji')->assertOk()
            ->assertSee('Lagu Spotify Uji')
            ->assertDontSee('ID Rusak')
            ->assertDontSee('Tidak Bisa Diputar')
            ->assertDontSee('Tanpa Artis');
    }

    public function test_empty_result_is_reported_without_fake_data(): void
    {
        $this->configured();
        $this->fakeSpotify([]);

        $this->get('/musik?sumber=spotify&q=zzzz')->assertOk()->assertSee('Setiap perjalanan punya iramanya sendiri');
    }

    public function test_api_failures_are_reported_to_the_user(): void
    {
        $this->configured();

        $cases = [
            'token ditolak' => [Http::response(['error' => 'invalid_client'], 400), null, 'Client ID/Secret'],
            'akses 403' => [null, Http::response(['error' => ['status' => 403]], 403), 'Spotify Premium'],
            'kuota 429' => [null, Http::response(['error' => ['status' => 429, 'reason' => 'QUOTA_EXCEEDED']], 429), 'Batas penggunaan'],
            'server 500' => [null, Http::response('error', 500), 'kode 500'],
            'bukan json' => [null, Http::response('<html>bukan json</html>', 200), 'tidak valid'],
            'tanpa tracks' => [null, Http::response(['hasil' => []], 200), 'tidak valid'],
        ];

        $token = null;
        $search = null;
        Http::fake(function (Request $request) use (&$token, &$search) {
            return str_contains($request->url(), 'accounts.spotify.com') ? $token : $search;
        });

        foreach ($cases as $name => [$tokenResponse, $searchResponse, $expected]) {
            Cache::flush();
            $token = $tokenResponse ?? Http::response(['access_token' => 'token-uji', 'expires_in' => 3600], 200);
            $search = $searchResponse;

            $this->get('/musik?sumber=spotify&q=uji')
                ->assertOk()
                ->assertSee('Lagu belum bisa dimuat')
                ->assertSee($expected);
        }
    }

    public function test_expired_token_is_refreshed_once(): void
    {
        $this->configured();
        $searchCalls = 0;

        Http::fake(function (Request $request) use (&$searchCalls) {
            if (str_contains($request->url(), 'accounts.spotify.com')) {
                return Http::response(['access_token' => 'token-baru', 'expires_in' => 3600], 200);
            }

            $searchCalls++;

            return $searchCalls === 1
                ? Http::response(['error' => ['status' => 401]], 401)
                : Http::response(['tracks' => ['items' => [$this->track()]]], 200);
        });

        $this->get('/musik?sumber=spotify&q=uji')->assertOk()->assertSee('Lagu Spotify Uji');

        $this->assertSame(2, $searchCalls);
    }

    public function test_connection_failure_is_reported(): void
    {
        $this->configured();
        Http::fake(function () {
            throw new ConnectionException('putus');
        });

        $this->get('/musik?sumber=spotify&q=uji')->assertOk()->assertSee('Tidak dapat terhubung ke Spotify');
    }

    public function test_parameters_are_validated(): void
    {
        $this->configured();
        Http::fake();

        $this->get('/musik?sumber=apple')->assertSessionHasErrors('sumber');
        $this->get('/musik?sumber=spotify&bahasa=jp')->assertSessionHasErrors('bahasa');
        $this->get('/musik?sumber=spotify&q='.str_repeat('a', 81))->assertSessionHasErrors('q');

        Http::assertNothingSent();
    }

    public function test_spotify_is_the_default_when_both_music_services_are_configured(): void
    {
        $this->configured();
        config(['services.jamendo.client_id' => 'jamendo-id']);
        $this->fakeSpotify([]);

        $this->get('/musik?mood=tenang')
            ->assertOk()
            ->assertSee('Spotify')
            ->assertSee('Setiap perjalanan punya iramanya sendiri');

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.spotify.com/v1/search'));
    }
}
