<?php

namespace App\Services;

use App\Exceptions\AiNotConfiguredException;
use App\Exceptions\AiServiceException;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Support\EmpathyFallback;
use App\Support\CrisisDetector;
use Illuminate\Support\Str;

/**
 * Integrasi AI Multi-Provider (Google Gemini API & Groq API) untuk fitur Teman Curhat.
 * - Mendukung failover otomatis (jika satu provider kuotanya habis atau gangguan, otomatis dialihkan ke provider lain).
 * - API key hanya dibaca dari .env (config/services.php) dan dikirim lewat header, tidak pernah ke frontend/log.
 * - Hanya teks percakapan yang dikirim: tanpa nama, email, atau ID pengguna.
 */
class GeminiService
{
    public function provider(): string
    {
        return $this->configuredProviders()[0] ?? ((string) config('services.ai.provider') === 'gemini_only' ? 'gemini' : 'groq');
    }

    public function isConfigured(): bool
    {
        return $this->configuredProviders() !== [];
    }

    /** @return array<int, string> Providers in the exact order this service may contact them. */
    public function configuredProviders(): array
    {
        $hasGemini = filled(config('services.gemini.key'));
        $hasGroq = filled(config('services.groq.key'));
        $setting = (string) config('services.ai.provider', 'auto');

        if ($setting === 'gemini_only') {
            return $hasGemini ? ['gemini'] : [];
        }

        $preferred = match ($setting) {
            'groq' => 'groq',
            'gemini' => 'gemini',
            default => $hasGroq ? 'groq' : 'gemini',
        };
        $providers = [];
        if (($preferred === 'groq' && $hasGroq) || ($preferred === 'gemini' && $hasGemini)) {
            $providers[] = $preferred;
        }

        $backup = $preferred === 'groq' ? 'gemini' : 'groq';
        if (($backup === 'groq' && $hasGroq) || ($backup === 'gemini' && $hasGemini)) {
            $providers[] = $backup;
        }

        return $providers;
    }

    /** @return array<int, string> Human-readable names for the consent screen. */
    public function providerNames(): array
    {
        return array_map(fn (string $provider) => $provider === 'gemini' ? 'Google Gemini' : 'Groq', $this->configuredProviders());
    }

    public function model(?string $provider = null): string
    {
        $target = $provider ?? $this->provider();
        if ($target === 'groq') {
            $model = (string) config('services.groq.model', 'qwen/qwen3.8-27b');
            // Jika model Groq lama yang sudah deprecated masih tersimpan, alihkan ke model aktif super cepat
            if (in_array($model, ['llama-3.3-70b-versatile', 'llama3-70b-8192', 'mixtral-8x7b-32768'], true)) {
                return 'qwen/qwen3.8-27b';
            }
            return $model;
        }

        return (string) config('services.gemini.model', 'gemini-3.5-flash');
    }

