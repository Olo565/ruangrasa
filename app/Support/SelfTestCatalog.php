<?php

namespace App\Support;

class SelfTestCatalog
{
    /**
     * @return array<int, array<string, mixed>>
     */
    public static function all(): array
    {
        return [
            self::emotionRecognition(),
            self::who5(),
            self::stressReflection(),
            self::sleepHabits(),
        ];
    }

    public static function find(string $slug): ?array
    {
        foreach (self::all() as $test) {
            if ($test['slug'] === $slug) {
                return $test;
            }
        }

        // Keep archived instruments addressable for existing result pages, but
        // never expose an unlicensed/inactive instrument for new attempts.
        if ($slug === 'pss-10') {
            return self::pss10();
        }
        if ($slug === 'kepribadian-ringan') {
            return self::lightPersonality();
        }

        return null;
    }

    private static function stressReflection(): array
    {
        $options = [
            ['label' => 'Hampir tidak pernah', 'value' => 0],
            ['label' => 'Sesekali', 'value' => 1],
            ['label' => 'Beberapa kali', 'value' => 2],
            ['label' => 'Sering', 'value' => 3],
        ];

        $questions = [
            ['text' => 'Saat tekanan muncul, saya bisa berhenti sejenak untuk menyadari apa yang sedang saya rasakan.', 'dimension' => 'kesadaran'],
            ['text' => 'Saya dapat memilih satu langkah kecil yang berada dalam kendali saya.', 'dimension' => 'langkah_kecil'],
            ['text' => 'Saya memberi waktu istirahat singkat ketika mulai merasa kewalahan.', 'dimension' => 'pemulihan'],
            ['text' => 'Saya meminta dukungan atau menjelaskan kebutuhan saya kepada orang yang dipercaya.', 'dimension' => 'dukungan'],
            ['text' => 'Saya memecah tugas besar menjadi bagian yang lebih mudah dimulai.', 'dimension' => 'langkah_kecil'],
            ['text' => 'Saya menjaga kebutuhan dasar seperti makan, minum, dan waktu tidur saat hari terasa berat.', 'dimension' => 'pemulihan'],
            ['text' => 'Saya bisa membedakan hal yang perlu ditangani sekarang dari hal yang dapat menunggu.', 'dimension' => 'batas_kendali'],
            ['text' => 'Saya berbicara kepada diri sendiri dengan cukup ramah setelah mengalami hari yang sulit.', 'dimension' => 'welas_diri'],
        ];

        foreach ($questions as &$question) {
            $question['options'] = $options;
        }
        unset($question);

        return [
            'slug' => 'refleksi-stres',
            'title' => 'Refleksi Kebiasaan Mengelola Stres',
            'subtitle' => 'Meninjau strategi sehari-hari yang terasa membantu saat menghadapi tekanan.',
            'description' => 'Refleksi RuangRasa buatan sendiri. Ini bukan PSS-10, bukan instrumen klinis tervalidasi, dan tidak mengukur tingkat stres atau memberi diagnosis.',
            'instrument' => 'Refleksi RuangRasa (non-klinis; bukan PSS-10)',
            'estimated_minutes' => 3,
            'icon' => 'bi-wind',
            'max_score' => 24,
            'is_validated' => false,
            'sort_order' => 3,
            'intro' => 'Pilih seberapa sering kebiasaan tersebut terasa sesuai dengan dua minggu terakhir. Tidak ada jawaban benar atau salah.',
            'disclaimer' => 'Skor ini hanya ringkasan jawaban refleksi dan tidak memiliki ambang rendah/sedang/tinggi. Hasil bukan ukuran klinis maupun pengganti bantuan profesional.',
            'questions' => $questions,
            'scoring_mode' => 'reflection',
            'interpret' => static function (int $score, array $breakdown): array {
                $dimensions = $breakdown['dimensions'] ?? [];
                arsort($dimensions);
                $strongest = array_key_first($dimensions);
                $lowest = array_key_last($dimensions);

                return [
                    'level_key' => 'refleksi',
                    'level_label' => 'Ringkasan kebiasaan refleksi ('.$score.'/24)',
                    'summary' => 'Skor hanya menjumlahkan pilihan jawabanmu dan tidak memiliki kategori klinis. Dari jawabanmu, “'.str_replace('_', ' ', (string) $strongest).'” paling sering kamu rasakan membantu; “'.str_replace('_', ' ', (string) $lowest).'” bisa menjadi topik eksplorasi jika terasa relevan.',
                    'tips' => [
                        'Pilih satu kebiasaan yang terasa paling realistis untuk dipertahankan minggu ini.',
                        'Jika tekanan terasa berat atau menetap, pertimbangkan berbicara dengan orang tepercaya atau tenaga profesional.',
                    ],
                    'recommendations' => [
                        ['label' => 'Tulis Jurnal Refleksi', 'route' => 'journal.create', 'icon' => 'bi-journal-text'],
                        ['label' => 'Buka Tantangan Harian', 'url' => '/eksplorasi?bagian=tantangan', 'icon' => 'bi-check2-circle'],
                    ],
                ];
            },
        ];
    }

