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
                'max_level'=>30, 'has_pause'=>true, 'audio_theme'=>$slug, 'max_score_per_sec'=>45, 'max_score_cap'=>18000,
                'accent'=>$accents[$index], 'soft'=>'#EAF0E7', 'tags'=>[$categoryLabel, '30 Level', 'Game Baru'],
                'mechanic'=>$mechanic, 'new_game'=>true,
            ];
        })->all();
    }

    private static function instructions(string $mechanic): array
    {
        return match ($mechanic) {
            'sequence' => ['Amati simbol yang menyala secara berurutan.', 'Ketuk kembali simbol dengan urutan yang sama.', 'Pola bertambah panjang seiring level.'],
            'code' => ['Baca pesan terenkripsi dengan sandi Caesar.', 'Masukkan teks asli menggunakan huruf kapital atau kecil.', 'Gunakan petunjuk pergeseran jika perlu; percobaan level terbatas.'],
            'word' => ['Baca makna kata pada kartu petunjuk.', 'Ketuk tile huruf satu per satu untuk menyusun jawaban.', 'Gunakan Undo dan Acak Ulang untuk menyusun kata berbeda.'],
            'trail' => ['Perhatikan jalur petak yang menyala.', 'Telusuri petak itu berurutan dari titik awal.', 'Jalur memanjang ketika kamu naik level.'],
            'maze' => ['Mulai dari penanda di kiri atas.', 'Jelajahi petak yang bersebelahan dan kumpulkan kunci.', 'Hindari semak, lalu buka gerbang di kanan bawah.'],
            'route' => ['Mulai dari kapal di sudut kiri atas.', 'Hubungkan petak bertetangga tanpa mengulang atau menabrak meteor.', 'Kumpulkan tiga bintang dan capai gerbang dalam batas langkah.'],
            'lights' => ['Ikuti sinar dari sumber pada papan.', 'Ketuk cermin utama untuk memutar pantulannya.', 'Arahkan sinar ke target cahaya; cermin samping dan penghalang mengubah jalur.'],
            'catch' => ['Pilih sesi reaksi 30 detik atau target per level.', 'Ketuk bintang yang menyala saat posisinya berubah.', 'Hindari simbol pengganggu; respons cepat memberi skor lebih tinggi.'],
            'rhythm' => ['Dengarkan beat dan amati denyut lingkaran.', 'Ketuk saat denyut mendekati pusat untuk Perfect, Great atau Good.', 'Selesaikan delapan beat; lima ketukan tepat menuntaskan level.'],
            'story' => ['Baca percakapan dan konteks bab ini.', 'Pilih respons; pilihan mengubah reaksi tokoh dan arah cerita.', 'Selesaikan tiga bab untuk melihat akhir yang terbentuk dari pilihanmu.'],
            'balance' => ['Pilih material kayu atau baja dengan biaya berbeda.', 'Ketuk bentang untuk memasang atau membongkar penyangga.', 'Uji kendaraan; perkuat bagian yang kapasitasnya belum menahan beban.'],
            'number' => ['Amati deret angka dan cari polanya.', 'Pola dapat berupa penjumlahan, kuadrat, perkalian atau selang-seling.', 'Gunakan petunjuk aturan bila perlu, lalu pilih jawaban.'],
            'tactics' => ['Susun ubin angka 1–8 dengan ruang kosong di kanan bawah.', 'Geser ubin yang bersebelahan ke petak kosong.', 'Gunakan Undo atau petunjuk untuk merencanakan susunan target.'],
            'signal' => ['Amati motif pulsa yang diminta pada panel radar.', 'Cari kanal yang mengulang motif di tengah noise.', 'Pola dan susunan kanal berubah di setiap level.'],
            'orbit' => ['Perhatikan penanda yang bergerak di orbit.', 'Tandai saat penanda berada di zona tengah.', 'Ulangi dengan ritme yang terasa nyaman.'],
            'treasure' => ['Baca petunjuk pada peta untuk menemukan kunci reruntuhan.', 'Jelajahi petak bersebelahan melalui salah satu jalur alternatif; cache memberi bonus.', 'Buka peti di sudut tenggara setelah membawa kunci.'],
            'lock' => ['Masukkan kombinasi tiga digit dengan keypad.', 'Uji tebakan untuk melihat digit tepat posisi dan digit di posisi lain.', 'Gunakan maksimal delapan percobaan untuk membuka kunci.'],
            'rescue' => ['Jelajahi peta dan ambil perlengkapan penyelamatan.', 'Hindari petak berisiko saat menuju satwa.', 'Dampingi satwa dan kembali ke titik evakuasi melalui jalur aman.'],
            'market' => ['Atur harga jual dan perhatikan modal, omzet, biaya barang, serta target laba.', 'Pesan stok dari pemasok jika rak kosong; pembelian mengurangi modal toko.', 'Layani pelanggan di kasir. Harga di atas anggaran membuat pelanggan pergi, sedangkan stok habis menahan transaksi.'],
            default => ['Selesaikan target permainan.', 'Perhatikan perubahan tantangan pada level berikutnya.', 'Kamu dapat mencoba ulang kapan saja.'],
        };
    }
}
