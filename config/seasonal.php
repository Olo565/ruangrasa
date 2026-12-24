<?php

return [
    'timezone' => 'Asia/Jakarta',
    'calendar' => [
        'annual' => [
            ['theme' => 'newyear', 'label' => 'Tahun Baru Masehi', 'month_day' => '01-01', 'before' => 4, 'after' => 2, 'priority' => 92, 'type' => 'fixed'],
            ['theme' => 'kartini', 'label' => 'Hari Kartini', 'month_day' => '04-21', 'before' => 1, 'after' => 0, 'priority' => 64, 'type' => 'fixed'],
            ['theme' => 'earth', 'label' => 'Hari Bumi', 'month_day' => '04-22', 'before' => 1, 'after' => 0, 'priority' => 60, 'type' => 'fixed'],
            ['theme' => 'buruh', 'label' => 'Hari Buruh Internasional', 'month_day' => '05-01', 'before' => 1, 'after' => 0, 'priority' => 58, 'type' => 'fixed'],
            ['theme' => 'guru', 'label' => 'Hari Pendidikan Nasional', 'month_day' => '05-02', 'before' => 0, 'after' => 0, 'priority' => 62, 'type' => 'fixed'],
            ['theme' => 'pancasila', 'label' => 'Hari Lahir Pancasila', 'month_day' => '06-01', 'before' => 1, 'after' => 0, 'priority' => 62, 'type' => 'fixed'],
            ['theme' => 'anak', 'label' => 'Hari Anak Nasional', 'month_day' => '07-23', 'before' => 1, 'after' => 0, 'priority' => 62, 'type' => 'fixed'],
            ['theme' => 'merdeka', 'label' => 'Hari Kemerdekaan Republik Indonesia', 'month_day' => '08-17', 'before' => 5, 'after' => 2, 'priority' => 88, 'type' => 'fixed'],
            ['theme' => 'literasi', 'label' => 'Hari Literasi Internasional', 'month_day' => '09-08', 'before' => 1, 'after' => 0, 'priority' => 58, 'type' => 'fixed'],
            ['theme' => 'batik', 'label' => 'Hari Batik Nasional', 'month_day' => '10-02', 'before' => 1, 'after' => 0, 'priority' => 58, 'type' => 'fixed'],
            ['theme' => 'mental', 'label' => 'Hari Kesehatan Mental Sedunia', 'month_day' => '10-10', 'before' => 1, 'after' => 1, 'priority' => 72, 'type' => 'fixed'],
            ['theme' => 'pemuda', 'label' => 'Hari Sumpah Pemuda', 'month_day' => '10-28', 'before' => 1, 'after' => 0, 'priority' => 65, 'type' => 'fixed'],
            ['theme' => 'pahlawan', 'label' => 'Hari Pahlawan', 'month_day' => '11-10', 'before' => 1, 'after' => 0, 'priority' => 60, 'type' => 'fixed'],
            ['theme' => 'guru', 'label' => 'Hari Guru Nasional', 'month_day' => '11-25', 'before' => 1, 'after' => 0, 'priority' => 58, 'type' => 'fixed'],
            ['theme' => 'anniversary', 'label' => 'Hari Jadi RuangRasa', 'month_day' => '12-01', 'before' => 4, 'after' => 1, 'priority' => 91, 'type' => 'fixed'],
            ['theme' => 'ibu', 'label' => 'Hari Ibu', 'month_day' => '12-22', 'before' => 1, 'after' => 0, 'priority' => 65, 'type' => 'fixed'],
            ['theme' => 'christmas', 'label' => 'Natal', 'month_day' => '12-25', 'before' => 4, 'after' => 2, 'priority' => 96, 'type' => 'fixed'],
        ],
        'years' => [
            2027 => [
                'revision' => 2,
                'published_on' => '2026-12-24',
                'status' => 'published-with-provisional-hijri-dates',
                'sources' => [
                    'https://kemenag.go.id/nasional/kalender-hijriah-indonesia-tahun-2027-tersedia-di-perpustakaan-digital-kemenag-ini-cara-aksesnya-d3dNu',
                    'https://kemenag.go.id/nasional/terbit-skb-3-menteri-berikut-daftar-libur-nasional-dan-cuti-bersama-2027-xjNBM',
                    'https://www.drikpanchang.com/hindu-festivals/diwali/diwali.html',
                ],
                'events' => [
                    ['theme' => 'isra', 'label' => 'Isra Mikraj', 'start' => '2027-01-05', 'end' => '2027-01-05', 'type' => 'government-calendar', 'status' => 'published', 'priority' => 75],
                    ['theme' => 'imlek', 'label' => 'Tahun Baru Imlek 2578 Kongzili', 'start' => '2027-02-06', 'end' => '2027-02-06', 'type' => 'government-calendar', 'status' => 'published', 'before' => 2, 'after' => 1, 'priority' => 82],
                    ['theme' => 'ramadan', 'label' => 'Ramadan 1448 H', 'start' => '2027-02-08', 'end' => '2027-03-09', 'type' => 'hijri-sidang-isbat', 'status' => 'provisional', 'priority' => 79],
                    ['theme' => 'nuzulul', 'label' => 'Nuzulul Quran 1448 H', 'start' => '2027-02-24', 'end' => '2027-02-24', 'type' => 'hijri-calendar', 'status' => 'provisional', 'priority' => 97],
                    ['theme' => 'nyepi', 'label' => 'Hari Suci Nyepi 1949 Saka', 'start' => '2027-03-08', 'end' => '2027-03-08', 'type' => 'government-calendar', 'status' => 'published', 'before' => 1, 'after' => 0, 'priority' => 98],
                    ['theme' => 'fitri', 'label' => 'Idulfitri 1448 H', 'start' => '2027-03-10', 'end' => '2027-03-11', 'type' => 'hijri-sidang-isbat', 'status' => 'provisional', 'before' => 1, 'after' => 2, 'priority' => 100],
                    ['theme' => 'jumatagung', 'label' => 'Wafat Yesus Kristus', 'start' => '2027-03-26', 'end' => '2027-03-26', 'type' => 'government-calendar', 'status' => 'published', 'priority' => 80],
                    ['theme' => 'paskah', 'label' => 'Kebangkitan Yesus Kristus (Paskah)', 'start' => '2027-03-28', 'end' => '2027-03-28', 'type' => 'government-calendar', 'status' => 'published', 'before' => 1, 'after' => 0, 'priority' => 81],
                    ['theme' => 'kenaikan', 'label' => 'Kenaikan Yesus Kristus', 'start' => '2027-05-06', 'end' => '2027-05-06', 'type' => 'government-calendar', 'status' => 'published', 'priority' => 76],
                    ['theme' => 'adha', 'label' => 'Iduladha 1448 H', 'start' => '2027-05-17', 'end' => '2027-05-17', 'type' => 'hijri-sidang-isbat', 'status' => 'provisional', 'before' => 1, 'after' => 1, 'priority' => 95],
                    ['theme' => 'waisak', 'label' => 'Hari Raya Waisak 2571 BE', 'start' => '2027-05-20', 'end' => '2027-05-20', 'type' => 'government-calendar', 'status' => 'published', 'priority' => 82],
                    ['theme' => 'hijriah', 'label' => 'Tahun Baru Islam 1449 H', 'start' => '2027-06-06', 'end' => '2027-06-06', 'type' => 'hijri-calendar', 'status' => 'provisional', 'priority' => 78],
                    ['theme' => 'maulid', 'label' => 'Maulid Nabi Muhammad SAW', 'start' => '2027-08-15', 'end' => '2027-08-15', 'type' => 'hijri-calendar', 'status' => 'provisional', 'priority' => 79],
                    ['theme' => 'merdeka', 'label' => 'Hari Kemerdekaan Republik Indonesia', 'start' => '2027-08-17', 'end' => '2027-08-17', 'type' => 'government-calendar', 'status' => 'published', 'before' => 5, 'after' => 2, 'priority' => 88],
                    ['theme' => 'isra', 'label' => 'Isra Mikraj 1449 H', 'start' => '2027-12-26', 'end' => '2027-12-26', 'type' => 'hijri-calendar', 'status' => 'provisional', 'priority' => 75],
                    ['theme' => 'deepawali', 'label' => 'Deepawali', 'start' => '2027-10-29', 'end' => '2027-10-29', 'type' => 'community-hindu-calendar', 'status' => 'provisional', 'before' => 1, 'after' => 0, 'priority' => 84],
                ],
                'history' => [
                    ['revision' => 2, 'recorded_on' => '2026-12-24', 'note' => 'Tambah tanggal Deepawali 2027 dari kalender komunitas Hindu; provisional karena bukan penetapan kalender resmi Indonesia.'],
                ],
            ],
            2028 => [
                'revision' => 1,
                'published_on' => '2026-12-24',
                'status' => 'provisional-cultural-calendar',
                'sources' => ['https://www.drikpanchang.com/hindu-festivals/diwali/diwali.html'],
                'events' => [
                    ['theme' => 'deepawali', 'label' => 'Deepawali', 'start' => '2028-10-17', 'end' => '2028-10-17', 'type' => 'community-hindu-calendar', 'status' => 'provisional', 'before' => 1, 'after' => 0, 'priority' => 84],
                ],
                'history' => [
                    ['revision' => 1, 'recorded_on' => '2026-12-24', 'note' => 'Tanggal Deepawali 2028 dicatat dari kalender komunitas Hindu sebagai provisional; verifikasi kembali sebelum jadwal acara.'],
                ],
            ],
        ],
    ],
];