    private static function emotionRecognition(): array
    {
        $options = [
            ['label' => 'Jarang sekali', 'value' => 1],
            ['label' => 'Kadang-kadang', 'value' => 2],
            ['label' => 'Sering', 'value' => 3],
            ['label' => 'Hampir selalu', 'value' => 4],
        ];

        return [
            'slug' => 'pengenalan-emosi',
            'title' => 'Tes Pengenalan Emosi',
            'subtitle' => 'Mengenali seberapa peka kamu membaca dan menamai perasaan sehari-hari.',
            'description' => 'Refleksi ringan tentang kebiasaanmu menyadari sinyal tubuh, membedakan emosi, dan memberi ruang aman sebelum bereaksi.',
            'instrument' => 'Refleksi RuangRasa (non-klinis)',
            'estimated_minutes' => 3,
            'icon' => 'bi-emoji-smile',
            'max_score' => 40,
            'is_validated' => false,
            'sort_order' => 1,
            'intro' => 'Pilih jawaban yang paling menggambarkan kebiasaanmu dalam beberapa minggu terakhir. Tidak ada jawaban benar atau salah.',
            'disclaimer' => 'Tes ini merupakan sarana refleksi pribadi untuk mengenal kebiasaan emosionalmu, bukan alat diagnostik atau pengganti pemeriksaan psikolog/tenaga kesehatan.',
            'questions' => [
                ['text' => 'Saya menyadari ketika suasana hati saya mulai berubah di tengah aktivitas.', 'options' => $options, 'dimension' => 'kesadaran'],
                ['text' => 'Saya dapat menyebutkan nama emosi yang sedang saya rasakan selain kata "baik" atau "buruk".', 'options' => $options, 'dimension' => 'pelabelan'],
                ['text' => 'Saya peka terhadap sinyal tubuh (seperti bahu tegang, napas cepat, atau lelah) saat emosi muncul.', 'options' => $options, 'dimension' => 'kesadaran'],
                ['text' => 'Saya memahami hal atau situasi yang biasanya memicu rasa kesal atau khawatir.', 'options' => $options, 'dimension' => 'pemahaman'],
                ['text' => 'Saya mampu membedakan antara rasa lelah fisik dan rasa kecewa atau sedih.', 'options' => $options, 'dimension' => 'pelabelan'],
                ['text' => 'Ketika emosi terasa kuat, saya memberi jeda sejenak sebelum mengambil keputusan atau membalas pesan.', 'options' => $options, 'dimension' => 'regulasi'],
                ['text' => 'Saya membolehkan diri merasakan emosi yang kurang nyaman tanpa langsung menyalahkan diri sendiri.', 'options' => $options, 'dimension' => 'penerimaan'],
                ['text' => 'Saya dapat menceritakan perasaan saya dengan cukup jelas kepada orang yang saya percaya atau lewat tulisan.', 'options' => $options, 'dimension' => 'ekspresi'],
                ['text' => 'Saya menyadari ketika suasana hati saya ikut memengaruhi cara saya berbicara dengan orang lain.', 'options' => $options, 'dimension' => 'kesadaran'],
                ['text' => 'Setelah hari yang penuh tekanan, saya meluangkan waktu singkat untuk menanyakan pada diri sendiri: "Apa yang paling saya butuhkan?"', 'options' => $options, 'dimension' => 'regulasi'],
            ],
            'interpret' => static function (int $score, array $breakdown): array {
                if ($score >= 32) {
                    return [
                        'level_key' => 'peka',
                        'level_label' => 'Kepekaan Emosi Berkembang Baik',
                        'summary' => 'Kamu cukup terbiasa mengenali, menamai, dan memberi ruang bagi perasaan yang muncul. Kebiasaan ini membantu kamu merespons hari dengan lebih sadar.',
                        'tips' => [
                            'Pertahankan kebiasaan check-in singkat di saat transisi pagi atau malam.',
                            'Gunakan Jurnal Emosi untuk mencatat pola pemicu yang berulang.',
                            'Coba berbagi atau mendengarkan musik tenang saat energi sedang menurun.',
                        ],
                        'recommendations' => [
                            ['label' => 'Tulis Jurnal Refleksi', 'route' => 'journal.create', 'icon' => 'bi-journal-text'],
                            ['label' => 'Mainkan Memory Cards', 'url' => '/eksplorasi/game/memory-cards', 'icon' => 'bi-grid-3x3-gap'],
                        ],
                    ];
                }
                if ($score >= 21) {
                    return [
                        'level_key' => 'tumbuh',
                        'level_label' => 'Sedang Mengenal Pola Rasa',
                        'summary' => 'Kamu sudah cukup sering menyadari perasaanmu, terutama saat emosi terasa kuat. Di momen yang sibuk, memberi nama yang lebih spesifik pada emosi bisa membuatmu lebih lega.',
                        'tips' => [
                            'Saat merasa "kurang enak", coba pilih satu kata lebih spesifik: lelah, cemas, kecewa, atau rindu.',
                            'Gunakan fitur Check-in harian untuk memantau perubahan rasa dalam 7 hari.',
                            'Ambil jeda 3 menit saat bahu atau rahang mulai terasa tegang.',
                        ],
                        'recommendations' => [
                            ['label' => 'Check-in Perasaan', 'route' => 'mood.index', 'icon' => 'bi-heart-pulse'],
                            ['label' => 'Tantangan Harian', 'url' => '/eksplorasi?bagian=tantangan', 'icon' => 'bi-check2-circle'],
                        ],
                    ];
                }

                return [
                    'level_key' => 'awal',
                    'level_label' => 'Tahap Awal Mengenali Emosi',
                    'summary' => 'Tidak apa-apa jika saat ini kamu belum terbiasa menamai apa yang dirasakan. Kesibukan atau kebiasaan menahan emosi sering membuat sinyal diri terasa samar.',
                    'tips' => [
                        'Mulai dari hal paling sederhana: perhatikan apakah tubuhmu terasa ringan, berat, atau tegang hari ini.',
                        'Gunakan kalimat pendek seperti "Hari ini aku merasa..." tanpa perlu menjelaskan semuanya.',
                        'Jawab satu pertanyaan refleksi ringan setiap hari untuk membangun kebiasaan baru.',
                    ],
                    'recommendations' => [
                        ['label' => 'Pertanyaan Refleksi', 'url' => '/eksplorasi?bagian=refleksi', 'icon' => 'bi-chat-quote'],
                        ['label' => 'Bercerita dengan Teman Curhat', 'route' => 'chat.index', 'icon' => 'bi-chat-heart'],
                    ],
                ];
            },
        ];
    }

