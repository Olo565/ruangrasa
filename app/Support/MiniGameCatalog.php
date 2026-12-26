<?php

namespace App\Support;

class MiniGameCatalog
{
    public const CATEGORIES = [
        'semua' => 'Semua Game',
        'puzzle-logika' => 'Puzzle dan Logika',
        'memori-konsentrasi' => 'Memori dan Konsentrasi',
        'strategi' => 'Strategi',
        'kata-bahasa' => 'Kata dan Bahasa',
        'refleksi-emosi' => 'Refleksi Emosi',
    ];

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        $games = [
            [
                'slug' => 'block-puzzle',
                'title' => 'Block Puzzle',
                'category' => 'puzzle-logika',
                'category_label' => 'Puzzle dan Logika',
                'icon' => 'bi-bricks',
                'short_desc' => 'Susun balok pada papan 8×8, bersihkan baris dan kolom penuh untuk mencapai target tiap level.',
                'instructions' => [
                    'Pilih atau seret salah satu dari tiga bentuk balok ke papan 8×8.',
                    'Baris atau kolom yang penuh akan menghilang dengan animasi dan bonus kombo.',
                    'Capai target misi yang berubah setiap beberapa level untuk membuka tantangan berikutnya.',
                    'Permainan berakhir bila tidak ada bentuk balok tersisa yang muat di papan.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Klasik', 'sulit' => 'Tantangan'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'puzzle',
                'max_score_per_sec' => 160,
                'max_score_cap' => 200000,
                'accent' => '#46684C',
                'soft' => '#E4EEE5',
                'tags' => ['Spasial', '30 Level', 'Drag & Drop'],
            ],
            [
                'slug' => 'number-merge',
                'title' => 'Number Merge',
                'category' => 'puzzle-logika',
                'category_label' => 'Puzzle dan Logika',
                'icon' => 'bi-plus-square-dotted',
                'short_desc' => 'Geser ubin angka yang sama untuk bergabung menuju target angka unik di setiap level.',
                'instructions' => [
                    'Geser papan dengan tombol panah, WASD, usap layar (swipe), atau D-pad virtual.',
                    'Dua ubin bernilai sama yang bertemu akan bergabung menjadi nilai dua kali lipat.',
                    'Capai target angka level untuk menuntaskan level dan membuka tantangan berikutnya.',
                    'Mode Santai dan Klasik memakai papan 4×4; mode Tantangan memakai papan 5×5. Target angka meningkat mengikuti level.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Klasik', 'sulit' => 'Tantangan'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'merge',
                'max_score_per_sec' => 280,
                'max_score_cap' => 300000,
                'accent' => '#9E7B3B',
                'soft' => '#F6EDD9',
                'tags' => ['Angka', '30 Level', 'Swipe'],
            ],
            [
                'slug' => 'sudoku',
                'title' => 'Sudoku',
                'category' => 'puzzle-logika',
                'category_label' => 'Puzzle dan Logika',
                'icon' => 'bi-grid-3x3',
                'short_desc' => 'Isi papan 9×9 sehingga angka 1–9 unik di setiap baris, kolom, dan kotak 3×3.',
                'instructions' => [
                    'Ketuk kotak kosong lalu isi angka 1–9 lewat keypad atau keyboard.',
                    'Setiap baris, kolom, dan kotak 3×3 hanya boleh memuat tiap angka satu kali.',
                    'Gunakan Petunjuk bila menemui jalan buntu; angka keliru akan ditandai.',
                    'Setiap level menghadirkan papan baru dengan tingkat kekosongan yang meningkat.',
                ],
                'difficulties' => ['pemula' => 'Pemula', 'mudah' => 'Mudah', 'sedang' => 'Sedang', 'sulit' => 'Sulit', 'ahli' => 'Ahli'],
                'max_level' => 30,
                'has_pause' => true,
                'audio_theme' => 'sudoku',
                'max_score_per_sec' => 30,
                'max_score_cap' => 8000,
                'accent' => '#4A687A',
                'soft' => '#E2ECEF',
                'tags' => ['Fokus', '30 Level', '9×9'],
            ],
            [
                'slug' => 'minesweeper',
                'title' => 'Minesweeper',
                'category' => 'puzzle-logika',
                'category_label' => 'Puzzle dan Logika',
                'icon' => 'bi-flag',
                'short_desc' => 'Buka semua kotak aman menggunakan deduksi angka sambil menandai ranjau tersembunyi.',
                'instructions' => [
                    'Ketuk kotak tertutup untuk membukanya. Langkah pertama selalu aman.',
                    'Gunakan tombol Mode Bendera (HP) atau klik kanan (desktop) untuk menandai ranjau.',
                    'Buka seluruh kotak aman untuk menyelesaikan level dan membuka papan yang lebih luas.',
                    'Hindari menyentuh kotak berisi ranjau.',
                ],
                'difficulties' => ['mudah' => 'Mudah', 'sedang' => 'Sedang', 'sulit' => 'Sulit'],
                'max_level' => 30,
                'has_pause' => true,
                'audio_theme' => 'minesweeper',
                'max_score_per_sec' => 30,
                'max_score_cap' => 8000,
                'accent' => '#9E534B',
                'soft' => '#F6E2DF',
                'tags' => ['Deduksi', '30 Level', 'Bendera'],
            ],
            [
                'slug' => 'memory-cards',
                'title' => 'Memory Cards',
                'category' => 'memori-konsentrasi',
                'category_label' => 'Memori dan Konsentrasi',
                'icon' => 'bi-layers',
                'short_desc' => 'Buka kartu berpasangan dan latih ingatan visual dengan jumlah langkah seefisien mungkin.',
                'instructions' => [
                    'Ketuk dua kartu untuk mencari pasangan ikon yang sama.',
                    'Ingat posisi ikon yang sempat terbuka agar langkah lebih hemat.',
                    'Dunia Arsip Awan menggeser kartu yang tersisa setelah tebakan meleset; Observatorium meminta pasangan ditemukan sesuai urutan rasi.',
                    'Cocokkan seluruh pasangan untuk meraih 1–3 bintang sesuai efisiensi langkah.',
                    'Jumlah pasangan meningkat bertahap dari 3 pasang hingga 12 pasang.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Klasik', 'sulit' => 'Tantangan', 'ahli' => 'Ahli'],
                'max_level' => 60,
                'worlds' => ['Kebun Ingatan', 'Arsip Awan', 'Observatorium Memori'],
                'has_pause' => true,
                'audio_theme' => 'memory',
                'max_score_per_sec' => 40,
                'max_score_cap' => 8000,
                'accent' => '#6E6396',
                'soft' => '#ECE9F6',
                'tags' => ['Memori', '60 Level', 'Visual'],
            ],
            [
                'slug' => 'flow-connect',
                'title' => 'Flow Connect',
                'category' => 'strategi',
                'category_label' => 'Strategi',
                'icon' => 'bi-bezier2',
                'short_desc' => 'Hubungkan seluruh pasangan titik berwarna tanpa jalur yang saling memotong.',
                'instructions' => [
                    'Seret dari satu titik berwarna menuju pasangannya yang sama.',
                    'Jalur tidak boleh memotong atau menumpuk di atas jalur warna lain.',
                    'Tarik mundur jalur sendiri untuk memperbaiki rute kapan saja.',
                    'Selesaikan 30 level dengan papan dan pasangan jalur yang berkembang.',
                ],
                'difficulties' => ['mudah' => '5×5', 'sedang' => '6×6', 'sulit' => '7×7'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'flow',
                'max_score_per_sec' => 30,
                'max_score_cap' => 8000,
                'accent' => '#3A7976',
                'soft' => '#DFF0EF',
                'tags' => ['Koneksi', '30 Level', 'Jalur'],
            ],
            [
                'slug' => 'unblock-puzzle',
                'title' => 'Unblock Puzzle',
                'category' => 'puzzle-logika',
                'category_label' => 'Puzzle dan Logika',
                'icon' => 'bi-layout-wtf',
                'short_desc' => 'Geser balok penghalang agar balok utama berwarna hijau dapat keluar melalui gerbang kanan.',
                'instructions' => [
                    'Balok mendatar hanya bergeser kiri atau kanan; balok tegak hanya naik atau turun.',
                    'Geser balok yang menghalangi jalur tanpa mengubah orientasinya.',
                    'Kosongkan baris keluar agar balok target hijau dapat meluncur ke gerbang kanan.',
                    'Gunakan Urungkan untuk membatalkan langkah atau Petunjuk untuk melihat gerakan yang membantu membuka jalur.',
                ],
                'difficulties' => ['mudah' => 'Awal', 'sedang' => 'Menengah', 'sulit' => 'Tantangan'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'unblock',
                'max_score_per_sec' => 30,
                'max_score_cap' => 8000,
                'accent' => '#8B6849',
                'soft' => '#F3EAE0',
                'tags' => ['Geser', '30 Level', 'Logika'],
            ],
            [
                'slug' => 'word-search',
                'title' => 'Word Search',
                'category' => 'kata-bahasa',
                'category_label' => 'Kata dan Bahasa',
                'icon' => 'bi-search',
                'short_desc' => 'Temukan kata-kata positif tersembunyi di grid huruf mendatar, menurun, maupun diagonal.',
                'instructions' => [
                    'Lihat daftar kata sesuai tema level.',
                    'Ketuk huruf awal lalu huruf akhir kata (atau seret melintasi kata).',
                    'Grid bertambah besar dan arah kata semakin beragam seiring naiknya level.',
                    'Temukan seluruh kata untuk menuntaskan level dengan bonus waktu.',
                ],
                'difficulties' => ['mudah' => 'Alam', 'sedang' => 'Jiwa', 'sulit' => 'Tumbuh'],
                'max_level' => 30,
                'has_pause' => true,
                'audio_theme' => 'word',
                'max_score_per_sec' => 35,
                'max_score_cap' => 9000,
                'accent' => '#54784F',
                'soft' => '#E5EFE3',
                'tags' => ['Kata', '30 Level', 'Tema'],
            ],
            [
                'slug' => 'color-sort',
                'title' => 'Color Sort',
                'category' => 'strategi',
                'category_label' => 'Strategi',
                'icon' => 'bi-droplet-half',
                'short_desc' => 'Tuang lapisan warna antar tabung sampai setiap tabung berisi satu warna yang seragam.',
                'instructions' => [
                    'Ketuk tabung sumber, lalu ketuk tabung tujuan untuk menuangkan lapisan teratas.',
                    'Cairan hanya bisa dituang ke wadah kosong atau di atas warna yang sama.',
                    'Gunakan Urungkan (Undo) bila ingin menyusun ulang strategi.',
                    'Jumlah warna dan kapasitas tabung meningkat bertahap dalam 30 level.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Sedang', 'sulit' => 'Sulit'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'colorsort',
                'max_score_per_sec' => 30,
                'max_score_cap' => 8000,
                'accent' => '#A66747',
                'soft' => '#F6E8E0',
                'tags' => ['Warna', '30 Level', 'Undo'],
            ],
            [
                'slug' => 'snake',
                'title' => 'Snake',
                'category' => 'memori-konsentrasi',
                'category_label' => 'Memori dan Konsentrasi',
                'icon' => 'bi-sign-turn-right',
                'short_desc' => 'Kendalikan ular mengumpulkan buah sesuai target level sambil menghindari dinding & rintangan.',
                'instructions' => [
                    'Gunakan panah/WASD, usap layar (swipe), atau D-pad virtual untuk berbelok.',
                    'Kumpulkan buah hingga mencapai target makanan level untuk lulus.',
                    'Level lebih tinggi menambah kecepatan serta rintangan batu di arena.',
                    'Hindari menabrak dinding, batu, atau tubuh ular sendiri.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Sedang', 'sulit' => 'Cepat'],
                'max_level' => 30,
                'has_pause' => true,
                'audio_theme' => 'snake',
                'max_score_per_sec' => 45,
                'max_score_cap' => 25000,
                'accent' => '#344638',
                'soft' => '#E1EAE2',
                'tags' => ['Refleks', '30 Level', 'Arcade'],
            ],
            [
                'slug' => 'detektif-emosi',
                'title' => 'Detektif Emosi',
                'category' => 'refleksi-emosi',
                'category_label' => 'Refleksi Emosi',
                'icon' => 'bi-search-heart',
                'short_desc' => 'Petualangan misteri interaktif: kumpulkan petunjuk, bedakan fakta & asumsi, serta temukan respons berempati.',
                'instructions' => [
                    'Baca cerita kasus dan kenali karakter pada papan investigasi.',
                    'Ketuk seluruh kartu petunjuk untuk membuka detail tersembunyi.',
                    'Selesaikan tantangan analisis (mengenali emosi, pemicu, fakta vs asumsi, konflik, empati, keputusan).',
                    'Simak penjelasan edukatif tanpa penghakiman—jelajahi 30 level dalam 6 bab kasus!',
                ],
                'difficulties' => ['mudah' => 'Cerita', 'sedang' => 'Analisis', 'sulit' => 'Investigasi'],
                'max_level' => 30,
                'has_pause' => false,
                'audio_theme' => 'detective',
                'max_score_per_sec' => 40,
                'max_score_cap' => 10000,
                'accent' => '#465A69',
                'soft' => '#E5ECF1',
                'tags' => ['30 Level', 'Kisah', 'Khas RuangRasa'],
                'featured' => true,
            ],
        ];

        $games = array_merge($games, MiniGameExpansionCatalog::all());
        $worlds = [
            'sudoku' => ['Kebun Angka', 'Perpustakaan Diagonal', 'Observatorium Ganda'],
            'minesweeper' => ['Lembah Survei', 'Tambang Kristal', 'Kawah Senja'],
            'flow-connect' => ['Kebun Aliran', 'Akuaduk Batu', 'Delta Aurora'],
            'maze-garden' => ['Taman Embun', 'Kebun Bertingkat', 'Rimba Lentera'],
            'color-sort' => ['Rumah Kaca', 'Paviliun Prisma', 'Menara Aurora'],
            'block-puzzle' => ['Hutan Kayu', 'Bengkel Batu', 'Menara Kristal'],
            'number-merge' => ['Taman Angka', 'Ruang Batu', 'Puncak Gandakan'],
            'unblock-puzzle' => ['Pelataran Kayu', 'Gudang Besi', 'Gerbang Menara'],
            'word-search' => ['Lembah Alam', 'Hutan Arah', 'Arsip Cermin'],
            'snake' => ['Kebun Hijau', 'Sungai Gerbang', 'Rimba Pergeseran'],
            'detektif-emosi' => ['Ruang Pengamatan', 'Ruang Dialog', 'Ruang Empati'],
        ];
        $gameplayGuide = [
            'sudoku' => [
                'Pilih sel kosong lalu masukkan angka lewat keypad di layar atau tombol angka pada keyboard.',
                'Pastikan angka unik pada baris, kolom, dan kotak 3×3. Mulai Dunia 2, diagonal utama ikut diperiksa; Dunia 3 memeriksa kedua diagonal.',
                'Difficulty mengubah jumlah sel kosong, batas kesalahan, dan petunjuk yang tersedia. Level 20, 40, dan 60 memberi papan puncak dengan toleransi lebih ketat.',
            ],
            'minesweeper' => [
                'Buka petak untuk membaca jumlah ranjau di sekitarnya. Klik petak pertama selalu membuka zona aman 3×3.',
                'Gunakan Mode Bendera atau klik kanan untuk menandai ranjau; buka semua petak aman untuk menyelesaikan papan.',
                'Dunia memperluas ukuran papan dan kerapatan ranjau. Pada boss level 20, 40, dan 60, semua ranjau juga harus ditandai tepat.',
            ],
            'flow-connect' => [
                'Seret dari titik warna ke pasangannya; jalur maju satu sel pada satu waktu dan tidak dapat melintasi jalur lain.',
                'Tarik kembali jalur sendiri untuk mengubah rute. Setiap dunia memakai bentuk aliran papan yang berbeda.',
                'Difficulty menambah ukuran grid dan jumlah pasangan. Dunia Delta serta boss meminta seluruh sel tertutup oleh aliran tanpa silang.',
            ],
            'maze-garden' => [
                'Mulai dari penjelajah di kiri atas. Ketuk sel lorong yang bersebelahan, atau gunakan tombol panah/WASD.',
                'Ikuti dinding yang terbuka, kumpulkan lentera kunci, lalu kembali ke gerbang kanan bawah.',
                'Ukuran labirin dan jumlah kunci tumbuh di tiga dunia; level puncak menambahkan satu kunci sebelum gerbang terbuka.',
            ],
            'color-sort' => [
                'Ketuk tabung sumber lalu tabung tujuan. Satu kelompok warna teratas berpindah sekaligus.',
                'Tuang hanya ke tabung kosong atau ke warna yang sama; gunakan dua tabung kosong untuk memisahkan kelompok.',
                'Dunia 3 menuntut warna cocok dengan urutan spektrum bernomor. Difficulty mengubah jumlah warna, banyaknya scramble, dan batas tuangan.',
            ],
            'block-puzzle' => [
                'Pilih lalu ketuk kotak, atau seret balok dari baki ke papan permainan.',
                'Bersihkan baris atau kolom penuh untuk mencapai target garis. Bengkel Batu menambah batu penghalang dan daun emas; Menara Kristal memperluas papan ke 9×9 dengan petak beku 2-lapis.',
                'Tingkat kesulitan mengubah variasi bentuk balok dan batas penempatan. Level 20, 40, dan 60 menghadirkan tantangan puncak tiap dunia.',
            ],
            'number-merge' => [
                'Geser ubin dengan tombol panah, WASD, usap layar (swipe), atau D-pad virtual.',
                'Gabungkan dua angka sama untuk menaikkan nilai menuju target level. Ruang Batu menambah penghalang tetap; Puncak Gandakan membuka papan 5×5 dengan target ganda.',
                'Gunakan Undo jika ingin menata ulang strategi sebelum batas geseran atau ruang papan habis.',
            ],
            'unblock-puzzle' => [
                'Seret balok searah jalurnya atau ketuk untuk menggeser satu petak. Balok mendatar bergerak kiri–kanan, balok tegak bergerak atas–bawah.',
                'Buka lorong keluar untuk balok utama hijau di gerbang kanan. Gudang Besi dan Gerbang Menara menambahkan pilar tetap yang tidak dapat digeser.',
                'Gunakan Undo atau Petunjuk langkah berikut untuk menyelesaikan puzzle dalam batas gerakan. Setiap konfigurasi level telah divalidasi memiliki solusi.',
            ],
            'word-search' => [
                'Lihat daftar kata (atau petunjuk makna pada dunia lanjut), lalu tarik garis lurus dari huruf awal ke huruf akhir.',
                'Lembah Alam memakai arah mendatar dan menurun; Hutan Arah membuka diagonal; Arsip Cermin mengaktifkan 8 arah termasuk terbalik.',
                'Tingkat kesulitan mengubah ukuran grid, jumlah kata, serta batas waktu di Dunia 3. Semua kata target dipastikan ada di dalam grid.',
            ],
            'snake' => [
                'Kendalikan ular dengan tombol panah, WASD, swipe, atau D-pad virtual. Spasi atau tombol Jeda menghentikan permainan sementara.',
                'Kumpulkan buah emas sesuai target. Sungai Gerbang membuka portal tepi horizontal; Rimba Pergeseran menambahkan batu simetris dan buah berirama.',
                'Hindari menabrak dinding tertutup, batu, atau tubuh ular sendiri.',
            ],
            'detektif-emosi' => [
                'Jelajahi 60 kasus kehidupan sehari-hari yang dibagi dalam tiga dunia: Ruang Pengamatan, Ruang Dialog, dan Ruang Empati.',
                'Buka petunjuk kasus, bedakan fakta dari asumsi, lalu pilih respons yang paling membantu dan realistis.',
                'Level puncak 20, 40, dan 60 memiliki dua tahap refleksi. Permainan ini untuk belajar dan berefleksi, bukan diagnosis psikologis atau medis.',
            ],
        ];
        foreach ($games as &$game) {
            $game['has_pause'] = true;
            if (! isset($worlds[$game['slug']])) {
                continue;
            }
            $game['max_level'] = 60;
            $game['worlds'] = $worlds[$game['slug']];
            $game['difficulties'] = ['mudah' => 'Santai', 'sedang' => 'Klasik', 'sulit' => 'Tantangan', 'ahli' => 'Ahli'];
            $game['instructions'] = $gameplayGuide[$game['slug']];
            $game['tags'] = array_values(array_map(
                static fn (string $tag): string => $tag === '30 Level' ? '60 Level' : $tag,
                $game['tags'] ?? []
            ));
        }
        unset($game);

        return $games;
    }

    public static function find(string $slug): ?array
    {
        foreach (self::all() as $game) {
            if ($game['slug'] === $slug) {
                return $game;
            }
        }

        return null;
    }

    public static function slugs(): array
    {
        return array_column(self::all(), 'slug');
    }

    public static function validateScore(array $game, int $score, int $serverElapsedSeconds, string $outcome, ?int $moves, string $difficulty, int $level = 1): array
    {
        $maxLevel = (int) ($game['max_level'] ?? 15);
        if ($level < 1 || $level > $maxLevel) {
            return ['ok' => false, 'reason' => 'Level tidak valid untuk permainan ini.'];
        }

        $effectiveSeconds = max(3, $serverElapsedSeconds);
        $maxCap = (int) ($game['max_score_cap'] ?? 10000);
        $maxByTime = (int) ceil(($effectiveSeconds + 6) * (int) ($game['max_score_per_sec'] ?? 50));
        $allowedMax = min($maxCap, max(1800, $maxByTime));

        if ($score < 0 || $score > $allowedMax) {
            return ['ok' => false, 'reason' => 'Skor tidak berada dalam batas wajar permainan.'];
        }

        if ($game['slug'] === 'memory-cards' && $outcome === 'won') {
            $minPairs = min(12, max(3, 2 + (int) ceil($level * 0.7)));
            if ($moves !== null && $moves < $minPairs) {
                return ['ok' => false, 'reason' => 'Jumlah langkah tidak sesuai aturan permainan.'];
            }
        }

        return ['ok' => true, 'score' => $score, 'duration_seconds' => $serverElapsedSeconds];
    }
}