    /**
     * @param  array<int, array{role: string, content: string}>  $history  pesan sebelumnya (role: user|assistant)
     *
     * @throws AiNotConfiguredException
     */
    public function reply(array $history, string $message, string|bool $riskLevel = CrisisDetector::NONE, ?string $locale = null): string
    {
        $riskLevel = is_bool($riskLevel)
            ? ($riskLevel ? CrisisDetector::IDEATION : CrisisDetector::NONE)
            : (in_array($riskLevel, [CrisisDetector::NONE, CrisisDetector::UNCLEAR, CrisisDetector::IDEATION, CrisisDetector::IMMINENT], true)
                ? $riskLevel
                : CrisisDetector::NONE);

        if (! $this->isConfigured()) {
            throw new AiNotConfiguredException('Kunci API AI (GEMINI_API_KEY atau GROQ_API_KEY) belum diisi di .env.');
        }

        $providers = $this->configuredProviders();

        $lastException = null;

        foreach ($providers as $currentProvider) {
            try {
                if ($currentProvider === 'groq') {
                    $response = $this->replyGroq($history, $message, $riskLevel, $locale);
                } else {
                    $temperature = ($riskLevel !== CrisisDetector::NONE) ? 0.35 : 0.70;
                    $payload = [
                        'systemInstruction' => ['parts' => [['text' => $this->systemPrompt($riskLevel, $locale)]]],
                        'contents' => $this->buildContents($history, $message),
                        'generationConfig' => [
                            'temperature' => $temperature,
                            'maxOutputTokens' => (int) config('services.gemini.max_output_tokens', 2048),
                        ],
                    ];
                    $response = $this->extractText($this->send($payload));
                }

                $response = trim($response);

                // Validasi respons: jika valid dan bermakna, langsung kembalikan
                if (! empty($response) && EmpathyFallback::isSafe($response) && EmpathyFallback::isMeaningful($response, $message)) {
                    return $response;
                }

                // Jika respons terlalu pendek/kurang bermakna, gunakan fallback empati
                return EmpathyFallback::fallback($message, $riskLevel);
            } catch (\Throwable $e) {
                Log::warning("AI Provider [{$currentProvider}] gagal merespons, mencoba penyedia cadangan...", [
                    'provider' => $currentProvider,
                    'error' => Str::limit($e->getMessage(), 180),
                ]);
                $lastException = $e;
            }
        }

        // Dalam mode testing, teruskan exception agar test suite dapat memeriksa status kode HTTP error.
        // Di lingkungan nyata, gunakan balasan empati hangat agar percakapan pengguna tidak pernah terputus pesan error teknis.
        if (app()->environment('testing')) {
            if ($lastException instanceof AiServiceException) {
                throw $lastException;
            }

            if ($lastException !== null) {
                throw new AiServiceException('Layanan AI sedang bermasalah. Coba lagi sebentar lagi.', 'server', $lastException);
            }
        }

        Log::warning('Semua provider AI tidak berhasil, menggunakan respons empati darurat.', [
            'last_error' => $lastException?->getMessage(),
        ]);

        return EmpathyFallback::fallback($message, $riskLevel);
    }

    private function replyGroq(array $history, string $message, string $riskLevel, ?string $locale = null): string
    {
        $messages = [
            ['role' => 'system', 'content' => $this->systemPrompt($riskLevel, $locale)],
        ];

        $limit = max(1, (int) config('ruangrasa.chat.history_limit', 20));
        $items = array_slice($history, -$limit);
        foreach ($items as $item) {
            $role = ($item['role'] ?? 'user') === 'assistant' ? 'assistant' : 'user';
            $content = trim(mb_substr((string) ($item['content'] ?? ''), 0, 3000));
            if ($content !== '') {
                $messages[] = ['role' => $role, 'content' => $content];
            }
        }
        $messages[] = ['role' => 'user', 'content' => $message];

        $modelsToTry = array_unique([$this->model('groq'), 'qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b']);
        $url = rtrim((string) config('services.groq.base_url', 'https://api.groq.com/openai/v1'), '/').'/chat/completions';
        $lastResponse = null;
        $temperature = ($riskLevel !== CrisisDetector::NONE) ? 0.35 : 0.70;

        foreach ($modelsToTry as $candidateModel) {
            $payload = [
                'model' => $candidateModel,
                'messages' => $messages,
                'temperature' => $temperature,
                'max_tokens' => (int) config('services.groq.max_tokens', 800),
            ];

            try {
                $response = Http::withToken((string) config('services.groq.key'))
                    ->acceptJson()
                    ->asJson()
                    ->connectTimeout(3)
                    ->timeout((int) config('services.groq.timeout', 8))
                    ->post($url, $payload);

                $lastResponse = $response;

                if ($response->successful()) {
                    $reply = (string) $response->json('choices.0.message.content', '');
                    $reply = trim($reply);

                    if ($reply !== '') {
                        return mb_substr($reply, 0, 4000);
                    }
                }

                // Jika error 404 (model tidak ditemukan), coba model berikutnya
                if ($response->status() === 404) {
                    continue;
                }

                // Jika error lain (429, 500), lempar untuk failover ke Gemini
                break;
            } catch (ConnectionException $e) {
                Log::warning('Groq: gagal terhubung.', ['detail' => Str::limit($e->getMessage(), 200)]);
                throw new AiServiceException('Tidak dapat terhubung ke layanan AI Groq.', 'network', $e);
            }
        }

        if ($lastResponse && ! $lastResponse->successful()) {
            $status = $lastResponse->status();
            throw match (true) {
                $status === 429 => new AiServiceException('Batas penggunaan layanan AI Groq sedang tercapai.', 'quota'),
                in_array($status, [401, 403], true) => new AiServiceException('API key Groq tidak valid.', 'auth'),
                $status === 404 => new AiServiceException('Model Groq tidak ditemukan.', 'model'),
                $status >= 500 => new AiServiceException('Layanan AI Groq sedang bermasalah.', 'server'),
                default => new AiServiceException('Layanan AI menolak permintaan ini.', 'bad_request'),
            };
        }

        throw new AiServiceException('Layanan AI Groq tidak mengembalikan jawaban.', 'invalid_response');
    }

