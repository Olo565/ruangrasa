<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seeder produksi sengaja KOSONG: RuangRasa tidak membuat akun atau data bawaan.
     * Untuk data contoh lokal, jalankan secara eksplisit: php artisan db:seed --class=DemoSeeder
     */
    public function run(): void
    {
        $this->call(ExplorationCatalogSeeder::class);
    }
}
