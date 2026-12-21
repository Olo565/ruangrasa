<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ProfileController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        return view('profile.show', [
            'user' => $user,
            'counts' => [
                'perasaan' => $user->moodEntries()->count(),
                'jurnal' => $user->journalEntries()->count(),
                'curhat' => $user->chatSessions()->count(),
                'musik' => $user->savedMusicTracks()->count(),
            ],
        ]);
    }

    public function photo(Request $request)
    {
        $relativePath = $request->user()->profile_photo_path;
        abort_unless(is_string($relativePath), 404);

        $prefix = 'avatars/'.$request->user()->id.'/';
        abort_unless(str_starts_with($relativePath, $prefix), 404);
        $filename = substr($relativePath, strlen($prefix));
        abort_unless($filename !== '' && basename($filename) === $filename, 404);

        $path = storage_path('app/private/'.$relativePath);
        abort_unless(is_file($path), 404);

        return response()->file($path, [
            'Cache-Control' => 'private, no-store',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