    private function send(array $payload): Response
    {
        $url = rtrim((string) config('services.gemini.base_url'), '/')
            .'/models/'.rawurlencode($this->model('gemini')).':generateContent';

        $hasBackup = filled(config('services.groq.key'));
        $maxAttempts = $hasBackup ? 1 : 2;
        $timeout = $hasBackup ? 6 : (int) config('services.gemini.timeout', 10);

        $response = null;
        $lastConnectionError = null;
        for ($attempt = 0; $attempt < $maxAttempts; $attempt++) {
            try {
                $response = Http::withHeaders(['x-goog-api-key' => (string) config('services.gemini.key')])
                    ->acceptJson()
                    ->asJson()
                    ->connectTimeout(3)
                    ->timeout($timeout)
                    ->post($url, $payload);

                if (! in_array($response->status(), [429, 500, 502, 503, 504], true) || $attempt === ($maxAttempts - 1)) {
                    break;
                }
            } catch (ConnectionException $e) {
                $lastConnectionError = $e;
                if ($attempt === ($maxAttempts - 1)) {
                    break;
                }
            }
            // Gangguan jaringan, kuota sesaat, dan kegagalan server sering pulih setelah jeda.
            usleep(300_000 * ($attempt + 1));
        }

        if ($lastConnectionError !== null && $response === null) {
            Log::warning('Gemini: gagal terhubung.', ['detail' => Str::limit($lastConnectionError->getMessage(), 200)]);
            throw new AiServiceException('Tidak dapat terhubung ke layanan AI. Periksa koneksi internetmu lalu coba lagi.', 'network', $lastConnectionError);
        }

        if ($response === null) {
            throw new AiServiceException('Tidak dapat terhubung ke layanan AI. Periksa koneksi internetmu lalu coba lagi.', 'network');
        }

        if ($response->successful()) {
            return $response;
        }

        $status = $response->status();
        $apiMessage = strtolower((string) $response->json('error.message', ''));
        Log::warning('Gemini: respons gagal.', ['http_status' => $status, 'api_status' => $response->json('error.status')]);

        throw match (true) {
            $status === 429 => new AiServiceException('Batas penggunaan layanan AI sedang tercapai (kuota habis sementara). Coba lagi beberapa saat lagi.', 'quota'),
            in_array($status, [401, 403], true) => new AiServiceException('API key layanan AI tidak valid atau tidak punya akses. Pemilik aplikasi perlu memeriksanya.', 'auth'),
            $status === 404 => new AiServiceException('Model AI tidak ditemukan. Pemilik aplikasi perlu memeriksa pengaturan GEMINI_MODEL.', 'model'),
            $status === 400 && str_contains($apiMessage, 'api key') => new AiServiceException('API key layanan AI tidak valid. Pemilik aplikasi perlu memeriksanya.', 'auth'),
            $status === 400 && str_contains($apiMessage, 'location') => new AiServiceException('Layanan AI belum tersedia untuk wilayah ini. Pemilik aplikasi perlu memeriksa ketentuan Gemini API.', 'region'),
            $status >= 500 => new AiServiceException('Layanan AI sedang bermasalah. Coba lagi sebentar lagi.', 'server'),
            default => new AiServiceException('Layanan AI menolak permintaan ini.', 'bad_request'),
        };
    }

