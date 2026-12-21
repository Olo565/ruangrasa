<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\File;

class AccountDeletionService
{
    public function delete(Request $request, User $user): void
    {
        Auth::logout();
        $photoPath = $user->profile_photo_path;
        $photoPrefix = 'avatars/'.$user->id.'/';
        if (is_string($photoPath) && str_starts_with($photoPath, $photoPrefix)) {
            $filename = substr($photoPath, strlen($photoPrefix));
            if ($filename !== '' && basename($filename) === $filename) {
                $absolutePath = storage_path('app/private/'.$photoPath);
                if (is_file($absolutePath)) { File::delete($absolutePath); }
            }
        }
        $user->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();
    }
}
