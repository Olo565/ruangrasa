<?php

namespace App\Console\Commands;

use App\Exceptions\AiServiceException;
use App\Services\GeminiService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CekAiCommand extends Command
{
    protected $signature = 'ruangrasa:cek-ai';

    protected $description = 'Menguji koneksi ke Google Gemini API (satu pesan uji, tanpa data pengguna).';

    public function handle(GeminiService $gemini): int
    {
        if (! $gemini->isConfigured()) {
            $this->error('GEMINI_API_KEY belum diisi di file .env.');

            return self::FAILURE;
        }

        $this->line('Model   : '.$gemini->model());
        $this->line('Mengirim pesan uji...');

        try {
            $text = $gemini->reply([], 'Balas dengan satu kalimat pendek saja: Koneksi RuangRasa berhasil.');
        } catch (AiServiceException $e) {
            $this->error('Gagal ['.$e->reason.']: '.$e->getMessage());

            return self::FAILURE;
        }

        $this->info('Berhasil. Balasan model: '.Str::limit($text, 150));

        return self::SUCCESS;
    }
}
