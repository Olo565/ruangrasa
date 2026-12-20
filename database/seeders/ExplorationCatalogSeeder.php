<?php

namespace Database\Seeders;

use App\Services\ExplorationService;
use Illuminate\Database\Seeder;

class ExplorationCatalogSeeder extends Seeder
{
    public function run(): void
    {
        app(ExplorationService::class)->syncCatalog();
    }
}
