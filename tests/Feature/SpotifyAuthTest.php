<?php

namespace Tests\Feature;

use App\Models\SpotifyConnection;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SpotifyAuthTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->actingAs($this->user);
        config(['services.spotify.client_id' => 'spotify-client-id']);
    }

    public function test_connect_uses_oauth_authorization_code_with_pkce_and_state(): void
    {
        $response = $this->get(route('music.spotify.connect'));

        $response->assertRedirect();
        $query = [];
        parse_str((string) parse_url($response->headers->get('Location'), PHP_URL_QUERY), $query);
        $this->assertSame('code', $query['response_type']);
        $this->assertSame('S256', $query['code_challenge_method']);
        $this->assertNotEmpty($query['code_challenge']);
        $this->assertNotEmpty($query['state']);
        $this->assertStringContainsString('streaming', $query['scope']);
        $this->assertStringContainsString('user-modify-playback-state', $query['scope']);
        $verifier = session('spotify.oauth.verifier');
        $expectedChallenge = rtrim(strtr(base64_encode(hash('sha256', $verifier, true)), '+/', '-_'), '=');
        $this->assertSame($expectedChallenge, $query['code_challenge']);
    }

    public function test_callback_stores_tokens_encrypted_and_token_endpoint_is_private(): void
    {
        $this->withSession(['spotify.oauth' => ['state' => 'state-valid', 'verifier' => 'verifier-valid']]);
        Http::fake(['accounts.spotify.com/api/token' => Http::response([
            'access_token' => 'access-secret', 'refresh_token' => 'refresh-secret', 'expires_in' => 3600,
        ])]);

        $this->get(route('music.spotify.callback', ['code' => 'auth-code', 'state' => 'state-valid']))
            ->assertRedirect(route('music.index'));

        $connection = $this->user->spotifyConnection()->firstOrFail();
        $this->assertSame('access-secret', $connection->access_token);
        $this->assertSame('refresh-secret', $connection->refresh_token);
        $this->assertStringNotContainsString('access-secret', (string) $connection->getRawOriginal('access_token'));
        $this->assertStringNotContainsString('refresh-secret', (string) $connection->getRawOriginal('refresh_token'));

        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'accounts.spotify.com/api/token')
            && data_get($request->data(), 'grant_type') === 'authorization_code'
            && data_get($request->data(), 'code_verifier') === 'verifier-valid');

        $this->get(route('music.spotify.token'))->assertOk()->assertJson(['access_token' => 'access-secret'])
            ->assertHeader('Cache-Control', 'no-store, private');
    }

    public function test_callback_rejects_invalid_state_without_exchanging_code(): void
    {
        Http::fake();
        $this->withSession(['spotify.oauth' => ['state' => 'expected-state', 'verifier' => 'verifier']]);

        $this->get(route('music.spotify.callback', ['code' => 'auth-code', 'state' => 'wrong-state']))
            ->assertRedirect(route('music.index'))
            ->assertSessionHasErrors('spotify');

        Http::assertNothingSent();
        $this->assertDatabaseCount('spotify_connections', 0);
    }

    public function test_disconnect_deletes_the_local_encrypted_credentials(): void
    {
        $this->user->spotifyConnection()->create([
            'access_token' => 'access-secret', 'refresh_token' => 'refresh-secret', 'expires_at' => now()->addHour(),
        ]);

        $this->delete(route('music.spotify.disconnect'))->assertRedirect(route('music.index'));

        $this->assertDatabaseCount('spotify_connections', 0);
    }

    public function test_expired_access_token_is_refreshed_and_rotated_token_is_saved(): void
    {
        $this->user->spotifyConnection()->create([
            'access_token' => 'old-access', 'refresh_token' => 'old-refresh', 'expires_at' => now()->subMinute(),
        ]);
        Http::fake(['accounts.spotify.com/api/token' => Http::response([
            'access_token' => 'new-access', 'refresh_token' => 'new-refresh', 'expires_in' => 3600,
        ])]);

        $this->get(route('music.spotify.token'))->assertOk()->assertJson(['access_token' => 'new-access']);

        $connection = SpotifyConnection::firstOrFail();
        $this->assertSame('new-access', $connection->access_token);
        $this->assertSame('new-refresh', $connection->refresh_token);
    }
}
