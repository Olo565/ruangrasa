<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;

class SitemapController extends Controller
{
    private const PUBLIC_ROUTES = [
        'home',
        'help',
        'privacy',
        'about',
        'guide.journal',
        'reviews.index',
    ];

    public function __invoke(): Response
    {
        $urls = [];

        foreach (self::PUBLIC_ROUTES as $routeName) {
            $location = route($routeName);

            if ($routeName === 'home') {
                $location = rtrim($location, '/').'/';
            }

            $urls[] = '<url><loc>'.htmlspecialchars($location, ENT_XML1 | ENT_QUOTES, 'UTF-8').'</loc></url>';
        }

        $xml = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n"
            ."<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n"
            .implode("\n", $urls)."\n"
            ."</urlset>";

        return response($xml)
            ->header('Content-Type', 'application/xml; charset=UTF-8')
            ->header('Cache-Control', 'public, max-age=3600');
    }
}