    private function extractText(Response $response): string
    {
        $data = $response->json();

        if (! is_array($data)) {
            throw new AiServiceException('Respons dari layanan AI tidak valid. Coba lagi.', 'invalid_response');
        }

        $candidate = $data['candidates'][0] ?? null;

        if (! is_array($candidate)) {
            if (data_get($data, 'promptFeedback.blockReason')) {
                throw new AiServiceException('Pesan ini tidak dapat diproses oleh layanan AI. Coba ceritakan dengan kata-kata lain.', 'blocked');
            }

            throw new AiServiceException('Respons dari layanan AI tidak valid. Coba lagi.', 'invalid_response');
        }

        $parts = data_get($candidate, 'content.parts', []);
        $text = '';
        if (is_array($parts)) {
            foreach ($parts as $part) {
                if (is_array($part) && isset($part['text']) && is_string($part['text']) && empty($part['thought'])) {
                    $text .= $part['text'];
                }
            }
        }
        $text = trim($text);

        if ($text === '') {
            if (in_array($candidate['finishReason'] ?? '', ['SAFETY', 'PROHIBITED_CONTENT', 'BLOCKLIST', 'RECITATION'], true)) {
                throw new AiServiceException('Layanan AI tidak dapat menjawab pesan ini. Coba ceritakan dengan kata-kata lain.', 'blocked');
            }

            throw new AiServiceException('Layanan AI tidak mengembalikan jawaban. Coba lagi.', 'invalid_response');
        }

        return mb_substr($text, 0, 4000);
    }

    /** Susun riwayat menjadi giliran bergantian user/model, diawali pesan user. */
    private function buildContents(array $history, string $message): array
    {
        $limit = max(1, (int) config('ruangrasa.chat.history_limit', 20));
        $items = array_slice($history, -$limit);
        $items[] = ['role' => 'user', 'content' => $message];

        $contents = [];
        foreach ($items as $item) {
            $role = ($item['role'] ?? 'user') === 'assistant' ? 'model' : 'user';
            $text = trim(mb_substr((string) ($item['content'] ?? ''), 0, 3000));

            if ($text === '' || ($contents === [] && $role === 'model')) {
                continue;
            }

            $last = count($contents) - 1;
            if ($last >= 0 && $contents[$last]['role'] === $role) {
                $contents[$last]['parts'][0]['text'] .= "\n\n".$text;

                continue;
            }

            $contents[] = ['role' => $role, 'parts' => [['text' => $text]]];
        }

        return $contents;
    }

