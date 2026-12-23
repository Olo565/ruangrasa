<?php

namespace App\Http\Controllers;

use App\Models\MoodEntry;
use App\Services\GeminiService;
use App\Services\ReflectionService;
use App\Support\SeasonalExperience;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class DashboardController extends Controller
{
    public function __invoke(Request $request, ReflectionService $reflection, GeminiService $gemini, SeasonalExperience $seasonal)
    {
        $user = $request->user();
        $setting = $user->setting();
        $today = Carbon::today();

        $week = $user->moodEntries()
            ->betweenDates($today->copy()->subDays(6)->toDateString(), $today->toDateString())
            ->orderBy('id')
            ->get()
            ->groupBy(fn (MoodEntry $e) => $e->entry_date->toDateString());

        $strip = [];
        for ($i = 6; $i >= 0; $i--) {
            $day = $today->copy()->subDays($i);
            $strip[] = [
                'date' => $day,
                'mood' => $week->get($day->toDateString())?->last()?->mood,
            ];
        }

        $hour = (int) now()->format('G');
        $greeting = match (true) {
            $hour < 11 => 'Selamat pagi',
            $hour < 15 => 'Selamat siang',
            $hour < 18 => 'Selamat sore',
            default => 'Selamat malam',
        };

        $generalMessages = [
            'Kamu tidak harus menyelesaikan semuanya hari ini. Pilih satu hal kecil yang terasa mungkin.',
            'Berhenti sejenak juga bagian dari perjalanan, bukan tanda kamu tertinggal.',
            'Tidak apa-apa kalau hari ini berjalan pelan. Pelan tetap bergerak.',
            'Perasaanmu boleh hadir tanpa harus langsung punya jawaban.',
            'Satu langkah sederhana sudah cukup untuk menjadi awal.',
            'Kamu boleh mengubah rencana ketika kebutuhanmu berubah.',
            'Hari yang berat tidak menghapus usaha yang sudah kamu lakukan.',
            'Beri dirimu waktu untuk memahami apa yang sedang terasa.',
            'Kamu berhak meminta ditemani saat sesuatu terasa sulit.',
            'Tidak semua hal perlu dibereskan sekaligus.',
            'Tarik napas sebentar. Kamu boleh kembali saat sudah siap.',
            'Kemajuan tidak selalu terlihat besar; kadang ia hanya berupa bertahan hari ini.',
            'Kamu boleh memulai lagi tanpa menyalahkan diri sendiri.',
            'Istirahat adalah kebutuhan, bukan hadiah setelah semua pekerjaan selesai.',
            'Tak perlu membandingkan langkahmu dengan perjalanan orang lain.',
            'Mengenali perasaanmu adalah bentuk perhatian pada diri sendiri.',
            'Hal kecil yang kamu lakukan tetap berarti, meski belum ada yang melihat.',
            'Kamu boleh berkata “belum” tanpa harus menyerah pada kemungkinan.',
            'Berikan ruang untuk dirimu menjadi manusia, bukan sempurna.',
            'Kalau hari ini terasa penuh, coba pilih satu hal untuk dilepaskan dulu.',
            'Kamu sudah melewati banyak hari yang tidak mudah sampai di sini.',
            'Tidak apa-apa mencari bantuan. Kamu tidak harus menghadapinya sendirian.',
            'Perubahan kecil yang dirawat pelan-pelan juga bisa membawa arah baru.',
            'Hari ini tidak menentukan seluruh ceritamu.',
            'Coba perlakukan dirimu dengan kelembutan yang kamu berikan kepada teman.',
            'Kamu tidak perlu punya kata-kata yang tepat untuk mulai bercerita.',
            'Ada kekuatan dalam memilih untuk mencoba sekali lagi dengan cara berbeda.',
            'Apa yang kamu rasakan layak didengarkan, termasuk oleh dirimu sendiri.',
            'Selesaikan satu hal, lalu beri dirimu jeda sebelum memilih yang berikutnya.',
            'Kamu boleh merasa lelah dan tetap menghargai dirimu.',
            'Tak perlu terburu-buru menemukan makna dari setiap hal.',
            'Mulai dari kebutuhan paling sederhana: minum, makan, bernapas, atau beristirahat.',
            'Kamu boleh menjaga batasan, bahkan ketika orang lain belum memahaminya.',
            'Satu hari yang berantakan tidak membuatmu menjadi orang yang gagal.',
            'Jika belum sanggup melangkah jauh, cukup jaga dirimu untuk saat ini.',
            'Kamu boleh memberi dirimu kesempatan tanpa menuntut hasil sempurna.',
            'Perjalananmu tetap milikmu, dengan jeda dan belokan yang kamu perlukan.',
            'Cukup lakukan yang bisa kamu lakukan dengan tenaga yang kamu punya hari ini.',
            'Ada ruang untuk mencoba lagi setelah kamu beristirahat.',
            'Kamu pantas mendapat dukungan, bukan hanya saat semuanya berjalan lancar.',
        ];
        $messagesByMood = [
            'sedih' => [
                'Untuk hatimu yang sedang lelah. Tidak apa-apa jika hari ini terasa berat. Kamu tidak harus menyelesaikan semuanya hari ini. Tarik napas perlahan dan beri dirimu sedikit waktu.',
                'Kalau hari ini terasa berat, kamu tidak perlu berpura-pura baik-baik saja.',
                'Sedih boleh hadir. Beri dirimu ruang tanpa harus buru-buru mengusirnya.',
                'Kamu boleh mencari seseorang yang aman untuk menemanimu melewati hari ini.',
                'Tidak apa-apa jika yang sanggup kamu lakukan hari ini hanya bertahan dan beristirahat.',
                'Air mata atau diam tidak membuat perasaanmu menjadi kurang berarti.',
                'Coba pilih satu hal lembut untuk dirimu: minum air, makan, atau berhenti sejenak.',
                'Rasa sedihmu layak didengarkan. Kamu tidak harus menjelaskannya dengan sempurna.',
                'Hari yang sedih bukan keseluruhan cerita tentang dirimu.',
                'Kamu boleh berjalan pelan sambil memberi waktu pada hati untuk bernapas.',
                'Jika kesedihan terasa terlalu berat, meminta bantuan adalah langkah yang boleh diambil.',
            ],
            'lelah' => [
                'Kamu tidak harus memaksa diri menyelesaikan semuanya saat tenaga sedang menipis.',
                'Istirahat sejenak boleh menjadi hal paling penting yang kamu lakukan sekarang.',
                'Pilih satu kebutuhan dasar dulu: makan, minum, tidur, atau mengambil jeda.',
                'Lelah bukan berarti kamu kurang berusaha. Tubuh dan pikiranmu sedang meminta perhatian.',
                'Kamu boleh menunda hal yang tidak mendesak dan kembali setelah pulih.',
                'Hari ini cukup lakukan yang sesuai dengan tenaga yang kamu punya.',
                'Tidak perlu merasa bersalah karena membutuhkan waktu untuk berhenti.',
                'Kamu boleh meminta bantuan agar tidak menanggung semuanya sendirian.',
                'Satu jeda kecil bisa memberi ruang untuk mengatur napas dan pikiran.',
                'Beristirahat bukan menyerah; kamu sedang merawat dirimu.',
            ],
            'kecewa' => [
                'Kecewa menunjukkan ada sesuatu yang penting bagimu. Kamu boleh mengakuinya.',
                'Rencana yang berubah tidak menghapus nilai dirimu atau usaha yang sudah kamu berikan.',
                'Kamu tidak harus langsung menemukan pelajaran dari hal yang mengecewakan.',
                'Beri dirimu waktu sebelum memutuskan langkah berikutnya.',
                'Harapan yang tidak terpenuhi memang bisa terasa berat. Kamu tidak perlu mengecilkannya.',
                'Kamu boleh merasa kecewa dan tetap membuka kemungkinan untuk mencoba cara lain nanti.',
                'Satu hasil yang tidak sesuai harapan tidak menentukan seluruh kemampuanmu.',
                'Coba ceritakan apa yang paling kamu harapkan, jika menuliskannya terasa membantu.',
                'Kamu boleh melepaskan tuntutan untuk segera baik-baik saja.',
                'Perlakukan dirimu dengan sabar saat menerima sesuatu yang tidak berjalan sesuai rencana.',
            ],
            'cemas' => [
                'Untuk pikiran yang sedang ramai. Pelan-pelan, ya. Kamu tidak harus mengetahui semua jawaban sekarang.',
                'Saat pikiran terasa ramai, coba kembali ke satu hal yang bisa kamu lihat atau sentuh sekarang.',
                'Kamu tidak harus menyelesaikan semua kemungkinan sekaligus. Ambil satu langkah yang ada di depan.',
                'Coba hembuskan napas perlahan dan beri tubuhmu waktu untuk merasa lebih tenang.',
                'Kekhawatiran terasa nyata, tetapi kamu boleh memeriksa satu per satu apa yang sedang terjadi saat ini.',
                'Jika membantu, tulis apa yang kamu khawatirkan dan hal kecil yang bisa dilakukan sekarang.',
                'Kamu boleh mengambil jeda dari hal yang membuat pikiran semakin penuh.',
                'Tidak apa-apa meminta seseorang menemanimu saat rasa cemas datang.',
                'Fokus pada langkah terdekat saja; kamu tidak perlu tahu semua jawabannya sekarang.',
                'Kamu berhak mencari dukungan ketika kekhawatiran terasa sulit ditanggung sendiri.',
                'Tarik dan hembuskan napas dengan nyaman. Berhenti jika latihan ini tidak terasa pas.',
            ],
            'marah' => [
                'Rasa marahmu boleh diakui. Kamu juga bisa memberi jeda sebelum menentukan tindakan.',
                'Jika memungkinkan, menjauh sebentar dari situasi bisa memberi ruang untuk memilih respons.',
                'Coba perhatikan apa yang terasa dilanggar atau dibutuhkan di balik rasa marah ini.',
                'Kamu boleh menyampaikan batasan dengan cara yang menjaga keselamatanmu dan orang lain.',
                'Tidak perlu memutuskan semuanya saat emosi sedang kuat. Ambil waktu jika kamu bisa.',
                'Perasaan ini penting, dan kamu tetap berhak memilih langkah yang tidak menyakiti.',
                'Coba tulis apa yang ingin kamu katakan sebelum memutuskan apakah akan mengirimkannya.',
                'Kamu boleh mencari tempat yang lebih tenang sampai siap menghadapi situasi lagi.',
                'Marah tidak membuatmu menjadi orang buruk. Perhatikan tindakan yang ingin kamu pilih.',
                'Jika situasinya tidak aman, prioritaskan menjauh dan mencari bantuan.',
            ],
            'tenang' => [
                'Kamu boleh menikmati rasa tenang ini tanpa harus mengubahnya menjadi sesuatu yang produktif.',
                'Perhatikan hal sederhana yang membantumu merasa cukup nyaman hari ini.',
                'Simpan momen ini sebagai pengingat bahwa jeda juga punya tempat dalam harimu.',
                'Kamu boleh bergerak dengan ritme yang terasa baik untukmu.',
                'Jika berkenan, tulis hal kecil yang ingin kamu ingat dari hari ini.',
                'Rasa tenang tidak harus sempurna untuk tetap terasa berarti.',
                'Berikan ruang untuk menikmati apa yang sedang berjalan baik saat ini.',
                'Kamu boleh menjaga hal-hal yang membantumu merasa lebih seimbang.',
                'Tidak perlu terburu-buru. Lanjutkan satu hal pada waktunya.',
                'Semoga ada ruang kecil untuk merawat rasa nyaman ini sepanjang hari.',
            ],
            'bahagia' => [
                'Untuk hari yang terasa lebih cerah. Semoga kebahagiaan kecil hari ini menjadi alasan untuk terus tersenyum.',
                'Kamu boleh menikmati hal baik yang sedang kamu rasakan tanpa merasa harus mengecilkannya.',
                'Jika ingin, catat apa yang membuat hari ini terasa lebih ringan.',
                'Kebahagiaan kecil tetap pantas dirayakan dengan caramu sendiri.',
                'Bagikan kabar baik ini dengan seseorang yang kamu percaya jika itu terasa menyenangkan.',
                'Kamu boleh menikmati momen ini tanpa khawatir harus selalu merasa sama.',
                'Simpan kenangan sederhana ini untuk dibaca kembali kapan pun kamu ingin.',
                'Hal baik hari ini boleh hadir berdampingan dengan perasaan lain yang mungkin datang.',
                'Nikmati langkah yang sudah kamu tempuh sampai ke momen ini.',
                'Kamu pantas memberi ruang bagi rasa senang yang sedang hadir.',
                'Semoga kamu menemukan satu hal kecil lain yang ingin disyukuri hari ini.',
            ],
        ];
        $recentMood = $week->flatten()->last()?->mood;
        $dailyMessages = $recentMood
            ? ($messagesByMood[$recentMood->value] ?? $generalMessages)
            : $generalMessages;
        $dayNumber = intdiv($today->copy()->startOfDay()->getTimestamp(), 86400);
        $dailyMessage = $dailyMessages[$dayNumber % count($dailyMessages)];

        $seasonalDate = now('Asia/Jakarta')->toImmutable();
        if (app()->environment(['local', 'testing']) && $request->filled('seasonal_date')) {
            $validated = $request->validate(['seasonal_date' => ['required', 'date_format:Y-m-d']]);
            $seasonalDate = \Illuminate\Support\Carbon::parse($validated['seasonal_date'], 'Asia/Jakarta')->toImmutable();
        }

        return view('dashboard', [
            'greeting' => $greeting,
            'setting' => $setting,
            'aiReady' => $gemini->isConfigured(),
            'strip' => $strip,
            'todayCount' => $user->moodEntries()->whereDate('entry_date', $today->toDateString())->count(),
            'reflection' => $reflection->weekly($user),
            'recentJournals' => $user->journalEntries()->newestFirst()->limit(3)->get(),
            'savedMusicCount' => $user->savedMusicTracks()->count(),
            'dailyMessage' => $dailyMessage,
            'dailyMessageMood' => $recentMood?->label(),
            'lastSession' => $user->chatSessions()->orderByDesc('last_message_at')->orderByDesc('id')->first(),
            'seasonal' => $seasonal->forDate($seasonalDate, app()->getLocale()),
        ]);
    }
}
