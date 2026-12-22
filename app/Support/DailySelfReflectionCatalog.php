<?php

namespace App\Support;

class DailySelfReflectionCatalog
{
    /** Prompts are reflective, non-diagnostic and deliberately not scored. */
    public static function all(): array
    {
        return [
            ['key'=>'self-01','category'=>'Pengenalan diri','goal'=>'Mengenali kebutuhan pribadi','text'=>'Hal apa yang paling kamu butuhkan dari dirimu sendiri hari ini?'],
            ['key'=>'emotion-01','category'=>'Pengelolaan emosi','goal'=>'Memberi nama pada emosi','text'=>'Perasaan apa yang paling sering muncul hari ini, dan apa yang mungkin ingin disampaikannya?'],
            ['key'=>'social-01','category'=>'Hubungan sosial','goal'=>'Mengenali pengalaman relasi','text'=>'Interaksi dengan siapa yang terasa paling nyaman bagimu hari ini?'],
            ['key'=>'decision-01','category'=>'Pengambilan keputusan','goal'=>'Merefleksikan pilihan','text'=>'Pilihan kecil apa yang kamu buat hari ini dan apa yang membantumu memutuskannya?'],
            ['key'=>'pressure-01','category'=>'Pengelolaan tekanan','goal'=>'Mengenali sumber tekanan','text'=>'Apa satu hal yang terasa menekan hari ini, dan dukungan apa yang mungkin membantu?'],
            ['key'=>'habit-01','category'=>'Kebiasaan sehari-hari','goal'=>'Memperhatikan rutinitas','text'=>'Kebiasaan sederhana apa yang membuat harimu sedikit lebih nyaman?'],
            ['key'=>'motivation-01','category'=>'Motivasi','goal'=>'Mengenali dorongan pribadi','text'=>'Hal kecil apa yang ingin kamu lanjutkan esok hari?'],
            ['key'=>'confidence-01','category'=>'Kepercayaan diri','goal'=>'Mengakui usaha diri','text'=>'Usaha apa yang sudah kamu lakukan hari ini, sekecil apa pun?'],
            ['key'=>'experience-01','category'=>'Refleksi pengalaman','goal'=>'Memaknai pengalaman','text'=>'Apa momen hari ini yang ingin kamu ingat, dan mengapa?'],
            ['key'=>'growth-01','category'=>'Pengembangan diri','goal'=>'Menentukan langkah bertumbuh','text'=>'Langkah kecil apa yang terasa realistis untuk mendukung dirimu besok?'],
            ['key'=>'self-02','category'=>'Pengenalan diri','goal'=>'Mengenali batas personal','text'=>'Kapan kamu merasa paling menjadi dirimu sendiri hari ini?'],
            ['key'=>'emotion-02','category'=>'Pengelolaan emosi','goal'=>'Merespons emosi dengan welas asih','text'=>'Apa yang bisa kamu katakan kepada dirimu dengan lembut saat ini?'],
            ['key'=>'social-02','category'=>'Hubungan sosial','goal'=>'Mengenali kebutuhan koneksi','text'=>'Apakah ada percakapan yang ingin kamu lanjutkan atau batasan yang ingin kamu jaga?'],
            ['key'=>'decision-02','category'=>'Pengambilan keputusan','goal'=>'Memeriksa nilai yang memandu pilihan','text'=>'Nilai apa yang ingin kamu bawa ke dalam satu keputusan berikutnya?'],
            ['key'=>'pressure-02','category'=>'Pengelolaan tekanan','goal'=>'Menentukan jeda yang membantu','text'=>'Jeda seperti apa yang paling mungkin kamu berikan untuk dirimu hari ini?'],
            ['key'=>'habit-02','category'=>'Kebiasaan sehari-hari','goal'=>'Memperhatikan kebutuhan dasar','text'=>'Kebutuhan tubuh atau pikiran apa yang ingin kamu perhatikan lebih dulu?'],
            ['key'=>'motivation-02','category'=>'Motivasi','goal'=>'Menghubungkan kegiatan dengan makna','text'=>'Apa alasan personal yang membuat satu kegiatanmu terasa berarti?'],
            ['key'=>'confidence-02','category'=>'Kepercayaan diri','goal'=>'Mengenali kemampuan yang digunakan','text'=>'Kemampuan apa yang kamu gunakan untuk melewati tantangan hari ini?'],
            ['key'=>'experience-02','category'=>'Refleksi pengalaman','goal'=>'Mengamati hal yang dipelajari','text'=>'Apa yang kamu pelajari tentang kebutuhanmu dari pengalaman hari ini?'],
            ['key'=>'growth-02','category'=>'Pengembangan diri','goal'=>'Membuat perubahan bertahap','text'=>'Apa satu hal yang ingin kamu coba dengan cara sedikit berbeda?'],
        ];
    }

    public static function forDate(\Illuminate\Support\Carbon $date): array
    {
        $items = self::all();
        $dayNumber = (int) floor($date->copy()->startOfDay()->getTimestamp() / 86400);
        return $items[$dayNumber % count($items)];
    }
}
