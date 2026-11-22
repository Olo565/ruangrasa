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
}
