<?php

namespace App\Console\Commands;

use App\Enums\Mood;
use App\Exceptions\MusicServiceException;
use App\Services\JamendoService;
use Illuminate\Console\Command;

class CekMusikCommand extends Command
{
    protected $signature = 'ruangrasa:cek-musik';

    protected $description = 'Menguji koneksi ke Jamendo API (mencari beberapa lagu untuk suasana tenang).';

    public function handle(JamendoService $jamendo): int
    {
        if (! $jamendo->isConfigured()) {
            $this->error('JAMENDO_CLIENT_ID belum diisi di file .env.');

            return self::FAILURE;
        }

        $this->line('Mencari lagu uji...');

        try {
            $tracks = $jamendo->searchByMood(Mood::Tenang, [], false, 3);
        } catch (MusicServiceException $e) {
            $this->error('Gagal ['.$e->reason.']: '.$e->getMessage());

            return self::FAILURE;
        }

        $this->info('Berhasil. Jumlah lagu diterima: '.count($tracks));
        foreach ($tracks as $track) {
            $this->line(' - '.$track['name'].' / '.$track['artist']);
        }

        return self::SUCCESS;
    }
}
