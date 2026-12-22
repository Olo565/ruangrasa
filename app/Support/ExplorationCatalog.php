<?php

namespace App\Support;

class ExplorationCatalog
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function dailyChallenges(): array
    {
        return DailyChallengeCatalog::all();
    }

    /**
     * @return array<int, array{key: string, text: string, hint: string}>
     */
    public static function reflectionPrompts(): array
    {
        return [
            ['key' => 'tersenyum-hari-ini', 'text' => 'Apa yang membuatmu tersenyum hari ini?', 'hint' => 'Bisa sesederhana makanan enak, obrolan singkat, atau cuaca yang nyaman.'],
            ['key' => 'banyak-dipikirkan', 'text' => 'Apa hal yang paling banyak kamu pikirkan?', 'hint' => 'Tulis saja tanpa perlu langsung mencari solusi sekarang.'],
            ['key' => 'ingin-dilepaskan', 'text' => 'Apa yang ingin kamu lepaskan?', 'hint' => 'Perasaan, ekspektasi, atau hal yang di luar kendalimu.'],
            ['key' => 'pencapaian-kecil', 'text' => 'Apa pencapaian kecilmu hari ini?', 'hint' => 'Langkah kecil tetap berarti sebagai bagian dari perjalananmu.'],
            ['key' => 'kata-untuk-diri', 'text' => 'Apa yang ingin kamu katakan kepada dirimu sendiri?', 'hint' => 'Coba tulis dengan nada lembut seperti berbicara pada sahabat baik.'],
            ['key' => 'perbaiki-besok', 'text' => 'Hal apa yang ingin kamu perbaiki besok?', 'hint' => 'Pilih satu niat sederhana yang terasa mungkin dilakukan.'],
            ['key' => 'energi-hari-ini', 'text' => 'Apa yang paling menguras atau mengisi ulang energimu hari ini?', 'hint' => 'Mengenali pola energi membantu kamu menjaga batasan lebih nyaman.'],
            ['key' => 'belajar-pekan-ini', 'text' => 'Pelajaran kecil apa yang kamu temukan dari dirimu akhir-akhir ini?', 'hint' => 'Bisa tentang kebutuhanmu, kebiasaanmu, atau cara kamu merespons situasi.'],
            ['key' => 'terima-kasih-siapa', 'text' => 'Siapa atau hal apa yang ingin kamu ucapkan terima kasih hari ini?', 'hint' => 'Tidak harus hal besarâ€”bahkan hal rutin layak mendapat apresiasi.'],
            ['key' => 'kebutuhan-sekarang', 'text' => 'Apa yang paling kamu butuhkan saat ini?', 'hint' => 'Mungkin istirahat, ditemani, keheningan, atau sedikit waktu bermain.'],
            ['key' => 'momen-tenang', 'text' => 'Kapan momen paling tenang yang kamu rasakan hari ini?', 'hint' => 'Perhatikan suasana di sekitar momen tersebut.'],
            ['key' => 'batasan-sehat', 'text' => 'Batasan kecil apa yang ingin kamu jaga agar tetap nyaman?', 'hint' => 'Kamu berhak berkata "nanti" atau "belum bisa" saat tenaga sedang terbatas.'],
            ['key' => 'harapan-sederhana', 'text' => 'Apa satu hal sederhana yang kamu nantikan dalam beberapa hari ke depan?', 'hint' => 'Harapan kecil bisa menjadi jangkar yang menenangkan.'],
            ['key' => 'bangga-tanpa-alasan', 'text' => 'Hal apa dari dirimu sendiri yang sering kamu lupakan padahal patut dihargai?', 'hint' => 'Misalnya ketekunanmu, kebaikanmu, atau keberanianmu bertahan.'],
        ];
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    public static function achievements(): array
    {
        return [
            ['slug' => 'tes-pertama', 'title' => 'Langkah Awal Mengenal Diri', 'description' => 'Menyelesaikan tes pengenalan diri pertama.', 'category' => 'tes', 'icon' => 'bi-compass', 'metric' => 'tests_completed', 'target_value' => 1, 'sort_order' => 1],
            ['slug' => 'tiga-tes', 'title' => 'Penjelajah Diri', 'description' => 'Menyelesaikan 3 sesi tes pengenalan diri.', 'category' => 'tes', 'icon' => 'bi-patch-check', 'metric' => 'tests_completed', 'target_value' => 3, 'sort_order' => 2],
            ['slug' => 'tantangan-pertama', 'title' => 'Awal Kebiasaan Baik', 'description' => 'Menyelesaikan tantangan harian pertamamu.', 'category' => 'tantangan', 'icon' => 'bi-check2-circle', 'metric' => 'challenges_completed', 'target_value' => 1, 'sort_order' => 3],
            ['slug' => 'lima-tantangan', 'title' => 'Lima Langkah Kecil', 'description' => 'Menyelesaikan 5 tantangan harian.', 'category' => 'tantangan', 'icon' => 'bi-stars', 'metric' => 'challenges_completed', 'target_value' => 5, 'sort_order' => 4],
            ['slug' => 'lima-belas-tantangan', 'title' => 'Konsisten Merawat Diri', 'description' => 'Menyelesaikan 15 tantangan harian.', 'category' => 'tantangan', 'icon' => 'bi-trophy', 'metric' => 'challenges_completed', 'target_value' => 15, 'sort_order' => 5],
            ['slug' => 'game-pertama', 'title' => 'Waktunya Bermain', 'description' => 'Menyelesaikan sesi mini game pertamamu.', 'category' => 'game', 'icon' => 'bi-controller', 'metric' => 'games_played', 'target_value' => 1, 'sort_order' => 6],
            ['slug' => 'sepuluh-game', 'title' => 'Pemain Santai', 'description' => 'Menyelesaikan 10 sesi mini game di RuangRasa.', 'category' => 'game', 'icon' => 'bi-joystick', 'metric' => 'games_played', 'target_value' => 10, 'sort_order' => 7],
            ['slug' => 'lima-game-berbeda', 'title' => 'Kolektor Permainan', 'description' => 'Mencoba minimal 5 mini game yang berbeda.', 'category' => 'game', 'icon' => 'bi-grid-3x3-gap', 'metric' => 'distinct_games_played', 'target_value' => 5, 'sort_order' => 8],
            ['slug' => 'skor-tertinggi-baru', 'title' => 'Rekor Pribadi Baru', 'description' => 'Mencatat skor tertinggi baru di mini game.', 'category' => 'game', 'icon' => 'bi-graph-up-arrow', 'metric' => 'high_score_records', 'target_value' => 1, 'sort_order' => 9],
            ['slug' => 'refleksi-pertama', 'title' => 'Suara Hati Pertama', 'description' => 'Menjawab dan menyimpan pertanyaan refleksi pertama.', 'category' => 'refleksi', 'icon' => 'bi-chat-quote', 'metric' => 'reflections_completed', 'target_value' => 1, 'sort_order' => 10],
            ['slug' => 'tiga-refleksi', 'title' => 'Terbiasa Bercerita', 'description' => 'Menyelesaikan 3 aktivitas pertanyaan refleksi.', 'category' => 'refleksi', 'icon' => 'bi-feather', 'metric' => 'reflections_completed', 'target_value' => 3, 'sort_order' => 11],
            ['slug' => 'jurnal-konsisten', 'title' => 'Penulis yang Tekun', 'description' => 'Menulis minimal 5 entri di Jurnal Emosi.', 'category' => 'jurnal', 'icon' => 'bi-journal-bookmark', 'metric' => 'journals_written', 'target_value' => 5, 'sort_order' => 12],
            ['slug' => 'pemecah-puzzle', 'title' => 'Pemecah Puzzle', 'description' => 'Menyelesaikan 5 level pada permainan kategori Puzzle dan Logika.', 'category' => 'game', 'icon' => 'bi-puzzle', 'metric' => 'puzzle_levels_completed', 'target_value' => 5, 'sort_order' => 13],
            ['slug' => 'ahli-memori', 'title' => 'Ahli Memori', 'description' => 'Menyelesaikan minimal 3 level pada Memory Cards.', 'category' => 'game', 'icon' => 'bi-layers', 'metric' => 'memory_levels_completed', 'target_value' => 3, 'sort_order' => 14],
            ['slug' => 'penjelajah-level', 'title' => 'Penjelajah Level', 'description' => 'Menyelesaikan total 10 level di berbagai mini games.', 'category' => 'game', 'icon' => 'bi-flag-fill', 'metric' => 'total_levels_completed', 'target_value' => 10, 'sort_order' => 15],
            ['slug' => 'detektif-andal', 'title' => 'Detektif Andal', 'description' => 'Menyelesaikan 5 kasus pertama di Detektif Emosi.', 'category' => 'game', 'icon' => 'bi-search-heart', 'metric' => 'detective_levels_completed', 'target_value' => 5, 'sort_order' => 16],
            ['slug' => 'sahabat-empati', 'title' => 'Sahabat Empati', 'description' => 'Menyelesaikan 15 level kasus di Detektif Emosi.', 'category' => 'game', 'icon' => 'bi-heart-fill', 'metric' => 'detective_levels_completed', 'target_value' => 15, 'sort_order' => 17],
        ];
    }
}