    private static function who5(): array
    {
        $options = [
            ['label' => 'Tidak pernah', 'value' => 0],
            ['label' => 'Sesekali', 'value' => 1],
            ['label' => 'Kurang dari separuh waktu', 'value' => 2],
            ['label' => 'Lebih dari separuh waktu', 'value' => 3],
            ['label' => 'Sebagian besar waktu', 'value' => 4],
            ['label' => 'Sepanjang waktu', 'value' => 5],
        ];

        return [
            'slug' => 'who-5',
            'title' => 'Tes Refleksi Diri (WHO-5)',
            'subtitle' => 'Indeks Kesejahteraan WHO-5 untuk merefleksikan kondisi 2 minggu terakhir.',
            'description' => 'Indeks kesejahteraan subjektif lima butir WHO-5 untuk dua minggu terakhir. Versi Bahasa Indonesia telah diuji pada sampel masyarakat Indonesia dalam konteks pandemi; hasil tetap bukan diagnosis dan konteks validasi perlu diperhatikan.',
            'instrument' => 'WHO-5 Well-Being Index (WHO, 2024; versi Indonesia diteliti Latifa dkk., 2023)',
            'source_url' => 'https://www.who.int/publications/m/item/who-ucn-msd-mhe-2024.01',
            'license' => 'CC BY-NC-SA 3.0 IGO; penggunaan hanya untuk tujuan nonkomersial dengan atribusi dan berbagi serupa.',
            'estimated_minutes' => 2,
            'icon' => 'bi-sun',
            'max_score' => 100,
            'is_validated' => true,
            'sort_order' => 2,
            'intro' => 'Silakan tandai jawaban yang paling mendekati perasaanmu selama 2 minggu terakhir. Skor mentah (0–25) dikalikan 4 untuk menghasilkan indeks refleksi 0–100 sesuai pedoman WHO-5.',
            'disclaimer' => 'WHO-5 adalah kuesioner penapisan kesejahteraan umum dan bukan diagnosis depresi atau gangguan mental. Bila skormu rendah secara konsisten atau kamu merasa kewalahan, pertimbangkan berdiskusi dengan psikolog, dokter, atau orang terpercaya.',
            'questions' => [
                ['text' => 'Selama 2 minggu terakhir, saya merasa ceria dan bersemangat.', 'options' => $options, 'dimension' => 'kesejahteraan'],
                ['text' => 'Selama 2 minggu terakhir, saya merasa tenang dan rileks.', 'options' => $options, 'dimension' => 'kesejahteraan'],
                ['text' => 'Selama 2 minggu terakhir, saya merasa aktif dan bertenaga.', 'options' => $options, 'dimension' => 'kesejahteraan'],
                ['text' => 'Selama 2 minggu terakhir, saya bangun tidur dengan perasaan segar dan cukup beristirahat.', 'options' => $options, 'dimension' => 'kesejahteraan'],
                ['text' => 'Selama 2 minggu terakhir, kehidupan sehari-hari saya dipenuhi hal-hal yang menarik bagi saya.', 'options' => $options, 'dimension' => 'kesejahteraan'],
            ],
            'scoring_mode' => 'who5',
            'interpret' => static function (int $score, array $breakdown): array {
                $raw = (int) ($breakdown['raw_score'] ?? round($score / 4));
                $belowSuggestedThreshold = $score < 50;

                return [
                    'level_key' => $belowSuggestedThreshold ? 'check_in' : 'wellbeing_index',
                    'level_label' => 'Indeks kesejahteraan subjektif: '.$score.'/100',
                    'summary' => $belowSuggestedThreshold
                        ? 'Skor WHO-5 kamu '.$score.'/100 (skor mentah '.$raw.'/25), di bawah ambang yang disarankan WHO untuk mempertimbangkan penilaian lebih lanjut. Ini bukan diagnosis; hasil perlu dipahami bersama keadaan dan konteksmu.'
                        : 'Skor WHO-5 kamu '.$score.'/100 (skor mentah '.$raw.'/25). WHO-5 merangkum kesejahteraan subjektif dua minggu terakhir; skor ini bukan diagnosis dan tidak membagi hasil ke kategori klinis.' ,
                    'tips' => $belowSuggestedThreshold
                        ? ['Pertimbangkan berbicara dengan psikolog, dokter, atau orang tepercaya jika perasaan ini menetap atau mengganggu keseharian.', 'Pilih satu langkah perawatan diri kecil yang terasa mungkin hari ini.']
                        : ['Perhatikan kegiatan dan dukungan yang terasa membantu selama dua minggu terakhir.', 'Kamu dapat mengulang refleksi sesuai kebutuhan; perubahan skor tidak dengan sendirinya memastikan perubahan kondisi klinis.'],
                    'recommendations' => [
                        ['label' => 'Tulis Jurnal Refleksi', 'route' => 'journal.create', 'icon' => 'bi-journal-text'],
                        ['label' => 'Halaman Bantuan & Dukungan', 'route' => 'help', 'icon' => 'bi-question-circle'],
                    ],
                ];
            },
        ];
    }

