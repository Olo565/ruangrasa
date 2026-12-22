<?php

namespace App\Support;

/** New original games; each maps to a distinct interaction in the vanilla game engine. */
class MiniGameExpansionCatalog
{
    public static function all(): array
    {
        $items = [
            ['pattern-pulse','Pattern Pulse','Memori dan Konsentrasi','memori-konsentrasi','bi-broadcast','Ikuti pola cahaya yang terus berkembang dan temukan irama berikutnya.','sequence'],
            ['cipher-cove','Cipher Cove','Puzzle dan Logika','puzzle-logika','bi-shield-lock','Pecahkan sandi berlapis lewat petunjuk warna, posisi, dan deduksi.','code'],
            ['word-forge','Word Forge','Kata dan Bahasa','kata-bahasa','bi-spellcheck','Rangkai huruf menjadi kata tema sebelum rak huruf berganti.','word'],
            ['memory-trail','Memory Trail','Memori dan Konsentrasi','memori-konsentrasi','bi-signpost-split','Ingat rute titik yang menyala lalu telusuri kembali dengan urutan tepat.','trail'],
            ['maze-garden','Maze Garden','Puzzle dan Logika','puzzle-logika','bi-flower1','Jelajahi labirin taman, ambil kunci, dan pilih jalur keluar yang berubah tiap level.','maze'],
            ['star-route','Star Route','Strategi','strategi','bi-stars','Rencanakan perjalanan yang melewati bintang tanpa mengulang petak.','route'],
            ['light-weaver','Light Weaver','Puzzle dan Logika','puzzle-logika','bi-lightbulb','Balik panel untuk menerangi seluruh kebun dengan langkah sesedikit mungkin.','lights'],
            ['quick-catch','Quick Catch','Memori dan Konsentrasi','memori-konsentrasi','bi-hand-index-thumb','Tangkap simbol target sambil mengabaikan umpan yang bergerak cepat.','catch'],
            ['echo-rhythm','Echo Rhythm','Memori dan Konsentrasi','memori-konsentrasi','bi-music-note-list','Dengarkan pola ketukan, lalu ulangi dengan tempo yang makin bervariasi.','rhythm'],
            ['story-choices','Story Choices','Refleksi Emosi','refleksi-emosi','bi-book-half','Bentuk alur cerita bercabang lewat pilihan yang membuka konsekuensi berbeda.','story'],
            ['balance-bridge','Balance Bridge','Strategi','strategi','bi-bricks','Atur beban jembatan agar seimbang sambil mengantar penjelajah ke seberang.','balance'],
            ['number-riddle','Number Riddle','Puzzle dan Logika','puzzle-logika','bi-calculator','Temukan aturan angka tersembunyi dari contoh yang terus berubah.','number'],
            ['tile-tactician','Tile Tactician','Strategi','strategi','bi-grid-3x3-gap','Kuasai papan taktis kecil dengan menyusun langkah dan menguasai titik bernilai.','tactics'],
            ['signal-sleuth','Signal Sleuth','Puzzle dan Logika','puzzle-logika','bi-broadcast-pin','Saring sinyal palsu dan temukan rangkaian yang cocok dengan petunjuk.','signal'],
            ['breath-orbit','Breath Orbit','Refleksi Emosi','refleksi-emosi','bi-circle','Jaga orbit tetap stabil dengan mengikuti ritme napas yang nyaman.','orbit'],
            ['treasure-map','Treasure Map','Strategi','strategi','bi-map','Baca petunjuk arah, kelola bekal, dan pilih rute ekspedisi menuju harta.','treasure'],
            ['logic-lock','Logic Lock','Puzzle dan Logika','puzzle-logika','bi-key','Buka kunci berlapis dengan menyimpulkan urutan dari petunjuk yang tersedia.','lock'],
            ['wildlife-rescue','Wildlife Rescue','Strategi','strategi','bi-tree','Rencanakan operasi penyelamatan satwa dengan sumber daya terbatas.','rescue'],
            ['market-maker','Market Maker','Strategi','strategi','bi-shop','Penuhi pesanan pasar sambil menyeimbangkan stok, waktu, dan anggaran.','market'],
        ];
        $accents = ['#4b735c','#536c88','#9a6849','#6b6592','#508075','#8b7045','#788b53','#b36b52','#647d99','#876a77','#557b70','#92713c','#4c7084','#786d9b','#477f7c','#927548','#5c6f49','#4f7c68','#a0644c'];

        return collect($items)->values()->map(function (array $item, int $index) use ($accents): array {
            [$slug,$title,$categoryLabel,$category,$icon,$description,$mechanic] = $item;
            return [
                'slug'=>$slug, 'title'=>$title, 'category'=>$category, 'category_label'=>$categoryLabel,
                'icon'=>$icon, 'short_desc'=>$description,
                'instructions'=>self::instructions($mechanic),
                'difficulties'=>['mudah'=>'Santai','sedang'=>'Klasik','sulit'=>'Tantangan'],
                'max_level'=>30, 'has_pause'=>false, 'audio_theme'=>$slug, 'max_score_per_sec'=>45, 'max_score_cap'=>18000,
                'accent'=>$accents[$index], 'soft'=>'#EAF0E7', 'tags'=>[$categoryLabel, '30 Level', 'Game Baru'],
                'mechanic'=>$mechanic, 'new_game'=>true,
            ];
        })->all();
    }

