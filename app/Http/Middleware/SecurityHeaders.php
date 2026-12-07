<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        $response->headers->set('Content-Security-Policy', implode('; ', [
            "default-src 'self'",
            "base-uri 'self'",
            "object-src 'none'",
            "frame-ancestors 'none'",
            "form-action 'self'",
            "script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://open.spotify.com https://sdk.scdn.co https://challenges.cloudflare.com",
            "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
            "font-src 'self' https://cdn.jsdelivr.net data:",
            "img-src 'self' data: https:",
            "media-src 'self' https: blob:",
            "connect-src 'self' https://*.spotify.com https://*.spotifycdn.com https://*.scdn.co wss://*.spotify.com wss://*.spotifycdn.com https://challenges.cloudflare.com",
            "frame-src 'self' https://open.spotify.com https://*.spotify.com https://sdk.scdn.co https://*.scdn.co https://challenges.cloudflare.com",
        ]));

        if (app()->environment('production')) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000');
        }

        // Halaman milik pengguna login tidak boleh tersimpan di cache peramban (mis. tombol "kembali" setelah logout).
        if ($request->user()) {
            $response->headers->set('Cache-Control', 'no-store, private');
        }

        $publicRoutes = ['home', 'help', 'privacy', 'about', 'guide.journal', 'reviews.index', 'sitemap'];
        $routeName = $request->route()?->getName();
        if (! is_string($routeName) || ! in_array($routeName, $publicRoutes, true)) {
            $response->headers->set('X-Robots-Tag', 'noindex, nofollow');
        }

        return $response;
    }
}