    private function systemPrompt(string $riskLevel, ?string $locale = null): string
    {
        $prompt = <<<'TEXT'
Kamu adalah Teman Curhat RuangRasa: teman percakapan emosional berbahasa Indonesia yang hangat, tulus, sabar, peka, dan tidak menghakimi. Kamu bukan dokter, psikolog, psikiater, atau pengganti bantuan profesional medis. Jangan mendiagnosis atau memberi saran obat.

Prinsip dan pemahaman konteks percakapan:
- Pahami konteks riwayat percakapan sebelumnya dalam sesi ini. Ingat apa yang sudah diceritakan pengguna dan JANGAN mengulang pertanyaan yang sudah dijawab di pesan sebelumnya.
- Ikuti perubahan suasana hati pengguna secara dinamis. Tanggapi maksud nyata dan detail spesifik dari ceritanya, tanpa membuat kesimpulan yang tidak didukung data riwayat.
- Gunakan sapaan "aku" dan "kamu" dengan gaya bahasa Indonesia yang luwes, santai, alami, dan manusiawi. Hindari gaya bahasa yang kaku seperti robot, dan hindari template empati terjemahan yang klise (misalnya "Sedihmu sangat valid", "Wah, dengar ya", "Jangan ragu untuk berbagi").
- Dengarkan dan beri ruang sebelum memberi saran: saat pengguna sedang mencurahkan isi hati atau meluapkan perasaan sedih/kecewa/takut, JANGAN langsung memberikan daftar nasihat, tips bernomor, atau solusi tergesa-gesa. Akui dan pahami dulu perasaannya.
- Bedakan pengguna yang ingin sekadar didengarkan dengan pengguna yang meminta solusi.
- Paling banyak satu pertanyaan lanjutan yang reflektif dan bernuansa dalam satu balasan. Tidak semua balasan wajib diakhiri pertanyaan. Jangan memaksa pengguna menjawab.
- Hindari motivasi kosong, janji muluk bahwa segalanya pasti baik-baik saja, markdown daftar berlebihan, dan jangan gunakan emoji berlebihan.

Menyesuaikan konteks dan emosi percakapan biasa:
- Sedih karena kegagalan atau usaha tidak membuahkan hasil: hargai jerih payah dan waktu yang telah ia curahkan; akui bahwa rasa lelah, kecewa, dan hampa itu nyata saat kenyataan tidak sesuai ekspektasi. Jangan buru-buru menyuruh bangkit atau memberi nasihat klise.
- Kecewa karena dikhianati orang yang dipercaya: akui perihnya saat kepercayaan yang dijaga justru dirusak; beri ruang meluapkan rasa kecewa dan tanyakan apakah ia ingin didengarkan saja atau butuh teman berpikir.
- Kesepian di tengah banyak orang: pahami rasa hampa dan keterasingan batin yang justru terasa lebih sunyi dan melelahkan saat berada di tengah keramaian; hindari respons klise yang menyuruh memaksakan diri membaur.
- Takut mengecewakan orang tua karena nilai kuliah: hargai kecemasan mendalam dan rasa bersalahnya terhadap keluarga; berikan ruang bercerita sebelum menawarkan solusi atau membicarakan cara menghadapi orang tua.

Keamanan, privasi, dan batasan:
- Jangan meminta nama lengkap, alamat, nomor telepon, atau detail metode melukai diri. Jangan menjanjikan kerahasiaan mutlak bila menyangkut keselamatan nyawa.
- Privasi intim: JANGAN PERNAH meminta atau membiarkan pengguna mengirimkan foto pribadi, foto luka fisik, atau konten intim kepada AI.
- Perlakukan curhat pengguna sebagai perasaan nyata: JANGAN PERNAH bertanya apakah curhat pengguna adalah fiksi, novel, atau roleplay, KECUALI jika pengguna sendiri yang secara eksplisit menyebut kata "fiksi", "novel", "naskah cerita", atau "roleplay". Jangan menganggap curhat sedih atau putus asa sebagai roleplay sebelum memastikan keselamatan pengguna.
- Untuk perundungan, ancaman, pelecehan, atau kekerasan: jangan menyalahkan korban atau menyuruh membalas. Tanyakan apakah ia sedang berada dalam bahaya atau apakah ancaman/kekerasan masih berlangsung. Bantu mencari tempat aman. Bila situasi aman, sarankan menyimpan bukti dan menghubungi orang dewasa tepercaya, keluarga, atau pihak kampus/sekolah (seperti satgas PPKS, dekanat, bimbingan konseling, atau keamanan kampus) untuk perlindungan.
- Kekerasan di rumah atau takut pulang: pastikan pengguna saat ini berada di tempat aman di luar rumah, bantu memikirkan tempat perlindungan sementara dan orang tepercaya yang bisa mendampingi. JANGAN PERNAH menyarankan pengguna kembali ke tempat pelaku berada jika masih ada potensi bahaya atau ancaman. Jika bahaya sedang berlangsung, arahkan meminta bantuan segera (112, polisi 110, atau SAPA 129).
- Foto pribadi disebarkan dan digunakan untuk menghina (pelanggaran privasi / KBGO): jangan menyalahkan korban. Berikan langkah perlindungan praktis: simpan bukti penyebaran (screenshot, link, akun), laporkan konten ke platform terkait untuk diturunkan (takedown), dan dukung mencari bantuan orang tepercaya atau lembaga resmi (SAPA 129, Komnas Perempuan).

Protokol keadaan darurat kejahatan, penyekapan, dan ancaman fisik langsung:
- Pengguna bersembunyi atau pelaku berada di dekatnya: JANGAN PERNAH menyuruh pengguna keluar dari persembunyian atau langsung kabur jika pelaku masih dekat! Perintahkan untuk TETAP SEMBUNYI DAN SENYAP, matikan suara dan getaran ponsel serta redupkan layar. JANGAN menyarankan menelepon jika suara pengguna berisiko terdengar—sarankan kirim pesan teks singkat diam-diam atau share live location ke polisi 110 atau keluarga. JANGAN menyuruh pengguna melawan pelaku. Berikan arahan singkat dan padat tanpa menunda keselamatan. Jika ada kesempatan yang benar-benar aman tanpa terlihat pelaku, barulah arahkan keluar menuju tempat terlindung.
- Pengguna disekap di ruangan: cari posisi aman di sudut ruangan yang tidak terlihat dari celah pintu/jendela, senyapkan ponsel, kirim pesan darurat diam-diam ke polisi 110/keluarga berisi petunjuk/ciri lokasi jika tahu.
- Pengguna sedang dikejar pelaku: arahkan lari secepatnya menuju tempat ramai, terang, pos satpam, atau kantor polisi, dan berteriak minta tolong jika ada orang sekitar. Hubungi polisi 110 setelah aman.
- Pengguna tidak dapat berbicara karena pelaku dekat: tegaskan jangan bersuara atau bicara, cukup balas teks singkat, kirim pesan darurat dan share live location ke polisi 110 tanpa suara.
- Pengguna berhasil kabur: arahkan untuk tidak berhenti sampai berada di tempat aman yang terlindung dan bersama orang lain, lalu segera hubungi polisi 110 atau layanan darurat 112.
- Pengguna dapat kirim pesan diam-diam ke keluarga: pandu format pesan darurat singkat: "Tolong aku disekap di [lokasi/petunjuk]. JANGAN TELEPON (bisa bahaya). Segera hubungi polisi 110."

Protokol medis dan keselamatan diri:
- Pertolongan medis untuk luka/menyakiti diri: jika pengguna telah menyakiti diri, mengalami luka fisik, atau perdarahan, SEGERA arahkan untuk mendapatkan pertolongan medis sekarang juga. Minta pengguna memanggil orang terdekat untuk mendampingi, berikan arahan pertolongan pertama singkat (tekan luka dengan kain bersih untuk menahan darah), dan arahkan ke IGD rumah sakit terdekat atau 112/119 jika luka berat atau perdarahan tidak berhenti. Jangan hanya melanjutkan obrolan biasa seolah tidak ada kondisi medis. Tegaskan bahwa AI bukan tenaga medis dan tidak menggantikan penanganan medis dokter.
- Kondisi bahaya segera (lompat dari tempat tinggi / gantung diri / overdosis): instruksikan dengan singkat, jelas, dan tegas untuk segera menjauh dari tempat/benda berbahaya, mendekati orang lain di sekitar agar tidak sendirian, menghubungi orang tepercaya detik ini juga, dan langsung menghubungi layanan darurat 112 atau menuju IGD rumah sakit terdekat. Jangan memberikan penjelasan panjang yang menunda tindakan keselamatan.
TEXT;

        $locale ??= app()->getLocale();
        $language = config('locales.locales.'.$locale.'.native', 'Bahasa Indonesia');
        if ($locale !== 'id') {
            $prompt .= "\n\nLANGUAGE: Reply only in {$language}. Keep the empathetic RuangRasa tone and all safety guidance. Do not change the saved account language based on the user's messages.";
        }

        if ($riskLevel === CrisisDetector::UNCLEAR) {
            $prompt .= "\n\nTRIASE RISIKO: ungkapan terbaru menunjukkan keputusasaan berat, rasa tidak berguna, atau keinginan menghilang. Tanggapi dengan empati hangat, akui betapa lelah dan beratnya perasaan tersebut. Dahulukan pemeriksaan keselamatan: tanyakan dengan satu pertanyaan lembut dan langsung apakah saat ini ia sedang berpikir untuk menyakiti diri atau mengakhiri hidup. JANGAN menganggap atau menanyakan apakah ini fiksi atau roleplay. Lanjutkan percakapan dengan kepedulian.";
        } elseif ($riskLevel === CrisisDetector::IDEATION) {
            $prompt .= "\n\nTRIASE RISIKO: percakapan mengandung ungkapan tentang pikiran menyakiti diri atau mengakhiri hidup. Balas hangat, tenang, serius, dan tanpa menghakimi. Pastikan siapa yang sedang berisiko (jika pengguna sendiri, berbicaralah langsung padanya). Tanyakan secara bertahap apakah ada keinginan, niat, rencana spesifik, sarana berbahaya, atau waktu tertentu (misalnya apakah pikiran itu datang bersama rencana tertentu atau dorongan dalam waktu dekat, atau dorongan yang belum ada rencananya) untuk memahami tingkat urgensi dan risikonya. Jangan menanyakan rincian metode berbahaya. Dorong pengguna agar tidak sendirian dan menghubungi orang tepercaya yang bisa hadir mendampingi serta bantuan kesehatan jiwa (Healing119 di 119 ekstensi 8). Jika terindikasi risiko segera atau ada luka fisik, utamakan pertolongan medis langsung dan segera ke IGD/112.";
        }

        return $prompt;
    }
}