    private static function pss10(): array
    {
        $options = [
            ['label' => 'Tidak pernah', 'value' => 0],
            ['label' => 'Hampir tidak pernah', 'value' => 1],
            ['label' => 'Kadang-kadang', 'value' => 2],
            ['label' => 'Cukup sering', 'value' => 3],
            ['label' => 'Sangat sering', 'value' => 4],
        ];

        return [
            'slug' => 'pss-10',
            'title' => 'Tes Kebiasaan Mengelola Stres (PSS-10)',
            'subtitle' => 'Perceived Stress Scale (PSS-10) untuk menilai stres yang dirasakan sebulan terakhir.',
            'description' => 'Instrumen tervalidasi Cohen dkk. (10 pertanyaan, dengan pembalikan skor pada butir 4, 5, 7, dan 8) untuk memahami seberapa besar tekanan terasa dalam satu bulan terakhir.',
            'instrument' => 'PSS-10 Perceived Stress Scale (Tervalidasi)',
            'estimated_minutes' => 4,
            'icon' => 'bi-wind',
            'max_score' => 40,
            'is_validated' => true,
            'sort_order' => 3,
            'intro' => 'Pertanyaan berikut menanyakan perasaan dan pikiranmu selama 1 bulan terakhir. Pada setiap nomor, pilih seberapa sering kamu merasakan atau memikirkannya.',
            'disclaimer' => 'PSS-10 mengukur tingkat stres yang dirasakan secara subjektif untuk refleksi, bukan diagnosis gangguan kecemasan, depresi, atau penyakit mental. Skor tinggi berarti beban terasa berat dan bisa menjadi alasan baik untuk mencari dukungan profesional.',
            'questions' => [
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa kesal karena sesuatu terjadi secara tidak terduga?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa tidak mampu mengendalikan hal-hal penting dalam hidupmu?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa gugup atau tertekan?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa yakin mampu menangani masalah pribadimu?', 'options' => $options, 'reverse' => true, 'dimension' => 'koping'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa berbagai hal berjalan sesuai harapanmu?', 'options' => $options, 'reverse' => true, 'dimension' => 'koping'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa tidak sanggup mengatasi semua hal yang harus kamu lakukan?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu mampu mengendalikan rasa jengkel dalam hidupmu?', 'options' => $options, 'reverse' => true, 'dimension' => 'koping'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa mampu menguasai keadaan?', 'options' => $options, 'reverse' => true, 'dimension' => 'koping'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa marah karena hal-hal yang terjadi di luar kendalimu?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
                ['text' => 'Dalam sebulan terakhir, seberapa sering kamu merasa kesulitan menumpuk begitu tinggi sehingga tidak mampu mengatasinya?', 'options' => $options, 'reverse' => false, 'dimension' => 'tekanan'],
            ],
            'interpret' => static function (int $score, array $breakdown): array {
                if ($score <= 13) {
                    return [
                        'level_key' => 'rendah',
                        'level_label' => 'Stres yang Dirasakan Rendah ('.$score.'/40)',
                        'summary' => 'Skor PSS-10 kamu berada pada rentang rendah (0–13). Kamu terlihat cukup mampu menjaga keseimbangan saat menghadapi tuntutan dalam sebulan terakhir.',
                        'tips' => [
                            'Tetap jaga kebiasaan istirahat dan batasan waktu yang sudah bekerja baik.',
                            'Gunakan tantangan ringan harian untuk menjaga ritme yang sehat.',
                        ],
                        'recommendations' => [
                            ['label' => 'Tantangan Harian', 'url' => '/eksplorasi?bagian=tantangan', 'icon' => 'bi-check2-circle'],
                            ['label' => 'Mainkan Flow Connect', 'url' => '/eksplorasi/game/flow-connect', 'icon' => 'bi-bezier2'],
                        ],
                    ];
                }
                if ($score <= 26) {
                    return [
                        'level_key' => 'sedang',
                        'level_label' => 'Stres yang Dirasakan Sedang ('.$score.'/40)',
                        'summary' => 'Skor PSS-10 kamu berada pada rentang sedang (14–26). Wajar sekali jika ada beberapa hal yang terasa cukup menumpuk belakangan ini.',
                        'tips' => [
                            'Pecah daftar tugas menjadi langkah kecil yang bisa dikerjakan satu per satu.',
                            'Sisihkan waktu 5–10 menit tanpa notifikasi setiap hari untuk menghela napas.',
                            'Tuliskan hal yang ada di luar kendalimu agar pikiran terasa lebih lega.',
                        ],
                        'recommendations' => [
                            ['label' => 'Tulis Jurnal Refleksi', 'route' => 'journal.create', 'icon' => 'bi-journal-text'],
                            ['label' => 'Dengarkan Musik Tenang', 'route' => 'music.index', 'icon' => 'bi-music-note-beamed'],
                        ],
                    ];
                }

                return [
                    'level_key' => 'tinggi',
                    'level_label' => 'Stres yang Dirasakan Tinggi ('.$score.'/40)',
                    'summary' => 'Skor PSS-10 kamu berada pada rentang tinggi (27–40). Ini bukan penilaian atas kelemahanmu, melainkan sinyal bahwa tekanan sebulan terakhir mungkin sedang cukup berat untuk ditanggung sendirian.',
                    'tips' => [
                        'Kurangi beban yang bisa ditunda dan fokus pada kebutuhan dasar: makan, minum, dan tidur.',
                        'Pertimbangkan berbicara dengan teman terpercaya, keluarga, atau psikolog untuk mendapat dukungan.',
                        'Gunakan Ruang Tenang atau latihan napas singkat di Beranda saat pikiran terasa penuh.',
                    ],
                    'recommendations' => [
                        ['label' => 'Bercerita di Teman Curhat', 'route' => 'chat.index', 'icon' => 'bi-chat-heart'],
                        ['label' => 'Bantuan & Layanan Dukungan', 'route' => 'help', 'icon' => 'bi-question-circle'],
                    ],
                ];
            },
        ];
    }

