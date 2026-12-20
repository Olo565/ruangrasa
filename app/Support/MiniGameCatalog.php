<?php

namespace App\Support;

class MiniGameCatalog
{
    public const CATEGORIES = [
        'semua' => 'Semua Game',
        'puzzle' => 'Puzzle',
        'strategi' => 'Strategi',
        'memori-bahasa' => 'Memori dan Bahasa',
        'ketangkasan' => 'Ketangkasan',
    ];

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        return [
            [
                'slug' => 'block-puzzle',
                'title' => 'Block Puzzle',
                'category' => 'puzzle',
                'category_label' => 'Puzzle',
                'icon' => 'bi-bricks',
                'short_desc' => 'Susun balok pada papan, bersihkan baris dan kolom penuh untuk meraih skor tinggi.',
                'instructions' => [
                    'Pilih salah satu dari tiga bentuk balok di bagian bawah papan.',
                    'Seret (drag) atau ketuk balok lalu ketuk posisi di papan 8×8 untuk menempatkannya.',
                    'Setiap baris atau kolom yang terisi penuh akan menghilang dan memberikan skor bonus.',
                    'Permainan berakhir ketika tidak ada bentuk balok tersisa yang muat di papan.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Klasik', 'sulit' => 'Tantangan'],
                'has_pause' => false,
                'max_score_per_sec' => 120,
                'max_score_cap' => 150000,
                'accent' => '#4E6B52',
                'soft' => '#E5EDE6',
                'tags' => ['Spasial', 'Santai', 'Drag & Drop'],
            ],
            [
                'slug' => 'number-merge',
                'title' => 'Number Merge',
                'category' => 'puzzle',
                'category_label' => 'Puzzle',
                'icon' => 'bi-plus-square-dotted',
                'short_desc' => 'Geser ubin angka yang sama untuk menggabungkannya menuju angka 2048 atau lebih.',
                'instructions' => [
                    'Geser papan ke atas, bawah, kiri, atau kanan menggunakan tombol panah, usap layar (swipe), atau tombol arah.',
                    'Dua ubin dengan angka sama yang bertabrakan akan bergabung menjadi nilai dua kali lipat.',
                    'Capai ubin 2048 untuk menang—atau lanjutkan bermain mengejar skor tertinggi.',
                    'Permainan berakhir ketika papan penuh dan tidak ada langkah penggabungan tersisa.',
                ],
                'difficulties' => ['mudah' => '4×4 (Target 512)', 'sedang' => '4×4 (Target 2048)', 'sulit' => '5×5 (Target 4096)'],
                'has_pause' => false,
                'max_score_per_sec' => 250,
                'max_score_cap' => 250000,
                'accent' => '#9B7E46',
                'soft' => '#F4ECD9',
                'tags' => ['Angka', 'Logika', 'Swipe'],
            ],
            [
                'slug' => 'sudoku',
                'title' => 'Sudoku',
                'category' => 'puzzle',
                'category_label' => 'Puzzle',
                'icon' => 'bi-grid-3x3',
                'short_desc' => 'Isi papan 9×9 sehingga angka 1–9 tidak berulang di baris, kolom, dan kotak 3×3.',
                'instructions' => [
                    'Pilih kotak kosong pada papan 9×9, lalu pilih angka 1–9 pada keypad.',
                    'Setiap baris, kolom, dan kotak 3×3 hanya boleh memuat satu kali tiap angka.',
                    'Gunakan tombol Petunjuk jika kamu menemui jalan buntu.',
                    'Indikator merah akan memberi tahu apabila ada angka yang melanggar aturan.',
                ],
                'difficulties' => ['mudah' => 'Mudah', 'sedang' => 'Sedang', 'sulit' => 'Sulit'],
                'has_pause' => true,
                'max_score_per_sec' => 25,
                'max_score_cap' => 5000,
                'accent' => '#536D7A',
                'soft' => '#E4ECEF',
                'tags' => ['Fokus', '9×9', 'Petunjuk'],
            ],
            [
                'slug' => 'minesweeper',
                'title' => 'Minesweeper',
                'category' => 'puzzle',
                'category_label' => 'Puzzle',
                'icon' => 'bi-flag',
                'short_desc' => 'Buka seluruh kotak aman dengan membaca petunjuk angka sambil menghindari ranjau.',
                'instructions' => [
                    'Ketuk kotak tertutup untuk membukanya. Angka menunjukkan jumlah ranjau di 8 kotak sekitarnya.',
                    'Gunakan mode Bendera (atau klik kanan di desktop) untuk menandai dugaan lokasi ranjau.',
                    'Langkah pertamamu dijamin aman.',
                    'Menang ketika semua kotak aman berhasil dibuka tanpa menyentuh ranjau.',
                ],
                'difficulties' => ['mudah' => '8×8 (10 ranjau)', 'sedang' => '10×10 (18 ranjau)', 'sulit' => '12×12 (30 ranjau)'],
                'has_pause' => true,
                'max_score_per_sec' => 25,
                'max_score_cap' => 5000,
                'accent' => '#9E5A52',
                'soft' => '#F4E3E1',
                'tags' => ['Deduksi', 'Bendera', 'Klasik'],
            ],
            [
                'slug' => 'memory-cards',
                'title' => 'Memory Cards',
                'category' => 'memori-bahasa',
                'category_label' => 'Memori dan Bahasa',
                'icon' => 'bi-layers',
                'short_desc' => 'Buka kartu berpasangan, latih ingatan visualmu dengan langkah seefisien mungkin.',
                'instructions' => [
                    'Ketuk kartu tertutup untuk membukanya dan lihat ikon alam di baliknya.',
                    'Buka kartu kedua untuk mencari pasangan dengan ikon yang sama.',
                    'Jika tidak cocok, kartu akan tertutup kembali—ingat posisinya!',
                    'Cocokkan seluruh pasangan untuk menang dan raih bonus efisiensi langkah.',
                ],
                'difficulties' => ['mudah' => '6 Pasang', 'sedang' => '8 Pasang', 'sulit' => '12 Pasang'],
                'has_pause' => true,
                'max_score_per_sec' => 30,
                'max_score_cap' => 5000,
                'accent' => '#7A6F9B',
                'soft' => '#ECE9F4',
                'tags' => ['Memori', 'Visual', 'Santai'],
            ],
            [
                'slug' => 'flow-connect',
                'title' => 'Flow Connect',
                'category' => 'strategi',
                'category_label' => 'Strategi',
                'icon' => 'bi-bezier2',
                'short_desc' => 'Hubungkan pasangan titik berwarna tanpa membuat jalur saling bertabrakan.',
                'instructions' => [
                    'Tekan dan seret (atau ketuk berurutan) dari satu titik berwarna ke pasangannya yang sama.',
                    'Jalur tidak boleh memotong atau menumpuk di atas jalur warna lain.',
                    'Tarik mundur jalurmu sendiri untuk memperbaiki rute.',
                    'Selesaikan semua pasangan warna untuk membuka level berikutnya!',
                ],
                'difficulties' => ['mudah' => '5×5', 'sedang' => '6×6', 'sulit' => '7×7'],
                'has_pause' => false,
                'max_score_per_sec' => 25,
                'max_score_cap' => 5000,
                'accent' => '#467B78',
                'soft' => '#E2EFEF',
                'tags' => ['Koneksi', 'Strategi', 'Tenang'],
            ],
            [
                'slug' => 'unblock-puzzle',
                'title' => 'Unblock Puzzle',
                'category' => 'puzzle',
                'category_label' => 'Puzzle',
                'icon' => 'bi-layout-wtf',
                'short_desc' => 'Geser balok penghalang agar balok utama berwarna hijau dapat meluncur keluar.',
                'instructions' => [
                    'Balok horizontal hanya dapat digeser ke kiri atau kanan; balok vertikal hanya ke atas atau bawah.',
                    'Seret balok atau gunakan tombol geser untuk membuka jalan di baris keluar.',
                    'Keluarkan balok utama menuju gerbang kanan untuk menyelesaikan level.',
                    'Selesaikan dengan jumlah gerakan sesedikit mungkin untuk skor lebih tinggi.',
                ],
                'difficulties' => ['mudah' => 'Level Awal', 'sedang' => 'Menengah', 'sulit' => 'Tantangan'],
                'has_pause' => false,
                'max_score_per_sec' => 25,
                'max_score_cap' => 5000,
                'accent' => '#8A6F52',
                'soft' => '#F1E9E0',
                'tags' => ['Geser', 'Level', 'Logika'],
            ],
            [
                'slug' => 'word-search',
                'title' => 'Word Search',
                'category' => 'memori-bahasa',
                'category_label' => 'Memori dan Bahasa',
                'icon' => 'bi-search',
                'short_desc' => 'Temukan kata-kata positif tersembunyi di grid huruf secara mendatar, menurun, atau diagonal.',
                'instructions' => [
                    'Lihat daftar kata yang tersembunyi sesuai tema pilihanmu.',
                    'Seret dari huruf pertama ke huruf terakhir kata (atau ketuk huruf awal lalu huruf akhir).',
                    'Kata bisa tersusun horizontal, vertikal, maupun diagonal (termasuk arah terbalik pada level sulit).',
                    'Temukan seluruh kata untuk menyelesaikan permainan dengan bonus waktu.',
                ],
                'difficulties' => ['mudah' => 'Alam & Tenang', 'sedang' => 'Perasaan & Jiwa', 'sulit' => 'Pengembangan Diri'],
                'has_pause' => true,
                'max_score_per_sec' => 30,
                'max_score_cap' => 6000,
                'accent' => '#5A7B56',
                'soft' => '#E7EFE5',
                'tags' => ['Kata', 'Tema', 'Fokus'],
            ],
            [
                'slug' => 'color-sort',
                'title' => 'Color Sort',
                'category' => 'strategi',
                'category_label' => 'Strategi',
                'icon' => 'bi-droplet-half',
                'short_desc' => 'Tuang cairan antar wadah hingga setiap tabung berisi satu warna yang seragam.',
                'instructions' => [
                    'Ketuk wadah sumber, lalu ketuk wadah tujuan untuk menuangkan lapisan warna teratas.',
                    'Cairan hanya bisa dituang ke wadah kosong atau di atas warna yang sama jika masih ada ruang.',
                    'Gunakan tombol Urungkan (Undo) jika ingin mencoba langkah berbeda.',
                    'Susun setiap warna dalam tabung terpisah untuk menyelesaikan level.',
                ],
                'difficulties' => ['mudah' => '4 Warna', 'sedang' => '6 Warna', 'sulit' => '8 Warna'],
                'has_pause' => false,
                'max_score_per_sec' => 25,
                'max_score_cap' => 5000,
                'accent' => '#A36B4F',
                'soft' => '#F4E8E1',
                'tags' => ['Warna', 'Santai', 'Undo'],
            ],
            [
                'slug' => 'snake',
                'title' => 'Snake',
                'category' => 'ketangkasan',
                'category_label' => 'Ketangkasan',
                'icon' => 'bi-sign-turn-right',
                'short_desc' => 'Kendalikan ular untuk mengumpulkan buah, tumbuh panjang, dan hindari benturan.',
                'instructions' => [
                    'Gunakan tombol panah / WASD di keyboard, usap layar (swipe), atau pad arah di layar sentuh.',
                    'Setiap buah menambah panjang ular dan skormu.',
                    'Hindari menabrak dinding arena maupun tubuh ular sendiri.',
                    'Gunakan tombol Jeda kapan pun kamu ingin beristirahat sejenak.',
                ],
                'difficulties' => ['mudah' => 'Santai', 'sedang' => 'Sedang', 'sulit' => 'Cepat'],
                'has_pause' => true,
                'max_score_per_sec' => 35,
                'max_score_cap' => 15000,
                'accent' => '#344638',
                'soft' => '#E2E9E3',
                'tags' => ['Refleks', 'Klasik', 'Touch & Keyboard'],
            ],
        ];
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

    public static function validateScore(array $game, int $score, int $serverElapsedSeconds, string $outcome, ?int $moves, string $difficulty): array
    {
        $effectiveSeconds = max(3, $serverElapsedSeconds);
        $maxCap = (int) ($game['max_score_cap'] ?? 10000);
        $maxByTime = (int) ceil(($effectiveSeconds + 5) * (int) ($game['max_score_per_sec'] ?? 50));

        // Untuk game puzzle dengan skor dasar penyelesaian, izinkan margin yang masuk akal.
        $allowedMax = min($maxCap, max(1200, $maxByTime));

        if ($score < 0 || $score > $allowedMax) {
            return ['ok' => false, 'reason' => 'Skor tidak berada dalam batas wajar permainan.'];
        }

        if ($game['slug'] === 'memory-cards' && $outcome === 'won') {
            $minPairs = match ($difficulty) {
                'sulit' => 12,
                'sedang' => 8,
                default => 6,
            };
            if ($moves !== null && $moves < $minPairs) {
                return ['ok' => false, 'reason' => 'Jumlah langkah tidak sesuai aturan permainan.'];
            }
        }

        return ['ok' => true, 'score' => $score, 'duration_seconds' => $serverElapsedSeconds];
    }
}
