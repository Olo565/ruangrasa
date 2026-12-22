<?php

namespace App\Support;

/** A hand-curated bank of short, self-directed and non-clinical activities. */
class DailyChallengeCatalog
{
    /** @return array<int, array<string, mixed>> */
    public static function all(): array
    {
        $groups = [
            'emosi' => ['bi-emoji-smile', [
                ['syukur-tiga-hal','Tiga hal yang kamu syukuri','Tuliskan tiga hal kecil hari ini yang terasa menyenangkan atau patut disyukuri.',3],
                ['cek-emosi-harian','Kenali satu emosi hari ini','Tanyakan pada dirimu: apa satu kata perasaan yang paling menggambarkan hariku saat ini?',2],
                ['sinyal-tubuh','Baca sinyal tubuhmu','Perhatikan satu perubahan tubuh saat emosi muncul, lalu tulis apa yang mungkin sedang kamu rasakan.',3],
                ['nama-lebih-spesifik','Beri nama yang lebih tepat','Pilih satu perasaan hari ini dan cari kata yang lebih spesifik daripada “baik” atau “buruk”.',3],
                ['pemicu-perasaan','Catat pemicu perasaan','Tuliskan satu situasi yang memengaruhi suasana hatimu dan apa yang kamu butuhkan saat itu.',4],
                ['jeda-sebelum-respons','Ambil jeda sebelum merespons','Sebelum membalas pesan atau mengambil keputusan, beri dirimu jeda nyaman selama satu menit.',2],
                ['emosi-bercampur','Beri ruang untuk dua perasaan','Catat dua perasaan yang hadir bersamaan hari ini tanpa harus memilih salah satunya.',3],
                ['skala-energi-rasa','Periksa energi dan suasana hati','Nilai energi dan suasana hatimu dengan kata-katamu sendiri, lalu catat satu hal yang mungkin memengaruhinya.',3],
            ]],
            'refleksi' => ['bi-journal-text', [
                ['apresiasi-diri','Apresiasi untuk dirimu sendiri','Sebutkan satu usaha kecil hari ini yang layak kamu hargai tanpa menuntut kesempurnaan.',2],
                ['satu-hal-perbaiki','Satu hal kecil untuk esok','Tuliskan satu kebiasaan sederhana yang ingin kamu perbaiki atau coba lagi besok.',3],
                ['kenangan-menyenangkan','Ingat satu momen menyenangkan','Luangkan sejenak untuk mengingat satu pengalaman hangat atau lucu yang pernah kamu alami.',2],
                ['kemenangan-kecil','Catat satu pencapaian kecil','Tuliskan satu hal yang berhasil kamu lakukan hari ini, sekecil apa pun langkahnya.',2],
                ['pelajaran-hari-ini','Satu pelajaran dari hari ini','Catat satu hal yang kamu pelajari dari pengalaman hari ini tanpa menghakimi diri sendiri.',3],
                ['hal-yang-dilepas','Lepaskan satu tuntutan','Tuliskan satu tuntutan yang boleh kamu lepaskan atau jadwalkan ulang hari ini.',3],
                ['nilai-yang-dijaga','Ingat nilai yang penting bagimu','Pilih satu nilai yang ingin kamu bawa hari ini dan catat tindakan kecil yang mencerminkannya.',4],
                ['surat-untuk-diri','Tulis pesan untuk dirimu','Tulis dua kalimat lembut untuk dirimu seolah kamu sedang menyemangati seorang teman.',3],
            ]],
            'kesehatan-mental' => ['bi-heart-pulse', [
                ['kebutuhan-sekarang','Periksa kebutuhanmu saat ini','Tanyakan apakah kamu membutuhkan istirahat, makanan, air, ditemani, atau waktu sendiri.',2],
                ['batas-nyaman','Jaga satu batas yang sehat','Pilih satu batas kecil yang membantu energimu, misalnya menunda balasan saat sedang sibuk.',3],
                ['dukungan-aman','Kenali sumber dukungan','Tuliskan nama orang atau layanan yang bisa kamu hubungi ketika membutuhkan dukungan.',3],
                ['ruang-aman','Ciptakan ruang yang terasa aman','Rapikan atau siapkan satu sudut kecil agar kamu punya tempat nyaman untuk beristirahat.',5],
                ['istirahat-tanpa-rasa-bersalah','Izinkan diri beristirahat','Ambil jeda singkat dan catat bagaimana rasanya memberi ruang istirahat tanpa harus produktif.',5],
                ['rencana-hari-berat','Siapkan rencana untuk hari berat','Catat satu langkah sederhana dan satu orang yang dapat membantu jika hari terasa sulit.',4],
                ['kebutuhan-yang-tertunda','Penuhi satu kebutuhan tertunda','Pilih kebutuhan dasar yang sempat tertunda dan ambil langkah aman yang memungkinkan hari ini.',5],
                ['kurangi-beban','Kurangi satu beban yang bisa ditunda','Pilih satu tugas yang tidak mendesak untuk dijadwalkan ulang, lalu catat keputusanmu.',3],
            ]],
            'relaksasi' => ['bi-wind', [
                ['musik-menenangkan','Dengarkan satu lagu yang menenangkan','Putar lagu favorit atau musik ambient di menu Musik untuk memberi ruang tenang di telingamu.',4],
                ['latihan-pernapasan','Ikuti napas yang nyaman','Duduk senyaman mungkin dan ikuti napas alami selama tiga menit; tidak perlu menahan napas.',3],
                ['peregangan-bahu','Lepaskan tegang di bahu dan leher','Jika nyaman, putar bahu perlahan dan regangkan leher tanpa memaksa rentang gerak.',3],
                ['nikmati-cahaya','Temukan cahaya atau udara segar','Berdiri dekat jendela atau keluar sejenak jika aman, lalu perhatikan suasana sekitar.',5],
                ['relaksasi-telapak','Lembutkan telapak tangan','Sadari genggaman tanganmu dan lepaskan ketegangan perlahan jika terasa nyaman.',2],
                ['suara-sekitar','Dengarkan tiga suara sekitar','Berhenti sejenak dan perhatikan tiga suara di sekitar tanpa perlu menilai atau mencari sumbernya.',3],
                ['jeda-layar','Jeda layar selama beberapa menit','Letakkan perangkat, alihkan pandangan, dan pilih kegiatan sederhana yang terasa menenangkan.',5],
                ['minum-air-sadar','Minum air dengan penuh kesadaran','Minum segelas air perlahan dan perhatikan sensasi sederhana saat tubuhmu terhidrasi.',2],
            ]],
            'tidur' => ['bi-moon-stars', [
                ['jadwal-tidur','Tentukan waktu tidur yang realistis','Pilih waktu mulai bersiap tidur yang sesuai dengan kebutuhan dan jadwalmu malam ini.',3],
                ['kurangi-layar-malam','Kurangi layar sebelum tidur','Jika memungkinkan, letakkan layar beberapa menit lebih awal dan pilih rutinitas yang lebih tenang.',5],
                ['siapkan-kamar','Siapkan lingkungan tidur','Sesuaikan satu hal kecil seperti cahaya, suhu, atau kerapian agar tempat istirahat terasa nyaman.',5],
                ['catat-kafein','Perhatikan waktu minum berkafein','Catat kapan kamu minum kopi atau teh berkafein dan apakah waktunya terasa memengaruhi istirahat.',3],
                ['rutinitas-malam','Pilih rutinitas penutup hari','Coba satu kegiatan tenang sebelum tidur seperti membaca, berdoa, atau menulis singkat.',5],
                ['beban-pikiran-malam','Pindahkan pikiran ke catatan','Tuliskan satu hal yang dipikirkan dan langkah berikutnya agar tidak perlu mengingatnya malam ini.',4],
                ['cahaya-pagi','Cari cahaya alami setelah bangun','Saat memungkinkan, buka tirai atau duduk dekat cahaya alami pada awal harimu.',5],
                ['cek-kualitas-istirahat','Catat rasa segar saat bangun','Besok pagi, catat satu kalimat tentang bagaimana tubuhmu terasa setelah beristirahat.',2],
            ]],
            'pengembangan' => ['bi-compass', [
                ['rapikan-satu-sudut','Rapikan satu sudut kecil','Rapikan meja, tas, atau satu sudut kamar selama beberapa menit untuk memberi lega visual.',5],
                ['belajar-satu-hal','Pelajari satu hal baru','Luangkan waktu singkat membaca atau mempelajari satu hal yang menarik perhatianmu.',10],
                ['tugas-tertunda','Mulai satu tugas yang tertunda','Kerjakan langkah pertama dari tugas kecil yang tertunda selama lima menit saja.',5],
                ['baca-beberapa-halaman','Baca beberapa halaman','Pilih bacaan yang kamu sukai dan baca beberapa halaman tanpa target berlebihan.',10],
                ['latih-keterampilan','Latih satu keterampilan','Berlatih sebentar pada keterampilan yang ingin kamu kembangkan dan catat satu hal yang dipelajari.',10],
                ['rencana-langkah-kecil','Ubah tujuan menjadi langkah kecil','Pilih satu tujuan lalu tulis langkah pertama yang dapat dilakukan dalam waktu singkat.',4],
                ['coba-cara-baru','Coba pendekatan baru','Pilih satu rutinitas kecil dan lakukan dengan cara berbeda yang tetap nyaman dan aman.',5],
                ['rapikan-daftar-tugas','Pilih tiga prioritas','Tulis tiga hal penting, lalu tentukan mana yang paling realistis untuk dimulai lebih dulu.',4],
            ]],
            'syukur' => ['bi-heart', [
                ['terima-kasih-siapa','Ucapkan terima kasih','Sampaikan terima kasih kepada seseorang yang membantu atau membuat harimu sedikit lebih baik.',3],
                ['syukuri-hal-sederhana','Hargai satu hal sederhana','Perhatikan satu hal biasa yang terasa membantu hari ini dan tuliskan mengapa kamu menghargainya.',3],
                ['ingat-orang-baik','Ingat seseorang yang berpengaruh positif','Tuliskan satu hal yang kamu pelajari dari seseorang yang pernah mendukungmu.',4],
                ['nikmati-makanan','Nikmati satu hidangan dengan sadar','Luangkan beberapa menit untuk menikmati makanan atau minuman tanpa terburu-buru.',5],
                ['hargai-lingkungan','Perhatikan satu hal indah di sekitar','Temukan detail kecil di lingkunganmu yang menyenangkan untuk diperhatikan.',3],
                ['syukuri-kemampuan','Hargai kemampuan yang kamu miliki','Catat satu kemampuan yang membantumu melewati hari, tanpa membandingkan diri dengan orang lain.',3],
                ['kebaikan-kecil','Kenali kebaikan kecil hari ini','Tuliskan satu tindakan baik yang kamu terima atau berikan hari ini.',3],
                ['momen-hangat','Simpan satu momen hangat','Catat momen singkat yang ingin kamu ingat kembali saat hari terasa berat.',3],
            ]],
            'gerak-ringan' => ['bi-person-walking', [
                ['jalan-santai','Berjalan santai sejenak','Jika kondisi dan lingkungan memungkinkan, berjalan santai selama beberapa menit sesuai kenyamananmu.',8],
                ['peregangan-tangan','Gerakkan tangan dengan nyaman','Lakukan peregangan ringan pada tangan dan pergelangan tanpa rasa sakit atau paksaan.',3],
                ['berdiri-sejenak','Berdiri dan ubah posisi','Jika aman, berdiri atau ubah posisi setelah duduk lama; sesuaikan dengan kondisi tubuhmu.',2],
                ['langkah-di-rumah','Bergerak di dalam rumah','Pilih gerakan ringan yang aman di ruangmu, seperti berjalan singkat atau merapikan barang.',5],
                ['regang-punggung','Beri jeda pada punggung','Ubah posisi dan regangkan punggung secara lembut jika gerakan tersebut nyaman bagimu.',3],
                ['gerak-ikuti-musik','Gerak mengikuti musik','Putar lagu dan bergerak bebas dengan cara yang terasa nyaman; duduk pun boleh.',4],
                ['naik-turun-posisi','Variasikan posisi tubuh','Ganti posisi duduk atau berdiri secara perlahan sesuai kemampuan dan kebutuhanmu.',2],
                ['udara-segar-bergerak','Bergerak dekat udara segar','Jika aman, berjalan atau berdiri sebentar di tempat yang memiliki udara segar.',5],
            ]],
            'hubungan-sosial' => ['bi-people', [
                ['pesan-ramah','Sapa seseorang yang kamu pedulikan','Kirim pesan singkat berisi sapaan hangat atau ucapan terima kasih kepada teman atau keluarga.',3],
                ['dengarkan-sungguh','Dengarkan tanpa terburu-buru','Dalam satu percakapan, beri perhatian penuh dan biarkan lawan bicara menyelesaikan ceritanya.',5],
                ['tanyakan-kabar','Tanyakan kabar dengan tulus','Hubungi seseorang dan tanyakan kabarnya tanpa tuntutan untuk membalas segera.',3],
                ['bagikan-kebutuhan','Ceritakan satu kebutuhanmu','Sampaikan satu kebutuhan sederhana kepada orang yang kamu percaya dengan cara yang nyaman.',4],
                ['apresiasi-teman','Sebutkan hal yang kamu hargai','Sampaikan satu kualitas atau tindakan yang kamu hargai dari seseorang.',3],
                ['waktu-bersama','Luangkan waktu bersama','Jika memungkinkan, hadir dalam kegiatan singkat bersama orang yang membuatmu nyaman.',10],
                ['batas-sosial','Pilih batas sosial yang nyaman','Tentukan satu undangan atau percakapan yang ingin kamu jawab dengan jujur sesuai kapasitas.',3],
                ['hubungi-dukungan','Hubungi orang pendukung','Kirim pesan kepada orang tepercaya untuk berbagi kabar atau meminta ditemani.',4],
            ]],
            'manajemen-stres' => ['bi-shield-heart', [
                ['pecah-tugas','Pecah satu tugas menjadi tiga langkah','Tuliskan tiga langkah kecil untuk memulai tugas yang terasa besar.',4],
                ['pilah-kendali','Pisahkan yang bisa dan tak bisa dikendalikan','Buat dua daftar singkat lalu pilih satu tindakan dari bagian yang berada dalam kendalimu.',5],
                ['jeda-notifikasi','Jeda notifikasi setengah jam','Jika memungkinkan, senyapkan notifikasi yang tidak mendesak untuk sementara.',2],
                ['prioritas-hari-ini','Tentukan satu prioritas hari ini','Pilih satu hal yang paling penting dan beri ruang untuk hal lain menunggu.',3],
                ['rencana-jeda','Jadwalkan jeda singkat','Pilih waktu jeda realistis di antara aktivitasmu dan catat kapan akan dilakukan.',2],
                ['tulis-kekhawatiran','Tulis kekhawatiran dan langkahnya','Catat satu kekhawatiran lalu satu langkah kecil yang mungkin dilakukan, jika ada.',4],
                ['kurangi-multitasking','Kerjakan satu hal pada satu waktu','Pilih tugas sederhana dan beri perhatian padanya selama lima menit tanpa berpindah tugas.',5],
                ['minta-bantuan-tugas','Minta bantuan yang spesifik','Jika sesuai, minta bantuan kecil yang jelas kepada orang yang dapat mendukungmu.',3],
            ]],
            'fokus-konsentrasi' => ['bi-bullseye', [
                ['fokus-lima-menit','Fokus pada satu hal selama lima menit','Pilih satu pekerjaan kecil dan beri perhatian selama lima menit, lalu berhenti atau lanjut sesuai kebutuhan.',5],
                ['tatap-jauh','Istirahatkan mata 20-20-20','Alihkan pandangan dari layar selama 20 detik ke objek yang jauh dan nyaman dilihat.',2],
                ['meja-siap-fokus','Siapkan tempat untuk fokus','Singkirkan satu gangguan dari area kerja agar langkah berikutnya terasa lebih mudah.',3],
                ['catat-pikiran-mengganggu','Parkir satu pikiran pengganggu','Tuliskan pikiran yang mengganggu agar dapat ditinjau lagi setelah tugas selesai.',3],
                ['satu-tab','Kurangi satu sumber gangguan','Tutup satu tab atau aplikasi yang tidak diperlukan untuk aktivitas yang sedang dikerjakan.',2],
                ['tujuan-sesi','Tentukan hasil sesi singkat','Tuliskan hasil kecil yang ingin dicapai dalam satu sesi fokus, bukan daftar panjang.',2],
                ['jeda-antar-tugas','Beri jeda antar tugas','Ambil jeda singkat sebelum berpindah ke pekerjaan berikutnya dan sadari perubahan fokusmu.',2],
                ['cek-kembali-pekerjaan','Tinjau satu pekerjaan dengan tenang','Periksa satu tugas yang sudah dikerjakan dan catat satu bagian yang sudah selesai.',4],
            ]],
            'kebiasaan-positif' => ['bi-stars', [
                ['siapkan-air-dekat','Sediakan air untuk dirimu','Siapkan segelas air di dekatmu dan minum sesuai kebutuhan tubuh.',2],
                ['siapkan-barang-besok','Siapkan satu barang untuk besok','Letakkan satu barang yang akan dibutuhkan besok di tempat yang mudah dijangkau.',3],
                ['rapikan-tas','Rapikan isi tas atau meja','Sisihkan beberapa menit untuk merapikan satu wadah atau permukaan kecil.',5],
                ['rutinitas-pagi','Pilih satu niat untuk pagi','Tulis satu langkah sederhana yang ingin kamu lakukan ketika memulai hari berikutnya.',2],
                ['istirahat-mata','Beri mata jeda dari layar','Tutup mata sebentar atau lihat jauh dengan nyaman sebelum kembali ke layar.',2],
                ['catat-pengingat-baik','Buat pengingat yang ramah','Tulis satu pengingat yang mendukung dirimu, bukan teguran atau tuntutan.',2],
                ['selesaikan-langkah-mini','Selesaikan satu langkah kecil','Pilih pekerjaan yang bisa selesai dalam beberapa menit dan rayakan prosesnya.',5],
                ['tutup-hari','Tutup hari dengan satu kalimat','Tulis satu kalimat tentang bagaimana kamu ingin mengakhiri hari ini dengan lembut.',2],
            ]],
        ];

        $rows = [];
        foreach ($groups as $category => [$icon, $items]) {
            foreach ($items as [$slug, $title, $description, $minutes]) {
                $rows[] = [
                    'slug' => $slug,
                    'title' => $title,
                    'description' => $description,
                    'instructions' => $description.' Setelah selesai, tulis catatan singkat tentang langkah yang benar-benar kamu lakukan. Aktivitas offline menggunakan konfirmasi pribadi dan tidak diverifikasi sensor.',
                    'category' => $category,
                    'activity_type' => $slug === 'latihan-pernapasan' ? 'breathing' : (in_array($category, ['emosi','refleksi','syukur','manajemen-stres','fokus-konsentrasi','kesehatan-mental'], true) ? 'reflection' : 'self_report'),
                    'duration_minutes' => $minutes,
                    'difficulty' => $minutes >= 8 ? 'menengah' : 'ringan',
                    'icon' => $icon,
                ];
            }
        }

        foreach ([
            ['persiapan-makan-sadar','Siapkan camilan atau minuman','Pilih camilan atau minuman yang tersedia dan siapkan dengan tenang sesuai kebutuhanmu.','kebiasaan-positif','bi-cup-hot',4],
            ['langkah-udara-luar','Berjalan ke luar sebentar','Jika aman dan sesuai kondisi tubuh, berjalan santai di luar selama beberapa menit.','gerak-ringan','bi-person-walking',5],
            ['tulis-dukungan-untuk-diri','Tulis dukungan yang ingin kamu dengar','Catat satu kalimat dukungan yang akan terasa membantu ketika menghadapi hal sulit.','kesehatan-mental','bi-heart-pulse',3],
            ['pilih-satu-hal-menyenangkan','Sisihkan waktu untuk hal menyenangkan','Pilih kegiatan kecil yang kamu sukai dan tentukan waktu realistis untuk menikmatinya.','syukur','bi-heart',4],
        ] as [$slug, $title, $description, $category, $icon, $minutes]) {
            $rows[] = [
                'slug' => $slug, 'title' => $title, 'description' => $description,
                'instructions' => $description.' Setelah selesai, tulis catatan singkat tentang langkah yang benar-benar kamu lakukan. Aktivitas offline menggunakan konfirmasi pribadi dan tidak diverifikasi sensor.',
                'category' => $category, 'activity_type' => 'self_report',
                'duration_minutes' => $minutes, 'difficulty' => 'ringan', 'icon' => $icon,
            ];
        }

        return $rows;
    }
}