    private static function sleepHabits(): array
    {
        $options = [
            ['label' => 'Hampir tidak pernah', 'value' => 0],
            ['label' => 'Kadang-kadang', 'value' => 1],
            ['label' => 'Sering', 'value' => 2],
            ['label' => 'Hampir setiap hari', 'value' => 3],
        ];

        return [
            'slug' => 'kebiasaan-tidur',
            'title' => 'Tes Kebiasaan Tidur',
            'subtitle' => 'Meninjau rutinitas sebelum tidur dan rasa segar ketika bangun.',
            'description' => 'Refleksi praktis mengenai konsistensi jam tidur, paparan layar malam hari, konsumsi kafein, dan kualitas istirahat harianmu.',
            'instrument' => 'Refleksi Higienitas Tidur (non-klinis)',
            'estimated_minutes' => 3,
            'icon' => 'bi-moon-stars',
            'max_score' => 24,
            'is_validated' => false,
            'sort_order' => 4,
            'intro' => 'Jawab sesuai kebiasaan tidurmu selama 2 minggu terakhir untuk melihat area kecil yang bisa membuat istirahat terasa lebih nyaman.',
            'disclaimer' => 'Tes ini membantu meninjau kebiasaan tidur harian dan bukan diagnosis gangguan tidur medis (seperti insomnia klinis atau sleep apnea). Jika keluhan tidur mengganggu keseharianmu dalam waktu lama, konsultasikan dengan dokter.',
            'questions' => [
                ['text' => 'Saya tidur dan bangun pada jam yang relatif konsisten, termasuk saat akhir pekan.', 'options' => $options, 'dimension' => 'jadwal'],
                ['text' => 'Saya mengurangi paparan layar ponsel/laptop sekitar 30–60 menit sebelum tidur.', 'options' => $options, 'dimension' => 'rutinitas'],
                ['text' => 'Saya menghindari kopi, teh berkafein, atau minuman berenergi pada sore hingga malam hari.', 'options' => $options, 'dimension' => 'gaya_hidup'],
                ['text' => 'Tempat tidur saya terasa cukup tenang, nyaman, dan redup untuk beristirahat.', 'options' => $options, 'dimension' => 'lingkungan'],
                ['text' => 'Saya memiliki kebiasaan penenang sebelum tidur (seperti membaca, doa, napas pelan, atau menulis jurnal).', 'options' => $options, 'dimension' => 'rutinitas'],
                ['text' => 'Saat terbangun di pagi hari, tubuh saya terasa cukup pulih dan segar.', 'options' => $options, 'dimension' => 'kualitas'],
                ['text' => 'Saya biasanya dapat tertidur dalam waktu yang wajar tanpa terlalu lama memikirkan banyak hal.', 'options' => $options, 'dimension' => 'kualitas'],
                ['text' => 'Di siang hari, saya dapat beraktivitas tanpa rasa kantuk berlebihan yang mengganggu.', 'options' => $options, 'dimension' => 'kualitas'],
            ],
            'interpret' => static function (int $score, array $breakdown): array {
                if ($score >= 19) {
                    return [
                        'level_key' => 'baik',
                        'level_label' => 'Rutinitas Tidur Cukup Terawat',
                        'summary' => 'Kebiasaan tidurmu sudah cukup mendukung pemulihan tubuh dan pikiran. Konsistensi kecil seperti ini membantu menjaga suasana hati tetap stabil.',
                        'tips' => [
                            'Pertahankan jadwal tidur yang terasa nyaman untuk ritmemu.',
                            'Tetap beri jeda tenang sebelum tidur meski jadwal sedang padat.',
                        ],
                        'recommendations' => [
                            ['label' => 'Musik Pengantar Istirahat', 'route' => 'music.index', 'icon' => 'bi-music-note-beamed'],
                            ['label' => 'Mainkan Color Sort Santai', 'url' => '/eksplorasi/game/color-sort', 'icon' => 'bi-palette'],
                        ],
                    ];
                }
                if ($score >= 11) {
                    return [
                        'level_key' => 'cukup',
                        'level_label' => 'Ada Ruang untuk Lebih Nyaman',
                        'summary' => 'Sebagian kebiasaan tidurmu sudah baik, namun ada beberapa hal kecil (seperti layar sebelum tidur atau jadwal yang berubah-ubah) yang mungkin membuat tidur belum maksimal.',
                        'tips' => [
                            'Pilih satu perubahan ringan selama 3 hari: misalnya meredupkan lampu 30 menit lebih awal.',
                            'Tulis pikiran yang masih ramai di Jurnal sebelum berbaring.',
                        ],
                        'recommendations' => [
                            ['label' => 'Tulis Jurnal Malam', 'route' => 'journal.create', 'icon' => 'bi-journal-text'],
                            ['label' => 'Tantangan Harian', 'url' => '/eksplorasi?bagian=tantangan', 'icon' => 'bi-check2-circle'],
                        ],
                    ];
                }

                return [
                    'level_key' => 'perlu_rutinitas',
                    'level_label' => 'Tubuhmu Mungkin Butuh Jeda Istirahat',
                    'summary' => 'Rutinitas tidurmu belakangan terlihat cukup tidak menentu. Tidak perlu mengubah semuanya sekaligus—satu kebiasaan kecil yang ramah sudah cukup sebagai awal.',
                    'tips' => [
                        'Coba kurangi konsumsi kafein setelah pukul 15.00.',
                        'Gunakan musik ambient tenang atau latihan napas pendek sebelum tidur.',
                        'Jika sulit tidur terus berlanjut berminggu-minggu, pertimbangkan berkonsultasi dengan tenaga kesehatan.',
                    ],
                    'recommendations' => [
                        ['label' => 'Dengarkan Musik Tenang', 'route' => 'music.index', 'icon' => 'bi-music-note-beamed'],
                        ['label' => 'Pertanyaan Refleksi', 'url' => '/eksplorasi?bagian=refleksi', 'icon' => 'bi-chat-quote'],
                    ],
                ];
            },
        ];
    }

