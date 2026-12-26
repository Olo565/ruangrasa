<?php

namespace App\Support;

/** New original games; each maps to a distinct interaction in the vanilla game engine. */
class MiniGameExpansionCatalog
{
    public static function all(): array
    {
        $items = [
            ['pattern-pulse','Pattern Pulse','Memori dan Konsentrasi','memori-konsentrasi','bi-broadcast','Ikuti pola cahaya yang terus berkembang dan temukan irama berikutnya.','sequence'],
            ['cipher-cove','Cipher Cove','Puzzle dan Logika','puzzle-logika','bi-shield-lock','Pecahkan pesan dengan substitusi huruf satu-ke-satu, petunjuk makna, dan pemetaan sandi.','code'],
            ['word-forge','Word Forge','Kata dan Bahasa','kata-bahasa','bi-spellcheck','Susun ubin huruf yang diacak untuk menjawab definisi dan membuka tantangan kata berikutnya.','word'],
            ['memory-trail','Memory Trail','Memori dan Konsentrasi','memori-konsentrasi','bi-signpost-split','Ingat rute titik yang menyala lalu telusuri kembali dengan urutan tepat.','trail'],
            ['maze-garden','Maze Garden','Puzzle dan Logika','puzzle-logika','bi-flower1','Jelajahi labirin taman, ambil kunci, dan pilih jalur keluar yang berubah tiap level.','maze'],
            ['star-route','Star Route','Strategi','strategi','bi-stars','Rencanakan perjalanan yang melewati bintang tanpa mengulang petak.','route'],
            ['light-weaver','Light Weaver','Puzzle dan Logika','puzzle-logika','bi-lightbulb','Putar cermin untuk memantulkan sinar melewati penghalang dan mencapai target cahaya.','lights'],
            ['quick-catch','Quick Catch','Memori dan Konsentrasi','memori-konsentrasi','bi-hand-index-thumb','Tangkap simbol target sambil mengabaikan umpan yang bergerak cepat.','catch'],
            ['echo-rhythm','Echo Rhythm','Memori dan Konsentrasi','memori-konsentrasi','bi-music-note-list','Dengarkan pola ketukan, lalu ulangi dengan tempo yang makin bervariasi.','rhythm'],
            ['story-choices','Story Choices','Refleksi Emosi','refleksi-emosi','bi-book-half','Bentuk alur cerita bercabang lewat pilihan yang membuka konsekuensi berbeda.','story'],
            ['balance-bridge','Balance Bridge','Strategi','strategi','bi-bricks','Atur beban jembatan agar seimbang sambil mengantar penjelajah ke seberang.','balance'],
            ['number-riddle','Number Riddle','Puzzle dan Logika','puzzle-logika','bi-calculator','Temukan aturan angka tersembunyi dari contoh yang terus berubah.','number'],
            ['tile-tactician','Tile Tactician','Puzzle dan Logika','puzzle-logika','bi-grid-3x3-gap','Geser ubin angka pada papan 3×3 menuju susunan target dengan memanfaatkan ruang kosong.','tactics'],
            ['signal-sleuth','Signal Sleuth','Puzzle dan Logika','puzzle-logika','bi-broadcast-pin','Saring sinyal palsu dan temukan rangkaian yang cocok dengan petunjuk.','signal'],
            ['breath-orbit','Breath Orbit','Refleksi Emosi','refleksi-emosi','bi-circle','Ikuti panduan visual tarik dan embuskan napas dengan nyaman; jeda atau hentikan sesi kapan saja.','orbit'],
            ['treasure-map','Treasure Map','Strategi','strategi','bi-map','Selidiki lokasi, temukan petunjuk baris dan kolom, lalu verifikasi koordinat peti sebelum giliran habis.','treasure'],
            ['logic-lock','Logic Lock','Puzzle dan Logika','puzzle-logika','bi-key','Buka kunci berlapis dengan menyimpulkan urutan dari petunjuk yang tersedia.','lock'],
            ['wildlife-rescue','Wildlife Rescue','Strategi','strategi','bi-tree','Susun respons aman pada kasus satwa dengan giliran terbatas dan prasyarat evakuasi yang jelas.','rescue'],
            ['market-maker','Market Maker','Strategi','strategi','bi-shop','Penuhi pesanan pasar sambil menyeimbangkan stok, waktu, dan anggaran.','market'],
        ];
        $accents = ['#4b735c','#536c88','#9a6849','#6b6592','#508075','#8b7045','#788b53','#b36b52','#647d99','#876a77','#557b70','#92713c','#4c7084','#786d9b','#477f7c','#927548','#5c6f49','#4f7c68','#a0644c'];

        return collect($items)->values()->map(function (array $item, int $index) use ($accents): array {
            [$slug,$title,$categoryLabel,$category,$icon,$description,$mechanic] = $item;
            return [
                'slug'=>$slug, 'title'=>$title, 'category'=>$category, 'category_label'=>$categoryLabel,
                'icon'=>$icon, 'short_desc'=>$description,
                'instructions'=>self::instructions($mechanic),
                'difficulties'=>['mudah'=>'Santai','sedang'=>'Klasik','sulit'=>'Tantangan','ahli'=>'Ahli'],
                'max_level'=>60,
                'worlds'=>match ($slug) {
                    'word-forge' => ['Lembah Huruf', 'Bengkel Kata', 'Puncak Makna'],
                    'cipher-cove' => ['Dermaga Sandi', 'Teluk Substitusi', 'Benteng Kode'],
                    'light-weaver' => ['Hutan Pantulan', 'Teluk Prisma', 'Observatorium Cahaya'],
                    'echo-rhythm' => ['Kebun Ketukan', 'Rimba Sinkop', 'Observatorium Ritme'],
                    'story-choices' => ['Ruang Mendengar', 'Ruang Batas', 'Ruang Menata Ulang'],
                    'number-riddle' => ['Kebun Pola', 'Observatorium Angka', 'Arsip Runtut'],
                    'tile-tactician' => ['Ruang Susun', 'Arsip Berputar', 'Menara Pola'],
                    'signal-sleuth' => ['Menara Radio', 'Lembah Gema', 'Frontier Aurora'],
                    'logic-lock' => ['Ruang Mekanik', 'Galeri Kombinasi', 'Brankas Krona'],
                    'treasure-map' => ['Pantai Peta', 'Rimba Kompas', 'Kepulauan Senja'],
                    'wildlife-rescue' => ['Taman Kota', 'Koridor Hutan', 'Muara Lestari'],
                    'pattern-pulse' => ['Lentera Rimba', 'Cermin Gema', 'Orkestra Aurora'],
                    'memory-trail' => ['Jalur Setapak', 'Taman Berbatu', 'Rimba Lentera'],
                    'star-route' => ['Padang Bintang', 'Nebula Gerbang', 'Galaksi Energi'],
                    'quick-catch' => ['Taman Cahaya', 'Rimba Gerak', 'Langit Senja'],
                    'balance-bridge' => ['Sungai Tenang', 'Ngarai Berangin', 'Jembatan Senja'],
                    'breath-orbit' => ['Taman Tenang', 'Pantai Senja', 'Langit Malam'],
                    'market-maker' => ['Pasar Pagi', 'Kios Musiman', 'Pasar Nusantara'],
                    default => null,
                },
                'has_pause'=>true, 'audio_theme'=>$slug, 'max_score_per_sec'=>45, 'max_score_cap'=>18000,
                'accent'=>$accents[$index], 'soft'=>'#EAF0E7', 'tags'=>[$categoryLabel, '60 Level', 'Game Baru'],
                'mechanic'=>$mechanic, 'new_game'=>true,
            ];
        })->all();
    }

