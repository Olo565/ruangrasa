<?php

namespace App\Http\Controllers;

use Illuminate\Http\Response;

class SitemapController extends Controller
{
    private const PUBLIC_PAGES = [
        'home' => 'pages.landing',
        'help' => 'pages.help',
        'privacy' => 'pages.privacy',
        'about' => 'pages.about',
        'guide.journal' => 'pages.journal-guide',
    ];

    public function __invoke(): Response
    {
        $sharedFiles = [
            resource_path('views/partials/head.blade.php'),
            resource_path('views/partials/footer.blade.php'),
            resource_path('views/partials/public-breadcrumbs.blade.php'),
            resource_path('views/layouts/guest.blade.php'),
        ];
        $urls = [];

        foreach (self::PUBLIC_PAGES as $routeName => $viewName) {
            $files = array_merge(
                [resource_path('views/'.str_replace('.', '/', $viewName).'.blade.php')],
                $sharedFiles,
            );
            $lastModified = max(array_map('filemtime', $files));
            $location = route($routeName);

            if ($routeName === 'home') {
                $location = rtrim($location, '/').'/';
            }

            $urls[] = [
                'location' => $location,
                'lastmod' => gmdate('Y-m-d', $lastModified),
            ];
        }

        return response()
            ->view('seo.sitemap', ['urls' => $urls])
            ->header('Content-Type', 'application/xml; charset=UTF-8');
    }
}