    private static function lightPersonality(): array
    {
        return [
            'slug' => 'kepribadian-ringan',
            'title' => 'Tes Kepribadian Ringan',
            'subtitle' => 'Temukan gaya refleksi dan cara unikmu mengisi ulang energi.',
            'description' => 'Kuis ringan yang menyenangkan untuk mengenal kecenderungan alamimu: Pengamat Tenang, Pendengar Hangat, Pengeksplor Kreatif, atau Penata Langkah.',
            'instrument' => 'Kuis Refleksi Gaya Diri (hiburan & pengenalan diri)',
            'estimated_minutes' => 3,
            'icon' => 'bi-stars',
            'max_score' => 8,
            'is_validated' => false,
            'sort_order' => 5,
            'scoring_mode' => 'archetype',
            'intro' => 'Pilih jawaban yang paling terasa seperti dirimu saat sedang santai atau menghadapi hari baru. Tidak ada tipe yang lebih baik dari yang lain!',
            'disclaimer' => 'Kuis kepribadian ini dibuat sebagai sarana refleksi ringan dan hiburan, bukan tes psikologi klinis atau penilaian kepribadian formal.',
            'questions' => [
                [
                    'text' => 'Setelah pekan yang panjang, cara paling nyaman untuk mengisi ulang energi adalah...',
                    'options' => [
                        ['label' => 'Menikmati waktu tenang sendiri dengan secangkir minuman hangat', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Mengobrol santai dengan satu atau dua teman terdekat', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Mencoba hal baru, menggambar, mendengarkan musik, atau jalan sore', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Merapikan ruangan dan menyusun rencana minggu depan', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Saat sedang menghadapi masalah kecil, reaksi pertamamu biasanya...',
                    'options' => [
                        ['label' => 'Mundur sebentar untuk mengamati situasinya dengan tenang', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Mencari sudut pandang dari seseorang yang kupercaya', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Memikirkan beberapa cara kreatif yang berbeda dari biasanya', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Membuat daftar langkah praktis dari yang paling mudah', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Jika punya satu jam luang tanpa notifikasi, kamu paling tergoda untuk...',
                    'options' => [
                        ['label' => 'Duduk tenang, membaca buku, atau menulis catatan pribadi', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Menyapa teman lama atau mengecek kabar keluarga', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Bermain puzzle seru atau mencari lagu baru', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Menyelesaikan satu tugas tertunda supaya pikiran lega', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Orang terdekat mungkin sering mengenalmu sebagai pribadi yang...',
                    'options' => [
                        ['label' => 'Tenang, bijak, dan jeli melihat detail kecil', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Hangat, peduli, dan enak diajak bercerita', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Penasaran, imajinatif, dan penuh ide segar', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Rapi, dapat diandalkan, dan terstruktur', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Ketika menulis jurnal atau refleksi, gaya yang paling terasa natural adalah...',
                    'options' => [
                        ['label' => 'Merenungi makna di balik kejadian hari ini', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Menuliskan percakapan dan perasaan tentang orang-orang tercinta', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Mencatat ide acak, kutipan, atau daftar hal menarik', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Menulis poin singkat: yang selesai, yang tertunda, dan target besok', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Jenis permainan santai yang paling bikin kamu betah adalah...',
                    'options' => [
                        ['label' => 'Permainan tenang yang butuh fokus mendalam seperti Sudoku', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Permainan warna atau kata yang ringan dan menyenangkan', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Permainan pola dan jalur seperti Flow Connect atau Block Puzzle', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Permainan strategi berlevel seperti Unblock Puzzle atau Minesweeper', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Kalimat penyemangat yang paling mengena buatmu adalah...',
                    'options' => [
                        ['label' => '"Pelan tidak apa-apa, yang penting kamu hadir sepenuhnya."', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => '"Kamu tidak harus menanggung semuanya sendirian."', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => '"Selalu ada cara baru untuk melihat hari ini."', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => '"Satu langkah kecil yang rapi sudah cukup untuk hari ini."', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
                [
                    'text' => 'Di tengah ruangan yang ramai, biasanya kamu akan...',
                    'options' => [
                        ['label' => 'Memilih sudut nyaman untuk mengamati suasana', 'value' => 1, 'trait' => 'pengamat'],
                        ['label' => 'Asyik mengobrol hangat dengan seseorang di dekatmu', 'value' => 2, 'trait' => 'pendengar'],
                        ['label' => 'Berpindah dari satu topik menarik ke topik lain', 'value' => 3, 'trait' => 'eksplorer'],
                        ['label' => 'Membantu memastikan acara berjalan lancar', 'value' => 4, 'trait' => 'penata'],
                    ],
                ],
            ],
            'interpret' => static function (int $score, array $breakdown): array {
                $traits = $breakdown['traits'] ?? ['pengamat' => 0, 'pendengar' => 0, 'eksplorer' => 0, 'penata' => 0];
                arsort($traits);
                $top = (string) array_key_first($traits);

                $profiles = [
                    'pengamat' => [
                        'label' => 'Pengamat Tenang',
                        'summary' => 'Kamu cenderung memproses dunia dengan hening dan mendalam. Kekuatanmu ada pada ketelitian membaca suasana serta kemampuan menemukan kedamaian di tengah hal sederhana.',
                        'tips' => ['Beri dirimu jeda tenang tanpa merasa bersalah.', 'Jurnal refleksi malam hari sangat cocok untuk merangkai pikiranmu.'],
                        'rec' => ['label' => 'Mainkan Sudoku', 'url' => '/eksplorasi/game/sudoku', 'icon' => 'bi-grid-3x3'],
                    ],
                    'pendengar' => [
                        'label' => 'Pendengar Hangat',
                        'summary' => 'Koneksi emosional adalah hal yang berarti bagimu. Kamu mudah berempati, suka mendengarkan cerita orang lain, dan merasa lebih ringan ketika bisa berbagi rasa.',
                        'tips' => ['Jangan lupa menanyakan kabar dirimu sendiri sehangat caramu menyapa orang lain.', 'Gunakan Teman Curhat atau Musik Tenang saat ingin ditemani.'],
                        'rec' => ['label' => 'Mainkan Word Search', 'url' => '/eksplorasi/game/word-search', 'icon' => 'bi-search'],
                    ],
                    'eksplorer' => [
                        'label' => 'Pengeksplor Kreatif',
                        'summary' => 'Kamu menyukai variasi, ide segar, dan kebebasan berekspresi. Rutinitas terasa lebih hidup ketika diselipi rasa penasaran dan permainan yang memantik imajinasi.',
                        'tips' => ['Cobalah variasi prompt refleksi atau mini game berbeda setiap minggu.', 'Catat ide-ide kecil di jurnal sebelum menghilang.'],
                        'rec' => ['label' => 'Mainkan Flow Connect', 'url' => '/eksplorasi/game/flow-connect', 'icon' => 'bi-bezier2'],
                    ],
                    'penata' => [
                        'label' => 'Penata Langkah',
                        'summary' => 'Kamu merasa paling nyaman ketika hal-hal tersusun jelas. Kekuatanmu ada pada kemampuan memecah persoalan besar menjadi langkah kecil yang terukur.',
                        'tips' => ['Rayakan juga prosesnya, bukan hanya hasil akhir.', 'Sisakan ruang kecil untuk istirahat yang tidak harus produktif.'],
                        'rec' => ['label' => 'Mainkan Unblock Puzzle', 'url' => '/eksplorasi/game/unblock-puzzle', 'icon' => 'bi-layout-wtf'],
                    ],
                ];

                $p = $profiles[$top] ?? $profiles['pengamat'];

                return [
                    'level_key' => $top,
                    'level_label' => 'Gaya Refleksi: '.$p['label'],
                    'summary' => $p['summary'],
                    'tips' => $p['tips'],
                    'recommendations' => [
                        $p['rec'],
                        ['label' => 'Lihat Semua Tantangan Harian', 'url' => '/eksplorasi?bagian=tantangan', 'icon' => 'bi-check2-circle'],
                    ],
                ];
            },
        ];
    }
}
