<?php

namespace Tests\Feature;

use App\Models\MusicPreference;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class MusicTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->actingAs($this->user);
    }

    private function configured(): void
    {
        config(['services.jamendo.client_id' => 'client-test']);
    }

    private function track(array $override = []): array
    {
        return array_merge([
            'id' => '1001',
            'name' => 'Lagu Uji Satu',
            'artist_name' => 'Artis Uji',
            'album_name' => 'Album Uji',
            'duration' => 185,
            'image' => 'https://usercontent.jamendo.com/?type=album&id=1',
            'audio' => 'https://prod-1.storage.jamendo.com/?trackid=1001&format=mp31',
            'shareurl' => 'https://www.jamendo.com/track/1001',
            'license_ccurl' => 'http://creativecommons.org/licenses/by/3.0/',
        ], $override);
    }

    private function fakeJamendo(array $results): void
    {
        Http::fake([
            'api.jamendo.com/*' => Http::response([
                'headers' => ['status' => 'success', 'code' => 0, 'error_message' => '', 'warnings' => '', 'results_count' => count($results)],
                'results' => $results,
            ], 200),
        ]);
    }

    public function test_page_shows_status_when_music_api_is_not_configured(): void
    {
        config(['services.jamendo.client_id' => '']);
        Http::fake();

        $this->get('/musik?sumber=jamendo&mood=tenang')->assertOk()->assertSee('Layanan musik belum dikonfigurasi')->assertDontSee('Lagu Uji');

        Http::assertNothingSent();
    }

    public function test_tracks_come_only_from_the_api_response(): void
    {
        $this->configured();
        $this->fakeJamendo([$this->track()]);

        $this->get('/musik?sumber=jamendo&mood=sedih')
            ->assertOk()
            ->assertSee('Lagu Uji Satu')
            ->assertSee('Artis Uji')
            ->assertSee('https://www.jamendo.com/track/1001', false)
            ->assertSee('Lisensi Creative Commons')
            ->assertSee('prod-1.storage.jamendo.com', false);

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.jamendo.com/v3.0/tracks/')
            && str_contains($request->url(), 'client_id=client-test')
            && str_contains($request->url(), 'fuzzytags='));
    }

    public function test_incomplete_or_unsafe_tracks_are_dropped(): void
    {
        $this->configured();
        $this->fakeJamendo([
            $this->track(),
            $this->track(['id' => '2', 'name' => 'Tanpa Audio', 'audio' => '']),
            $this->track(['id' => '3', 'name' => 'Audio Berbahaya', 'audio' => 'javascript:alert(1)']),
            $this->track(['id' => '4', 'name' => 'Tautan Http', 'shareurl' => 'http://www.jamendo.com/track/4']),
            $this->track(['id' => '5', 'name' => '', 'audio' => 'https://prod-1.storage.jamendo.com/?trackid=5']),
        ]);

        $this->get('/musik?sumber=jamendo&mood=lelah')->assertOk()
            ->assertSee('Lagu Uji Satu')
            ->assertDontSee('Tanpa Audio')
            ->assertDontSee('Audio Berbahaya')
            ->assertDontSee('Tautan Http');
    }

    public function test_empty_result_is_reported_without_fake_data(): void
    {
        $this->configured();
        $this->fakeJamendo([]);

        $this->get('/musik?sumber=jamendo&mood=marah')->assertOk()->assertSee('Setiap perjalanan punya iramanya sendiri');
    }

    public function test_api_failures_are_reported_to_the_user(): void
    {
        $this->configured();

        $cases = [
            'http 500' => [fn () => Http::response('error', 500), 'kode 500'],
            'bukan json' => [fn () => Http::response('<html>bukan json</html>', 200), 'tidak valid'],
            'tanpa headers' => [fn () => Http::response(['results' => []], 200), 'tidak valid'],
            'tanpa results' => [fn () => Http::response(['headers' => ['status' => 'success', 'code' => 0]], 200), 'tidak valid'],
            'status gagal' => [fn () => Http::response(['headers' => ['status' => 'failed', 'code' => 5, 'error_message' => 'x'], 'results' => []], 200), 'menolak permintaan'],
        ];

        $current = null;
        Http::fake(function () use (&$current) {
            return $current;
        });

        foreach ($cases as $name => [$make, $expected]) {
            $current = $make();
            Cache::flush();

            $this->get('/musik?sumber=jamendo&mood=cemas')->assertOk()->assertSee('Lagu belum bisa dimuat')->assertSee($expected);
        }
    }

    public function test_connection_failure_is_reported(): void
    {
        $this->configured();
        Http::fake(function () {
            throw new ConnectionException('putus');
        });

        $this->get('/musik?sumber=jamendo&mood=cemas')->assertOk()->assertSee('Tidak dapat terhubung ke layanan musik');
    }

    public function test_invalid_mood_is_rejected(): void
    {
        $this->configured();
        Http::fake();

        $this->get('/musik?mood=galau')->assertSessionHasErrors('mood');

        Http::assertNothingSent();
    }

    public function test_results_are_cached_briefly_to_respect_api_limits(): void
    {
        $this->configured();
        $this->fakeJamendo([$this->track()]);

        $this->get('/musik?sumber=jamendo&mood=tenang')->assertOk();
        $this->get('/musik?sumber=jamendo&mood=tenang')->assertOk()->assertSee('Lagu Uji Satu');

        Http::assertSentCount(1);
    }

    public function test_preferences_are_saved_validated_and_used(): void
    {
        $this->configured();
        $this->fakeJamendo([$this->track()]);

        $this->put('/musik/preferensi', ['genres' => ['jazz', 'dubstep']])->assertSessionHasErrors('genres.1');

        $this->put('/musik/preferensi', ['genres' => ['jazz'], 'instrumental_only' => '1'])->assertRedirect();

        $preference = MusicPreference::where('user_id', $this->user->id)->first();
        $this->assertSame(['jazz'], $preference->genres);
        $this->assertTrue($preference->instrumental_only);

        $this->get('/musik?sumber=jamendo&mood=tenang')->assertOk();

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'vocalinstrumental=instrumental')
            && str_contains($request->url(), 'jazz'));
    }

    public function test_jamendo_becomes_default_when_only_jamendo_is_configured(): void
    {
        config(['services.spotify.client_id' => '', 'services.spotify.client_secret' => '']);
        $this->configured();
        $this->fakeJamendo([$this->track()]);

        $this->get('/musik?mood=tenang')
            ->assertOk()
            ->assertSee('Lagu Uji Satu');

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'api.jamendo.com/v3.0/tracks/'));
    }

    public function test_jamendo_track_endpoint_returns_fresh_audio_url(): void
    {
        $this->configured();
        $this->fakeJamendo([$this->track(['id' => '2034080', 'audio' => 'https://prod-1.storage.jamendo.com/?trackid=2034080&format=mp31&from=fresh-token'])]);

        $this->getJson('/musik/jamendo/track/2034080')
            ->assertOk()
            ->assertHeader('Cache-Control', 'no-store, private')
            ->assertJsonPath('track.id', '2034080')
            ->assertJsonPath('track.audio', 'https://prod-1.storage.jamendo.com/?trackid=2034080&format=mp31&from=fresh-token');
    }

    public function test_jamendo_track_endpoint_handles_missing_track(): void
    {
        $this->configured();
        $this->fakeJamendo([]);

        $this->getJson('/musik/jamendo/track/9999999')
            ->assertStatus(404)
            ->assertJsonStructure(['error']);
    }

    public function test_jamendo_search_falls_back_when_boosted_query_returns_empty(): void
    {
        $this->configured();
        $calls = 0;
        Http::fake(function (Request $request) use (&$calls) {
            $calls++;
            $results = $calls === 1 ? [] : [$this->track()];

            return Http::response([
                'headers' => ['status' => 'success', 'code' => 0, 'error_message' => '', 'warnings' => '', 'results_count' => count($results)],
                'results' => $results,
            ], 200);
        });

        $this->get('/musik?sumber=jamendo&mood=tenang')
            ->assertOk()
            ->assertSee('Lagu Uji Satu');

        $this->assertSame(2, $calls);
    }
}
