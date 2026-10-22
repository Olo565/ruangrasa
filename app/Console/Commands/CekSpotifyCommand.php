<?php

namespace App\Console\Commands;

use App\Exceptions\MusicServiceException;
use App\Services\SpotifyService;
use Illuminate\Console\Command;

class CekSpotifyCommand extends Command
{
    protected $signature = 'ruangrasa:cek-spotify';

    protected $description = 'Menguji koneksi ke Spotify Web API (meminta token lalu mencari beberapa lagu).';

    public function handle(SpotifyService $spotify): int
    {
        if (! $spotify->isConfigured()) {
            $this->error('SPOTIFY_CLIENT_ID dan/atau SPOTIFY_CLIENT_SECRET belum diisi di file .env.');

            return self::FAILURE;
        }

        $this->line('Mencari lagu uji...');

        try {
            $tracks = $spotify->search('tenang', 3);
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