    private static function instructions(string $mechanic): array
    {
        return match ($mechanic) {
            'sequence' => ['Amati simbol yang menyala secara berurutan.', 'Ketuk kembali simbol dengan urutan yang sama.', 'Pola bertambah panjang seiring level.'],
            'code' => ['Panel menyimpan kode rahasia tiga digit.', 'Masukkan tebakan digit lalu gunakan petunjuk posisi tepat.', 'Ubah kombinasi hingga panel terbuka.'],
            'word' => ['Perhatikan rak huruf yang tersedia.', 'Ketuk huruf untuk menyusun kata tema.', 'Jika susunan belum tepat, coba urutan huruf lain.'],
            'trail' => ['Perhatikan jalur petak yang menyala.', 'Telusuri petak itu berurutan dari titik awal.', 'Jalur memanjang ketika kamu naik level.'],
            'maze' => ['Mulai dari titik di kiri atas.', 'Pilih petak yang bersebelahan untuk bergerak.', 'Hindari semak dan capai gerbang di kanan bawah.'],
            'route' => ['Mulai dari bintang pertama.', 'Pilih bintang berikutnya yang bertetangga.', 'Lewati seluruh titik tanpa melompat.'],
            'lights' => ['Tujuanmu menyalakan seluruh panel.', 'Setiap panel membalik keadaan dirinya dan tetangga.', 'Cari kombinasi langkah yang membuat semua panel menyala.'],
            'catch' => ['Kenali simbol target di instruksi.', 'Ketuk target dan hindari simbol umpan.', 'Selesaikan sejumlah tangkapan untuk menuntaskan level.'],
            'rhythm' => ['Amati denyut lingkaran.', 'Ketuk tombol saat penanda melewati zona tengah.', 'Jaga ketukan tetap konsisten selama lima putaran.'],
            'story' => ['Baca situasi dalam cerita.', 'Pilih respons untuk membuka cabang cerita.', 'Jelajahi bab berikutnya pada level selanjutnya.'],
            'balance' => ['Perhatikan tanda target keseimbangan.', 'Geser palang mendekati target.', 'Kunci saat beban berada dalam zona seimbang.'],
            'number' => ['Amati deret angka yang diberikan.', 'Cari aturan perubahan antarangka.', 'Pilih angka berikutnya dalam deret.'],
            'tactics' => ['Kamu bermain sebagai X melawan komputer.', 'Bentuk tiga simbol segaris sambil menghalangi lawan.', 'Gunakan baris, kolom, atau diagonal.'],
            'signal' => ['Amati kumpulan simbol yang hampir seragam.', 'Temukan satu sinyal yang berbeda.', 'Pola simbol berubah di setiap level.'],
            'orbit' => ['Perhatikan penanda yang bergerak di orbit.', 'Tandai saat penanda berada di zona tengah.', 'Ulangi dengan ritme yang terasa nyaman.'],
            'treasure' => ['Baca petunjuk kompas satu demi satu.', 'Pilih arah yang cocok dengan tiap petunjuk.', 'Ikuti tiga arah untuk menemukan harta.'],
            'lock' => ['Baca petunjuk urutan simbol.', 'Singkirkan simbol yang tidak mungkin.', 'Pilih simbol yang memenuhi aturan mekanisme.'],
            'rescue' => ['Rencanakan langkah penyelamatan yang aman.', 'Pilih tindakan sesuai urutan operasi.', 'Urutan tepat membawa satwa ke tempat aman.'],
            'market' => ['Periksa jumlah barang dan harga.', 'Atur kuantitas sambil menjaga anggaran.', 'Kirim pesanan ketika jumlahnya cocok.'],
            default => ['Selesaikan target permainan.', 'Perhatikan perubahan tantangan pada level berikutnya.', 'Kamu dapat mencoba ulang kapan saja.'],
        };
    }
}
