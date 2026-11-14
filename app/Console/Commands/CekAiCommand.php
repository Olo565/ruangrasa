<?php

namespace App\Console\Commands;

use App\Exceptions\AiServiceException;
use App\Services\GeminiService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

class CekAiCommand extends Command
{
    protected $signature = 'ruangrasa:cek-ai';

    protected $description = 'Menguji koneksi ke layanan AI (Groq & Google Gemini API) untuk Teman Curhat.';

    public function handle(GeminiService $gemini): int
    {
        if (! $gemini->isConfigured()) {
            $this->error('Kunci API AI (GEMINI_API_KEY atau GROQ_API_KEY) belum diisi di file .env.');

            return self::FAILURE;
        }

        $this->line('Provider Utama : '.$gemini->provider());
        $this->line('Model Aktif    : '.$gemini->model());
        $this->line('Mengirim pesan uji...');

        try {
            $text = $gemini->reply([], 'Balas dengan satu kalimat pendek saja: Koneksi RuangRasa berhasil.');
        } catch (\Throwable $e) {
            $this->error('Gagal: '.$e->getMessage());

            return self::FAILURE;
        }

        $this->info('Berhasil! Balasan AI: '.Str::limit($text, 150));

        return self::SUCCESS;
    }
}
