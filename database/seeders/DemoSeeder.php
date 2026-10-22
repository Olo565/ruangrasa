<?php

namespace Database\Seeders;

use App\Enums\Mood;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DemoSeeder extends Seeder
{
    /**
     * Data contoh UNTUK PENGEMBANGAN LOKAL saja. Password dibuat acak setiap kali dijalankan
     * dan hanya ditampilkan sekali di layar; tidak ada password tetap.
     */
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            $this->command?->error('DemoSeeder hanya boleh dijalankan saat APP_ENV=local.');

            return;
        }

        $password = Str::password(16, symbols: false);

        $user = User::updateOrCreate(
            ['email' => 'demo@ruangrasa.test'],
            ['name' => 'Pengguna Demo', 'password' => $password],
        );
        $user->setting();

        $user->moodEntries()->delete();
        $user->journalEntries()->delete();

        $moods = Mood::cases();
        for ($i = 20; $i >= 0; $i--) {
            $user->moodEntries()->create([
                'mood' => $moods[array_rand($moods)]->value,
                'intensity' => random_int(1, 5),
                'note' => null,
                'entry_date' => now()->subDays($i)->toDateString(),
            ]);
        }

        $user->journalEntries()->create([
            'title' => 'Contoh jurnal (data demo)',
            'body' => 'Ini hanya contoh isi jurnal untuk data demo. Hapus kapan saja dari menu Riwayat.',
            'mood' => Mood::Tenang->value,
            'entry_date' => now()->subDays(2)->toDateString(),
        ]);

        $this->command?->info('Akun demo: demo@ruangrasa.test');
        $this->command?->warn('Password acak (hanya tampil sekali): '.$password);
    }
}