    private static function instructions(string $mechanic): array
    {
        return match ($mechanic) {
            'sequence' => ['Amati simbol yang menyala secara berurutan.', 'Ketuk kembali simbol dengan urutan yang sama.', 'Pola bertambah panjang seiring level.'],
            'code' => ['Baca petunjuk makna dan pola huruf pada pesan terenkripsi.', 'Gunakan pemetaan satu-ke-satu untuk mencocokkan huruf sandi dengan huruf asli; huruf sandi yang sama selalu mewakili huruf asli yang sama.', 'Buka petunjuk pasangan huruf bila perlu, lalu masukkan kata jawaban sebelum kesempatan habis.'],
            'word' => ['Baca makna kata pada kartu petunjuk.', 'Ketuk tile huruf satu per satu untuk menyusun jawaban.', 'Gunakan Undo dan Acak Ulang untuk menyusun kata berbeda.'],
            'trail' => ['Perhatikan jalur petak yang menyala.', 'Telusuri petak itu berurutan dari titik awal.', 'Jalur memanjang ketika kamu naik level.'],
            'maze' => ['Mulai dari penanda di kiri atas.', 'Jelajahi petak yang bersebelahan dan kumpulkan kunci.', 'Hindari semak, lalu buka gerbang di kanan bawah.'],
            'route' => ['Mulai dari kapal di sudut kiri atas.', 'Hubungkan petak bertetangga tanpa mengulang atau menabrak meteor.', 'Kumpulkan tiga bintang dan capai gerbang dalam batas langkah.'],
            'lights' => ['Amati sumber sinar, cermin, penghalang, dan target pada papan optik.', 'Ketuk cermin yang dapat diputar untuk mengubah arah pantulan.', 'Nyalakan target dengan lintasan sinar yang benar; cermin tetap dan penghalang dapat membelokkan atau menghentikan sinar.'],
            'catch' => ['Pilih sesi reaksi 30 detik atau target per level.', 'Ketuk bintang yang menyala saat posisinya berubah.', 'Hindari simbol pengganggu; respons cepat memberi skor lebih tinggi.'],
            'rhythm' => ['Dengarkan beat dan amati denyut lingkaran.', 'Ketuk saat denyut mendekati pusat untuk Perfect, Great atau Good.', 'Selesaikan delapan beat; lima ketukan tepat menuntaskan level.'],
            'story' => ['Baca percakapan dan konteks bab ini.', 'Pilih respons; pilihan mengubah reaksi tokoh dan arah cerita.', 'Selesaikan tiga bab untuk melihat akhir yang terbentuk dari pilihanmu.'],
            'balance' => ['Pilih material kayu atau baja dengan biaya berbeda.', 'Ketuk bentang untuk memasang atau membongkar penyangga.', 'Uji kendaraan; perkuat bagian yang kapasitasnya belum menahan beban.'],
            'number' => ['Amati deret angka dan cari polanya.', 'Pola dapat berupa penjumlahan, kuadrat, perkalian atau selang-seling.', 'Gunakan petunjuk aturan bila perlu, lalu pilih jawaban.'],
            'tactics' => ['Susun ubin angka 1–8 dengan ruang kosong di kanan bawah.', 'Geser ubin yang bersebelahan ke petak kosong.', 'Gunakan Undo atau petunjuk untuk merencanakan susunan target.'],
            'signal' => ['Baca kriteria sumber: frekuensi, arah, kekuatan minimum, dan kestabilan.', 'Pindai kanal untuk membuka pengukuran satu per satu, lalu bandingkan bukti dengan seluruh kriteria.', 'Pilih hanya kanal yang cocok pada keempat ciri; konfirmasi yang keliru mengakhiri investigasi.'],
            'orbit' => ['Ikuti panduan visual: lingkaran mengembang saat menarik napas dengan nyaman dan mengecil saat mengembuskan perlahan.', 'Bernapaslah tanpa memaksa atau menahan napas; fase sesi berjalan otomatis.', 'Kamu dapat jeda, lanjutkan, atau mengakhiri sesi kapan saja.'],
            'treasure' => ['Selidiki petak tertutup untuk mencari dua fragmen peta dan peti.', 'Fragmen pertama menunjukkan baris peti; fragmen kedua menunjukkan kolomnya.', 'Kelola jumlah penyelidikan dan buka kedua fragmen serta peti untuk memverifikasi koordinat.'],
            'lock' => ['Masukkan kombinasi tiga digit dengan keypad.', 'Uji tebakan untuk melihat digit tepat posisi dan digit di posisi lain.', 'Gunakan maksimal delapan percobaan untuk membuka kunci.'],
            'rescue' => ['Baca kondisi kasus satwa, kebutuhan pengurangan gangguan, dan jumlah giliran yang tersedia.', 'Hubungi penolong, amankan area, redakan gangguan, lalu siapkan wadah hanya sesuai arahan.', 'Evakuasi terbuka setelah semua prasyarat aman terpenuhi; tindakan yang keliru menghabiskan giliran.'],
            'market' => ['Periksa modal, stok, pesanan pelanggan, harga, dan target laba hari ini.', 'Pesan stok dari pemasok untuk mengisi rak; biaya pembelian mengurangi modal toko.', 'Layani pesanan di kasir. Pelanggan dapat pergi jika harga melampaui anggarannya, dan barang kosong tidak dapat dijual.'],
            default => ['Selesaikan target permainan.', 'Perhatikan perubahan tantangan pada level berikutnya.', 'Kamu dapat mencoba ulang kapan saja.'],
        };
    }
}
