/* RuangRasa — 30 Mini Games Engine (Original Vanilla JS, Zero External Deps) */
(function () {
  'use strict';

  function buildNumberRiddleChallenge(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const world = Math.ceil(level / 20);
    const worldLevel = ((level - 1) % 20) + 1;
    const worldNames = ['Kebun Pola', 'Observatorium Angka', 'Arsip Runtut'];
    const worldFamilies = [[0, 1, 2, 3], [3, 4, 5, 6], [4, 5, 6, 7]];
    const boss = worldLevel === 20;
    const type = boss ? 7 + world : worldFamilies[world - 1][Math.floor((worldLevel - 1) / 5) % 4];
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const visibleCount = 5 - rank;
    const n = 2 + (level % 5);
    const values = [];
    let rule = '';

    if (type === 8) {
      values.push(level % 7 + 3);
      for (let i = 1; i < 6; i++) values.push(values[i - 1] + i + 1);
      rule = 'Tantangan puncak Kebun Pola: selisihnya bertambah satu pada setiap langkah.';
    } else if (type === 9) {
      values.push(2 + (level % 3), 4 + (level % 4));
      for (let i = 2; i < 6; i++) values.push(values[i - 1] + values[i - 2] + i - 1);
      rule = 'Tantangan puncak Observatorium: jumlahkan dua angka sebelumnya, lalu tambahkan indeks langkah.';
    } else if (type === 10) {
      values.push(1 + (level % 4));
      for (let i = 1; i < 6; i++) values.push(values[i - 1] + i * i);
      rule = 'Tantangan puncak Arsip Runtut: tambahkan kuadrat langkah berikutnya.';
    } else if (type === 0) {
      const step = 2 + (level % 4), start = level + 2;
      for (let i = 0; i < 6; i++) values.push(start + i * step);
      rule = 'Setiap angka bertambah ' + step + '.';
    } else if (type === 1) {
      const base = n;
      for (let i = 0; i < 6; i++) values.push((base + i) ** 2);
      rule = 'Angka merupakan kuadrat berurutan mulai ' + base + '².';
    } else if (type === 2) {
      const factor = 2 + (level % 2), start = n;
      for (let i = 0; i < 6; i++) values.push(start * factor ** i);
      rule = 'Setiap angka dikali ' + factor + '.';
    } else if (type === 3) {
      const start = level + 3, first = 2 + (level % 3), second = 4 + (level % 2);
      values.push(start);
      for (let i = 1; i < 6; i++) values.push(values[i - 1] + (i % 2 ? first : second));
      rule = 'Penambahan bergantian: +' + first + ', lalu +' + second + '.';
    } else if (type === 4) {
      const start = level + 1, step = 1 + (level % 3);
      for (let i = 0; i < 6; i++) values.push(start + (i * (i + 1) / 2) * step);
      rule = 'Selisih bertambah teratur: +' + step + ', +' + (step * 2) + ', +' + (step * 3) + '.';
    } else if (type === 5) {
      const first = 1 + (level % 4), second = first + 2;
      values.push(first, second);
      while (values.length < 6) values.push(values.at(-1) + values.at(-2));
      rule = 'Setiap angka adalah jumlah dua angka sebelumnya.';
    } else if (type === 6) {
      const start = level + 2, factor = 2 + (level % 2), offset = 3 + (level % 4);
      values.push(start);
      for (let i = 1; i < 6; i++) values.push(i % 2 ? values[i - 1] + offset : values[i - 1] * factor);
      rule = 'Operasi bergantian: +' + offset + ', lalu ×' + factor + '.';
    } else {
      const base = 1 + (level % 5);
      for (let i = 0; i < 6; i++) values.push((base + i) ** 3);
      rule = 'Angka merupakan kubik berurutan mulai ' + base + '³.';
    }

    const answer = values[visibleCount];
    const gap = Math.max(2, Math.abs(values[visibleCount] - values[visibleCount - 1]));
    const options = [answer, answer + gap, Math.max(1, answer - gap), answer + Math.max(3, Math.round(gap * 1.7))];
    return { type, world, worldName: worldNames[world - 1], worldLevel, boss, sequence: values.slice(0, visibleCount), answer, rule, options: [...new Set(options)] };
  }

  function buildMemoryCardsLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const world = Math.ceil(level / 20);
    const worldLevel = ((level - 1) % 20) + 1;
    const boss = worldLevel === 20;
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const difficultyShift = [-1, 0, 1, 2][rank];
    const basePairs = world === 1
      ? 4 + Math.floor((worldLevel - 1) / 7)
      : world === 2
        ? 6 + Math.floor((worldLevel - 1) / 5)
        : 8 + Math.floor((worldLevel - 1) / 5);
    const pairs = Math.max(3, Math.min(12, basePairs + difficultyShift + (boss ? 1 : 0)));
    const previewMs = boss ? [3200, 2300, 1500, 850][rank] : 0;
    const rule = world === 1
      ? (worldLevel >= 10 ? 'relay' : 'classic')
      : world === 2
        ? (worldLevel >= 10 ? 'tide' : 'classic')
        : 'constellation';
    return { level, world, worldLevel, boss, pairs, previewMs, rule, difficulty, seed: level * 7919 + rank * 104729 };
  }

  function buildWordForgeLevel(entries, level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const worldLevel = ((level - 1) % 20) + 1;
    const boss = worldLevel === 20;
    const entry = entries[level - 1];
    if (!entry || !/^[A-Z]+$/.test(entry[0])) return null;
    return {
      level,
      word: entry[0],
      meaning: entry[1],
      world: Math.ceil(level / 20),
      worldLevel,
      boss,
      decoyCount: Math.min(6, rank + (boss ? 1 : 0)),
      attemptLimit: [9, 7, 5, 3][rank] - (boss ? 1 : 0),
      seed: level * 7919 + rank * 104729,
    };
  }

  function buildCipherMapping(level, world) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const shift = (Math.floor(Number(level) || 1) * 7 + 3) % 26 || 1;
    if (world === 1) return alphabet.split('').map((_, index) => alphabet[(index + shift) % 26]);
    if (world === 3) return alphabet.split('').map((_, index) => alphabet[(index * 5 + shift) % 26]);
    const key = alphabet.split('');
    let seed = (Math.floor(Number(level) || 1) * 8121 + 28411) % 2147483647;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let index = key.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [key[index], key[swap]] = [key[swap], key[index]];
    }
    if (key.every((letter, index) => letter === alphabet[index])) key.push(key.shift());
    return key;
  }

  function buildLightWeaverLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const size = 5, source = 10, minimumTurns = Math.min(3, (world === 1 ? 1 : world === 2 ? 2 : 3) + (rank === 3 && world < 3 ? 1 : 0) + (boss && world < 3 ? 1 : 0));
    const routeLength = Math.min(12, 5 + Math.floor((worldLevel - 1) / 4) + Math.floor(rank / 2) + (boss ? 2 : 0));
    let seed = (level * 104729 + rank * 7919 + 5723) % 2147483647;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const directions = [{ name: 'E', dx: 1, dy: 0 }, { name: 'S', dx: 0, dy: 1 }, { name: 'W', dx: -1, dy: 0 }, { name: 'N', dx: 0, dy: -1 }];
    const solutionAngle = (incoming, outgoing) => {
      if ((incoming === 'E' && outgoing === 'N') || (incoming === 'N' && outgoing === 'E') || (incoming === 'W' && outgoing === 'S') || (incoming === 'S' && outgoing === 'W')) return '/';
      return '\\';
    };
    let path = null, turnCells = null;
    for (let attempt = 0; attempt < 80 && !path; attempt++) {
      const route = [source], turns = [];
      const walk = (x, y, directionIndex) => {
        if (route.length === routeLength) return turns.length >= minimumTurns;
        // The source emits eastward and is not a rotatable mirror. Keep the
        // first segment straight so every generated route is physically solvable.
        const choices = route.length === 1 ? [directionIndex] : [directionIndex, (directionIndex + 1) % 4, (directionIndex + 3) % 4];
        for (let i = choices.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [choices[i], choices[j]] = [choices[j], choices[i]]; }
        for (const nextDirection of choices) {
          const direction = directions[nextDirection], nx = x + direction.dx, ny = y + direction.dy;
          if (nx < 0 || nx >= size || ny < 0 || ny >= size) continue;
          const index = ny * size + nx;
          if (route.includes(index)) continue;
          const turning = nextDirection !== directionIndex;
          if (turns.length + (turning ? 1 : 0) > 3) continue;
          route.push(index);
          if (turning) turns.push({ index: route[route.length - 2], angle: solutionAngle(directions[directionIndex].name, direction.name) });
          if (walk(nx, ny, nextDirection)) return true;
          if (turning) turns.pop();
          route.pop();
        }
        return false;
      };
      if (walk(0, 2, 0)) { path = route.slice(); turnCells = turns.slice(); }
    }
    if (!path || !turnCells?.length) throw new Error('Light Weaver could not generate a route for level ' + level);
    const occupied = new Set([...path, ...turnCells.map(mirror => mirror.index)]);
    const candidates = Array.from({ length: size * size }, (_, index) => index).filter(index => !occupied.has(index));
    for (let i = candidates.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [candidates[i], candidates[j]] = [candidates[j], candidates[i]]; }
    const extraMirrors = Math.min(4, rank + (world - 1) + (boss ? 1 : 0));
    const obstacles = Math.min(4, Math.max(0, world - 1 + rank - 1 + (boss ? 1 : 0)));
    const mirrors = turnCells.map(mirror => ({ index: mirror.index, solution: mirror.angle, angle: mirror.angle === '/' ? '\\' : '/' }));
    for (let i = 0; i < extraMirrors; i++) mirrors.push({ index: candidates.shift(), solution: null, angle: random() < .5 ? '/' : '\\' });
    const blocked = candidates.slice(0, obstacles);
    return { level, world, worldLevel, boss, difficulty, size, source, target: path[path.length - 1], path, turns: turnCells.length, mirrors, obstacles: blocked, routeLength, minTurns: minimumTurns, seed: (level * 104729 + rank * 7919 + 5723) % 2147483647 };
  }

  function buildEchoRhythmLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const unitMs = 300;
    let seed = level * 8121 + 28411;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const noteCount = world === 1 ? 8 + (worldLevel % 2) : world === 2 ? 6 + Math.floor((worldLevel - 1) / 5) : Math.min(9, 7 + Math.floor((worldLevel - 1) / 5));
    const pool = Array.from({ length: 15 }, (_, index) => index + 1);
    for (let index = pool.length - 1; index > 0; index--) { const swap = Math.floor(random() * (index + 1)); [pool[index], pool[swap]] = [pool[swap], pool[index]]; }
    let eventUnits = pool.slice(0, noteCount);
    if (boss) eventUnits.push(world === 1 ? 6 : world === 2 ? 4 : 12);
    eventUnits = [...new Set(eventUnits)].sort((a, b) => a - b);
    return {
      level, world, worldLevel, boss,
      worldName: ['Kebun Ketukan', 'Rimba Sinkop', 'Observatorium Ritme'][world - 1],
      rule: ['denyut teratur', 'jeda dan ketukan sela', 'rangkaian poliritmik'][world - 1],
      eventUnits,
      unitMs,
      durationMs: 16 * unitMs + 700,
      timingWindow: [165, 125, 95, 70][rank] - (boss ? 15 : 0),
      allowedMisses: [3, 2, 1, 0][rank],
      replays: [2, 1, 1, 0][rank],
      difficulty,
      seed: level * 8121 + rank * 104729,
    };
  }

  function buildStoryChoiceLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const scenarios = [
      ['Belajar yang tertunda','Nadia membatalkan sesi belajar setelah beberapa tugas menumpuk. Ia meminta maaf, tetapi belum menjelaskan apa yang paling membebaninya.'],
      ['Pesan yang terasa dingin','Raka membaca balasan singkat dari temannya dan mengira temannya marah. Nada pesan itu belum pernah mereka bicarakan.'],
      ['Rencana akhir pekan','Sari berubah pikiran tentang perjalanan yang sudah direncanakan bersama. Tiket belum dibeli dan alasan perubahannya belum jelas.'],
      ['Giliran bicara','Di rapat klub, Bayu beberapa kali terpotong sebelum selesai menyampaikan gagasan. Rapat berikutnya dijadwalkan pekan depan.'],
      ['Saran yang belum diminta','Intan menceritakan hari yang berat, lalu temannya langsung menawarkan banyak solusi. Intan tampak ingin melanjutkan cerita.'],
      ['Undangan mendadak','Mira mendapat undangan berkumpul malam ini, tetapi ia sudah berjanji beristirahat setelah pekan yang padat.'],
      ['Candaan di grup','Sebuah candaan tentang aksen Dimas ramai ditanggapi di grup. Dimas berhenti menulis dan belum mengatakan apa yang ia butuhkan.'],
      ['Pembagian catatan','Dua teman meminta catatan kuliah Lala pada waktu yang sama. Lala sendiri belum merapikan catatan untuk belajar.'],
      ['Foto tanpa bertanya','Foto kegiatan kelompok diunggah sebelum semua orang sempat menyetujuinya. Tio ingin meminta foto itu diturunkan.'],
      ['Janji yang terlewat','Ayu lupa mengembalikan buku pinjaman pada hari yang dijanjikan. Pemiliknya menanyakan buku itu dengan nada kesal.'],
      ['Perjalanan bersama','Teman satu perjalanan ingin berangkat lebih pagi daripada waktu yang disepakati. Niko perlu menyesuaikan transportasi pulangnya.'],
      ['Obrolan saat lelah','Setelah hari panjang, Fani menerima pesan tentang masalah kelompok yang perlu dibahas segera. Ia belum punya tenaga untuk menjawab panjang.'],
      ['Pujian yang membuat canggung','Pujian tentang presentasi diterima Arif, tetapi ia tidak tahu cara merespons tanpa mengecilkan usahanya sendiri.'],
      ['Kabar yang terlambat','Wulan baru mengetahui bahwa jadwal kerja kelompok berubah. Ia sudah mengatur tanggung jawab lain pada waktu tersebut.'],
      ['Kesalahpahaman tugas','Satu bagian tugas tidak dikerjakan karena dua anggota mengira orang lain yang bertanggung jawab. Tenggat masih dua hari lagi.'],
      ['Teman yang menyendiri','Di kantin, Fikri melihat temannya makan sendiri setelah biasanya mereka duduk bersama. Ia belum tahu apakah temannya ingin ditemani.'],
      ['Batas waktu membalas','Sinta sering menerima pesan larut malam tentang urusan organisasi. Ia ingin menetapkan jam istirahat tanpa mengabaikan tim.'],
      ['Pilihan tempat bertemu','Kelompok memilih tempat berkumpul yang sulit dijangkau seorang anggota. Belum ada yang menanyakan akses perjalanan anggota itu.'],
      ['Perbedaan cara bekerja','Dua anggota tim punya cara berbeda menyusun materi. Masing-masing sudah membuat draf dan waktu presentasi semakin dekat.'],
      ['Rencana yang berubah','Hujan membatalkan kegiatan luar ruang yang ditunggu-tunggu. Beberapa teman ingin tetap bertemu, yang lain memilih pulang.'],
      ['Tugas tambahan','Dewi diminta mengambil tugas tambahan karena dianggap paling teliti. Ia sebenarnya sudah memegang bagian terbesar dalam proyek.'],
      ['Ruang belajar bersama','Teman sekamar mengajak belajar bersama setiap malam. Bimo lebih mudah fokus sendirian, tetapi tidak ingin terdengar menolak kedekatan.'],
      ['Meminjam barang','Kamera yang dipinjamkan Putri kembali dengan goresan kecil. Temannya mengatakan tidak tahu kapan goresan itu terjadi.'],
      ['Bercanda yang melampaui batas','Lelucon berulang tentang tinggi badan Nara membuatnya tidak nyaman. Teman-temannya menganggap ia biasanya ikut tertawa.'],
      ['Menjadi koordinator','Reno ditunjuk sebagai koordinator tanpa sempat menyatakan kesediaan. Tim sudah mulai mengirim permintaan keputusan kepadanya.'],
      ['Kebisingan saat bekerja','Musik keras di ruang bersama mengganggu konsentrasi Mila. Orang yang memutarnya memakai ruang itu untuk menenangkan diri.'],
      ['Perubahan jadwal piket','Jadwal piket diubah tanpa mengabari semua orang. Giliran Seno sekarang bertabrakan dengan kegiatan rutin yang tidak mudah dipindah.'],
      ['Membantu berulang kali','Karin beberapa kali diminta membantu tugas yang sama. Ia senang berbagi, tetapi tugasnya sendiri mulai tertunda.'],
      ['Kredit sebuah ide','Ide yang pertama disampaikan Jaya muncul di presentasi tim tanpa menyebut asalnya. Ia ingin meluruskan kredit sambil tetap menjaga kerja sama.'],
      ['Percakapan pribadi','Cerita pribadi yang disampaikan dengan percaya muncul kembali dalam percakapan kelompok. Riri ingin memahami bagaimana hal itu terjadi.'],
      ['Rencana pindah kelompok','Anggota tim mengabarkan ingin pindah kelompok setelah proyek selesai. Pekerjaan masih berjalan dan keputusan belum final.'],
      ['Biaya kegiatan','Teman-teman mengusulkan kegiatan dengan biaya yang melebihi anggaran Rafi. Ia tidak ingin harus menjelaskan kondisi keuangannya panjang lebar.'],
      ['Ruang yang aksesibel','Kegiatan direncanakan di lantai atas tanpa lift. Panitia belum memeriksa akses untuk semua peserta.'],
      ['Kesepakatan soal waktu','Satu teman sering datang terlambat ke janji kelompok. Teman lain mulai kesal, tetapi belum pernah menyepakati toleransi waktu.'],
      ['Kritik pada karya','Ulasan untuk karya Nisa berisi satu catatan spesifik dan beberapa komentar umum. Ia ingin memahami bagian mana yang dapat diperbaiki.'],
      ['Mendengar dua sisi','Dua orang yang dekat denganmu bercerita tentang konflik yang sama dengan sudut pandang berbeda. Keduanya berharap kamu langsung setuju.'],
      ['Kabar yang mengejutkan','Hasil seleksi kegiatan tidak sesuai harapan Farah. Ia belum tahu apakah ingin membicarakannya atau menyendiri dulu.'],
      ['Kembali setelah absen','Setelah beberapa minggu tidak hadir, Aldi ingin bergabung lagi dalam kegiatan. Ia khawatir semua orang akan meminta penjelasan.'],
      ['Target yang meleset','Latihan tim tidak mencapai target yang dibuat bulan lalu. Anggota mulai membandingkan usaha satu sama lain.'],
      ['Berita keluarga','Rencana keluarga berubah karena salah satu anggota membutuhkan dukungan tambahan. Rina perlu membicarakan ulang pembagian waktu.'],
      ['Kesalahan saat presentasi','Satu angka yang keliru muncul pada slide presentasi kelompok. Tim melihatnya setelah sesi selesai dan datanya bisa dikoreksi.'],
      ['Menerima umpan balik','Umpan balik untuk pekerjaan Danu datang dari beberapa orang dengan saran yang tidak searah. Ia ingin memilih langkah tanpa menolak semuanya.'],
      ['Tujuan yang berbeda','Sahabat ingin melanjutkan proyek sebagai usaha, sedangkan Lina melihatnya sebagai kegiatan belajar. Keduanya masih menikmati proses bersama.'],
      ['Melepas tanggung jawab','Yusuf perlu menyerahkan peran di organisasi karena jadwal berubah. Ia ingin memastikan pekerjaan yang tersisa tetap punya penanggung jawab.'],
      ['Kembali membahas konflik','Percakapan yang sempat memanas sudah lewat beberapa hari. Kedua pihak belum membicarakan dampaknya setelah emosi mereda.'],
      ['Pertemuan setelah gagal','Acara yang disiapkan tim sepi pengunjung. Beberapa anggota kecewa dan belum tahu apakah mereka ingin mengulangnya.'],
      ['Memperbaiki kepercayaan','Informasi yang dijanjikan tidak diteruskan tepat waktu. Teman yang terdampak meminta cara agar kejadian serupa tidak berulang.'],
      ['Mencoba jalur baru','Rencana utama untuk kegiatan tidak mendapat izin. Ada dua alternatif yang lebih kecil, tetapi belum jelas mana yang realistis.'],
      ['Berpisah jadwal','Jadwal kuliah sahabat berubah sehingga kalian jarang bertemu. Keduanya ingin menjaga hubungan tanpa menambah tekanan.'],
      ['Memberi ruang untuk berubah','Teman mengakui kebiasaan yang dulu mengganggu dan sedang mencoba cara baru. Perubahan itu belum konsisten setiap hari.'],
      ['Menyepakati tujuan tim','Kelompok menyadari tiap anggota memakai ukuran keberhasilan yang berbeda. Tenggat makin dekat dan tujuan bersama belum ditulis.'],
      ['Rencana pemulihan','Setelah masa sibuk, Tika ingin menyusun kembali rutinitas dengan lebih banyak waktu istirahat. Ia takut daftar baru itu terlalu berat.'],
      ['Berita baik yang campur aduk','Teman mendapat kesempatan yang diinginkan, tetapi kesempatan itu mengharuskannya pindah kota. Kamu turut senang dan juga akan merindukannya.'],
      ['Menanggapi permintaan maaf','Seseorang meminta maaf atas ucapan yang menyakitkan. Kamu menghargai pengakuannya, tetapi masih perlu waktu untuk merasa nyaman.'],
      ['Memilih langkah pertama','Masalah kelompok terasa besar karena banyak hal terjadi bersamaan. Belum ada yang menentukan bagian kecil untuk dikerjakan lebih dulu.'],
      ['Membagi kabar sulit','Maya perlu memberi tahu tim bahwa ia tidak dapat memenuhi satu tenggat. Ia sudah tahu bagian mana yang selesai dan mana yang belum.'],
      ['Membuat rencana cadangan','Cuaca bisa mengganggu perjalanan yang sudah direncanakan. Kelompok ingin tetap berharap tanpa mengabaikan pilihan aman.'],
      ['Menutup proyek bersama','Proyek panjang hampir selesai dan tiap anggota punya perasaan berbeda tentang hasilnya. Mereka ingin melakukan evaluasi sebelum berpisah.'],
      ['Menyusun ulang harapan','Kesepakatan lama tidak cocok lagi setelah keadaan berubah. Semua pihak perlu menyebut apa yang masih bisa dijalankan sekarang.'],
      ['Perpisahan yang disepakati','Kelompok akan berjalan ke arah berbeda setelah kegiatan berakhir. Mereka ingin menutupnya dengan ucapan terima kasih dan pembagian arsip yang jelas.'],
    ];
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const [title, opening] = scenarios[level - 1];
    const decisions = [2, 3, 4, 5][rank] + (boss ? 1 : 0);
    return {
      level, world, worldLevel, boss, difficulty, title, opening, decisions,
      worldName: ['Ruang Mendengar', 'Ruang Batas', 'Ruang Menata Ulang'][world - 1],
      perspective: ['dengar sebelum menyimpulkan', 'jelaskan batas dan cari kesepakatan', 'perbaiki langkah sambil menjaga kebutuhan'][world - 1],
      seed: level * 7919 + rank * 104729,
    };
  }

  function buildSudokuLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worldNames = ['Kebun Angka', 'Perpustakaan Diagonal', 'Observatorium Ganda'];
    const rule = world === 1 ? 'classic' : world === 2 ? 'main-diagonal' : 'both-diagonals';
    let seed = level * 104729 + rank * 7919 + 42821;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const base = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => (r * 3 + Math.floor(r / 3) + c) % 9));
    const symbols = Array.from({ length: 9 }, (_, index) => index + 1);
    for (let i = symbols.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [symbols[i], symbols[j]] = [symbols[j], symbols[i]]; }
    // Rotations/reflections preserve the Latin grid, boxes, and both diagonals.
    const transform = Math.floor(random() * 8);
    let solution = Array.from({ length: 9 }, (_, r) => Array.from({ length: 9 }, (_, c) => {
      let y = r, x = c;
      if (transform >= 4) x = 8 - x;
      for (let turn = 0; turn < transform % 4; turn++) [y, x] = [x, 8 - y];
      return symbols[base[y][x]];
    }));
    const valid = board => {
      for (let i = 0; i < 9; i++) {
        const row = new Set(board[i]), col = new Set(board.map(line => line[i]));
        if (row.size !== 9 || col.size !== 9) return false;
      }
      for (let br = 0; br < 9; br += 3) for (let bc = 0; bc < 9; bc += 3) {
        const box = new Set();
        for (let r = br; r < br + 3; r++) for (let c = bc; c < bc + 3; c++) box.add(board[r][c]);
        if (box.size !== 9) return false;
      }
      if (rule !== 'classic' && new Set(solution.map((row, i) => row[i])).size !== 9) return false;
      if (rule === 'both-diagonals' && new Set(solution.map((row, i) => row[8 - i])).size !== 9) return false;
      return true;
    };
    if (rule !== 'classic') {
      const diagonalBase = [
        [1,2,3,4,5,6,7,8,9],[4,5,6,7,8,9,1,2,3],[7,8,9,1,2,3,4,5,6],
        [9,3,5,2,4,1,8,6,7],[6,1,7,5,3,8,2,9,4],[8,4,2,6,9,7,5,3,1],
        [2,9,8,3,1,4,6,7,5],[3,7,1,8,6,5,9,4,2],[5,6,4,9,7,2,3,1,8],
      ];
      const map = new Map(Array.from({ length: 9 }, (_, i) => [i + 1, symbols[i]]));
      solution = diagonalBase.map(row => row.map(value => map.get(value)));
    }
    if (!valid(solution)) throw new Error('Sudoku seed produced an invalid solution at level ' + level);
    const countSolutions = (board, limit = 2) => {
      let best = -1, options = null;
      for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) if (!board[r][c]) {
        const used = new Set();
        for (let i = 0; i < 9; i++) { used.add(board[r][i]); used.add(board[i][c]); }
        const br = Math.floor(r / 3) * 3, bc = Math.floor(c / 3) * 3;
        for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) used.add(board[br + dr][bc + dc]);
        if (rule !== 'classic') for (let i = 0; i < 9; i++) {
          if (r === c) used.add(board[i][i]);
          if (rule === 'both-diagonals' && r + c === 8) used.add(board[i][8 - i]);
        }
        const possible = symbols.filter(value => !used.has(value));
        if (!possible.length) return 0;
        if (best < 0 || possible.length < options.length) { best = r * 9 + c; options = possible; }
      }
      if (best < 0) return 1;
      let total = 0;
      for (const value of options) {
        if (total >= limit) break;
        const r = Math.floor(best / 9), c = best % 9;
        board[r][c] = value; total += countSolutions(board, limit - total); board[r][c] = 0;
      }
      return total;
    };
    const blanks = [28, 34, 39, 43][rank] + Math.min(3, Math.floor((worldLevel - 1) / 7)) + (boss ? 1 : 0);
    const puzzle = solution.map(row => row.slice());
    const order = Array.from({ length: 81 }, (_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let removed = 0;
    for (const index of order) {
      if (removed >= blanks) break;
      const r = Math.floor(index / 9), c = index % 9, value = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle.map(row => row.slice())) === 1) removed++;
      else puzzle[r][c] = value;
    }
    return { level, world, worldLevel, boss, worldName: worldNames[world - 1], rule, difficulty, solution, puzzle, blanks: removed, mistakeLimit: [5, 4, 3, 2][rank] - (boss ? 1 : 0), hintLimit: [5, 3, 1, 0][rank] };
  }

  function buildMinesweeperLevel(level, difficulty, safeCell = null) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worldNames = ['Lembah Survei', 'Tambang Kristal', 'Kawah Senja'];
    const size = [8, 10, 12][world - 1] + (rank === 3 && world < 3 ? 1 : 0);
    const density = [0.13, 0.16, 0.19, 0.22][rank] + (world - 1) * 0.012 + (boss ? 0.012 : 0);
    const mineCount = Math.min(size * size - 12, Math.max(8, Math.round(size * size * density)));
    const safe = safeCell || [Math.floor(size / 2), Math.floor(size / 2)];
    let seed = level * 8121 + rank * 104729 + 3911;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const cells = Array.from({ length: size * size }, (_, index) => index).filter(index => {
      const row = Math.floor(index / size), col = index % size;
      return Math.abs(row - safe[0]) > 1 || Math.abs(col - safe[1]) > 1;
    });
    for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
    const mines = Array.from({ length: size }, () => Array(size).fill(false));
    for (const index of cells.slice(0, mineCount)) mines[Math.floor(index / size)][index % size] = true;
    const counts = mines.map((row, r) => row.map((mine, c) => {
      if (mine) return 0;
      let total = 0;
      for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && mines[nr][nc]) total++;
      }
      return total;
    }));
    return { level, world, worldLevel, boss, worldName: worldNames[world - 1], difficulty, size, mineCount, mines, counts, safeCell: safe, rule: ['pola tersebar', 'urat kristal', 'cincin kawah'][world - 1], requireFlags: boss, lives: [5, 4, 3, 2][rank] - (boss && rank > 1 ? 1 : 0), seed: level * 8121 + rank * 104729 + 3911 };
  }

  function buildFlowConnectLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worldNames = ['Kebun Aliran', 'Akuaduk Batu', 'Delta Aurora'];
    const size = [5, 6, 7][world - 1] + (rank === 3 ? 1 : 0);
    const route = [];
    if (world === 1) {
      for (let r = 0; r < size; r++) for (let k = 0; k < size; k++) route.push(r * size + (r % 2 ? size - 1 - k : k));
    } else if (world === 2) {
      for (let c = 0; c < size; c++) for (let k = 0; k < size; k++) route.push((c % 2 ? size - 1 - k : k) * size + c);
    } else {
      let top = 0, bottom = size - 1, left = 0, right = size - 1;
      while (top <= bottom && left <= right) {
        for (let c = left; c <= right; c++) route.push(top * size + c); top++;
        for (let r = top; r <= bottom; r++) route.push(r * size + right); right--;
        if (top <= bottom) { for (let c = right; c >= left; c--) route.push(bottom * size + c); bottom--; }
        if (left <= right) { for (let r = bottom; r >= top; r--) route.push(r * size + left); left++; }
      }
    }
    let seed = level * 9301 + rank * 49157 + 5839;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const pairCount = Math.min(8, 3 + Math.floor((worldLevel - 1) / 7) + rank);
    const segmentLengths = [], remainingPairs = pairCount;
    let remaining = route.length;
    for (let pair = 0; pair < pairCount; pair++) {
      const leftPairs = pairCount - pair - 1;
      const minimum = 2, maximum = remaining - leftPairs * minimum;
      const ideal = Math.max(minimum, Math.floor(remaining / (leftPairs + 1)));
      const len = leftPairs ? Math.max(minimum, Math.min(maximum, ideal + Math.floor((random() - 0.5) * Math.min(5, maximum - minimum + 1)))) : remaining;
      segmentLengths.push(len); remaining -= len;
    }
    const palette = ['#bd624f', '#458b83', '#d5a23f', '#6684aa', '#9276a5', '#75a15b', '#b67844', '#526478'];
    let cursor = 0;
    const solutions = segmentLengths.map(length => { const cells = route.slice(cursor, cursor + length); cursor += length; return cells; });
    const pairs = solutions.map((cells, index) => [palette[index], [Math.floor(cells[0] / size), cells[0] % size], [Math.floor(cells.at(-1) / size), cells.at(-1) % size]]);
    return { level, world, worldLevel, boss, worldName: worldNames[world - 1], difficulty, size, pairs, solutionPaths: solutions, pairCount, fullCoverage: boss || world === 3, routeCells: route.length, seed: level * 9301 + rank * 49157 + 5839 };
  }

  function buildMazeGardenLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worldNames = ['Taman Embun', 'Kebun Bertingkat', 'Rimba Lentera'];
    const size = [5, 6, 7][world - 1] + rank;
    let seed = level * 9301 + rank * 6197 + 14011;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const neighbors = index => [index % size ? index - 1 : -1, index % size < size - 1 ? index + 1 : -1, index >= size ? index - size : -1, index < size * (size - 1) ? index + size : -1].filter(next => next >= 0);
    const edge = (a, b) => a < b ? a + ':' + b : b + ':' + a;
    const passages = new Set(), visited = new Set([0]), stack = [0];
    while (stack.length) {
      const current = stack[stack.length - 1], options = neighbors(current).filter(next => !visited.has(next));
      if (!options.length) { stack.pop(); continue; }
      const next = options[Math.floor(random() * options.length)];
      passages.add(edge(current, next)); visited.add(next); stack.push(next);
    }
    const queue = [0], parent = new Map([[0, null]]);
    for (let head = 0; head < queue.length; head++) {
      const current = queue[head];
      for (const next of neighbors(current)) if (passages.has(edge(current, next)) && !parent.has(next)) { parent.set(next, current); queue.push(next); }
    }
    const goal = size * size - 1, solution = [];
    for (let at = goal; at !== null; at = parent.get(at)) solution.unshift(at);
    if (solution.length !== size * size && !parent.has(goal)) throw new Error('Maze Garden route is unreachable at level ' + level);
    const keyCount = world + (boss ? 1 : 0);
    const keyCells = Array.from({ length: keyCount }, (_, index) => solution[Math.max(1, Math.floor((solution.length - 1) * (index + 1) / (keyCount + 1))) ]);
    return { level, world, worldLevel, boss, worldName: worldNames[world - 1], difficulty, size, goal, passages: [...passages], solution, keyCells: [...new Set(keyCells)], keyCount, rule: ['satu kunci dan gerbang', 'dua kunci berurutan', 'rangkaian lentera'][world - 1], seed: level * 9301 + rank * 6197 + 14011 };
  }

  function buildColorSortLevel(level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 0;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worldNames = ['Rumah Kaca', 'Paviliun Prisma', 'Menara Aurora'];
    const colorCount = Math.min(7, world + 2 + rank + Math.floor((worldLevel - 1) / 10));
    const palette = ['#438b62', '#d7a33b', '#bb6258', '#668db0', '#9876a7', '#59a4a0', '#bc8051'];
    let seed = level * 7919 + rank * 104729 + 22817;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const tubes = Array.from({ length: colorCount }, (_, color) => Array(4).fill(palette[color]));
    tubes.push([], []);
    const solution = [];
    const signature = board => board.map(tube => tube.join(',')).join('|');
    let previous = '';
    const scrambleCount = Math.min(30, 4 + Math.floor((worldLevel - 1) / 2) + world * 2 + rank * 2 + (boss ? 4 : 0));
    for (let step = 0; step < scrambleCount; step++) {
      const choices = [];
      for (let from = 0; from < colorCount + 2; from++) {
        const stack = tubes[from];
        if (!stack.length) continue;
        const color = stack[stack.length - 1];
        let run = 1;
        while (run < stack.length && stack[stack.length - 1 - run] === color) run++;
        for (let count = 1; count <= run; count++) {
          // The forward inverse must land on an empty tube or the same color.
          if (count === run && count !== stack.length) continue;
          for (let to = 0; to < colorCount + 2; to++) {
            if (to === from || tubes[to].length + count > 4) continue;
            if (tubes[to].length && tubes[to][tubes[to].length - 1] === color) continue;
            // Reverse one legal pour: this constructs a mixed, provably solvable board.
            choices.push([from, to, count]);
          }
        }
      }
      const viable = choices.filter(([from, to, count]) => {
        const next = tubes.map(tube => tube.slice());
        const color = next[from][next[from].length - 1];
        for (let i = 0; i < count; i++) next[from].pop();
        for (let i = 0; i < count; i++) next[to].push(color);
        return signature(next) !== previous;
      });
      if (!viable.length) break;
      const [from, to, count] = viable[Math.floor(random() * viable.length)];
      const color = tubes[from][tubes[from].length - 1];
      for (let i = 0; i < count; i++) tubes[from].pop();
      for (let i = 0; i < count; i++) tubes[to].push(color);
      solution.unshift([to, from]);
      previous = signature(tubes);
    }
    const mixedTubes = tubes.filter(tube => new Set(tube).size > 1).length;
    if (mixedTubes === 0) throw new Error('Color Sort did not create a meaningful mixed board at level ' + level + ' (' + difficulty + ')');
    const moveBudget = solution.length + [8, 5, 3, 1][rank] - (boss ? 1 : 0);
    return { level, world, worldLevel, boss, worldName: worldNames[world - 1], difficulty, colorCount, capacity: 4, tubes, targetColors: palette.slice(0, colorCount), solution, scrambleMoves: scrambleCount, mixedTubes, moveBudget, rule: ['tuang warna berlapis ke wadah yang sesuai', 'kelompokkan dengan mengelola dua wadah kosong', 'susun tabung sesuai urutan spektrum'][world - 1], seed: level * 7919 + rank * 104729 + 22817 };
  }

  function bootMiniGame() {
  window.RRMiniGameDestroy?.();

  const root = document.getElementById('rr-game-root');
  if (!root) { return; }

  const slug = root.dataset.gameSlug;
  const startUrl = root.dataset.startUrl;
  const saveUrl = root.dataset.saveUrl;
  const hasPause = root.dataset.hasPause === '1';
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
  const audio = window.RRGameAudio || null;
  const audioTheme = root.dataset.audioTheme || 'puzzle';
  const MAX_LIVES = 5;
  const audioUrl = root.dataset.audioUrl || '';

  function isTypingTarget(event) {
    const tag = event?.target?.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(event?.target?.isContentEditable);
  }

  function batch5Config(gameSlug, level, difficulty) {
    const fn = window.RRBatch5?.buildBatch5Level;
    if (typeof fn !== 'function') {
      throw new Error('Modul kampanye Batch 5 belum dimuat.');
    }
    return fn(gameSlug, level, difficulty);
  }

  const controlGuides = {
    'block-puzzle': ['Seret balok ke papan atau pilih balok lalu ketuk posisi.', 'Drag dengan mouse atau klik balok dan kotak tujuan.'],
    'number-merge': ['Usap papan atau pakai tombol arah di layar.', 'Pakai tombol panah atau WASD; swipe dan D-pad juga tersedia.'],
    sudoku: ['Ketuk sel kosong lalu pilih angka pada keypad.', 'Klik sel lalu tekan angka 1–9; Backspace menghapus.'],
    minesweeper: ['Ketuk kotak; aktifkan Mode Bendera untuk menandai ranjau.', 'Klik kiri untuk membuka, klik kanan untuk memasang bendera.'],
    'memory-cards': ['Ketuk dua kartu untuk membukanya.', 'Klik dua kartu dengan mouse.'],
    'flow-connect': ['Seret dari titik warna ke pasangannya.', 'Klik dan tahan titik, lalu seret ke titik pasangannya.'],
    'unblock-puzzle': ['Seret balok searahnya; ketuk balok untuk menggeser satu petak.', 'Drag dengan mouse atau klik balok; Undo dan Petunjuk tersedia.'],
    'word-search': ['Seret huruf awal ke huruf akhir; arah menyesuaikan dunia.', 'Drag dengan mouse, atau klik huruf awal lalu huruf akhir.'],
    'color-sort': ['Ketuk tabung sumber, lalu tabung tujuan.', 'Klik tabung sumber, lalu tabung tujuan.'],
    'maze-garden': ['Jelajahi lorong tersambung, ambil lentera kunci, lalu kembali ke gerbang.', 'Klik petak yang berbagi lorong terbuka dengan posisi penjelajah.'],
    snake: ['Pakai D-pad di layar atau usap arena untuk berbelok.', 'Pakai tombol panah atau WASD; Spasi untuk jeda.'],
    'detektif-emosi': ['Ketuk kartu petunjuk lalu pilih respons reflektif.', 'Klik kartu petunjuk dan pilihan analisis kasus.'],
    'pattern-pulse': ['Amati lentera yang menyala lalu ketuk simbol sesuai arah.', 'Klik lentera sesuai urutan; abaikan kilat pengalih di Dunia 3.'],
    'memory-trail': ['Ingat urutan petak yang menyala lalu ketuk kembali.', 'Klik petak sesuai urutan; hindari batu dan kilat pengalih.'],
    'star-route': ['Ketuk petak bertetangga menuju gerbang bintang.', 'Klik petak atau pakai tombol Undo untuk menata ulang rute.'],
    'quick-catch': ['Ketuk lencana target aktif sebelum berpindah.', 'Klik target dengan cepat; abaikan umpan pengganggu.'],
    'balance-bridge': ['Ketuk bentang untuk memasang atau melepas penyangga.', 'Pilih Kayu/Bambu/Baja, atur bentang, lalu Uji Kendaraan.'],
    'breath-orbit': ['Ikuti lingkaran yang mengembang dan mengecil sesuai kenyamanan.', 'Jeda atau akhiri sesi kapan saja tanpa tekanan kecepatan.'],
    'market-maker': ['Geser harga, pesan stok pemasok, dan layani pelanggan.', 'Pantau modal, laba bersih, serta tren musiman di setiap dunia.'],
  };
  const guide = controlGuides[slug];
  if (guide) {
    const touchGuide = document.getElementById('game-touch-guide');
    const desktopGuide = document.getElementById('game-desktop-guide');
    if (touchGuide) { touchGuide.textContent = guide[0]; }
    if (desktopGuide) { desktopGuide.textContent = guide[1]; }
  }

  const boardEl = document.getElementById('game-board');
  const statusEl = document.getElementById('game-status-text');
  const extraControlsEl = document.getElementById('game-extra-controls');
  const hudScore = document.getElementById('hud-score');
  const hudBest = document.getElementById('hud-best');
  const hudExtraLabel = document.getElementById('hud-extra-label');
  const hudExtra = document.getElementById('hud-extra');
  const hudTime = document.getElementById('hud-time');
  const startBtn = document.getElementById('game-start-btn');
  const pauseBtn = document.getElementById('game-pause-btn');
  const restartBtn = document.getElementById('game-restart-btn');
  const overlay = document.getElementById('game-overlay');
  const overlayIcon = document.getElementById('overlay-icon');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDesc = document.getElementById('overlay-desc');
  const overlayStats = document.getElementById('overlay-stats');
  const overlaySaveStatus = document.getElementById('overlay-save-status');
  const overlayPrimaryBtn = document.getElementById('overlay-primary-btn');
  const tutorialDialog = document.getElementById('game-tutorial-dialog');
  const tutorialStartBtn = document.getElementById('tutorial-start-btn');
  const tutorialTrack = document.getElementById('game-tutorial-track');
  const tutorialCaption = document.getElementById('game-tutorial-demo-caption');
  const tutorialDemoNext = document.getElementById('game-tutorial-demo-next');
  const tutorialPractice = document.getElementById('game-tutorial-practice');
  const tutorialButtons = [document.getElementById('game-how-to-play-btn'), document.getElementById('overlay-tutorial-btn')].filter(Boolean);
  const tutorialDemos = {
    'block-puzzle':[['bi-hand-index-thumb','Pilih bentuk'],['bi-grid-3x3','Letakkan di grid'],['bi-stars','Bersihkan garis']],
    'number-merge':[['bi-arrow-left-right','Geser papan'],['bi-plus-square','Gabungkan angka sama'],['bi-trophy','Kejar target']],
    'number-riddle':[['bi-calculator','Baca angka yang terlihat'],['bi-arrow-left-right','Bandingkan perubahan'],['bi-patch-question','Pilih angka lanjutan']],
    sudoku:[['bi-grid-3x3','Pilih sel'],['bi-1-circle','Isi angka'],['bi-check2-square','Cek aturan']],
    minesweeper:[['bi-grid-3x3','Pilih kotak'],['bi-123','Baca angka sekitar'],['bi-flag','Tandai ranjau']],
    'memory-cards':[['bi-card','Buka kartu'],['bi-eye','Ingat gambar'],['bi-check2-circle','Cocokkan pasangan']],
    'flow-connect':[['bi-circle','Pilih titik'],['bi-bezier2','Tarik jalur'],['bi-bullseye','Sambungkan pasangan']],
    'unblock-puzzle':[['bi-arrows-move','Geser balok'],['bi-box-arrow-right','Buka lorong'],['bi-door-open','Keluarkan balok']],
    'word-search':[['bi-search','Pilih huruf awal'],['bi-cursor','Tarik ke akhir'],['bi-check2','Temukan kata']],
    'color-sort':[['bi-droplet','Pilih tabung'],['bi-arrow-down','Tuang warna'],['bi-layers','Kelompokkan warna']],
    snake:[['bi-arrow-up','Belokkan ular'],['bi-apple','Ambil makanan'],['bi-graph-up','Tumbuh dan bertahan']],
    'detektif-emosi':[['bi-search-heart','Baca petunjuk'],['bi-chat-square-text','Pertimbangkan konteks'],['bi-heart','Pilih respons']],
    'pattern-pulse':[['bi-lightbulb','Amati pola'],['bi-soundwave','Dengarkan beat'],['bi-hand-index','Ulangi urutan']],
    'cipher-cove':[['bi-shield-lock','Amati sandi'],['bi-fonts','Petakan huruf'],['bi-unlock','Buka kata asli']],
    'word-forge':[['bi-book','Baca makna'],['bi-fonts','Pilih tile huruf'],['bi-check-circle','Rangkai kata']],
    'memory-trail':[['bi-signpost','Amati jalur'],['bi-eye-slash','Ingat petak'],['bi-geo-alt','Telusuri lagi']],
    'maze-garden':[['bi-person-walking','Jelajahi taman'],['bi-key','Ambil kunci'],['bi-door-open','Buka gerbang']],
    'star-route':[['bi-send','Mulai rute'],['bi-star','Kumpulkan bintang'],['bi-flag','Capai tujuan']],
    'light-weaver':[['bi-sun','Amati sumber dan prisma'],['bi-slash-lg','Putar cermin pada belokan'],['bi-bullseye','Nyalakan target tanpa menabrak batu']],
    'quick-catch':[['bi-bullseye','Amati target'],['bi-lightning','Ketuk cepat'],['bi-shield-x','Hindari umpan']],
    'echo-rhythm':[['bi-music-note','Dengarkan pola dan jeda'],['bi-circle','Tunggu giliranmu'],['bi-hand-index','Ulangi jarak ketukan']],
    'story-choices':[['bi-book-half','Baca konteks unik'],['bi-chat-left-text','Pilih cara merespons'],['bi-signpost-split','Baca konsekuensinya']],
    'balance-bridge':[['bi-bricks','Pilih material'],['bi-tools','Pasang penyangga'],['bi-truck','Uji beban']],
    'tile-tactician':[['bi-grid-3x3','Lihat ubin'],['bi-arrows-move','Geser ke ruang kosong'],['bi-check2-square','Susun target']],
    'signal-sleuth':[['bi-broadcast','Pindai ukuran'],['bi-list-check','Bandingkan bukti'],['bi-search','Verifikasi sumber']],
    'breath-orbit':[['bi-circle','Amati panduan'],['bi-arrows-expand','Tarik nyaman'],['bi-arrows-collapse','Hembus perlahan']],
    'treasure-map':[['bi-map','Selidiki petak'],['bi-compass','Baca fragmen'],['bi-gem','Verifikasi peti']],
    'logic-lock':[['bi-key','Masukkan tebakan'],['bi-list-check','Baca petunjuk'],['bi-unlock','Buka kunci']],
    'wildlife-rescue':[['bi-journal-text','Baca kondisi'],['bi-shield-heart','Amankan dan tenangkan'],['bi-tree','Evakuasi bersama penolong']],
    'market-maker':[['bi-shop','Atur rak dan harga'],['bi-truck','Terima stok'],['bi-cash-coin','Layani pelanggan']],
  };
  const campaignTutorialSlugs = new Set([
    'block-puzzle', 'number-merge', 'sudoku', 'minesweeper', 'memory-cards',
    'flow-connect', 'unblock-puzzle', 'word-search', 'color-sort', 'snake',
    'detektif-emosi', 'pattern-pulse', 'cipher-cove', 'word-forge', 'memory-trail',
    'maze-garden', 'star-route', 'light-weaver', 'quick-catch', 'echo-rhythm',
    'story-choices', 'balance-bridge', 'number-riddle', 'tile-tactician', 'signal-sleuth',
    'breath-orbit', 'treasure-map', 'logic-lock', 'wildlife-rescue', 'market-maker',
  ]);
  const art = window.RRGameArt || null;
  function attachSceneBackdrop(world) {
    if (!boardEl || !art?.sceneBackdrop) return;
    const old = boardEl.querySelector(':scope > .rr-art-backdrop');
    if (old) old.remove();
    boardEl.insertAdjacentHTML('afterbegin', art.sceneBackdrop(slug, world));
    boardEl.classList.add('rr-has-art-scene');
  }
  let tutorialStep = 0;
  function renderTutorialDemo() {
    if (!tutorialTrack || !tutorialCaption) { return; }
    const steps = tutorialDemos[slug] || [['bi-controller','Mainkan tantangan'],['bi-lightbulb','Gunakan petunjuk'],['bi-trophy','Selesaikan level']];
    tutorialTrack.replaceChildren();
    steps.forEach(function (step, index) {
      const item = document.createElement('span'); item.className = 'rr-tutorial-demo-step' + (index === tutorialStep ? ' is-active' : '');
      const icon = document.createElement('i'); icon.className = 'bi ' + step[0]; icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('small'); label.textContent = step[1]; item.append(icon, label); tutorialTrack.append(item);
      if (index < steps.length - 1) { const arrow = document.createElement('i'); arrow.className = 'bi bi-chevron-right rr-tutorial-demo-arrow'; arrow.setAttribute('aria-hidden', 'true'); tutorialTrack.append(arrow); }
    });
    tutorialCaption.textContent = steps[tutorialStep][1];
    if (tutorialDemoNext) { tutorialDemoNext.innerHTML = tutorialStep === steps.length - 1 && campaignTutorialSlugs.has(slug) ? (tutorialPractice?.hidden !== false ? '<i class="bi bi-controller me-1"></i>Coba latihan langsung' : '<i class="bi bi-arrow-repeat me-1"></i>Ulang latihan') : '<i class="bi bi-play-circle me-1"></i>Lihat langkah berikutnya'; }
  }
  function renderTutorialPractice() {
    if (!tutorialPractice) return;
    tutorialPractice.hidden = false;
    tutorialPractice.replaceChildren();
    const title = document.createElement('strong'); title.className = 'rr-tutorial-practice-title'; title.textContent = 'Latihan singkat';
    const status = document.createElement('p'); status.className = 'rr-tutorial-practice-status'; status.setAttribute('aria-live', 'polite');
    const area = document.createElement('div'); area.className = 'rr-tutorial-practice-content';
    const button = (text, click, dataName, dataValue) => { const node = document.createElement('button'); node.type = 'button'; node.className = 'btn btn-light border'; node.textContent = text; if (dataName) node.dataset[dataName] = String(dataValue); node.addEventListener('click', click); return node; };
    const complete = text => { status.textContent = text; status.classList.add('is-complete'); };
    tutorialPractice.append(title, status, area);

    if (slug === 'tile-tactician') {
      status.textContent = 'Geser ubin 5 lalu 8 ke ruang kosong.';
      let board = [1,2,3,4,0,6,7,5,8]; const target = [1,2,3,4,5,6,7,8,0], grid = document.createElement('div'); grid.className = 'rr-tutorial-practice-grid';
      const draw = () => { grid.replaceChildren(); board.forEach((value, index) => { const node = button(value || '·', () => { const empty = board.indexOf(0); if (Math.abs(Math.floor(index / 3) - Math.floor(empty / 3)) + Math.abs(index % 3 - empty % 3) !== 1) { status.textContent = 'Pilih ubin yang bersisian dengan ruang kosong.'; return; } [board[index], board[empty]] = [board[empty], board[index]]; if (board.every((item, i) => item === target[i])) complete('Benar. Ubin hanya berpindah ke ruang kosong yang bertetangga.'); draw(); }, 'practiceTile', value); node.disabled = value === 0; node.classList.toggle('is-empty', value === 0); grid.append(node); }); };
      draw(); area.append(grid);
    } else if (slug === 'signal-sleuth') {
      status.textContent = 'Pindai empat ciri dan verifikasi kanal yang cocok.';
      const field = [['Spektrum','frequency'],['Arah','direction'],['Kekuatan','strength'],['Drift','drift']];
      const channels = [{id:1,frequency:90,direction:'U',strength:53,drift:2},{id:2,frequency:88,direction:'T',strength:82,drift:0},{id:3,frequency:88,direction:'T',strength:82,drift:1},{id:4,frequency:102,direction:'S',strength:62,drift:0}];
      let scans = 0, selected = 0; const evidence = document.createElement('p'); evidence.className = 'rr-tutorial-practice-evidence'; const choices = document.createElement('div'); choices.className = 'rr-tutorial-practice-choices';
      const draw = () => { evidence.textContent = field.slice(0, scans).map(([label,key]) => label + ': ' + channels.map(item => item[key]).join(' / ')).join(' · ') || 'Data kanal terkunci'; choices.replaceChildren(); channels.forEach(item => { const node = button('Kanal 0' + item.id, () => { selected = item.id; draw(); }, 'practiceChannel', item.id); if (item.id === selected) node.classList.add('is-selected'); choices.append(node); }); };
      area.append(button('Pindai ciri', () => { scans = Math.min(field.length, scans + 1); status.textContent = 'Bukti terbuka: ' + scans + '/4 ciri.'; draw(); }, 'practiceScan', true), evidence, choices, button('Verifikasi kanal', () => { if (scans === 4 && selected === 2) complete('Tepat. Kanal 02 cocok pada keempat ciri.'); else status.textContent = 'Buka empat bukti dan bandingkan nilai kanal.'; }, 'practiceVerify', true)); draw();
    } else if (slug === 'logic-lock') {
      status.textContent = 'Masukkan kode contoh 427.';
      const input = document.createElement('input'); input.className = 'form-control rr-tutorial-practice-input'; input.inputMode = 'numeric'; input.maxLength = 3; input.setAttribute('aria-label', 'Kode latihan tiga digit');
      area.append(input, button('Periksa kode', () => { if (input.value === '427') complete('Kunci terbuka. Feedback posisi membantu menyaring tebakan.'); else status.textContent = 'Belum cocok. Coba tiga digit yang berbeda.'; }, 'practiceLockCheck', true));
    } else if (slug === 'treasure-map') {
      status.textContent = 'Buka dua fragmen, baca koordinat, lalu temukan peti.';
      const opened = new Set(), clues = new Set([1,7]), grid = document.createElement('div'); grid.className = 'rr-tutorial-practice-grid';
      const draw = () => { grid.replaceChildren(); for (let index = 0; index < 9; index++) { const node = button(opened.has(index) ? (clues.has(index) ? 'Fragmen' : index === 5 ? 'Peti' : 'Kosong') : '?', () => { opened.add(index); status.textContent = opened.has(1) && opened.has(7) ? 'Fragmen menunjukkan baris 2 dan kolom 3.' : 'Fragmen peta dibuka.'; if (index === 5 && opened.has(1) && opened.has(7)) complete('Peti ditemukan di baris 2, kolom 3.'); draw(); }, 'practiceCell', index); node.disabled = opened.has(index); grid.append(node); } };
      draw(); area.append(grid);
    } else if (slug === 'wildlife-rescue') {
      status.textContent = 'Lakukan tindakan aman sebelum mengevakuasi satwa.';
      const done = new Set(), operations = document.createElement('div'); operations.className = 'rr-tutorial-practice-choices';
      const sequence = [['call','Hubungi penolong'],['secure','Amankan area'],['quiet','Redakan gangguan'],['carrier','Siapkan wadah'],['evacuate','Evakuasi']];
      sequence.forEach(([key,label]) => operations.append(button(label, () => { if (key === 'evacuate') { if (['call','secure','quiet','carrier'].every(item => done.has(item))) complete('Respons aman lengkap. Evakuasi dilakukan bersama penolong.'); else status.textContent = 'Lengkapi persiapan aman terlebih dahulu.'; return; } if ((key === 'secure' && !done.has('call')) || (key === 'quiet' && !done.has('secure')) || (key === 'carrier' && !done.has('quiet'))) { status.textContent = 'Ikuti urutan aman yang disarankan.'; return; } done.add(key); status.textContent = label + ' selesai.'; }, 'practice' + key[0].toUpperCase() + key.slice(1), true)));
      area.append(operations);
    } else if (slug === 'block-puzzle') {
      status.textContent = 'Ketuk sel kosong untuk melengkapi satu garis penuh.';
      const row = [1, 1, 0, 1];
      const grid = document.createElement('div'); grid.className = 'rr-tutorial-practice-choices';
      const draw = () => {
        grid.replaceChildren();
        row.forEach((v, i) => {
          const b = button(v ? '■' : '＋', () => {
            if (row[i]) return;
            row[i] = 1; draw();
            if (row.every(Boolean)) complete('Garis penuh! Seluruh baris dibersihkan dan skor bertambah.');
          }, 'practiceBp', i);
          b.disabled = Boolean(v);
          if (v) b.classList.add('is-selected');
          grid.append(b);
        });
      };
      draw(); area.append(grid);
    } else if (slug === 'number-merge') {
      status.textContent = 'Gabungkan dua angka 2 dengan menekan Geser Kiri.';
      const mergeBtn = button('Geser Kiri: [2] [2] → [4]', () => {
        mergeBtn.textContent = 'Hasil: [4] [·]'; mergeBtn.disabled = true;
        complete('Tepat! Dua angka bernilai sama bergabung menjadi dua kali lipat.');
      }, 'practiceMerge', 1);
      area.append(mergeBtn);
    } else if (slug === 'unblock-puzzle') {
      status.textContent = 'Geser balok penghalang dulu, lalu keluarkan balok hijau ke kanan.';
      let blockerDown = false;
      const b1 = button('Geser penghalang ↓', () => { blockerDown = true; b1.disabled = true; b1.classList.add('is-selected'); status.textContent = 'Lorong terbuka! Sekarang geser balok hijau.'; }, 'practiceUbBlock', 1);
      const b2 = button('Keluarkan hijau →', () => { if (!blockerDown) { status.textContent = 'Jalur masih tertutup. Geser penghalang terlebih dahulu.'; return; } b2.disabled = true; b2.classList.add('is-selected'); complete('Selesai! Balok utama berhasil meluncur ke gerbang keluar.'); }, 'practiceUbExit', 1);
      area.append(b1, b2);
    } else if (slug === 'word-search') {
      status.textContent = 'Ketuk huruf awal (T) lalu akhir (G) untuk menandai kata TENANG.';
      let pickedStart = false;
      const wrap = document.createElement('div'); wrap.className = 'rr-tutorial-practice-choices';
      ['T', 'E', 'N', 'A', 'N', 'G'].forEach((ch, idx) => {
        const b = button(ch, () => {
          if (idx === 0) { pickedStart = true; b.classList.add('is-selected'); status.textContent = 'Huruf awal dipilih! Ketuk huruf G.'; }
          else if (idx === 5 && pickedStart) { b.classList.add('is-selected'); complete('Kata TENANG ditemukan dari awal hingga akhir.'); }
          else status.textContent = 'Mulai dari huruf T lalu pilih huruf G.';
        }, 'practiceWs', idx);
        wrap.append(b);
      });
      area.append(wrap);
    } else if (slug === 'snake') {
      status.textContent = 'Pilih arah menuju buah emas di sisi kanan.';
      const left = button('← Kiri', () => { status.textContent = 'Buah berada di sisi kanan. Coba arah → Kanan.'; }, 'practiceSnake', 'left');
      const right = button('→ Kanan (Buah)', () => { right.classList.add('is-selected'); left.disabled = true; right.disabled = true; complete('Tepat! Panah/WASD, D-pad, atau swipe mengarahkan ular.'); }, 'practiceSnake', 'right');
      area.append(left, right);
    } else if (slug === 'detektif-emosi') {
      status.textContent = 'Buka satu petunjuk kasus, lalu pilih respons berbasis fakta.';
      let clueOpen = false;
      const cBtn = button('Buka petunjuk', () => { clueOpen = true; cBtn.textContent = 'Petunjuk: alasan belum diketahui'; cBtn.classList.add('is-selected'); status.textContent = 'Sekarang pilih respons yang paling tenang.'; }, 'practiceDetClue', 1);
      const aBtn = button('Tanyakan kabar dengan tenang', () => { if (!clueOpen) { status.textContent = 'Buka petunjuk kasus dulu sebelum menyimpulkan.'; return; } aBtn.classList.add('is-selected'); complete('Bagus! Fakta dan dugaan berhasil dipisahkan tanpa menghakimi.'); }, 'practiceDetAns', 1);
      area.append(cBtn, aBtn);
    } else if (slug === 'pattern-pulse') {
      status.textContent = 'Ulangi urutan contoh: ✦ lalu ◉.';
      let step = 0;
      const s1 = button('✦', () => { if (step === 0) { step = 1; s1.classList.add('is-selected'); status.textContent = 'Bagus! Sekarang ketuk ◉.'; } }, 'practicePp', 0);
      const s2 = button('◉', () => { if (step === 1) { s2.classList.add('is-selected'); complete('Urutan tepat! Dunia 2–3 menambahkan arah terbalik dan pengalih.'); } else status.textContent = 'Mulai dari simbol ✦ terlebih dahulu.'; }, 'practicePp', 1);
      area.append(s1, s2);
    } else if (slug === 'memory-trail') {
      status.textContent = 'Ketuk petak 1 lalu 2 untuk mengikuti jalur.';
      let step = 0;
      const t1 = button('1', () => { if (step === 0) { step = 1; t1.classList.add('is-selected'); status.textContent = 'Lanjut ke petak 2.'; } }, 'practiceMt', 1);
      const t2 = button('2', () => { if (step === 1) { t2.classList.add('is-selected'); complete('Jalur teringat! Petak bertetangga membentuk rute utuh.'); } else status.textContent = 'Ketuk petak 1 dulu.'; }, 'practiceMt', 2);
      area.append(t1, t2);
    } else if (slug === 'star-route') {
      status.textContent = 'Ambil bintang (★) sebelum memasuki gerbang (⚑).';
      let star = false;
      const sb = button('★ Bintang', () => { star = true; sb.classList.add('is-selected'); status.textContent = 'Bintang terkumpul! Sekarang buka gerbang.'; }, 'practiceSrStar', 1);
      const gb = button('⚑ Gerbang', () => { if (!star) { status.textContent = 'Ambil bintang terlebih dahulu untuk membuka gerbang.'; return; } gb.classList.add('is-selected'); complete('Rute terverifikasi! Perhatikan urutan nomor dan energi di dunia lanjut.'); }, 'practiceSrGoal', 1);
      area.append(sb, gb);
    } else if (slug === 'quick-catch') {
      status.textContent = 'Ketuk bintang target (✦) dan abaikan umpan (◆).';
      const decoy = button('◆ Umpan', () => { status.textContent = 'Itu umpan pengganggu. Pilih bintang ✦.'; }, 'practiceQcDecoy', 1);
      const target = button('✦ Target', () => { target.classList.add('is-selected'); decoy.disabled = true; target.disabled = true; complete('Tepat sasaran! Di dunia lanjut, target aktif berganti berkala.'); }, 'practiceQcTarget', 1);
      area.append(decoy, target);
    } else if (slug === 'balance-bridge') {
      status.textContent = 'Pasang penyangga Baja untuk menahan beban 5, lalu uji jembatan.';
      let placed = false;
      const p = button('Pasang Baja (4 koin)', () => { placed = true; p.classList.add('is-selected'); status.textContent = 'Kapasitas kuat! Tekan Uji Jembatan.'; }, 'practiceBbBuild', 1);
      const t = button('Uji Jembatan', () => { if (!placed) { status.textContent = 'Bentang belum kuat. Pasang penyangga dulu.'; return; } t.classList.add('is-selected'); complete('Kendaraan melintas aman dalam anggaran!'); }, 'practiceBbTest', 1);
      area.append(p, t);
    } else if (slug === 'breath-orbit') {
      status.textContent = 'Coba satu tarikan nyaman lalu hembuskan perlahan.';
      let inhaled = false;
      const inB = button('Tarik nyaman', () => { inhaled = true; inB.classList.add('is-selected'); status.textContent = 'Bagus. Sekarang hembuskan perlahan.'; }, 'practiceBoIn', 1);
      const exB = button('Hembus perlahan', () => { if (!inhaled) { status.textContent = 'Mulai dengan Tarik nyaman terlebih dahulu.'; return; } exB.classList.add('is-selected'); complete('Siap! Kamu dapat menjeda atau mengakhiri sesi kapan saja.'); }, 'practiceBoEx', 1);
      area.append(inB, exB);
    } else if (slug === 'market-maker') {
      status.textContent = 'Pesan stok dari pemasok lalu layani pelanggan pertama di kasir.';
      let stocked = false;
      const sup = button('Pesan stok (pemasok)', () => { stocked = true; sup.classList.add('is-selected'); status.textContent = 'Stok masuk! Sekarang layani pesanan di kasir.'; }, 'practiceMmSupply', 1);
      const pay = button('Layani di kasir', () => { if (!stocked) { status.textContent = 'Stok masih kosong. Pesan dari pemasok dulu.'; return; } pay.classList.add('is-selected'); complete('Transaksi berhasil! Keseimbangan stok dan harga menjaga laba.'); }, 'practiceMmPay', 1);
      area.append(sup, pay);
    } else if (slug === 'number-riddle') {
      status.textContent = 'Lanjutkan deret: 2, 4, 6, ...';
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      [7, 8, 9].forEach((n) => row.append(button(String(n), () => {
        if (n === 8) complete('Tepat! Setiap langkah bertambah +2, jadi angka berikutnya 8.');
        else status.textContent = 'Bandingkan selisih antarangka: 4−2 = 2, 6−4 = 2.';
      }, 'practiceNr', n)));
      area.append(row);
    } else if (slug === 'sudoku') {
      status.textContent = 'Baris sudah berisi 1, 2, 3. Pilih angka yang kurang.';
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      [2, 4].forEach((n) => row.append(button(String(n), () => {
        if (n === 4) complete('Benar! Satu sel hanya berisi satu angka tanpa duplikat di baris/kolom/kotak.');
        else status.textContent = 'Angka 2 sudah ada di baris itu. Pilih angka lain.';
      }, 'practiceSdk', n)));
      area.append(row);
    } else if (slug === 'minesweeper') {
      status.textContent = 'Angka 1 artinya ada 1 bom di sekitarnya. Tandai sel bom dengan Mode Bendera.';
      let flagOn = false;
      const modeBtn = button('Mode: Buka', () => { flagOn = !flagOn; modeBtn.textContent = flagOn ? 'Mode: Bendera' : 'Mode: Buka'; modeBtn.classList.toggle('is-selected', flagOn); }, 'practiceMsMode', 1);
      const cellBtn = button('Sel dicurigai', () => {
        if (!flagOn) { status.textContent = 'Aktifkan Mode: Bendera terlebih dahulu agar tidak memicu bom!'; return; }
        cellBtn.textContent = 'Bendera terpasang'; cellBtn.classList.add('is-selected');
        complete('Bagus! Di permainan nyata, membuka 1 bom langsung mengakhiri ronde.');
      }, 'practiceMsCell', 1);
      area.append(modeBtn, cellBtn);
    } else if (slug === 'memory-cards') {
      status.textContent = 'Buka dua kartu berlambang bintang yang sama.';
      let picked = [];
      const icons = ['★', '☀', '★'];
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      icons.forEach((sym, i) => {
        const b = button('?', () => {
          b.textContent = sym; b.classList.add('is-selected');
          picked.push({ i, sym, b });
          if (picked.length === 2) {
            if (picked[0].sym === picked[1].sym && picked[0].i !== picked[1].i) complete('Cocok! Temukan semua pasangan ikon yang sama.');
            else { status.textContent = 'Belum sama. Coba kartu pertama dan ketiga.'; picked.forEach((p) => { p.b.textContent = '?'; p.b.classList.remove('is-selected'); }); picked = []; }
          }
        }, 'practiceMc', i);
        row.append(b);
      });
      area.append(row);
    } else if (slug === 'flow-connect') {
      status.textContent = 'Hubungkan kedua titik hijau melewati kotak tengah (semua sel terisi!).';
      let midDone = false;
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      const a = button('● Mulai', () => { a.classList.add('is-selected'); status.textContent = 'Sekarang lewati kotak tengah kosong.'; }, 'practiceFc', 0);
      const mid = button('· Kosong', () => { midDone = true; mid.textContent = '━ Jalur'; mid.classList.add('is-selected'); status.textContent = 'Bagus! Akhiri di titik tujuan.'; }, 'practiceFc', 1);
      const end = button('● Tujuan', () => {
        if (!midDone) { status.textContent = 'Semua sel papan harus dilewati jalur! Ketuk kotak tengah dulu.'; return; }
        end.classList.add('is-selected'); complete('Sempurna! Papan penuh tanpa sel kosong dan warna tidak bertabrakan.');
      }, 'practiceFc', 2);
      row.append(a, mid, end); area.append(row);
    } else if (slug === 'color-sort') {
      status.textContent = 'Tuang lapisan hijau dari Tabung 1 ke Tabung 2 kosong.';
      let picked = false;
      const t1 = button('Tabung 1 (Hijau)', () => { picked = true; t1.classList.add('is-selected'); status.textContent = 'Bagus! Sekarang ketuk Tabung 2 untuk menuang.'; }, 'practiceCs', 1);
      const t2 = button('Tabung 2 (Kosong)', () => {
        if (!picked) { status.textContent = 'Pilih tabung sumber (Tabung 1) terlebih dahulu.'; return; }
        t2.textContent = 'Tabung 2 (Hijau)'; t2.classList.add('is-selected');
        complete('Tepat! Cairan hanya bisa dituang ke tabung kosong atau warna teratas yang sama.');
      }, 'practiceCs', 2);
      area.append(t1, t2);
    } else if (slug === 'cipher-cove') {
      status.textContent = 'Pergeseran +1: B berarti A. Huruf tersandi C berarti…';
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      ['B', 'D'].forEach((ch) => row.append(button(ch, () => {
        if (ch === 'B') complete('Tepat! Mundurkan 1 huruf dari C untuk mendapat B.');
        else status.textContent = 'Arah geseran mundur 1 huruf dari C.';
      }, 'practiceCc', ch)));
      area.append(row);
    } else if (slug === 'word-forge') {
      status.textContent = 'Susun kata "RASA" dari huruf di rak.';
      let built = '';
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      ['R', 'A', 'S', 'A'].forEach((ch, i) => {
        const b = button(ch, () => {
          b.disabled = true; b.classList.add('is-selected'); built += ch;
          status.textContent = 'Susunan: ' + built;
          if (built === 'RASA') complete('Kata RASA terbentuk! Huruf yang dipilih berubah warna agar mudah dilacak.');
        }, 'practiceWf', i);
        row.append(b);
      });
      area.append(row);
    } else if (slug === 'light-weaver') {
      status.textContent = 'Sinar datang dari kiri (→). Putar cermin menjadi ╱ agar memantul ke atas (↑) menuju prisma.';
      let angle = '\\';
      const mBtn = button('Cermin: ╲ (pantul bawah)', () => {
        angle = angle === '/' ? '\\' : '/';
        mBtn.textContent = angle === '/' ? 'Cermin: ╱ (pantul ke atas!)' : 'Cermin: ╲ (pantul bawah)';
        mBtn.classList.toggle('is-selected', angle === '/');
        if (angle === '/') complete('Tepat! Sinar memantul 90° mengikuti sudut cermin menuju prisma.');
      }, 'practiceLw', 1);
      area.append(mBtn);
    } else if (slug === 'echo-rhythm') {
      status.textContent = 'Dengarkan contoh nada, lalu tunggu label "Giliranmu" sebelum mengetuk.';
      let ready = false;
      const play = button('Dengar contoh', () => {
        audio?.sfx?.('rhythmAccent');
        play.classList.add('is-selected'); ready = true;
        status.textContent = 'Giliranmu! Tekan tombol Ketuk di kanan.';
      }, 'practiceErPlay', 1);
      const tap = button('Ketuk!', () => {
        if (!ready) { status.textContent = 'Dengarkan contoh dulu sampai selesai.'; return; }
        audio?.sfx?.('rhythmTap'); tap.classList.add('is-selected');
        complete('Sip! Saat bermain, musik latar diredam otomatis agar pola ketukan jelas.');
      }, 'practiceErTap', 1);
      area.append(play, tap);
    } else if (slug === 'story-choices') {
      status.textContent = 'Pilih respons yang mendengar sudut pandang teman tanpa menghakimi.';
      const row = document.createElement('div'); row.className = 'rr-tutorial-practice-choices';
      row.append(
        button('Tanya kebutuhannya', () => complete('Mantap! Cerita bercabang menyesuaikan empati dan batasmu.'), 'practiceSc', 1),
        button('Langsung menyalahkan', () => { status.textContent = 'Respons ini membuat tokoh menutup diri. Coba tanyakan kebutuhannya.'; }, 'practiceSc', 2)
      );
      area.append(row);
    } else if (slug === 'maze-garden') {
      status.textContent = 'Ambil lentera kunci sebelum menuju gerbang taman.';
      let key = false;
      const kb = button('Ambil Kunci', () => { key = true; kb.classList.add('is-selected'); status.textContent = 'Kunci didapat! Sekarang buka gerbang.'; }, 'practiceMgKey', 1);
      const gb = button('Buka Gerbang', () => {
        if (!key) { status.textContent = 'Gerbang terkunci! Ambil kunci terlebih dahulu.'; return; }
        gb.classList.add('is-selected'); complete('Gerbang terbuka! Jelajahi lorong mengikuti panah atau klik petak.');
      }, 'practiceMgGate', 1);
      area.append(kb, gb);
    }
  }
  const diffButtons = Array.from(document.querySelectorAll('[data-difficulty]'));
  const historyList = document.getElementById('game-history-list');
  const historyEmpty = document.getElementById('game-history-empty');

  let bestMap = {};
  try { bestMap = JSON.parse(hudBest?.dataset.bestMap || '{}') || {}; } catch (_) { bestMap = {}; }
  let levelCompletions = {};
  try { levelCompletions = JSON.parse(root.dataset.completions || '{}') || {}; } catch (_) { levelCompletions = {}; }
  let completionsByDifficulty = {};
  let difficultyProgress = {};
  try { completionsByDifficulty = JSON.parse(root.dataset.completionsByDifficulty || '{}') || {}; } catch (_) {}
  try { difficultyProgress = JSON.parse(root.dataset.difficultyProgress || '{}') || {}; } catch (_) {}
  let audioPref = { muted: false, music_volume: 65, sfx_volume: 65 };
  try { audioPref = Object.assign(audioPref, JSON.parse(root.dataset.audioPref || '{}') || {}); } catch (_) {}
  audio?.applyPreferences?.(audioPref);

  const state = {
    difficulty: root.dataset.initialDifficulty || diffButtons.find(function (btn) { return btn.classList.contains('is-active'); })?.dataset.difficulty || 'mudah',
    sessionToken: null,
    sessionRequest: null,
    running: false,
    paused: false,
    finished: false,
    score: 0,
    moves: 0,
    lives: MAX_LIVES,
    level: Math.max(1, Number(root.dataset.initialLevel || 1)),
    seconds: 0,
    timerId: null,
    cleanupFn: null,
    pauseHandler: null,
  };
  if (completionsByDifficulty[state.difficulty]) { levelCompletions = completionsByDifficulty[state.difficulty]; }
  let hintsLeft = 3;
  let hintStorageKey = '';
  let hintTimeouts = [];

  function loadHintCount() {
    hintStorageKey = 'rr_game_hints_' + slug + '_' + state.difficulty + '_' + state.level;
    try {
      const saved = localStorage.getItem(hintStorageKey);
      hintsLeft = saved === null ? 3 : Math.max(0, Math.min(3, Number(saved) || 0));
    } catch (_) { hintsLeft = 3; }
  }

  function addHintControl(onHint) {
    const btn = addControlButton('Petunjuk (' + hintsLeft + ')', 'bi-lightbulb', function () {
      if (hintsLeft <= 0 || state.finished || state.paused || !state.running) { return; }
      if (onHint() === false) { return; }
      hintsLeft--;
      try { localStorage.setItem(hintStorageKey, String(hintsLeft)); } catch (_) {}
      btn.innerHTML = '<i class="bi bi-lightbulb me-1"></i>Petunjuk (' + hintsLeft + ')';
      btn.setAttribute('aria-label', 'Petunjuk, tersisa ' + hintsLeft);
      btn.disabled = hintsLeft <= 0;
      sfx('hint');
    });
    btn.title = 'Tiga petunjuk untuk level ini. Jatah kembali saat level berikutnya terbuka.';
    btn.setAttribute('aria-label', 'Petunjuk, tersisa ' + hintsLeft);
    btn.disabled = hintsLeft <= 0;
    return btn;
  }

  function scheduleHintClear(callback, delay) {
    const timer = window.setTimeout(function () {
      hintTimeouts = hintTimeouts.filter(function (id) { return id !== timer; });
      callback();
    }, delay);
    hintTimeouts.push(timer);
    return timer;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function saveAudioPref() {
    try { localStorage.setItem('rr_game_audio_pref_v1', JSON.stringify(audioPref)); } catch (_) {}
    if (!audioUrl) { return; }
    fetch(audioUrl, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': csrf },
      body: JSON.stringify(audioPref),
    }).catch(function () {});
  }

  function syncAudioUi() {
    const muteBtn = document.getElementById('game-mute-btn');
    const toggleBtn = document.getElementById('game-audio-toggle');
    const music = document.getElementById('game-music-vol');
    const sfx = document.getElementById('game-sfx-vol');
    const musicVal = document.getElementById('game-music-vol-val');
    const sfxVal = document.getElementById('game-sfx-vol-val');
    if (music) { music.value = String(audioPref.music_volume); }
    if (sfx) { sfx.value = String(audioPref.sfx_volume); }
    if (musicVal) { musicVal.textContent = audioPref.music_volume + '%'; }
    if (sfxVal) { sfxVal.textContent = audioPref.sfx_volume + '%'; }
    const icon = audioPref.muted ? 'bi-volume-mute-fill' : 'bi-volume-up-fill';
    if (toggleBtn) { toggleBtn.innerHTML = '<i class="bi ' + icon + '" aria-hidden="true"></i>'; }
    if (muteBtn) { muteBtn.innerHTML = '<i class="bi ' + icon + ' me-1"></i><span>' + (audioPref.muted ? 'Suara Mati' : 'Suara Aktif') + '</span>'; }
  }

  function initAudioUi() {
    audio?.applyPreferences?.(audioPref);
    syncAudioUi();
    const panel = document.getElementById('game-audio-panel');
    document.getElementById('game-audio-toggle')?.addEventListener('click', function () {
      if (!panel) { return; }
      panel.hidden = !panel.hidden;
      audio?.unlock?.();
    });
    document.getElementById('game-mute-btn')?.addEventListener('click', function () {
      audioPref.muted = !audioPref.muted;
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
    });
    document.getElementById('game-music-vol')?.addEventListener('input', function (e) {
      audioPref.music_volume = Number(e.target.value || 0);
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
      if (!audioPref.muted) { audio?.startMusic?.(audioTheme); }
    });
    document.getElementById('game-sfx-vol')?.addEventListener('input', function (e) {
      audioPref.sfx_volume = Number(e.target.value || 0);
      audio?.applyPreferences?.(audioPref);
      syncAudioUi();
      saveAudioPref();
    });
  }

  initAudioUi();

  function updateHud() {
    if (hudScore) { hudScore.textContent = Number(state.score).toLocaleString('id-ID'); }
    if (hudExtra) { hudExtra.textContent = String(state.moves); }
    if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
    const lives = document.getElementById('hud-lives');
    if (lives) { lives.textContent = state.lives + '/' + (state.maxLives || MAX_LIVES); }
    const hudLevel = document.getElementById('hud-level');
    if (hudLevel) { hudLevel.textContent = state.level + '/' + String(Number(root.dataset.maxLevel || 15)); }
    if (hudBest) {
      const b = Number(bestMap[state.difficulty] || 0);
      hudBest.textContent = b.toLocaleString('id-ID');
    }
  }

  function applyDifficultyProgress(difficulty, restoreLastLevel) {
    const progress = difficultyProgress[difficulty] || { highest_unlocked_level: 1, highest_completed_level: 0, last_level: 1 };
    root.dataset.highestUnlocked = String(progress.highest_unlocked_level || 1);
    root.dataset.highestCompleted = String(progress.highest_completed_level || 0);
    levelCompletions = completionsByDifficulty[difficulty] || {};
    if (restoreLastLevel) {
      state.level = Math.max(1, Math.min(Number(progress.last_level || 1), Number(progress.highest_unlocked_level || 1)));
    }
    const summary = document.getElementById('level-progress-summary');
    const sideUnlocked = document.getElementById('side-unlocked');
    const sideCompleted = document.getElementById('side-completed');
    const maxLevel = Number(root.dataset.maxLevel || 30);
    if (summary) { summary.textContent = 'Terbuka hingga Level ' + root.dataset.highestUnlocked + ' · Selesai ' + root.dataset.highestCompleted + '/' + maxLevel; }
    if (sideUnlocked) { sideUnlocked.textContent = root.dataset.highestUnlocked + '/' + maxLevel; }
    if (sideCompleted) { sideCompleted.textContent = root.dataset.highestCompleted + '/' + maxLevel; }
    updateHud();
    updateOverlayStartLabel();
  }

  function setStatus(html) {
    if (statusEl) { statusEl.innerHTML = html; }
  }

  function createLevelWorldBanner(level, bossDetail) {
    let worlds = [];
    try { worlds = JSON.parse(root.dataset.levelWorlds || '[]') || []; } catch (_) { worlds = []; }
    const world = Math.ceil(Math.max(1, Math.min(60, Number(level) || 1)) / 20);
    const worldLevel = ((Number(level) - 1) % 20) + 1;
    const banner = document.createElement('section');
    banner.className = 'rr-play-world rr-play-world-' + world + ' rr-world-game-' + slug + (worldLevel === 20 ? ' is-boss' : '');
    banner.setAttribute('aria-label', 'Dunia ' + world + ', level ' + worldLevel + ' dari 20' + (worldLevel === 20 ? ', tantangan puncak' : ''));
    const copy = document.createElement('div');
    const eyebrow = document.createElement('small');
    eyebrow.textContent = 'DUNIA ' + world + ' · LEVEL ' + worldLevel + '/20';
    const title = document.createElement('strong');
    title.textContent = worlds[world - 1] || 'Dunia ' + world;
    copy.append(eyebrow, title);
    const worldArt = {
      'word-forge': ['bi-feather', 'bi-tools', 'bi-stars'],
      'cipher-cove': ['bi-compass', 'bi-shuffle', 'bi-shield-lock'],
      'memory-cards': ['bi-flower1', 'bi-cloud-moon', 'bi-stars'],
      sudoku: ['bi-flower1', 'bi-journal-richtext', 'bi-stars'],
      minesweeper: ['bi-binoculars', 'bi-gem', 'bi-moon-stars'],
      'flow-connect': ['bi-water', 'bi-bricks', 'bi-sunset'],
      'maze-garden': ['bi-flower1', 'bi-layers', 'bi-lamp'],
      'color-sort': ['bi-flower2', 'bi-droplet-half', 'bi-gem'],
      'tile-tactician': ['bi-grid-3x3', 'bi-arrow-repeat', 'bi-stars'],
      'signal-sleuth': ['bi-broadcast-pin', 'bi-soundwave', 'bi-reception-4'],
      'logic-lock': ['bi-lock', 'bi-key', 'bi-safe'],
      'treasure-map': ['bi-compass', 'bi-tree', 'bi-map'],
      'wildlife-rescue': ['bi-flower1', 'bi-binoculars', 'bi-tree-fill'],
      'number-riddle': ['bi-calculator', 'bi-compass', 'bi-journal-bookmark'],
      'block-puzzle': ['bi-tree', 'bi-hammer', 'bi-gem'],
      'number-merge': ['bi-grid', 'bi-layers', 'bi-trophy'],
      'unblock-puzzle': ['bi-layout-wtf', 'bi-shield', 'bi-door-open'],
      'word-search': ['bi-flower2', 'bi-compass', 'bi-search'],
      'snake': ['bi-tree', 'bi-water', 'bi-stars'],
      'detektif-emosi': ['bi-eye', 'bi-chat-heart', 'bi-heart-pulse'],
      'pattern-pulse': ['bi-lightbulb', 'bi-soundwave', 'bi-stars'],
      'memory-trail': ['bi-signpost', 'bi-bricks', 'bi-lamp'],
      'star-route': ['bi-stars', 'bi-signpost-split', 'bi-lightning-charge'],
      'quick-catch': ['bi-brightness-high', 'bi-bullseye', 'bi-sunset'],
      'balance-bridge': ['bi-water', 'bi-wind', 'bi-sunset'],
      'breath-orbit': ['bi-flower1', 'bi-water', 'bi-moon-stars'],
      'market-maker': ['bi-shop', 'bi-cloud-sun', 'bi-basket2'],
    }[slug] || ['bi-map', 'bi-compass', 'bi-stars'];
    const emblem = document.createElement('i');
    emblem.className = 'bi ' + worldArt[world - 1];
    emblem.setAttribute('aria-hidden', 'true');
    banner.append(emblem, copy);
    if (worldLevel === 20) {
      const badge = document.createElement('span');
      badge.className = 'rr-play-world-boss';
      badge.textContent = bossDetail || 'Tantangan puncak';
      banner.append(badge);
    }
    return banner;
  }

  function startTimer() {
    stopTimer();
    state.timerId = window.setInterval(function () {
      if (state.running && !state.paused && !state.finished) {
        state.seconds++;
        if (hudTime) { hudTime.textContent = formatTime(state.seconds); }
      }
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function showOverlay(opts) {
    if (!overlay) { return; }
    if (overlayTitle) { overlayTitle.textContent = opts.title || ''; }
    if (overlayDesc) { overlayDesc.textContent = opts.desc || ''; }
    if (overlayIcon && opts.icon) {
      overlayIcon.innerHTML = '<i class="bi ' + opts.icon + '" aria-hidden="true"></i>';
    }
    if (overlayStats) {
      if (opts.stats && opts.stats.length) {
        overlayStats.hidden = false;
        overlayStats.innerHTML = opts.stats.map(function (st) {
          return '<div><span>' + st.label + '</span><strong>' + st.value + '</strong></div>';
        }).join('');
      } else {
        overlayStats.hidden = true;
        overlayStats.innerHTML = '';
      }
    }
    if (overlaySaveStatus) {
      if (opts.saveMessage) {
        overlaySaveStatus.hidden = false;
        overlaySaveStatus.textContent = opts.saveMessage;
        overlaySaveStatus.className = 'small mb-3 ' + (opts.saveOk ? 'text-success fw-semibold' : 'text-muted');
      } else {
        overlaySaveStatus.hidden = true;
        overlaySaveStatus.textContent = '';
      }
    }
    if (overlayPrimaryBtn) {
      overlayPrimaryBtn.innerHTML = opts.btnHtml || '<i class="bi bi-play-fill me-1"></i>Mulai Bermain';
      overlayPrimaryBtn.dataset.mode = opts.mode || 'start';
    }
    overlay.hidden = false;
  }

  function hideOverlay() {
    if (overlay) { overlay.hidden = true; }
  }

  async function requestSession() {
    try {
      const res = await fetch(startUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': csrf,
        },
        body: JSON.stringify({ difficulty: state.difficulty, level: state.level }),
      });
      const data = await res.json().catch(function () { return null; });
      if (!res.ok) {
        if (data?.highest_unlocked_level) {
          root.dataset.highestUnlocked = String(data.highest_unlocked_level);
          state.level = Number(data.highest_unlocked_level);
          updateHud();
        }
        setStatus(data?.message || 'Level belum siap dimulai.');
        return null;
      }
      return data?.session_token || null;
    } catch (_) {
      return null;
    }
  }

  function prependHistoryRow(record) {
    if (!historyList) { return; }
    if (historyEmpty) { historyEmpty.remove(); }
    const row = document.createElement('div');
    row.className = 'rr-exp-history-row';
    const outcomeLabel = record.outcome === 'won' ? 'Menang' : (record.outcome === 'lost' ? 'Berakhir' : 'Selesai');
    const diffLabel = record.difficulty.charAt(0).toUpperCase() + record.difficulty.slice(1);
    row.innerHTML =
      '<div><strong class="small d-block">' + Number(record.score).toLocaleString('id-ID') +
      (record.is_high_score ? ' <span class="rr-exp-tag ms-1">Rekor</span>' : '') +
      '</strong><span class="small text-muted">' + diffLabel + ' · ' + outcomeLabel +
      '</span></div><span class="small text-muted">' + (record.played_at || 'Baru saja') + '</span>';
    historyList.prepend(row);
  }

  function syncGameRank(rank) {
    if (!rank) { return; }
    const title = document.getElementById('game-rank-title');
    const points = document.getElementById('game-rank-points');
    const benefit = document.getElementById('game-rank-benefit');
    const list = document.getElementById('game-leaderboard-list');
    const me = document.getElementById('game-leaderboard-me');
    if (title) {
      title.textContent = rank.number ? 'Peringkat #' + rank.number + ' dari ' + rank.participants : 'Belum masuk papan peringkat';
    }
    if (points) { points.textContent = Number(rank.points || 0).toLocaleString('id-ID'); }
    if (benefit) { benefit.innerHTML = '<i class="bi bi-award me-1" aria-hidden="true"></i>' + rank.benefit; }
    if (list) {
      list.replaceChildren();
      (rank.top || []).forEach(function (entry) {
        const row = document.createElement('div');
        row.className = 'rr-game-leaderboard-row' + (rank.player?.user_id === entry.user_id ? ' is-me' : '');
        const player = document.createElement('span');
        player.className = 'rr-game-leaderboard-player';
        const position = document.createElement('strong');
        position.textContent = '#' + entry.position;
        const name = document.createElement('span');
        name.textContent = entry.name + (rank.player?.user_id === entry.user_id ? ' (kamu)' : '');
        player.append(position, name);
        const score = document.createElement('strong');
        score.textContent = Number(entry.points).toLocaleString('id-ID');
        row.append(player, score);
        list.append(row);
      });
      if (!rank.top?.length) {
        const empty = document.createElement('p');
        empty.className = 'small text-muted mb-0 py-2';
        empty.textContent = 'Belum ada pemain yang menyelesaikan level. Jadilah yang pertama!';
        list.append(empty);
      }
    }
    if (me) {
      me.hidden = !rank.player || rank.number <= 10;
      me.replaceChildren();
      if (!me.hidden) {
        const player = document.createElement('span');
        player.className = 'rr-game-leaderboard-player';
        const position = document.createElement('strong');
        position.textContent = '#' + rank.number;
        const name = document.createElement('span');
        name.textContent = (rank.player.name || 'Kamu') + ' (kamu)';
        player.append(position, name);
        const score = document.createElement('strong');
        score.textContent = Number(rank.points).toLocaleString('id-ID');
        me.append(player, score);
      }
    }
  }

  async function finishGame(outcome, extra) {
    if (state.finished) { return; }
    state.finished = true;
    state.running = false;
    state.paused = false;
    stopTimer();
    if (typeof state.cleanupFn === 'function') {
      state.cleanupFn();
      state.cleanupFn = null;
    }
    state.pauseHandler = null;
    audio?.stopAll?.();
    audio?.stopMusic?.();
    sfx(outcome === 'won' ? 'levelComplete' : (outcome === 'lost' ? 'lose' : 'click'));
    if (pauseBtn) { pauseBtn.disabled = true; }

    const finalScore = Math.max(0, Math.round(state.score));
    const stats = [
      { label: 'Skor', value: finalScore.toLocaleString('id-ID') },
      { label: hudExtraLabel?.textContent || 'Langkah', value: String(state.moves) },
      { label: 'Waktu', value: formatTime(state.seconds) },
      { label: 'Level', value: String(state.level) },
      { label: 'Nyawa tersisa', value: state.lives + '/' + (state.maxLives || MAX_LIVES) },
    ];
    if (Array.isArray(extra?.stats)) { stats.push(...extra.stats); }

    const title = outcome === 'won' ? 'Hebat! Level Selesai' : (outcome === 'lost' ? 'Permainan Berakhir' : 'Sesi Selesai');
    const desc = (extra && extra.message) || (outcome === 'won'
      ? 'Kamu berhasil menyelesaikan tantangan ini dengan baik!'
      : 'Tidak apa-apa, coba lagi kapan pun kamu siap.');

    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const canNext = outcome === 'won' && state.level < maxLevel;
    if (canNext) {
      try {
        localStorage.setItem('rr_game_hints_' + slug + '_' + state.difficulty + '_' + (state.level + 1), '3');
      } catch (_) {}
    }
    showOverlay({
      title,
      desc,
      icon: outcome === 'won' ? 'bi-trophy-fill' : 'bi-flag-fill',
      stats,
      btnHtml: canNext
        ? '<i class="bi bi-arrow-right-circle me-1"></i>Lanjut Level ' + (state.level + 1)
        : '<i class="bi bi-arrow-counterclockwise me-1"></i>Main Lagi',
      mode: canNext ? 'next' : 'start',
      saveMessage: 'Menyimpan skor...',
      saveOk: false,
    });

    if (!state.sessionToken && state.sessionRequest) {
      const pendingSession = state.sessionRequest;
      state.sessionToken = await pendingSession;
      if (state.sessionRequest === pendingSession) { state.sessionRequest = null; }
    }
    if (!state.sessionToken) {
      if (overlaySaveStatus && saveUrl) {
        overlaySaveStatus.textContent = 'Sesi skor tidak tersedia. Hasil sesi ini belum tersimpan.';
        overlaySaveStatus.className = 'small mb-3 text-muted';
      }
      return;
    }
    const token = state.sessionToken;
    state.sessionToken = null;

    try {
      const res = await fetch(saveUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-CSRF-TOKEN': csrf,
        },
        body: JSON.stringify({
          session_token: token,
          difficulty: state.difficulty,
          score: finalScore,
          outcome,
          duration_seconds: Math.max(1, state.seconds),
          moves: state.moves,
          lives_remaining: state.lives,
          level: state.level,
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        if (overlaySaveStatus) {
          overlaySaveStatus.textContent = payload.message || 'Skor belum berhasil disimpan.';
          overlaySaveStatus.className = 'small mb-3 text-muted';
        }
        return;
      }
      if (payload.progress) {
        difficultyProgress[state.difficulty] = payload.progress;
        root.dataset.highestUnlocked = String(payload.progress.highest_unlocked_level || root.dataset.highestUnlocked || 1);
        root.dataset.highestCompleted = String(payload.progress.highest_completed_level || root.dataset.highestCompleted || 0);
        if (payload.record?.outcome === 'won') {
          levelCompletions[state.level] = levelCompletions[state.level] || {};
          levelCompletions[state.level].best_score = Math.max(Number(levelCompletions[state.level].best_score || 0), finalScore);
          levelCompletions[state.level].stars = Math.max(Number(levelCompletions[state.level].stars || 0), Number(payload.record?.stars || 0));
          completionsByDifficulty[state.difficulty] = levelCompletions;
        }
        const summary = document.getElementById('level-progress-summary');
        const maxLevel = Number(root.dataset.maxLevel || 15);
        if (summary) { summary.textContent = 'Terbuka hingga Level ' + root.dataset.highestUnlocked + ' - Selesai ' + root.dataset.highestCompleted + '/' + maxLevel; }
      }
      syncGameRank(payload.ranking);
      if (payload.record) {
        bestMap[payload.record.difficulty] = Math.max(Number(bestMap[payload.record.difficulty] || 0), Number(payload.record.best_score || 0));
        updateHud();
        prependHistoryRow(payload.record);
        let msg = payload.record.is_high_score ? 'Rekor tertinggi baru tersimpan!' : 'Skor tersimpan ke riwayatmu.';
        if (payload.progress?.just_unlocked_level) {
          msg += ' Level ' + payload.progress.just_unlocked_level + ' terbuka!';
          sfx('levelUnlock');
        }
        if (payload.unlocked && payload.unlocked.length) {
          msg += ' Lencana baru: ' + payload.unlocked.map(function (a) { return a.title; }).join(', ') + '!';
        }
        if (overlaySaveStatus) {
          overlaySaveStatus.textContent = msg;
          overlaySaveStatus.className = 'small mb-3 text-success fw-semibold';
        }
      }
    } catch (_) {
      if (overlaySaveStatus) {
        overlaySaveStatus.textContent = 'Tidak dapat terhubung ke server untuk menyimpan skor.';
        overlaySaveStatus.className = 'small mb-3 text-muted';
      }
    }
  }

  function cleanupCurrent() {
    if (gameFocusTimer) { window.clearTimeout(gameFocusTimer); gameFocusTimer = null; }
    hintTimeouts.forEach(function (timer) { window.clearTimeout(timer); });
    hintTimeouts = [];
    if (typeof state.cleanupFn === 'function') {
      state.cleanupFn();
      state.cleanupFn = null;
    }
    state.pauseHandler = null;
    stopTimer();
    if (extraControlsEl) { extraControlsEl.innerHTML = ''; }
    if (boardEl) { boardEl.innerHTML = ''; }
  }

  function sfx(name) { audio?.sfx?.(name); }

  function loseLife(message) {
    if (state.finished) { return false; }
    state.lives = Math.max(0, state.lives - 1);
    updateHud();
    sfx('error');
    if (state.lives <= 0) {
      finishGame('lost', { message: 'Nyawa habis. ' + message });
      return false;
    }
    setStatus(message + ' Nyawa tersisa: <strong>' + state.lives + '/' + (state.maxLives || MAX_LIVES) + '</strong>.');
    return true;
  }

  function updateOverlayStartLabel() {
    if (overlayTitle) { overlayTitle.textContent = (root.dataset.gameTitle || slug) + ' · Level ' + state.level; }
    if (overlayDesc) { overlayDesc.textContent = 'Tantangan level ' + state.level + ' siap dimainkan.'; }
    if (overlayPrimaryBtn && overlayPrimaryBtn.dataset.mode === 'start') {
      overlayPrimaryBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level;
    }
  }

  let gameFocusTimer = null;
  function focusGameViewportOnMobile() {
    if (!window.matchMedia('(max-width: 767px)').matches) { return; }
    const viewport = document.getElementById('game-viewport');
    if (!viewport) { return; }
    const margin = Number.parseFloat(window.getComputedStyle(viewport).scrollMarginTop) || 80;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const alignBoard = (behavior) => {
      const top = viewport.getBoundingClientRect().top + window.scrollY - margin;
      window.scrollTo({ top: Math.max(0, top), behavior });
    };
    window.requestAnimationFrame(() => alignBoard(reducedMotion ? 'auto' : 'smooth'));
    if (gameFocusTimer) { window.clearTimeout(gameFocusTimer); }
    gameFocusTimer = window.setTimeout(() => {
      gameFocusTimer = null;
      if (state.running && !state.paused && viewport.getBoundingClientRect().top > window.innerHeight * .45) {
        alignBoard('auto');
      }
    }, 700);
  }

  async function startGame(selectedLevel) {
    cleanupCurrent();
    state.score = 0;
    state.moves = 0;
    state.maxLives = MAX_LIVES;
    state.lives = MAX_LIVES;
    state.seconds = 0;
    const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
    const requested = Number(selectedLevel || state.level || root.dataset.initialLevel || 1);
    state.level = Math.max(1, Math.min(maxLevel, requested));
    difficultyProgress[state.difficulty] = Object.assign({}, difficultyProgress[state.difficulty] || {}, { last_level: state.level });
    loadHintCount();
    root.dataset.initialLevel = String(state.level);
    state.finished = false;
    state.paused = false;
    state.running = true;
    updateHud();
    hideOverlay();
    updateOverlayStartLabel();
    const primary = document.getElementById('overlay-primary-btn');
    if (primary && primary.dataset.mode === 'start') { primary.innerHTML = '<i class="bi bi-play-fill me-1"></i>Mulai Level ' + state.level; }
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda';
    }
    setStatus('Memuat Level ' + state.level + '...');

    const launcher = GAMES[slug];
    if (!launcher) {
      setStatus('Permainan tidak ditemukan.');
      return;
    }
    try {
      audio?.unlock?.();
      audio?.applyPreferences?.(audioPref);
      audio?.startMusic?.(audioTheme);
      sfx('start');
      state.cleanupFn = launcher() || null;
      attachSceneBackdrop(Math.ceil(Math.max(1, Math.min(60, Number(state.level) || 1)) / 20));
      if (!boardEl || boardEl.childElementCount === 0) {
        throw new Error('Renderer tidak menambahkan objek permainan ke papan.');
      }
      startTimer();
      focusGameViewportOnMobile();
    } catch (error) {
      console.error('[RuangRasa game render]', slug, 'level', state.level, error);
      cleanupCurrent();
      state.running = false;
      state.finished = true;
      audio?.stopMusic?.();
      setStatus('Game tidak berhasil menampilkan papan. Coba ulangi level ini.');
      showOverlay({
        title: 'Game belum siap dimainkan',
        desc: 'Komponen permainan gagal dirender. Coba ulangi level ini; jika tetap terjadi, laporkan nama game dan levelnya.',
        icon: 'bi-exclamation-triangle',
        btnHtml: '<i class="bi bi-arrow-repeat me-1"></i>Coba Lagi',
        mode: 'restart',
      });
      if (pauseBtn) { pauseBtn.disabled = true; }
      return;
    }
    const sessionRequest = requestSession();
    state.sessionRequest = sessionRequest;
    state.sessionToken = await sessionRequest;
    if (state.sessionRequest === sessionRequest) { state.sessionRequest = null; }
    if (!state.sessionToken && saveUrl) {
      // keep playable locally, but warn softly
      setStatus('Mode latihan aktif. Koneksi skor belum tersimpan untuk sesi ini.');
    } else {
      setStatus('Level ' + state.level + ' dimulai. Fokus pelan-pelan, kamu bisa.');
    }
  }

  function togglePause() {
    if (!hasPause || !state.running || state.finished) { return; }
    state.paused = !state.paused;
    if (typeof state.pauseHandler === 'function') {
      state.pauseHandler(state.paused);
    }
    if (state.paused) {
      audio?.stopMusic?.();
      sfx('click');
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-play-fill me-1"></i>Lanjut'; }
      showOverlay({
        title: 'Permainan Dijeda',
        desc: 'Ambil napas sebentar. Tekan Lanjutkan kapan pun kamu siap.',
        icon: 'bi-pause-circle',
        btnHtml: '<i class="bi bi-play-fill me-1"></i>Lanjutkan',
        mode: 'resume',
      });
    } else {
      sfx('click');
      audio?.startMusic?.(audioTheme);
      if (pauseBtn) { pauseBtn.innerHTML = '<i class="bi bi-pause-fill me-1"></i>Jeda'; }
      hideOverlay();
    }
  }

  diffButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.difficulty = btn.dataset.difficulty;
      diffButtons.forEach(function (b) { b.classList.toggle('is-active', b === btn); });
      sfx('click');
      applyDifficultyProgress(state.difficulty, true);
      if (state.running || state.finished) {
        startGame(state.level);
      }
    });
  });

  const levelsBtn = document.getElementById('game-levels-btn');
  const levelMap = document.getElementById('game-level-map');
  const levelGrid = document.getElementById('game-level-grid');
  const levelMapClose = document.getElementById('game-level-map-close');
  const overlayLevelsBtn = document.getElementById('overlay-levels-btn');

  function renderLevelMap() {
    if (!levelGrid) { return; }
    const maxLevel = Number(root.dataset.maxLevel || 15);
    const highestUnlocked = Math.max(1, Number(root.dataset.highestUnlocked || 1));
    const highestCompleted = Math.max(0, Number(root.dataset.highestCompleted || 0));
    let worldNames = [];
    try { worldNames = JSON.parse(root.dataset.levelWorlds || '[]') || []; } catch (_) { worldNames = []; }
    levelGrid.innerHTML = '';
    for (let level = 1; level <= maxLevel; level++) {
      if (maxLevel === 60 && (level === 1 || level === 21 || level === 41)) {
        const world = Math.ceil(level / 20);
        const worldStart = level;
        const opened = Math.max(0, Math.min(20, highestUnlocked - worldStart + 1));
        const completed = Math.max(0, Math.min(20, highestCompleted - worldStart + 1));
        const label = document.createElement('div');
        label.className = 'rr-level-world-label rr-level-world-' + world;
        label.setAttribute('aria-label', 'Dunia ' + world + ', ' + (worldNames[world - 1] || 'Dunia ' + world) + ', level ' + worldStart + ' sampai ' + (worldStart + 19));
        const eyebrow = document.createElement('span');
        eyebrow.textContent = 'Dunia ' + world;
        const title = document.createElement('strong');
        title.textContent = worldNames[world - 1] || 'Dunia ' + world;
        const progress = document.createElement('small');
        progress.textContent = 'Level ' + worldStart + '–' + (worldStart + 19) + ' · Terbuka ' + opened + '/20 · Selesai ' + completed + '/20';
        label.append(eyebrow, title, progress);
        levelGrid.appendChild(label);
      }
      const button = document.createElement('button');
      button.type = 'button';
      const done = level <= highestCompleted || Boolean(levelCompletions[level]);
      const locked = level > highestUnlocked;
      button.className = 'rr-level-tile' + (level === state.level ? ' is-current' : '') + (locked ? ' is-locked' : '') + (done ? ' is-done' : '');
      button.disabled = locked;
      button.innerHTML = locked
        ? '<i class="bi bi-lock-fill"></i><span style="font-size:.66rem">' + level + '</span>'
        : (done ? '<i class="bi bi-star-fill"></i><span style="font-size:.66rem">' + level + '</span>' : '<span>' + level + '</span>');
      if (!locked) {
        button.addEventListener('click', function () {
          state.level = level;
          updateHud();
          if (levelMap) { levelMap.hidden = true; }
          sfx('click');
          startGame(level);
        });
      }
      levelGrid.appendChild(button);
    }
  }

  function openLevelMap() {
    renderLevelMap();
    if (levelMap) { levelMap.hidden = false; }
    hideOverlay();
    sfx('click');
    levelMap?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  levelsBtn?.addEventListener('click', openLevelMap);
  overlayLevelsBtn?.addEventListener('click', openLevelMap);
  levelMapClose?.addEventListener('click', function () {
    if (levelMap) { levelMap.hidden = true; }
    sfx('click');
  });

  startBtn?.addEventListener('click', function () { sfx('click'); startGame(state.level); });
  restartBtn?.addEventListener('click', function () { sfx('click'); startGame(state.level); });
  pauseBtn?.addEventListener('click', togglePause);
  tutorialButtons.forEach(function (button) { button.addEventListener('click', function () {
    sfx('click');
    if (state.running && !state.paused) { togglePause(); }
    tutorialStep = 0; if (tutorialPractice) { tutorialPractice.hidden = true; tutorialPractice.replaceChildren(); } renderTutorialDemo();
    if (typeof tutorialDialog?.showModal === 'function') tutorialDialog.showModal();
    else if (tutorialDialog) tutorialDialog.setAttribute('open', '');
  }); });
  tutorialDialog?.querySelectorAll('[data-tutorial-close]').forEach(function (button) {
    button.addEventListener('click', function () { tutorialDialog.close?.(); tutorialDialog.removeAttribute('open'); });
  });
  tutorialDemoNext?.addEventListener('click', function () {
    const steps = tutorialDemos[slug] || [['bi-controller','Mainkan tantangan'],['bi-lightbulb','Gunakan petunjuk'],['bi-trophy','Selesaikan level']];
    if (tutorialPractice?.hidden === false) { tutorialPractice.hidden = true; tutorialStep = 0; renderTutorialDemo(); }
    else if (tutorialStep < steps.length - 1) { tutorialStep++; renderTutorialDemo(); }
    else if (campaignTutorialSlugs.has(slug)) { renderTutorialPractice(); renderTutorialDemo(); }
    else { tutorialStep = 0; renderTutorialDemo(); }
    sfx('click');
  });
  tutorialStartBtn?.addEventListener('click', function () {
    tutorialDialog?.close?.(); tutorialDialog?.removeAttribute('open'); sfx('click');
    if (state.paused) togglePause();
    else if (!state.running || state.finished) startGame(state.level);
  });
  overlayPrimaryBtn?.addEventListener('click', function () {
    if (overlayPrimaryBtn.dataset.mode === 'resume') {
      togglePause();
    } else if (overlayPrimaryBtn.dataset.mode === 'next') {
      const maxLevel = Math.max(1, Number(root.dataset.maxLevel || 15));
      startGame(Math.min(maxLevel, state.level + 1));
    } else {
      startGame(state.level);
    }
  });

  function addControlButton(label, icon, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-soft btn-sm';
    btn.innerHTML = (icon ? '<i class="bi ' + icon + ' me-1"></i>' : '') + label;
    btn.addEventListener('click', function (e) { sfx('click'); onClick(e); });
    extraControlsEl?.appendChild(btn);
    return btn;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function levelScale(first, middle, advanced) {
    const level = Math.max(1, Math.min(30, Number(state.level) || 1));
    if (level <= 10) { return Math.round(first + (middle - first) * (level - 1) / 9); }
    if (level <= 20) { return Math.round(middle + (advanced - middle) * (level - 10) / 10); }
    return Math.round(advanced + (advanced - middle) * (level - 20) / 20);
  }

  /* =========================================================================
     1. BLOCK PUZZLE (8Ã—8, Drag & Drop + Tap, Line Clear & Combo)
     ========================================================================= */
  function initBlockPuzzle() {
    const cfg = batch5Config('block-puzzle', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Garis'; }
    const N = cfg.size;
    const COLORS = window.RRBatch5.BP_COLORS;
    const pool = cfg.rank === 0 ? window.RRBatch5.BP_SHAPES_BASIC : (cfg.rank === 1 ? window.RRBatch5.BP_SHAPES_MID : window.RRBatch5.BP_SHAPES_ADV);
    const grid = Array.from({ length: N }, () => Array(N).fill(null));
    const blocked = new Set(cfg.blockedCells.map(([r, c]) => r + ',' + c));
    const bonus = new Set(cfg.bonusCells.map(([r, c]) => r + ',' + c));
    const ice = new Map(cfg.iceCells.map(([r, c]) => [r + ',' + c, 2]));
    cfg.prefilled.forEach(([r, c, color]) => { if (!blocked.has(r + ',' + c)) grid[r][c] = color; });

    let tray = cfg.openingTray.map((p) => ({ cells: p.cells.map((c) => c.slice()), color: p.color, used: false }));
    let nextTray = (cfg.nextPreview || []).map((p) => ({ cells: p.cells.map((c) => c.slice()), color: p.color }));
    let selectedIdx = 0, draggingIdx = null, linesCleared = 0, placements = 0, bonusHit = 0, iceCleared = 0;
    let rngState = cfg.seed + 503;
    const rand = () => { rngState = (rngState * 48271) % 2147483647; return rngState / 2147483647; };
    const ac = new AbortController(), sig = ac.signal;

    const wrap = document.createElement('div');
    wrap.className = 'rr-bp-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    const metaBar = document.createElement('div');
    metaBar.className = 'rr-b5-mission';
    const gridEl = document.createElement('div');
    gridEl.className = 'bp-grid bp-size-' + N;
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', minmax(0, 1fr))';
    const trayEl = document.createElement('div');
    trayEl.className = 'bp-tray';
    const previewEl = document.createElement('div');
    previewEl.className = 'bp-preview-bar';
    previewEl.setAttribute('aria-label', 'Pratinjau balok berikutnya');
    wrap.append(metaBar, gridEl, trayEl, previewEl);
    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · target ' + cfg.targetLines + ' garis' : cfg.rule),
      wrap
    );

    function randomPiece() {
      const shape = pool[Math.floor(rand() * pool.length)];
      const color = COLORS[Math.floor(rand() * COLORS.length)];
      return { cells: shape, color, used: false };
    }
    function pieceFitsAnywhere(piece) {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (canPlace(piece, r, c)) return true;
      return false;
    }
    function refillTray() {
      const incoming = [];
      while (nextTray.length) {
        const nxt = nextTray.shift();
        incoming.push({ cells: nxt.cells, color: nxt.color, used: false });
      }
      while (incoming.length < 3) incoming.push(randomPiece());
      if (!incoming.some((p) => pieceFitsAnywhere(p))) {
        incoming[0] = { cells: pool[0], color: COLORS[Math.floor(rand() * COLORS.length)], used: false };
      }
      tray = incoming.slice(0, 3);
      nextTray = [randomPiece(), randomPiece()];
      selectedIdx = 0;
    }
    function canPlace(piece, r0, c0) {
      if (!piece || piece.used) return false;
      return piece.cells.every(([dr, dc]) => {
        const r = r0 + dr, c = c0 + dc;
        return r >= 0 && r < N && c >= 0 && c < N && !blocked.has(r + ',' + c) && !grid[r][c];
      });
    }
    function anyMoveAvailable() {
      return tray.some((piece) => {
        if (piece.used) return false;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (canPlace(piece, r, c)) return true;
        return false;
      });
    }
    function clearPreview() {
      gridEl.querySelectorAll('.is-preview, .is-invalid').forEach((el) => el.classList.remove('is-preview', 'is-invalid'));
    }
    function showPreview(pieceIdx, r0, c0) {
      clearPreview();
      const piece = tray[pieceIdx];
      if (pieceIdx === null || !piece || piece.used) return;
      const ok = canPlace(piece, r0, c0);
      piece.cells.forEach(([dr, dc]) => {
        const r = r0 + dr, c = c0 + dc;
        if (r >= 0 && r < N && c >= 0 && c < N) gridEl.children[r * N + c]?.classList.add(ok ? 'is-preview' : 'is-invalid');
      });
    }
    function updateMission() {
      const extra = cfg.world === 2 ? ' · Daun ' + bonusHit + '/' + cfg.targetBonus : (cfg.world === 3 ? ' · Kristal ' + iceCleared + '/' + cfg.targetIce : '');
      metaBar.innerHTML = '<span><strong>Garis ' + linesCleared + '/' + cfg.targetLines + '</strong>' + extra + '</span><span>Sisa penempatan: <strong>' + Math.max(0, cfg.moveLimit - placements) + '</strong></span>';
    }
    function cellCoordsFromPoint(x, y) {
      const rect = gridEl.getBoundingClientRect();
      if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
      return {
        r: Math.max(0, Math.min(N - 1, Math.floor(((y - rect.top) / rect.height) * N))),
        c: Math.max(0, Math.min(N - 1, Math.floor(((x - rect.left) / rect.width) * N))),
      };
    }
    function placePiece(pieceIdx, r0, c0) {
      if (!state.running || state.paused || state.finished) return false;
      const piece = tray[pieceIdx];
      if (!canPlace(piece, r0, c0)) {
        sfx('error');
        setStatus('Balok tidak muat di posisi itu atau terhalang batu.');
        return false;
      }
      placements++;
      piece.cells.forEach(([dr, dc]) => {
        const r = r0 + dr, c = c0 + dc, k = r + ',' + c;
        grid[r][c] = piece.color;
        if (bonus.has(k)) { bonus.delete(k); bonusHit++; state.score += 65; }
      });
      piece.used = true;
      state.score += piece.cells.length * 10;
      sfx('move');

      const fullRows = [], fullCols = [];
      for (let r = 0; r < N; r++) if (grid[r].every((v, c) => Boolean(v) || blocked.has(r + ',' + c)) && grid[r].some(Boolean)) fullRows.push(r);
      for (let c = 0; c < N; c++) {
        let filled = true, hasAny = false;
        for (let r = 0; r < N; r++) {
          if (grid[r][c]) hasAny = true;
          else if (!blocked.has(r + ',' + c)) { filled = false; break; }
        }
        if (filled && hasAny) fullCols.push(c);
      }
      const clearedSet = new Set();
      fullRows.forEach((r) => { for (let c = 0; c < N; c++) if (!blocked.has(r + ',' + c)) { grid[r][c] = null; clearedSet.add(r + ',' + c); } });
      fullCols.forEach((c) => { for (let r = 0; r < N; r++) if (!blocked.has(r + ',' + c)) { grid[r][c] = null; clearedSet.add(r + ',' + c); } });
      clearedSet.forEach((k) => {
        if (ice.has(k)) {
          const left = ice.get(k) - 1;
          if (left <= 0) { ice.delete(k); iceCleared++; state.score += 80; }
          else ice.set(k, left);
        }
      });

      const cleared = fullRows.length + fullCols.length;
      if (cleared > 0) {
        state.moves += cleared;
        linesCleared += cleared;
        state.score += cleared * 100 + (cleared > 1 ? cleared * 60 : 0);
        gridEl.classList.remove('is-clear-flash'); void gridEl.offsetWidth; gridEl.classList.add('is-clear-flash');
        art?.burst?.(wrap, 'clear', 10);
        art?.floatText?.(wrap, '+' + (cleared * 100) + ' (' + cleared + ' garis)', 'gold');
        sfx('clear');
      }
      if (tray.every((p) => p.used)) refillTray();
      else selectedIdx = tray.findIndex((p) => !p.used);
      updateHud(); updateMission(); render();

      const bonusOk = bonusHit >= cfg.targetBonus;
      const iceOk = iceCleared >= cfg.targetIce;
      if (linesCleared >= cfg.targetLines && bonusOk && iceOk) {
        finishGame('won', { message: 'Misi ' + cfg.worldName + ' tuntas! ' + linesCleared + ' garis dibersihkan dalam ' + placements + ' penempatan.' });
        return true;
      }
      if (placements >= cfg.moveLimit) {
        finishGame('lost', { message: 'Batas ' + cfg.moveLimit + ' penempatan tercapai sebelum misi selesai.' });
        return true;
      }
      if (!anyMoveAvailable()) {
        finishGame('lost', { message: 'Tidak ada bentuk balok tersisa yang muat di papan.' });
        return true;
      }
      setStatus(cleared > 0 ? 'Hebat! ' + cleared + ' garis bersih.' : 'Lanjutkan membersihkan target misi ' + cfg.worldName + '.');
      return true;
    }

    function render() {
      gridEl.replaceChildren();
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const k = r + ',' + c;
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'bp-cell' + (grid[r][c] ? ' is-filled' : '') + (blocked.has(k) ? ' is-rock' : '') + (bonus.has(k) ? ' is-bonus' : '') + (ice.has(k) ? ' is-ice is-ice-' + ice.get(k) : '');
          if (grid[r][c]) cell.style.backgroundColor = grid[r][c];
          if (blocked.has(k)) cell.innerHTML = '<i class="bi bi-hexagon-fill" aria-hidden="true"></i>';
          else if (bonus.has(k) && !grid[r][c]) cell.innerHTML = '<i class="bi bi-flower1" aria-hidden="true"></i>';
          else if (ice.has(k) && !grid[r][c]) cell.textContent = String(ice.get(k));
          cell.setAttribute('aria-label', blocked.has(k) ? 'Batu penghalang' : 'Kotak ' + (r + 1) + ',' + (c + 1));
          cell.addEventListener('pointerenter', () => { if (selectedIdx !== null && !state.paused) showPreview(selectedIdx, r, c); }, { signal: sig });
          cell.addEventListener('click', () => { if (selectedIdx !== null && draggingIdx === null) placePiece(selectedIdx, r, c); }, { signal: sig });
          gridEl.append(cell);
        }
      }
      gridEl.addEventListener('pointerleave', clearPreview, { signal: sig });

      trayEl.replaceChildren();
      tray.forEach((piece, idx) => {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'bp-piece-slot' + (piece.used ? ' is-used' : '') + (selectedIdx === idx && !piece.used ? ' is-selected' : '');
        slot.disabled = piece.used;
        slot.setAttribute('aria-label', 'Bentuk balok ' + (idx + 1) + (piece.used ? ' sudah dipakai' : ''));
        const maxR = Math.max(...piece.cells.map((p) => p[0])) + 1;
        const maxC = Math.max(...piece.cells.map((p) => p[1])) + 1;
        const mini = document.createElement('div');
        mini.className = 'bp-mini-grid';
        mini.style.gridTemplateColumns = 'repeat(' + maxC + ', 13px)';
        for (let r = 0; r < maxR; r++) for (let c = 0; c < maxC; c++) {
          const b = document.createElement('div');
          b.className = 'bp-mini-block';
          b.style.backgroundColor = piece.cells.some(([dr, dc]) => dr === r && dc === c) ? piece.color : 'transparent';
          mini.append(b);
        }
        slot.append(mini);
        let startX = 0, startY = 0, moved = false;
        slot.addEventListener('pointerdown', (e) => {
          if (piece.used || state.paused) return;
          startX = e.clientX; startY = e.clientY; moved = false;
          draggingIdx = idx; selectedIdx = idx;
          try { slot.setPointerCapture(e.pointerId); } catch (_) {}
        }, { signal: sig });
        slot.addEventListener('pointermove', (e) => {
          if (draggingIdx !== idx) return;
          if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) moved = true;
          const pos = cellCoordsFromPoint(e.clientX, e.clientY);
          if (pos) showPreview(idx, pos.r, pos.c); else clearPreview();
        }, { signal: sig });
        const finishDrag = (e) => {
          if (draggingIdx !== idx) return;
          const pos = moved ? cellCoordsFromPoint(e.clientX, e.clientY) : null;
          draggingIdx = null;
          clearPreview();
          if (pos) placePiece(idx, pos.r, pos.c);
          else render();
        };
        slot.addEventListener('pointerup', finishDrag, { signal: sig });
        slot.addEventListener('pointercancel', () => { draggingIdx = null; clearPreview(); }, { signal: sig });
        trayEl.append(slot);
      });
      previewEl.replaceChildren();
      const lbl = document.createElement('small'); lbl.textContent = 'Berikutnya:';
      previewEl.append(lbl);
      nextTray.slice(0, 2).forEach((piece) => {
        const chip = document.createElement('span'); chip.className = 'bp-preview-chip';
        const maxR = Math.max(...piece.cells.map((p) => p[0])) + 1;
        const maxC = Math.max(...piece.cells.map((p) => p[1])) + 1;
        const mini = document.createElement('div'); mini.className = 'bp-mini-grid';
        mini.style.gridTemplateColumns = 'repeat(' + maxC + ', 8px)';
        for (let r = 0; r < maxR; r++) for (let c = 0; c < maxC; c++) {
          const b = document.createElement('div'); b.className = 'bp-mini-block is-sm';
          b.style.backgroundColor = piece.cells.some(([dr, dc]) => dr === r && dc === c) ? piece.color : 'transparent';
          mini.append(b);
        }
        chip.append(mini); previewEl.append(chip);
      });
    }

    addHintControl(() => {
      for (let i = 0; i < tray.length; i++) {
        if (tray[i].used) continue;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          if (canPlace(tray[i], r, c)) {
            selectedIdx = i; render(); showPreview(i, r, c);
            setStatus('Balok yang disorot cocok ditempatkan di area hijau papan.');
            return true;
          }
        }
      }
      return false;
    });

    updateMission(); render();
    setStatus(cfg.worldName + ': bersihkan ' + cfg.targetLines + ' garis dalam ' + cfg.moveLimit + ' penempatan.');
    return () => ac.abort();
  }

  /* =========================================================================
     2. NUMBER MERGE (2048 style)
     ========================================================================= */
  function initNumberMerge() {
    const cfg = batch5Config('number-merge', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Geser'; }
    const N = cfg.size, TARGET = cfg.target, moveLimit = cfg.moveLimit;
    const obsSet = new Set(cfg.obstacles.map(([r, c]) => r + ',' + c));
    const grid = Array.from({ length: N }, () => Array(N).fill(0));
    cfg.opening.forEach(([r, c, v]) => { if (!obsSet.has(r + ',' + c)) grid[r][c] = v; });
    let rngState = cfg.seed + 711;
    const rand = () => { rngState = (rngState * 48271) % 2147483647; return rngState / 2147483647; };
    let hintCells = new Set();
    const moveHistory = [];
    const ac = new AbortController(), sig = ac.signal;

    const TILE_STYLE = {
      0: ['#e3ddd0', '#7c8279'], 2: ['#f7f4ec', '#344638'], 4: ['#ebe4d1', '#344638'],
      8: ['#d6e2d0', '#27362b'], 16: ['#b8ceb0', '#233026'], 32: ['#82977a', '#fff'],
      64: ['#5e785b', '#fff'], 128: ['#d9b76c', '#27362b'], 256: ['#c99e46', '#fff'],
      512: ['#b37c47', '#fff'], 1024: ['#8a5743', '#fff'], 2048: ['#344638', '#f7f4ec'],
    };

    const wrap = document.createElement('div');
    wrap.className = 'rr-nm-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    const mission = document.createElement('div');
    mission.className = 'rr-b5-mission';
    const gridEl = document.createElement('div');
    gridEl.className = 'nm-grid nm-size-' + N;
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', minmax(0, 1fr))';
    const dpad = document.createElement('div');
    dpad.className = 'nm-dpad';
    dpad.innerHTML =
      '<span></span><button type="button" data-dir="up" aria-label="Geser atas"><i class="bi bi-arrow-up"></i></button><span></span>' +
      '<button type="button" data-dir="left" aria-label="Geser kiri"><i class="bi bi-arrow-left"></i></button>' +
      '<button type="button" data-dir="down" aria-label="Geser bawah"><i class="bi bi-arrow-down"></i></button>' +
      '<button type="button" data-dir="right" aria-label="Geser kanan"><i class="bi bi-arrow-right"></i></button>';
    wrap.append(mission, gridEl, dpad);
    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · target ' + (cfg.requiredTargetCount > 1 ? cfg.requiredTargetCount + '× ' : '') + TARGET : cfg.rule),
      wrap
    );

    function targetCount() {
      let c = 0;
      for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) if (grid[r][k] >= TARGET) c++;
      return c;
    }
    function updateMission() {
      const done = targetCount();
      mission.innerHTML = '<span>Target <strong>' + (cfg.requiredTargetCount > 1 ? cfg.requiredTargetCount + '× ' : '') + TARGET + '</strong> (' + done + '/' + cfg.requiredTargetCount + ')</span><span>Sisa geser: <strong>' + Math.max(0, moveLimit - state.moves) + '</strong></span>';
    }
    function spawn() {
      const empties = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!obsSet.has(r + ',' + c) && grid[r][c] === 0) empties.push([r, c]);
      if (!empties.length) return;
      const [r, c] = empties[Math.floor(rand() * empties.length)];
      grid[r][c] = rand() < cfg.fourChance ? 4 : 2;
    }
    function slideSegment(seg) {
      const vals = seg.filter(Boolean), out = [];
      let gain = 0;
      for (let i = 0; i < vals.length; i++) {
        if (vals[i] === vals[i + 1]) { const v = vals[i] * 2; out.push(v); gain += v; i++; }
        else out.push(vals[i]);
      }
      while (out.length < seg.length) out.push(0);
      return { out, gain };
    }
    function slideLineWithRocks(line, rocks) {
      const out = line.slice();
      let gain = 0, segStart = 0;
      for (let i = 0; i <= line.length; i++) {
        if (i === line.length || rocks[i]) {
          if (i > segStart) {
            const res = slideSegment(line.slice(segStart, i));
            for (let k = 0; k < res.out.length; k++) out[segStart + k] = res.out[k];
            gain += res.gain;
          }
          if (i < line.length) out[i] = 0;
          segStart = i + 1;
        }
      }
      return { out, gain };
    }
    function canMove() {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (obsSet.has(r + ',' + c)) continue;
        if (grid[r][c] === 0) return true;
        if (c + 1 < N && !obsSet.has(r + ',' + (c + 1)) && grid[r][c] === grid[r][c + 1]) return true;
        if (r + 1 < N && !obsSet.has((r + 1) + ',' + c) && grid[r][c] === grid[r + 1][c]) return true;
      }
      return false;
    }
    function move(dir) {
      if (!state.running || state.paused || state.finished) return;
      const previous = { grid: grid.map((r) => r.slice()), score: state.score, moves: state.moves };
      let changed = false, totalGain = 0;
      for (let i = 0; i < N; i++) {
        const line = [], rocks = [];
        for (let j = 0; j < N; j++) {
          const r = dir === 'up' ? j : (dir === 'down' ? N - 1 - j : i);
          const c = dir === 'left' ? j : (dir === 'right' ? N - 1 - j : i);
          line.push(grid[r][c]); rocks.push(obsSet.has(r + ',' + c));
        }
        const { out, gain } = slideLineWithRocks(line, rocks);
        totalGain += gain;
        for (let j = 0; j < N; j++) {
          const r = dir === 'up' ? j : (dir === 'down' ? N - 1 - j : i);
          const c = dir === 'left' ? j : (dir === 'right' ? N - 1 - j : i);
          if (!rocks[j]) {
            if (grid[r][c] !== out[j]) changed = true;
            grid[r][c] = out[j];
          }
        }
      }
      if (!changed) {
        gridEl.classList.remove('is-bump'); void gridEl.offsetWidth; gridEl.classList.add('is-bump');
        setStatus('Tidak ada ubin yang bergeser ke arah itu. Pilih arah lain.');
        return;
      }
      moveHistory.push(previous);
      if (moveHistory.length > 25) moveHistory.shift();
      state.moves++; state.score += totalGain;
      if (totalGain > 0) {
        sfx('merge');
        gridEl.classList.remove('is-merge-pop'); void gridEl.offsetWidth; gridEl.classList.add('is-merge-pop');
        art?.burst?.(wrap, 'sparkle', 6);
        art?.floatText?.(wrap, '+' + totalGain, 'good');
      } else {
        sfx('move');
      }
      spawn(); updateHud(); updateMission(); render();

      if (targetCount() >= cfg.requiredTargetCount) {
        finishGame('won', { message: 'Target angka ' + TARGET + ' tercapai dalam ' + state.moves + ' geseran!' });
      } else if (state.moves >= moveLimit) {
        finishGame('lost', { message: 'Batas ' + moveLimit + ' geseran tercapai sebelum target angka.' });
      } else if (!canMove()) {
        finishGame('lost', { message: 'Tidak ada langkah penggabungan tersisa di papan.' });
      }
    }
    function render() {
      gridEl.replaceChildren();
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const k = r + ',' + c, cell = document.createElement('div');
        if (obsSet.has(k)) {
          cell.className = 'nm-cell is-rock';
          cell.innerHTML = '<i class="bi bi-hexagon-fill" aria-hidden="true"></i>';
        } else {
          const v = grid[r][c];
          const [bg, fg] = TILE_STYLE[v] || ['#223025', '#fff'];
          cell.className = 'nm-cell' + (v >= TARGET ? ' is-target' : '') + (hintCells.has(k) ? ' is-hint' : '');
          cell.style.backgroundColor = bg; cell.style.color = fg;
          cell.textContent = v ? String(v) : '';
        }
        gridEl.append(cell);
      }
    }

    addHintControl(() => {
      let pair = null;
      for (let r = 0; r < N && !pair; r++) for (let c = 0; c < N && !pair; c++) {
        if (obsSet.has(r + ',' + c) || !grid[r][c]) continue;
        if (c + 1 < N && !obsSet.has(r + ',' + (c + 1)) && grid[r][c] === grid[r][c + 1]) pair = { cells: [[r, c], [r, c + 1]], dir: 'kiri/kanan' };
        else if (r + 1 < N && !obsSet.has((r + 1) + ',' + c) && grid[r][c] === grid[r + 1][c]) pair = { cells: [[r, c], [r + 1, c]], dir: 'atas/bawah' };
      }
      if (!pair) { setStatus('Belum ada pasangan berdampingan. Geser ke ruang kosong untuk merapatkan.'); return true; }
      hintCells = new Set(pair.cells.map(([r, c]) => r + ',' + c));
      render();
      setStatus('Angka yang disorot bisa digabung dengan menggeser ' + pair.dir + '.');
      scheduleHintClear(() => { hintCells.clear(); render(); }, 1800);
      return true;
    });
    addControlButton('Undo', 'bi-arrow-counterclockwise', () => {
      const prev = moveHistory.pop();
      if (!prev) { setStatus('Belum ada geseran yang bisa dibatalkan.'); return; }
      for (let r = 0; r < N; r++) grid[r] = prev.grid[r].slice();
      state.score = prev.score; state.moves = prev.moves;
      updateHud(); updateMission(); render();
    });
    addControlButton('Selesai & Simpan', 'bi-check2', () => {
      finishGame(targetCount() >= cfg.requiredTargetCount ? 'won' : 'completed', { message: 'Skor Number Merge kamu berhasil direkam.' });
    });

    window.addEventListener('keydown', (e) => {
      if (isTypingTarget(e) || state.paused || state.finished || e.repeat) return;
      const map = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
    }, { signal: sig });

    let sx = 0, sy = 0, tracking = false;
    gridEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; tracking = true; }, { signal: sig });
    gridEl.addEventListener('pointerup', (e) => {
      if (!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }, { signal: sig });
    gridEl.addEventListener('pointercancel', () => { tracking = false; }, { signal: sig });
    dpad.querySelectorAll('button[data-dir]').forEach((btn) => btn.addEventListener('click', () => move(btn.dataset.dir), { signal: sig }));

    updateMission(); render();
    setStatus(cfg.worldName + ': capai ' + (cfg.requiredTargetCount > 1 ? cfg.requiredTargetCount + '× ' : '') + '<strong>' + TARGET + '</strong> dalam ' + moveLimit + ' geseran.');
    return () => ac.abort();
  }

  /* =========================================================================
     3. SUDOKU (9Ã—9, Generator valid acak, 3 kesulitan, Hint & Error indicator)
     ========================================================================= */
  function initSudoku() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Salah'; }
    const challenge = buildSudokuLevel(state.level, state.difficulty);
    const solution = challenge.solution;
    const puzzle = challenge.puzzle.map(row => row.slice());
    const given = puzzle.map(row => row.map(Boolean));
    state.maxLives = challenge.mistakeLimit;
    state.lives = challenge.mistakeLimit;
    hintsLeft = Math.min(hintsLeft, challenge.hintLimit);
    let mistakes = 0, hintsUsed = 0;

    let selected = null;
    let selectedDigit = 0;
    let notesMode = false;
    const notes = Array.from({ length: 9 }, function () { return Array.from({ length: 9 }, function () { return new Set(); }); });
    const history = [];
    function snapshot() {
      history.push({ puzzle: puzzle.map(function (row) { return row.slice(); }), notes: notes.map(function (row) { return row.map(function (set) { return Array.from(set); }); }), score: state.score, moves: state.moves });
      if (history.length > 100) { history.shift(); }
    }
    function undo() {
      const previous = history.pop();
      if (!previous) { setStatus('Belum ada langkah yang dapat diurungkan.'); return; }
      previous.puzzle.forEach(function (row, r) { row.forEach(function (value, c) { puzzle[r][c] = value; }); });
      previous.notes.forEach(function (row, r) { row.forEach(function (values, c) { notes[r][c] = new Set(values); }); });
      state.score = previous.score;
      state.moves = previous.moves;
      updateHud();
      render();
      setStatus('Langkah terakhir diurungkan.');
    }
    const gridEl = document.createElement('div');
    gridEl.className = 'sdk-grid';
    const modeHint = document.createElement('div');
    modeHint.className = 'sdk-mode-hint';
    modeHint.innerHTML = '<span>Mode: <strong>Angka Utama</strong> (1 angka per sel)</span>';
    const padEl = document.createElement('div');
    padEl.className = 'sdk-keypad';
    const keyButtons = [];
    boardEl.appendChild(createLevelWorldBanner(state.level, challenge.boss
      ? 'Tantangan puncak · selesaikan pola diagonal sebelum seluruh papan'
      : challenge.rule === 'classic' ? 'Aturan klasik · baris, kolom, dan kotak 3×3'
        : challenge.rule === 'main-diagonal' ? 'Aturan diagonal · garis dari kiri atas juga unik'
          : 'Aturan ganda · kedua diagonal juga harus unik'));
    boardEl.appendChild(modeHint);
    boardEl.appendChild(gridEl);
    boardEl.appendChild(padEl);

    addHintControl(function () {
      if (hintsUsed >= challenge.hintLimit) { setStatus('Jatah petunjuk untuk difficulty ini sudah habis.'); return false; }
      const empties = [];
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] !== solution[r][c]) { empties.push([r, c]); }
        }
      }
      if (!empties.length) { return false; }
      const target = selected && puzzle[selected[0]][selected[1]] !== solution[selected[0]][selected[1]]
        ? selected
        : empties[Math.floor(Math.random() * empties.length)];
      snapshot();
      puzzle[target[0]][target[1]] = solution[target[0]][target[1]];
      hintsUsed++;
      notes[target[0]][target[1]].clear();
      selected = target;
      render();
      setStatus('Petunjuk ' + hintsUsed + '/' + challenge.hintLimit + ': angka ' + solution[target[0]][target[1]] + ' ditempatkan pada kotak yang dipilih.');
      checkWin();
      return true;
    });

    function hasConflict(r, c, val) {
      if (!val) { return false; }
      for (let i = 0; i < 9; i++) {
        if (i !== c && puzzle[r][i] === val) { return true; }
        if (i !== r && puzzle[i][c] === val) { return true; }
      }
      if (challenge.rule !== 'classic') {
        for (let i = 0; i < 9; i++) {
          if (r === c && i !== r && puzzle[i][i] === val) { return true; }
          if (challenge.rule === 'both-diagonals' && r + c === 8 && i !== r && puzzle[i][8 - i] === val) { return true; }
        }
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let dr = 0; dr < 3; dr++) {
        for (let dc = 0; dc < 3; dc++) {
          if ((br + dr !== r || bc + dc !== c) && puzzle[br + dr][bc + dc] === val) { return true; }
        }
      }
      return false;
    }

    function setValue(val) {
      if (!selected || state.finished || state.paused) { return; }
      const [r, c] = selected;
      if (given[r][c]) { return; }
      snapshot();
      if (notesMode && val !== 0) {
        if (puzzle[r][c] !== 0) { puzzle[r][c] = 0; }
        if (notes[r][c].has(val)) { notes[r][c].delete(val); } else { notes[r][c].add(val); }
        state.moves++;
        updateHud();
        render();
        return;
      }
      puzzle[r][c] = val;
      notes[r][c].clear();
      if (val !== 0) {
        if (val !== solution[r][c]) {
          state.moves++;
          mistakes++;
          gridEl.classList.remove('is-shake'); void gridEl.offsetWidth; gridEl.classList.add('is-shake');
          sfx('error');
          if (!loseLife('Angka ' + val + ' kurang tepat pada kotak ini')) { return; }
        } else {
          state.score += 20;
          sfx('score');
          setStatus('Tepat! Lanjutkan mengisi kotak berikutnya.');
        }
      }
      updateHud();
      render();
      checkWin();
    }

    function checkWin() {
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (puzzle[r][c] !== solution[r][c]) { return; }
        }
      }
      const timeBonus = Math.max(0, 600 - state.seconds);
      state.score += timeBonus + 300;
      finishGame('won', { message: 'Selamat! Papan Sudoku 9×9 selesai sempurna.' });
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const val = puzzle[r][c];
          const sameUnit = selected && (selected[0] === r || selected[1] === c || (Math.floor(selected[0] / 3) === Math.floor(r / 3) && Math.floor(selected[1] / 3) === Math.floor(c / 3)));
          const sameDigit = Boolean(selectedDigit && val === selectedDigit);
          const selectedValue = selected && puzzle[selected[0]][selected[1]];
          const conflict = Boolean(val && ((selectedValue && val === selectedValue && sameUnit && !(selected[0] === r && selected[1] === c)) || hasConflict(r, c, val)));
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'sdk-cell' +
            (c === 2 || c === 5 ? ' b-right' : '') +
            (r === 2 || r === 5 ? ' b-bottom' : '') +
            (given[r][c] ? ' is-given' : '') +
            (sameUnit ? ' is-peer' : '') +
            (sameDigit ? ' is-same-digit' : '') +
            (selected && selected[0] === r && selected[1] === c ? ' is-selected' : '') +
            (conflict || (val && !given[r][c] && val !== solution[r][c]) ? ' is-error' : '');
          cell.setAttribute('aria-label', 'Baris ' + (r + 1) + ', kolom ' + (c + 1) + (val ? ', angka ' + val : ', kosong'));
          if (val) { cell.textContent = String(val); }
          else if (notes[r][c].size) {
            const pencil = document.createElement('span');
            pencil.className = 'sdk-notes';
            for (let n = 1; n <= 9; n++) {
              const mark = document.createElement('span');
              mark.textContent = notes[r][c].has(n) ? String(n) : '';
              pencil.append(mark);
            }
            cell.append(pencil);
          }
          cell.addEventListener('click', function () {
            selected = [r, c];
            if (puzzle[r][c]) { selectedDigit = puzzle[r][c]; }
            render();
          });
          gridEl.appendChild(cell);
        }
      }
      if (keyButtons.length) {
        const used = Array(10).fill(0);
        for (let rr = 0; rr < 9; rr++) for (let cc = 0; cc < 9; cc++) {
          const v = puzzle[rr][cc];
          if (v >= 1 && v <= 9) used[v]++;
        }
        keyButtons.forEach(({ btn, digit, remEl }) => {
          const left = Math.max(0, 9 - used[digit]);
          remEl.textContent = left === 0 ? '✓' : String(left);
          btn.classList.toggle('is-complete', left === 0);
          btn.classList.toggle('is-active-digit', selectedDigit === digit && left > 0);
          btn.setAttribute('aria-label', 'Angka ' + digit + ', tersisa ' + left);
        });
      }
    }

    for (let n = 1; n <= 9; n++) {
      const k = document.createElement('button');
      k.type = 'button';
      k.className = 'sdk-key';
      const numEl = document.createElement('strong'); numEl.textContent = String(n);
      const remEl = document.createElement('small'); remEl.className = 'sdk-key-rem'; remEl.textContent = '9';
      k.append(numEl, remEl);
      keyButtons.push({ btn: k, digit: n, remEl });
      let holdTimer = null;
      let longPressed = false;
      k.addEventListener('click', function () { selectedDigit = n; setValue(n); render(); });
      k.addEventListener('pointerdown', function () {
        longPressed = false;
        holdTimer = window.setTimeout(function () { longPressed = true; selectedDigit = n; render(); setStatus('Semua angka ' + n + ' pada papan disorot.'); }, 450);
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (name) {
        k.addEventListener(name, function () { if (holdTimer) { window.clearTimeout(holdTimer); holdTimer = null; } });
      });
      k.addEventListener('click', function (event) { if (longPressed) { event.preventDefault(); event.stopImmediatePropagation(); longPressed = false; } }, true);
      padEl.appendChild(k);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'sdk-key';
    del.innerHTML = '<i class="bi bi-backspace"></i>';
    del.setAttribute('aria-label', 'Hapus angka');
    del.addEventListener('click', function () { setValue(0); });
    padEl.appendChild(del);

    const onKey = function (e) {
      if (state.paused || state.finished) { return; }
      if (/^[1-9]$/.test(e.key)) { setValue(Number(e.key)); }
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') { setValue(0); }
    };
    window.addEventListener('keydown', onKey);

    let notesBtn;
    notesBtn = addControlButton('Catatan: Mati', 'bi-pencil', function () {
      const button = notesBtn;
      notesMode = !notesMode;
      button.innerHTML = '<i class="bi bi-pencil me-1"></i>Catatan: ' + (notesMode ? 'Aktif' : 'Mati');
      button.classList.toggle('is-active', notesMode);
      button.setAttribute('aria-pressed', String(notesMode));
      modeHint.classList.toggle('is-notes', notesMode);
      modeHint.innerHTML = notesMode ? '<span>Mode: <strong>Catatan Kandidat</strong> (bukan jawaban akhir)</span>' : '<span>Mode: <strong>Angka Utama</strong> (1 angka per sel)</span>';
      setStatus(notesMode ? 'Mode catatan aktif. Pilih kotak kosong lalu tambahkan kandidat kecil.' : 'Mode angka utama aktif.');
    });
    notesBtn.setAttribute('aria-pressed', 'false');
    addControlButton('Undo', 'bi-arrow-counterclockwise', undo);
    addControlButton('Hapus', 'bi-eraser', function () { setValue(0); });

    render();
    setStatus('Dunia ' + challenge.world + ' · ' + challenge.worldName + ' · ' + challenge.blanks + ' kotak kosong · ' + challenge.rule + ' · batas salah ' + challenge.mistakeLimit + ' · petunjuk ' + challenge.hintLimit + '.');
    return function () { window.removeEventListener('keydown', onKey); };
  }

  /* =========================================================================
     4. MINESWEEPER (First-click safe, Flag mode, Flood fill)
     ========================================================================= */
  function initMinesweeper() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Bendera'; }
    let challenge = buildMinesweeperLevel(state.level, state.difficulty);
    const N = challenge.size;
    const MINES = challenge.mineCount;
    state.maxLives = 1;
    state.lives = 1;
    updateHud();
    let firstClick = true;
    let flagMode = false;
    let flags = 0;

    const mines = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const open = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const exploded = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const flagged = Array.from({ length: N }, function () { return Array(N).fill(false); });
    const counts = Array.from({ length: N }, function () { return Array(N).fill(0); });

    boardEl.appendChild(createLevelWorldBanner(state.level, challenge.boss
      ? 'Tantangan puncak · buka seluruh lahan aman dan tandai setiap ranjau'
      : 'Dunia ' + challenge.worldName + ' · ' + challenge.rule));

    const gridEl = document.createElement('div');
    gridEl.className = 'ms-grid rr-mines-world-' + challenge.world;
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    boardEl.appendChild(gridEl);

    const flagBtn = addControlButton('Mode: Buka', 'bi-flag', function () {
      flagMode = !flagMode;
      flagBtn.innerHTML = flagMode ? '<i class="bi bi-flag-fill me-1"></i>Mode: Bendera' : '<i class="bi bi-flag me-1"></i>Mode: Buka';
      flagBtn.classList.toggle('btn-primary', flagMode);
      flagBtn.classList.toggle('btn-soft', !flagMode);
    });

    function placeMines(safeR, safeC) {
      challenge = buildMinesweeperLevel(state.level, state.difficulty, [safeR, safeC]);
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) mines[r][c] = challenge.mines[r][c];
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < N && nc >= 0 && nc < N && mines[nr][nc]) { cnt++; }
            }
          }
          counts[r][c] = cnt;
        }
      }
    }

    function reveal(r, c) {
      if (r < 0 || r >= N || c < 0 || c >= N || open[r][c] || flagged[r][c]) { return; }
      open[r][c] = true;
      state.score += 10;
      if (counts[r][c] === 0 && !mines[r][c]) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) { reveal(r + dr, c + dc); }
        }
      }
    }

    function checkWin() {
      let opened = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) { if (open[r][c]) { opened++; } }
      }
      let correctlyFlagged = flags === MINES;
      if (correctlyFlagged) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if (flagged[r][c] !== mines[r][c]) correctlyFlagged = false;
      }
      if (opened === N * N - MINES && (!challenge.requireFlags || correctlyFlagged)) {
        state.score += Math.max(0, 500 - state.seconds * 2);
        finishGame('won', { message: challenge.requireFlags
          ? 'Boss selesai: seluruh area aman terbuka dan semua ranjau ditandai dengan tepat!'
          : 'Semua kotak aman berhasil dibuka tanpa menyentuh ranjau!' });
      }
    }

    const NUM_COLORS = ['', '#2c5d8f', '#3d7042', '#b04338', '#4b3f7a', '#8c3d2a', '#2f7a78', '#333', '#666'];

    function render(showAll) {
      gridEl.innerHTML = '';
      state.moves = flags;
      updateHud();
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ms-cell';
          if (open[r][c] || exploded[r][c] || (showAll && mines[r][c])) {
            btn.classList.add('is-open');
            if (exploded[r][c]) {
              btn.classList.add('is-mine', 'is-exploded');
              btn.innerHTML = '<i class="bi bi-brightness-high-fill" aria-hidden="true"></i>';
              btn.setAttribute('aria-label', 'Bom yang terkena');
            } else if (mines[r][c]) {
              if (flagged[r][c]) {
                btn.classList.add('is-flag-ok');
                btn.innerHTML = '<i class="bi bi-flag-fill" aria-hidden="true"></i>';
                btn.setAttribute('aria-label', 'Bendera tepat pada bom');
              } else {
                btn.classList.add('is-mine');
                btn.innerHTML = '<i class="bi bi-asterisk" aria-hidden="true"></i>';
                btn.setAttribute('aria-label', 'Bom tersembunyi');
              }
            } else if (counts[r][c] > 0) {
              btn.textContent = String(counts[r][c]);
              btn.style.color = NUM_COLORS[counts[r][c]] || '#344638';
            }
          } else if (flagged[r][c]) {
            btn.classList.add('is-flagged');
            if (showAll && !mines[r][c]) {
              btn.classList.add('is-flag-wrong');
              btn.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';
              btn.setAttribute('aria-label', 'Bendera salah');
            } else {
              btn.innerHTML = '<i class="bi bi-flag-fill" aria-hidden="true"></i>';
            }
          }

          btn.addEventListener('click', function () {
            if (state.finished || state.paused || open[r][c] || exploded[r][c]) { return; }
            if (flagMode) {
              flagged[r][c] = !flagged[r][c];
              flags += flagged[r][c] ? 1 : -1;
              render(false);
              return;
            }
            if (flagged[r][c]) { return; }
            if (firstClick) {
              firstClick = false;
              placeMines(r, c);
            }
            if (mines[r][c]) {
              exploded[r][c] = true;
              state.lives = 0;
              updateHud();
              sfx('lose');
              art?.burst?.(gridEl, 'error', 10);
              render(true);
              finishGame('lost', { message: 'Bom tersentuh! Seluruh posisi bom dan ketepatan bendera telah ditampilkan.' });
              return;
            }
            reveal(r, c);
            render(false);
            checkWin();
          });

          btn.addEventListener('contextmenu', function (e) {
            e.preventDefault();
            if (state.finished || state.paused || open[r][c] || exploded[r][c]) { return; }
            flagged[r][c] = !flagged[r][c];
            flags += flagged[r][c] ? 1 : -1;
            render(false);
          });

          gridEl.appendChild(btn);
        }
      }
    }

    addHintControl(function () {
      if (firstClick) {
        const r = Math.floor(N / 2), c = Math.floor(N / 2);
        firstClick = false;
        placeMines(r, c);
        reveal(r, c);
        render(false);
        checkWin();
        setStatus('Petunjuk membuka area aman di tengah; angka menunjukkan jumlah ranjau di sekitarnya.');
        return true;
      }
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (!open[r][c] && !flagged[r][c] && !mines[r][c]) {
            reveal(r, c);
            render(false);
            checkWin();
            setStatus('Petunjuk membuka satu petak yang dipastikan aman.');
            return true;
          }
        }
      }
      return false;
    });

    render(false);
    setStatus('Minesweeper klasik · ' + N + '×' + N + ' · ' + MINES + ' bom. Langkah pertama aman 3×3; 1 bom langsung mengakhiri ronde.');
    return null;
  }

  /* =========================================================================
     5. MEMORY CARDS (Flip pairs, Bootstrap Icons, Efficiency score)
     ========================================================================= */
  function initMemoryCards() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Langkah'; }
    const challenge = buildMemoryCardsLevel(state.level, state.difficulty);
    const pairs = challenge.pairs;
    const livesByDifficulty = { mudah: 5, sedang: 4, sulit: 3, ahli: 2 };
    state.lives = livesByDifficulty[state.difficulty] || 5;
    const cols = pairs <= 6 ? 4 : 4;
    const ICONS = [
      'bi-sun', 'bi-moon-stars', 'bi-flower1', 'bi-tree', 'bi-cloud-rain', 'bi-cup-hot',
      'bi-music-note-beamed', 'bi-book', 'bi-heart', 'bi-compass', 'bi-feather', 'bi-star',
    ];
    const deck = ICONS.slice(0, pairs).flatMap(function (icon, id) {
      return [{ id, icon, matched: false, flipped: false }, { id, icon, matched: false, flipped: false }];
    });
    let seed = challenge.seed;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let index = deck.length - 1; index > 0; index--) {
      const swap = Math.floor(random() * (index + 1));
      [deck[index], deck[swap]] = [deck[swap], deck[index]];
    }

    let openIdx = [];
    let matchedCount = 0;
    let locked = false;
    let reshuffleCount = 0;

    function reshuffleUnmatched() {
      const indices = deck.map((card, index) => card.matched ? -1 : index).filter(index => index >= 0);
      const remaining = indices.map(index => deck[index]);
      let seed = challenge.seed + (++reshuffleCount * 65537);
      for (let index = remaining.length - 1; index > 0; index--) {
        seed = (seed * 16807) % 2147483647;
        const swap = Math.floor(seed / 2147483647 * (index + 1));
        [remaining[index], remaining[swap]] = [remaining[swap], remaining[index]];
      }
      indices.forEach((index, position) => { deck[index] = remaining[position]; });
    }

    const ruleCopy = {
      classic: 'Cocokkan pasangan pada posisi tetap.',
      relay: 'Tantangan estafet: setelah satu pasangan ditemukan, kartu yang tersisa berpindah tempat.',
      tide: 'Tantangan pasang: setelah tebakan meleset, kartu yang belum cocok berpindah tempat.',
      constellation: 'Tantangan rasi: cocokkan lambang sesuai urutan yang ditampilkan.',
    }[challenge.rule];

    const gridEl = document.createElement('div');
    gridEl.className = 'mem-grid' + (pairs >= 10 ? ' is-large' : (pairs >= 7 ? ' is-medium' : ''));
    gridEl.style.gridTemplateColumns = 'repeat(' + cols + ', minmax(0, 1fr))';
    const sequenceGuide = document.createElement('div');
    sequenceGuide.className = 'mem-sequence-guide';
    sequenceGuide.setAttribute('aria-label', 'Urutan pasangan rasi');
    if (challenge.rule === 'constellation') {
      const label = document.createElement('span');
      label.textContent = 'Urutan rasi';
      sequenceGuide.append(label);
      ICONS.slice(0, pairs).forEach((icon, index) => {
        const step = document.createElement('span');
        step.className = 'mem-sequence-step';
        step.innerHTML = '<small>' + (index + 1) + '</small><i class="bi ' + icon + '" aria-hidden="true"></i>';
        sequenceGuide.append(step);
      });
    }
    if (challenge.rule === 'constellation') boardEl.append(sequenceGuide);
    boardEl.append(createLevelWorldBanner(state.level, ruleCopy + (challenge.boss ? ' Lihat seluruh papan sebelum mengingatnya.' : '')), gridEl);

    function render() {
      gridEl.innerHTML = '';
      deck.forEach(function (card, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mem-card' + (card.flipped ? ' is-flipped' : '') + (card.matched ? ' is-matched' : '');
        btn.setAttribute('aria-label', (card.flipped || card.matched) ? 'Kartu terbuka' : 'Kartu tertutup ' + (idx + 1));
        btn.innerHTML = '<span class="mem-card-inner"><span class="mem-face mem-back"><i class="bi bi-flower2 mem-back-mark" aria-hidden="true"></i></span><span class="mem-face mem-front"><i class="bi ' + card.icon + '" aria-hidden="true"></i></span></span>';
        btn.addEventListener('click', function () {
          if (locked || state.paused || state.finished || card.flipped || card.matched) { return; }
          card.flipped = true;
          openIdx.push(idx);
          render();

          if (openIdx.length === 2) {
            state.moves++;
            const [a, b] = openIdx;
            const isPair = deck[a].id === deck[b].id;
            const isExpected = challenge.rule !== 'constellation' || deck[a].id === matchedCount;
            if (isPair && isExpected) {
              deck[a].matched = deck[b].matched = true;
              matchedCount++;
              state.score += 120;
              openIdx = [];
              sfx('score');
              art?.burst?.(gridEl, 'sparkle', 8);
              updateHud();
              render();
              setStatus('Cocok! ' + matchedCount + ' dari ' + pairs + ' pasangan ditemukan.');
              if (matchedCount === pairs) {
                const effBonus = Math.max(0, (pairs * 3 - state.moves) * 30);
                state.score += effBonus;
                finishGame('won', { message: 'Semua ' + pairs + ' pasangan berhasil kamu temukan!' });
              } else if (challenge.rule === 'relay') {
                reshuffleUnmatched();
                render();
                setStatus('Estafet berpindah: ingat kembali posisi kartu yang belum ditemukan.');
              } else if (challenge.rule === 'constellation') {
                setStatus('Rasi cocok. Berikutnya cari lambang urutan ke-' + (matchedCount + 1) + '.');
              }
            } else {
              const canContinue = loseLife(isPair ? 'Pasangan ini belum berada pada urutan rasi berikutnya' : 'Kartu yang dibuka bukan pasangan yang sama');
              locked = true;
              scheduleHintClear(function () {
                deck[a].flipped = deck[b].flipped = false;
                openIdx = [];
                locked = false;
                if (challenge.rule === 'tide') reshuffleUnmatched();
                if (!state.finished) { render(); }
              }, 650);
              updateHud();
              if (!canContinue) { return; }
            }
          }
        });
        gridEl.appendChild(btn);
      });
    }

    addHintControl(function () {
      const first = deck.findIndex(function (card) { return !card.matched; });
      if (first < 0) { return false; }
      const second = deck.findIndex(function (card, idx) { return idx !== first && card.id === deck[first].id && !card.matched; });
      if (second < 0) { return false; }
      deck[first].flipped = deck[second].flipped = true;
      locked = true;
      render();
      setStatus('Ingat dua kartu yang disorot, lalu cari pasangannya.');
      scheduleHintClear(function () {
        if (!deck[first].matched && !deck[second].matched) {
          deck[first].flipped = deck[second].flipped = false;
        }
        locked = false;
        render();
      }, 1300);
      return true;
    });

    let previewRemaining = challenge.previewMs;
    let previewStartedAt = 0;
    let previewTimer = null;
    let previewActive = previewRemaining > 0;
    const previousPauseHandler = state.pauseHandler;
    const hidePreview = () => {
      previewTimer = null;
      if (!previewActive || state.paused || state.finished) return;
      previewActive = false;
      locked = false;
      deck.forEach(card => { card.flipped = false; });
      render();
      setStatus('Waktu lihat selesai. Ingat posisi pasangan dan mulai mencocokkan.');
    };
    const schedulePreview = () => {
      if (!previewActive || state.paused || state.finished || previewTimer) return;
      previewStartedAt = performance.now();
      previewTimer = window.setTimeout(hidePreview, previewRemaining);
    };
    state.pauseHandler = paused => {
      previousPauseHandler?.(paused);
      if (!previewActive) return;
      if (paused && previewTimer) {
        window.clearTimeout(previewTimer);
        previewTimer = null;
        previewRemaining = Math.max(0, previewRemaining - (performance.now() - previewStartedAt));
      } else if (!paused) {
        if (previewRemaining <= 0) hidePreview();
        else schedulePreview();
      }
    };
    if (challenge.boss) {
      deck.forEach(card => { card.flipped = true; });
      locked = true;
      render();
      setStatus('Tantangan puncak · hafalkan ' + pairs + ' pasangan selama ' + (previewRemaining / 1000).toFixed(1) + ' detik.');
      schedulePreview();
    } else {
      render();
      setStatus('Temukan ' + pairs + ' pasangan ikon yang sama.');
    }
    return () => {
      if (previewTimer) window.clearTimeout(previewTimer);
      state.pauseHandler = previousPauseHandler;
    };
  }

  /* =========================================================================
     6. FLOW CONNECT (Verified solvable color pair paths, SVG lines)
     ========================================================================= */
  function initFlowConnect() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Terhubung'; }
    const lv = buildFlowConnectLevel(state.level, state.difficulty);
    const N = lv.size;

    const endpoints = {};
    const paths = {};
    lv.pairs.forEach(function ([color, a, b], idx) {
      endpoints[a[0] + ',' + a[1]] = idx;
      endpoints[b[0] + ',' + b[1]] = idx;
      paths[idx] = [];
    });

    let activeColorIdx = null;
    let drawing = false;
    let collisionPenaltyApplied = false;
    let hintPairIdx = null;

    const wrap = document.createElement('div');
    wrap.className = 'fc-wrap rr-world-' + lv.world;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'fc-svg');
    svg.setAttribute('viewBox', '0 0 ' + (N * 100) + ' ' + (N * 100));
    const gridEl = document.createElement('div');
    gridEl.className = 'fc-grid';
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', 1fr)';
    wrap.appendChild(gridEl);
    wrap.appendChild(svg);
    const emptyBadge = document.createElement('div');
    emptyBadge.className = 'rr-fc-empty-badge';
    boardEl.appendChild(createLevelWorldBanner(state.level, lv.boss
      ? 'Tantangan puncak · seluruh papan wajib penuh tanpa sel kosong'
      : 'Hubungkan ' + lv.pairCount + ' pasangan dan isi seluruh ' + (N * N) + ' sel'));
    boardEl.appendChild(emptyBadge);
    boardEl.appendChild(wrap);

    addControlButton('Reset Jalur', 'bi-eraser', function () {
      Object.keys(paths).forEach(function (k) { paths[k] = []; });
      activeColorIdx = null;
      render();
    });

    function occupant(r, c) {
      const key = r + ',' + c;
      if (key in endpoints) { return endpoints[key]; }
      for (const idx of Object.keys(paths)) {
        if (paths[idx].some(function ([pr, pc]) { return pr === r && pc === c; })) { return Number(idx); }
      }
      return null;
    }

    function isConnected(idx) {
      const p = paths[idx];
      if (p.length < 2) { return false; }
      const [, a, b] = lv.pairs[idx];
      const first = p[0], last = p[p.length - 1];
      return (first[0] === a[0] && first[1] === a[1] && last[0] === b[0] && last[1] === b[1])
        || (first[0] === b[0] && first[1] === b[1] && last[0] === a[0] && last[1] === a[1]);
    }

    function stepTo(r, c) {
      if (activeColorIdx === null) { return; }
      const path = paths[activeColorIdx];
      if (!path.length) { return; }
      const last = path[path.length - 1];
      if (last[0] === r && last[1] === c) { return; }
      if (Math.abs(last[0] - r) + Math.abs(last[1] - c) !== 1) { return; }

      const backIdx = path.findIndex(function ([pr, pc]) { return pr === r && pc === c; });
      if (backIdx >= 0) {
        paths[activeColorIdx] = path.slice(0, backIdx + 1);
        render();
        return;
      }

      const occ = occupant(r, c);
      if (occ !== null && occ !== activeColorIdx) {
        if (!collisionPenaltyApplied) {
          collisionPenaltyApplied = true;
          loseLife('Jalur bertabrakan dengan warna lain');
        }
        return;
      }
      path.push([r, c]);
      if (isConnected(activeColorIdx)) {
        activeColorIdx = null;
        drawing = false;
      }
      render();
      checkWin();
    }

    function checkWin() {
      let done = 0;
      lv.pairs.forEach(function (_, idx) { if (isConnected(idx)) { done++; } });
      state.moves = done;
      state.score = done * 150;
      updateHud();
      const usedCells = new Set();
      Object.values(paths).forEach((path) => path.forEach(([pr, pc]) => usedCells.add(pr + ',' + pc)));
      const emptyLeft = Math.max(0, N * N - usedCells.size);
      emptyBadge.textContent = 'Terhubung ' + done + '/' + lv.pairs.length + ' · Sel kosong: ' + emptyLeft;
      emptyBadge.classList.toggle('is-complete', emptyLeft === 0 && done === lv.pairs.length);
      if (done === lv.pairs.length && emptyLeft > 0) {
        setStatus('Semua pasangan terhubung, tetapi masih ada ' + emptyLeft + ' sel kosong. Perpanjang jalur untuk memenuhi papan!');
        sfx('hint');
        return;
      }
      if (done === lv.pairs.length && emptyLeft === 0) {
        state.score += Math.max(0, 400 - state.seconds * 2);
        art?.burst?.(wrap, 'clear', 10);
        sfx('clear');
        finishGame('won', { message: 'Sempurna! Semua pasangan terhubung dan 100% sel papan terisi tanpa silang!' });
      }
    }

    function cellFromEvent(e) {
      const rect = gridEl.getBoundingClientRect();
      const c = Math.floor(((e.clientX - rect.left) / rect.width) * N);
      const r = Math.floor(((e.clientY - rect.top) / rect.height) * N);
      if (r < 0 || r >= N || c < 0 || c >= N) { return null; }
      return [r, c];
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          const cell = document.createElement('div');
          cell.className = 'fc-cell';
          const ep = endpoints[r + ',' + c];
          if (ep !== undefined) {
            if (ep === hintPairIdx) { cell.classList.add('is-hint'); }
            const dot = document.createElement('div');
            dot.className = 'fc-dot';
            dot.style.backgroundColor = lv.pairs[ep][0];
            cell.appendChild(dot);
          }
          gridEl.appendChild(cell);
        }
      }

      svg.innerHTML = '';
      lv.pairs.forEach(function ([color], idx) {
        const p = paths[idx];
        if (p.length < 2) { return; }
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        poly.setAttribute('points', p.map(function ([r, c]) { return (c * 100 + 50) + ',' + (r * 100 + 50); }).join(' '));
        poly.setAttribute('fill', 'none');
        poly.setAttribute('stroke', color);
        poly.setAttribute('stroke-width', '28');
        poly.setAttribute('stroke-linecap', 'round');
        poly.setAttribute('stroke-linejoin', 'round');
        poly.setAttribute('opacity', '0.88');
        svg.appendChild(poly);
      });
    }

    addHintControl(function () {
      const idx = lv.pairs.findIndex(function (_, pairIdx) { return !isConnected(pairIdx); });
      if (idx < 0) { return false; }
      hintPairIdx = idx;
      const [, a, b] = lv.pairs[idx];
      render();
      setStatus('Hubungkan dua titik yang disorot: (' + (a[0] + 1) + ', ' + (a[1] + 1) + ') ke (' + (b[0] + 1) + ', ' + (b[1] + 1) + ').');
      scheduleHintClear(function () { hintPairIdx = null; render(); }, 1800);
      return true;
    });

    wrap.addEventListener('pointerdown', function (e) {
      const pos = cellFromEvent(e);
      if (!pos) { return; }
      const [r, c] = pos;
      const ep = endpoints[r + ',' + c];
      if (ep !== undefined) {
        collisionPenaltyApplied = false;
        activeColorIdx = ep;
        paths[ep] = [[r, c]];
        drawing = true;
        render();
      } else {
        const occ = occupant(r, c);
        if (occ !== null) {
          collisionPenaltyApplied = false;
          activeColorIdx = occ;
          const idx = paths[occ].findIndex(function ([pr, pc]) { return pr === r && pc === c; });
          if (idx >= 0) { paths[occ] = paths[occ].slice(0, idx + 1); }
          drawing = true;
          render();
        }
      }
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!drawing) { return; }
      const pos = cellFromEvent(e);
      if (pos) { stepTo(pos[0], pos[1]); }
    });
    const stopDrawing = function () { drawing = false; };
    window.addEventListener('pointerup', stopDrawing);

    render();
    checkWin();
    setStatus('Seret dari titik warna ke pasangannya hingga seluruh ' + (N * N) + ' sel terisi.');
    return function () { window.removeEventListener('pointerup', stopDrawing); };
  }

  /* =========================================================================
     7. UNBLOCK PUZZLE (6Ã—6 sliding blocks, verified levels, move counter)
     ========================================================================= */
  function initUnblockPuzzle() {
    const cfg = batch5Config('unblock-puzzle', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Gerakan'; }
    const N = cfg.size;
    let blocks = cfg.blocks.map((b) => ({ ...b }));
    const initialBlocks = cfg.blocks.map((b) => ({ ...b }));
    const history = [];
    let hintBlockId = null;
    const ac = new AbortController(), sig = ac.signal;

    const stage = document.createElement('div');
    stage.className = 'rr-ub-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    const mission = document.createElement('div');
    mission.className = 'rr-b5-mission';
    const wrap = document.createElement('div');
    wrap.className = 'ub-board-wrap';
    wrap.innerHTML = '<div class="ub-exit-gate" aria-hidden="true"><i class="bi bi-chevron-right"></i></div><div class="ub-inner"></div>';
    const inner = wrap.querySelector('.ub-inner');
    stage.append(mission, wrap);
    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · target ' + cfg.moveLimit + ' langkah' : cfg.rule),
      stage
    );

    const canSlide = (b, nr, nc) => window.RRBatch5.ubCanSlide(blocks, b, nr, nc, N);
    function updateMission() {
      mission.innerHTML = '<span>Sisa gerak: <strong>' + Math.max(0, cfg.moveLimit - state.moves) + '/' + cfg.moveLimit + '</strong></span><span>Min. jalur: <strong>' + cfg.minMoves + '</strong>' + (cfg.fixedCount ? ' · Pilar: ' + cfg.fixedCount : '') + '</span>';
    }
    function moveBlock(b, delta) {
      if (!state.running || state.paused || state.finished || b.fixed) return;
      const step = delta > 0 ? 1 : -1, steps = Math.abs(delta);
      const snap = blocks.map((x) => ({ ...x }));
      let moved = false;
      for (let s = 0; s < steps; s++) {
        const nr = b.dir === 'v' ? b.r + step : b.r;
        const nc = b.dir === 'h' ? b.c + step : b.c;
        if (canSlide(b, nr, nc)) { b.r = nr; b.c = nc; moved = true; }
        else break;
      }
      if (!moved) { sfx('error'); setStatus('Balok terhalang di arah itu.'); return; }
      history.push(snap);
      state.moves++; sfx('move');
      updateHud(); updateMission(); render();
      const target = blocks.find((x) => x.target);
      if (target && target.c + target.len === N) {
        state.score = Math.max(200, 1400 - state.moves * 25 - state.seconds * 2);
        finishGame('won', { message: 'Gerbang terbuka! Balok hijau keluar dalam ' + state.moves + ' gerakan.' });
      } else if (state.moves >= cfg.moveLimit) {
        finishGame('lost', { message: 'Batas ' + cfg.moveLimit + ' gerakan tercapai. Gunakan Undo atau Reset untuk mencoba jalur lebih ringkas.' });
      }
    }
    function render() {
      inner.replaceChildren();
      const pct = 100 / N;
      blocks.forEach((b) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'ub-block' + (b.target ? ' is-target' : '') + (b.fixed ? ' is-fixed' : '') + (b.id === hintBlockId ? ' is-hint' : '');
        el.style.backgroundColor = b.color;
        el.style.left = (b.c * pct + 0.6) + '%';
        el.style.top = (b.r * pct + 0.6) + '%';
        el.style.width = ((b.dir === 'h' ? b.len : 1) * pct - 1.2) + '%';
        el.style.height = ((b.dir === 'v' ? b.len : 1) * pct - 1.2) + '%';
        el.innerHTML = b.target ? '<i class="bi bi-arrow-right-circle-fill"></i>' : (b.fixed ? '<i class="bi bi-lock-fill"></i>' : '');
        el.disabled = Boolean(b.fixed);
        el.setAttribute('aria-label', b.target ? 'Balok utama hijau' : (b.fixed ? 'Pilar batu tetap' : 'Balok ' + (b.dir === 'h' ? 'mendatar' : 'tegak')));
        if (!b.fixed) {
          let sx = 0, sy = 0, active = false;
          el.addEventListener('pointerdown', (e) => { if (state.paused) return; sx = e.clientX; sy = e.clientY; active = true; try { el.setPointerCapture(e.pointerId); } catch (_) {} }, { signal: sig });
          el.addEventListener('pointerup', (e) => {
            if (!active) return; active = false;
            const rect = inner.getBoundingClientRect();
            const cellSize = rect.width / N;
            const deltaPx = b.dir === 'h' ? (e.clientX - sx) : (e.clientY - sy);
            const steps = Math.round(deltaPx / cellSize);
            if (steps !== 0) moveBlock(b, steps);
            else if (canSlide(b, b.r + (b.dir === 'v' ? 1 : 0), b.c + (b.dir === 'h' ? 1 : 0))) moveBlock(b, 1);
            else moveBlock(b, -1);
          }, { signal: sig });
          el.addEventListener('pointercancel', () => { active = false; }, { signal: sig });
        }
        inner.append(el);
      });
    }

    addControlButton('Undo', 'bi-arrow-counterclockwise', () => {
      const prev = history.pop();
      if (!prev) { setStatus('Belum ada langkah untuk dibatalkan.'); return; }
      blocks = prev; state.moves = Math.max(0, state.moves - 1);
      updateHud(); updateMission(); render();
    });
    addControlButton('Reset Posisi', 'bi-arrow-repeat', () => {
      history.length = 0; blocks = initialBlocks.map((b) => ({ ...b })); state.moves = 0;
      updateHud(); updateMission(); render();
    });
    addHintControl(() => {
      const mv = cfg.solution.find((step) => {
        const blk = blocks.find((x) => x.id === step.id);
        return blk && canSlide(blk, blk.dir === 'v' ? blk.r + step.delta : blk.r, blk.dir === 'h' ? blk.c + step.delta : blk.c);
      }) || cfg.solution[0];
      const target = blocks.find((x) => x.target);
      hintBlockId = mv?.id || target?.id || null;
      render();
      setStatus(mv ? 'Coba geser balok yang disorot ke arah ' + (mv.delta > 0 ? (blocks.find((x) => x.id === mv.id)?.dir === 'h' ? 'kanan' : 'bawah') : (blocks.find((x) => x.id === mv.id)?.dir === 'h' ? 'kiri' : 'atas')) + '.' : 'Geser penghalang di depan balok hijau.');
      scheduleHintClear(() => { hintBlockId = null; render(); }, 1800);
      return true;
    });

    updateMission(); render();
    setStatus(cfg.worldName + ': buka jalan balok hijau dalam ' + cfg.moveLimit + ' gerakan.');
    return () => ac.abort();
  }

  /* =========================================================================
     8. WORD SEARCH (Grid huruf, Horizontal/Vertikal/Diagonal, Tema)
     ========================================================================= */
  function initWordSearch() {
    const cfg = batch5Config('word-search', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Kata'; }
    const N = cfg.size, grid = cfg.grid;
    const placedWords = cfg.placedWords.map((w) => ({ ...w, found: false }));
    const ac = new AbortController(), sig = ac.signal;
    const cellNodes = [];

    const stage = document.createElement('div');
    stage.className = 'rr-ws-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    const mission = document.createElement('div');
    mission.className = 'rr-b5-mission';
    const wordsEl = document.createElement('div');
    wordsEl.className = 'ws-words';
    const gridEl = document.createElement('div');
    gridEl.className = 'ws-grid ws-size-' + N;
    gridEl.style.gridTemplateColumns = 'repeat(' + N + ', minmax(0, 1fr))';
    stage.append(mission, wordsEl, gridEl);
    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · ' + placedWords.length + ' kata' + (cfg.timeLimit ? ' · ' + cfg.timeLimit + ' dtk' : '') : cfg.rule),
      stage
    );

    let startCell = null, dragOrigin = null, dragEnd = null, suppressClickUntil = 0;
    const foundKeys = new Set();
    let selectedKeys = new Set(), hintKeys = new Set();

    function lineCoords(a, b) {
      const dr = b[0] - a[0], dc = b[1] - a[1];
      if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      const sr = dr === 0 ? 0 : dr / Math.abs(dr), sc = dc === 0 ? 0 : dc / Math.abs(dc);
      const out = [];
      for (let i = 0; i <= steps; i++) out.push([a[0] + sr * i, a[1] + sc * i]);
      return out;
    }
    function syncCellClasses() {
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const key = r + ',' + c, node = cellNodes[r * N + c];
        if (!node) continue;
        node.classList.toggle('is-found', foundKeys.has(key));
        node.classList.toggle('is-selected', selectedKeys.has(key) || Boolean(startCell && startCell[0] === r && startCell[1] === c));
        node.classList.toggle('is-hint', hintKeys.has(key));
      }
    }
    function renderWords() {
      wordsEl.replaceChildren();
      placedWords.forEach((w) => {
        const span = document.createElement('span');
        span.className = 'ws-word' + (w.found ? ' is-found' : '') + (w.hiddenClue && !w.found ? ' is-clue' : '');
        span.textContent = w.found || !w.hiddenClue ? w.word : 'PETUNJUK: ' + w.clue;
        if (!w.found && w.hiddenClue) span.title = w.word.length + ' huruf';
        wordsEl.append(span);
      });
    }
    function updateMission() {
      const done = placedWords.filter((w) => w.found).length;
      const dirText = cfg.world === 3 ? '8 arah & terbalik' : (['Mendatar/Menurun/Diagonal', 'Mendatar/Menurun/2 Diagonal', 'Diagonal & Terbalik', '8 arah & terbalik'][cfg.rank] || 'Multi-arah');
      const timeNote = cfg.timeLimit ? ' · Sisa waktu: <strong>' + Math.max(0, cfg.timeLimit - state.seconds) + ' dtk</strong>' : '';
      mission.innerHTML = '<span>Tema: <strong>' + cfg.themeLabel + '</strong> · <small>' + dirText + '</small></span><span>Kata ' + done + '/' + placedWords.length + timeNote + '</span>';
    }
    function buildGridOnce() {
      gridEl.replaceChildren(); cellNodes.length = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const cell = document.createElement('div');
        cell.className = 'ws-cell';
        cell.dataset.row = String(r); cell.dataset.col = String(c);
        cell.textContent = grid[r][c];
        cell.setAttribute('role', 'button');
        cell.setAttribute('tabindex', '0');
        cell.setAttribute('aria-label', grid[r][c] + ' baris ' + (r + 1) + ' kolom ' + (c + 1));
        cellNodes.push(cell);
        gridEl.append(cell);
      }
    }
    function checkSelection(a, b) {
      const coords = lineCoords(a, b);
      if (!coords || coords.length < 2) return false;
      const str = coords.map(([r, c]) => grid[r][c]).join('');
      const rev = str.split('').reverse().join('');
      const match = placedWords.find((w) => !w.found && (w.word === str || w.word === rev));
      if (match) {
        match.found = true;
        match.coords.forEach(([r, c]) => foundKeys.add(r + ',' + c));
        state.moves++; state.score += match.word.length * 45;
        art?.burst?.(stage, 'sparkle', 8);
        art?.floatText?.(stage, match.word + ' +' + (match.word.length * 45), 'good');
        sfx('clear'); updateHud(); renderWords(); updateMission(); syncCellClasses();
        setStatus('Kata <strong>' + match.word + '</strong> ditemukan! ' + match.clue + '.');
        if (placedWords.every((w) => w.found)) {
          state.score += Math.max(0, 420 - state.seconds * 2);
          finishGame('won', { message: 'Semua kata tema "' + cfg.themeLabel + '" berhasil ditemukan!' });
        }
        return true;
      }
      sfx('error'); loseLife('Rangkaian huruf bukan kata target');
      return false;
    }
    function cellAtPoint(x, y) {
      const cell = document.elementFromPoint(x, y)?.closest?.('.ws-cell');
      if (!cell || !gridEl.contains(cell)) return null;
      return [Number(cell.dataset.row), Number(cell.dataset.col)];
    }

    gridEl.addEventListener('pointerdown', (e) => {
      const cell = e.target.closest?.('.ws-cell');
      if (!cell || state.finished || state.paused || e.button > 0) return;
      e.preventDefault();
      dragOrigin = [Number(cell.dataset.row), Number(cell.dataset.col)];
      dragEnd = dragOrigin;
      selectedKeys = new Set([dragOrigin[0] + ',' + dragOrigin[1]]);
      try { gridEl.setPointerCapture(e.pointerId); } catch (_) {}
      syncCellClasses();
    }, { signal: sig });
    gridEl.addEventListener('pointermove', (e) => {
      if (!dragOrigin) return;
      const end = cellAtPoint(e.clientX, e.clientY);
      if (end && (!dragEnd || end[0] !== dragEnd[0] || end[1] !== dragEnd[1])) {
        dragEnd = end;
        const coords = lineCoords(dragOrigin, end);
        selectedKeys = new Set((coords || []).map(([r, c]) => r + ',' + c));
        syncCellClasses();
      }
    }, { signal: sig });
    gridEl.addEventListener('pointerup', (e) => {
      if (!dragOrigin) return;
      const origin = dragOrigin, end = cellAtPoint(e.clientX, e.clientY) || dragEnd || origin;
      dragOrigin = null; dragEnd = null; selectedKeys.clear();
      suppressClickUntil = Date.now() + 350;
      if (origin[0] !== end[0] || origin[1] !== end[1]) { checkSelection(origin, end); startCell = null; }
      else if (startCell) { checkSelection(startCell, origin); startCell = null; }
      else { startCell = origin; setStatus('Huruf awal dipilih. Ketuk atau seret ke huruf akhir kata.'); }
      syncCellClasses();
    }, { signal: sig });
    gridEl.addEventListener('pointercancel', () => { dragOrigin = null; dragEnd = null; selectedKeys.clear(); syncCellClasses(); }, { signal: sig });
    gridEl.addEventListener('click', (e) => {
      if (Date.now() < suppressClickUntil || e.detail !== 0) return;
      const cell = e.target.closest?.('.ws-cell');
      if (!cell || state.paused || state.finished) return;
      const pos = [Number(cell.dataset.row), Number(cell.dataset.col)];
      if (!startCell) startCell = pos;
      else { checkSelection(startCell, pos); startCell = null; }
      syncCellClasses();
    }, { signal: sig });

    addHintControl(() => {
      const target = placedWords.find((w) => !w.found);
      if (!target) return false;
      hintKeys = new Set(target.coords.slice(0, 2).map(([r, c]) => r + ',' + c));
      syncCellClasses();
      setStatus('Petunjuk: kata "' + target.word + '" (' + target.clue + ') diawali sorotan.');
      scheduleHintClear(() => { hintKeys.clear(); syncCellClasses(); }, 1800);
      return true;
    });

    const timerId = cfg.timeLimit ? window.setInterval(() => {
      if (!state.running || state.paused || state.finished) return;
      updateMission();
      if (state.seconds >= cfg.timeLimit) {
        window.clearInterval(timerId);
        finishGame('lost', { message: 'Waktu pencarian habis. Coba manfaatkan petunjuk kata lebih awal.' });
      }
    }, 500) : null;

    buildGridOnce(); renderWords(); updateMission(); syncCellClasses();
    setStatus(cfg.worldName + ': temukan seluruh ' + placedWords.length + ' kata tema ' + cfg.themeLabel + '.');
    return () => { ac.abort(); if (timerId) window.clearInterval(timerId); };
  }

  /* =========================================================================
     9. COLOR SORT (Tabung cairan warna, aturan tuang akurat, Undo)
     ========================================================================= */
  function initColorSort() {
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Tuang'; }
    const challenge = buildColorSortLevel(state.level, state.difficulty);
    const numColors = challenge.colorCount, CAP = challenge.capacity;
    state.maxLives = challenge.boss ? 3 : ({ mudah: 5, sedang: 4, sulit: 3, ahli: 2 }[state.difficulty] || 5);
    state.lives = state.maxLives;
    let tubes = challenge.tubes.map(tube => tube.slice());

    const undoStack = [];
    let selected = null;
    let hintTubes = [];
    const rack = document.createElement('div');
    rack.className = 'cs-rack rr-color-world-' + challenge.world;
    boardEl.appendChild(createLevelWorldBanner(state.level, challenge.boss
      ? 'Tantangan puncak · ' + (challenge.world === 3 ? 'susun seluruh spektrum sesuai urutan dalam ' : 'kelompokkan semua warna dalam ') + challenge.moveBudget + ' tuangan'
      : 'Dunia ' + challenge.worldName + ' · ' + challenge.colorCount + ' warna · ' + challenge.rule));
    if (challenge.world === 3) {
      const spectrum = document.createElement('div');
      spectrum.className = 'rr-color-spectrum';
      const label = document.createElement('strong');
      label.textContent = 'Urutan spektrum tujuan';
      spectrum.append(label);
      challenge.targetColors.forEach(function (color, index) {
        const chip = document.createElement('span');
        const swatch = document.createElement('i');
        const order = document.createElement('small');
        swatch.style.backgroundColor = color;
        order.textContent = String(index + 1);
        chip.append(swatch, order);
        spectrum.append(chip);
      });
      boardEl.appendChild(spectrum);
    }
    boardEl.appendChild(rack);

    addControlButton('Urungkan', 'bi-arrow-counterclockwise', function () {
      if (!undoStack.length) { return; }
      tubes = undoStack.pop();
      selected = null;
      render();
    });

    function canPour(from, to) {
      if (from === to || !tubes[from].length || tubes[to].length >= CAP) { return false; }
      const topFrom = tubes[from][tubes[from].length - 1];
      return !tubes[to].length || tubes[to][tubes[to].length - 1] === topFrom;
    }

    function isTubeDone(tube) {
      return tube.length === CAP && tube.every(function (c) { return c === tube[0]; });
    }

    function isBoardSolved() {
      if (challenge.world < 3) { return tubes.every(function (tube) { return tube.length === 0 || isTubeDone(tube); }); }
      return tubes.slice(0, numColors).every(function (tube, index) {
        return tube.length === CAP && tube.every(function (color) { return color === challenge.targetColors[index]; });
      }) && tubes.slice(numColors).every(function (tube) { return tube.length === 0; });
    }

    function pour(from, to) {
      if (!canPour(from, to)) { return false; }
      undoStack.push(tubes.map(function (t) { return t.slice(); }));
      const color = tubes[from][tubes[from].length - 1];
      while (tubes[from].length && tubes[from][tubes[from].length - 1] === color && tubes[to].length < CAP) {
        tubes[to].push(tubes[from].pop());
      }
      state.moves++;
      state.score += 15;
      sfx('pour');
      if (isTubeDone(tubes[to])) { art?.burst?.(rack, 'sparkle', 8); art?.floatText?.(rack, 'Tabung selesai!', 'good'); }
      updateHud();
      const won = isBoardSolved();
      if (won) {
        state.score += Math.max(200, 900 - state.moves * 10);
        finishGame('won', { message: 'Semua warna berhasil dikelompokkan dengan rapi!' });
      } else if (state.moves > challenge.moveBudget) {
        finishGame('lost', { message: 'Batas tuangan level terlewati. Gunakan ruang kosong untuk menyusun ulang kelompok warna.' });
      }
      return true;
    }

    function render() {
      rack.innerHTML = '';
      tubes.forEach(function (tube, idx) {
        const el = document.createElement('div');
        const complete = challenge.world === 3
          ? idx < numColors && tube.length === CAP && tube.every(function (color) { return color === challenge.targetColors[idx]; })
          : isTubeDone(tube);
        el.className = 'cs-tube' + (selected === idx ? ' is-selected' : '') + (complete ? ' is-complete' : '') + (hintTubes.includes(idx) ? ' is-hint' : '');
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', 'Tabung ' + (idx + 1));
        tube.forEach(function (color) {
          const layer = document.createElement('div');
          layer.className = 'cs-layer';
          layer.style.backgroundColor = color;
          el.appendChild(layer);
        });
        el.addEventListener('click', function () {
          if (state.finished) { return; }
          if (selected === null) {
            if (tube.length) { selected = idx; }
          } else if (selected === idx) {
            selected = null;
          } else {
            if (!pour(selected, idx)) {
              sfx('error');
              rack.classList.remove('is-shake'); void rack.offsetWidth; rack.classList.add('is-shake');
              loseLife('Cairan hanya bisa dituang ke tabung kosong atau warna yang sama');
            }
            selected = null;
          }
          render();
        });
        rack.appendChild(el);
      });
    }

    addHintControl(function () {
      let move = null;
      for (let from = 0; from < tubes.length && !move; from++) {
        for (let to = 0; to < tubes.length && !move; to++) {
          if (canPour(from, to)) { move = [from, to]; }
        }
      }
      if (!move) { return false; }
      hintTubes = move;
      render();
      setStatus('Mulai dari tabung ' + (move[0] + 1) + ', lalu tuang ke tabung ' + (move[1] + 1) + '.');
      scheduleHintClear(function () { hintTubes = []; render(); }, 1800);
      return true;
    });

    render();
    setStatus('Dunia ' + challenge.worldName + ' · kelompokkan ' + numColors + ' warna dalam maksimal ' + challenge.moveBudget + ' tuangan. Ketuk sumber lalu tujuan.');
    return null;
  }

  /* =========================================================================
     10. SNAKE (Canvas crisp, Keyboard + Swipe + D-pad, Pause/Resume)
     ========================================================================= */
  function initSnake() {
    const cfg = batch5Config('snake', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Buah'; }
    state.maxLives = cfg.lives;
    state.lives = cfg.lives;
    updateHud();
    const N = cfg.size, baseSize = 320, dpr = Math.min(2, window.devicePixelRatio || 1);
    const ac = new AbortController(), sig = ac.signal;

    const stage = document.createElement('div');
    stage.className = 'rr-snk-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    const mission = document.createElement('div');
    mission.className = 'rr-b5-mission';
    const canvas = document.createElement('canvas');
    canvas.className = 'snk-canvas';
    canvas.width = baseSize * dpr;
    canvas.height = baseSize * dpr;
    canvas.style.width = '100%';
    canvas.style.maxWidth = '340px';
    canvas.style.aspectRatio = '1';
    const dpad = document.createElement('div');
    dpad.className = 'nm-dpad';
    dpad.innerHTML =
      '<span></span><button type="button" data-dir="up" aria-label="Atas"><i class="bi bi-arrow-up"></i></button><span></span>' +
      '<button type="button" data-dir="left" aria-label="Kiri"><i class="bi bi-arrow-left"></i></button>' +
      '<button type="button" data-dir="down" aria-label="Bawah"><i class="bi bi-arrow-down"></i></button>' +
      '<button type="button" data-dir="right" aria-label="Kanan"><i class="bi bi-arrow-right"></i></button>';
    stage.append(mission, canvas, dpad);
    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · target ' + cfg.targetFoods + ' buah' : cfg.rule),
      stage
    );

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    const cell = baseSize / N;
    let snake = cfg.startSnake.map((s) => ({ ...s }));
    const obstacles = cfg.obstacles.map((o) => ({ ...o }));
    let dir = { x: 1, y: 0 }, dirQueue = [], food = { x: 12, y: 8 }, isBonus = false, collected = 0, tickCount = 0;
    let rngState = cfg.seed + 911;
    const rand = () => { rngState = (rngState * 48271) % 2147483647; return rngState / 2147483647; };

    function hazardActive() {
      return cfg.movingHazard && (tickCount % 16 >= 8 && tickCount % 16 < 12);
    }
    function hazardWarning() {
      return cfg.movingHazard && (tickCount % 16 >= 5 && tickCount % 16 < 8);
    }
    function isHazardCell(x, y) {
      return hazardActive() && y === cfg.hazardRow && x >= 5 && x <= 10;
    }
    function updateMission() {
      const feature = cfg.wrapHorizontal ? (cfg.movingHazard ? ' · Portal + Gerbang' : ' · Portal tepi') : '';
      mission.innerHTML = '<span>Buah <strong>' + collected + '/' + cfg.targetFoods + '</strong>' + feature + '</span><span>Kecepatan: <strong>' + Math.round(1000 / cfg.speedMs) + ' tick/dtk</strong></span>';
    }
    function spawnFood() {
      for (let attempt = 0; attempt < 250; attempt++) {
        const c = { x: Math.floor(rand() * N), y: Math.floor(rand() * N) };
        if (!snake.some((s) => s.x === c.x && s.y === c.y) && !obstacles.some((o) => o.x === c.x && o.y === c.y) && !(cfg.movingHazard && c.y === cfg.hazardRow && c.x >= 5 && c.x <= 10)) {
          food = c;
          isBonus = collected > 0 && (collected + 1) % cfg.bonusEvery === 0;
          return;
        }
      }
      food = { x: 1, y: 1 }; isBonus = false;
    }
    function queueDir(name) {
      const vectors = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
      const v = vectors[name]; if (!v) return;
      const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
      if (v.x === -last.x && v.y === -last.y) return;
      if (v.x === last.x && v.y === last.y) return;
      if (dirQueue.length < 2) dirQueue.push(v);
    }

    function draw() {
      const bg = cfg.world === 1 ? '#223326' : (cfg.world === 2 ? '#1e3236' : '#252936');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, baseSize, baseSize);
      // Soft checkerboard + environmental world details (grass tufts / water ripples / night motes)
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        if ((r + c) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(c * cell, r * cell, cell, cell); }
        if ((r * 7 + c * 11) % 19 === 0) {
          ctx.fillStyle = cfg.world === 1 ? 'rgba(138,184,122,0.16)' : (cfg.world === 2 ? 'rgba(130,212,198,0.14)' : 'rgba(242,216,138,0.22)');
          ctx.beginPath(); ctx.arc(c * cell + cell * 0.5, r * cell + cell * 0.5, cfg.world === 3 ? 2 : 3.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      // World 2/3 horizontal wrap portal markings
      if (cfg.wrapHorizontal) {
        ctx.fillStyle = 'rgba(130, 212, 198, 0.35)';
        ctx.fillRect(0, 0, 3, baseSize);
        ctx.fillRect(baseSize - 3, 0, 3, baseSize);
      }
      // World 3 moving gate hazard with clear warning telegraph
      if (cfg.movingHazard && (hazardActive() || hazardWarning())) {
        ctx.fillStyle = hazardActive() ? 'rgba(224, 130, 92, 0.85)' : 'rgba(224, 178, 92, 0.35)';
        ctx.beginPath();
        ctx.roundRect(5 * cell + 2, cfg.hazardRow * cell + 3, 6 * cell - 4, cell - 6, 6);
        ctx.fill();
      }
      // Mossy stone obstacles with shadow
      obstacles.forEach((rock) => {
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath(); ctx.roundRect(rock.x * cell + 3, rock.y * cell + 4, cell - 4, cell - 4, 4); ctx.fill();
        ctx.fillStyle = '#9a8068';
        ctx.beginPath(); ctx.roundRect(rock.x * cell + 2, rock.y * cell + 2, cell - 4, cell - 4, 4); ctx.fill();
        ctx.fillStyle = '#73916e';
        ctx.beginPath(); ctx.arc(rock.x * cell + cell * 0.35, rock.y * cell + cell * 0.32, cell * 0.16, 0, Math.PI * 2); ctx.fill();
      });
      // Fruit with leaf and glossy highlight
      const fx = food.x * cell + cell / 2, fy = food.y * cell + cell / 2;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath(); ctx.ellipse(fx, fy + cell * 0.3, cell * 0.3, cell * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isBonus ? '#f2c94c' : '#e09a43';
      ctx.beginPath(); ctx.arc(fx, fy, cell * (isBonus ? 0.4 : 0.34), 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(fx - cell * 0.1, fy - cell * 0.12, cell * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7db073';
      ctx.beginPath(); ctx.ellipse(fx + cell * 0.08, fy - cell * 0.34, cell * 0.14, cell * 0.08, -0.5, 0, Math.PI * 2); ctx.fill();
      // Segmented snake with eyes on head
      snake.forEach((seg, i) => {
        ctx.fillStyle = i === 0 ? '#dcecd3' : (i % 2 ? '#8ca684' : '#73916b');
        ctx.beginPath();
        ctx.roundRect(seg.x * cell + 1.5, seg.y * cell + 1.5, cell - 3, cell - 3, i === 0 ? 6 : 5);
        ctx.fill();
        if (i === 0) {
          ctx.fillStyle = '#1f2e22';
          const ex = seg.x * cell + cell / 2 + dir.x * cell * 0.16;
          const ey = seg.y * cell + cell / 2 + dir.y * cell * 0.16;
          const px = -dir.y * cell * 0.15, py = dir.x * cell * 0.15;
          ctx.beginPath(); ctx.arc(ex + px, ey + py, 1.9, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(ex - px, ey - py, 1.9, 0, Math.PI * 2); ctx.fill();
        }
      });
    }

    function tick() {
      if (!state.running || state.paused || state.finished) return;
      tickCount++;
      if (dirQueue.length) dir = dirQueue.shift();
      let nx = snake[0].x + dir.x, ny = snake[0].y + dir.y;
      if (cfg.wrapHorizontal) {
        if (nx < 0) nx = N - 1;
        else if (nx >= N) nx = 0;
      }
      const head = { x: nx, y: ny };
      if (head.x < 0 || head.x >= N || head.y < 0 || head.y >= N ||
          snake.some((s) => s.x === head.x && s.y === head.y) ||
          obstacles.some((rock) => rock.x === head.x && rock.y === head.y) ||
          isHazardCell(head.x, head.y)) {
        sfx('error');
        if (!loseLife('Ular menabrak dinding, batu, atau tubuh sendiri')) { window.clearInterval(intervalId); return; }
        snake = cfg.startSnake.map((s) => ({ ...s })); dir = { x: 1, y: 0 }; dirQueue = [];
        spawnFood(); draw(); return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        const gained = (isBonus ? 50 : 20) + cfg.rank * 8 + cfg.world * 5;
        collected++; state.moves = collected;
        state.score += gained;
        art?.burst?.(stage, isBonus ? 'coin' : 'sparkle', 7);
        art?.floatText?.(stage, '+' + gained, isBonus ? 'gold' : 'good');
        sfx(isBonus ? 'coin' : 'score'); updateHud(); updateMission();
        if (collected >= cfg.targetFoods) {
          draw(); window.clearInterval(intervalId);
          finishGame('won', { message: 'Misi ' + cfg.worldName + ' selesai: ' + cfg.targetFoods + ' buah dikumpulkan!' });
          return;
        }
        spawnFood();
      } else {
        snake.pop();
      }
      draw();
    }

    const intervalId = window.setInterval(tick, cfg.speedMs);
    window.addEventListener('keydown', (e) => {
      if (isTypingTarget(e)) return;
      if (e.key === ' ' || e.key === 'p' || e.key === 'P') { e.preventDefault(); togglePause(); return; }
      if (state.paused || state.finished) return;
      const map = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' };
      if (map[e.key]) { e.preventDefault(); queueDir(map[e.key]); }
    }, { signal: sig });

    let sx = 0, sy = 0, swiping = false;
    canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiping = true; }, { signal: sig });
    canvas.addEventListener('pointerup', (e) => {
      if (!swiping) return; swiping = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      queueDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    }, { signal: sig });
    canvas.addEventListener('pointercancel', () => { swiping = false; }, { signal: sig });
    dpad.querySelectorAll('button[data-dir]').forEach((btn) => btn.addEventListener('click', () => queueDir(btn.dataset.dir), { signal: sig }));

    addHintControl(() => {
      const head = snake[0], dx = food.x - head.x, dy = food.y - head.y;
      const name = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 'right' : 'left') : (dy >= 0 ? 'down' : 'up');
      const btn = dpad.querySelector('[data-dir="' + name + '"]');
      btn?.classList.add('is-hint');
      setStatus('Buah ada di arah ' + ({ up: 'atas', down: 'bawah', left: 'kiri', right: 'kanan' }[name]) + '.');
      scheduleHintClear(() => btn?.classList.remove('is-hint'), 1800);
      return true;
    });

    updateMission(); spawnFood(); draw();
    setStatus(cfg.worldName + ': kumpulkan ' + cfg.targetFoods + ' buah' + (cfg.wrapHorizontal ? ' · sisi kiri/kanan terhubung portal.' : '.'));
    return () => { window.clearInterval(intervalId); ac.abort(); };
  }

  function initDetektifEmosi() {
    const cfg = batch5Config('detektif-emosi', state.level, state.difficulty);
    if (hudExtraLabel) { hudExtraLabel.textContent = 'Petunjuk'; }
    state.maxLives = cfg.lives;
    state.lives = cfg.lives;
    updateHud();
    const ac = new AbortController(), sig = ac.signal;
    const timers = new Set();
    let solved = false, stageTwo = false, opened = 0;

    const wrap = document.createElement('div');
    wrap.className = 'rr-detective rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
    wrap.innerHTML =
      '<div class="rr-detective-scene"><div class="rr-detective-fig">' + (art?.detectiveFigure ? art.detectiveFigure() : '') + '</div>' +
      '<div class="rr-detective-case"><div class="rr-detective-case-head"><span class="rr-detective-badge">' + cfg.worldName + ' · Bab ' + cfg.chapter + ' · ' + cfg.chapterLabel + '</span>' + (cfg.boss ? '<strong class="rr-play-world-boss">2 Tahap</strong>' : '') + '</div><div class="rr-detective-story-row"><span class="rr-detective-portrait">' + (art?.witnessPortrait ? art.witnessPortrait('thought') : '') + '</span><div><h3></h3><p></p></div></div></div></div>' +
      '<div class="rr-detective-clues"><strong><i class="bi bi-folder2-open me-1"></i>Berkas bukti kasus <small class="text-muted">(buka minimal ' + cfg.requiredClues + ')</small></strong><div></div></div>' +
      '<div class="rr-detective-question"><strong></strong><p></p><div class="rr-detective-options"></div></div>' +
      '<div class="rr-detective-feedback" aria-live="polite"></div>';
    wrap.querySelector('.rr-detective-case h3').textContent = cfg.title;
    wrap.querySelector('.rr-detective-case p').textContent = cfg.story;
    const detPortrait = wrap.querySelector('.rr-detective-portrait');
    const clueGrid = wrap.querySelector('.rr-detective-clues > div');
    const qHead = wrap.querySelector('.rr-detective-question strong');
    const qText = wrap.querySelector('.rr-detective-question p');
    const optGrid = wrap.querySelector('.rr-detective-options');
    const feedback = wrap.querySelector('.rr-detective-feedback');

    const clueButtons = cfg.clues.map((clueText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rr-detective-clue';
      btn.textContent = idx < cfg.preRevealedClues ? clueText : 'Buka petunjuk #' + (idx + 1);
      if (idx < cfg.preRevealedClues) { btn.classList.add('is-open'); opened++; }
      btn.addEventListener('click', () => {
        if (state.paused || state.finished || btn.classList.contains('is-open')) return;
        btn.classList.add('is-open'); btn.textContent = clueText;
        opened++; state.moves++; updateHud(); sfx('hint');
        setStatus('Petunjuk terbuka (' + opened + '/' + cfg.clues.length + '). Bandingkan fakta dengan asumsi.');
      }, { signal: sig });
      clueGrid.append(btn);
      return btn;
    });

    function renderQuestion(isBossTwo) {
      stageTwo = isBossTwo;
      qHead.textContent = isBossTwo ? 'Tahap 2 · Refleksi tindak lanjut' : 'Analisis kasus ' + cfg.level + '/60';
      qText.textContent = isBossTwo ? cfg.bossStage2.question : cfg.question;
      optGrid.replaceChildren();
      const opts = isBossTwo ? cfg.bossStage2.options : cfg.options;
      const correct = isBossTwo ? cfg.bossStage2.correctIndex : cfg.correctIndex;
      opts.forEach((optText, idx) => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = optText;
        b.addEventListener('click', () => {
          if (solved || state.paused || state.finished) return;
          if (!isBossTwo && opened < cfg.requiredClues) {
            setStatus('Buka minimal ' + cfg.requiredClues + ' petunjuk terlebih dahulu agar kesimpulan berdasar bukti.');
            sfx('hint'); return;
          }
          state.moves++;
          if (idx === correct) {
            b.classList.add('is-correct');
            optGrid.querySelectorAll('button').forEach((x) => { x.disabled = true; });
            if (!isBossTwo && cfg.bossStage2) {
              feedback.innerHTML = '<strong>Refleksi tahap 1:</strong> ' + cfg.reflection + ' <span>Lanjutkan ke tahap refleksi kedua.</span>';
              state.score += 90 + opened * 20; updateHud(); sfx('score');
              const tid = window.setTimeout(() => { timers.delete(tid); if (state.running && !state.finished) renderQuestion(true); }, 700);
              timers.add(tid);
              return;
            }
            solved = true;
            if (detPortrait && art?.witnessPortrait) detPortrait.innerHTML = art.witnessPortrait('calm');
            art?.burst?.(wrap, 'sparkle', 9);
            const note = isBossTwo ? cfg.bossStage2.note : cfg.reflection;
            feedback.innerHTML = '<strong><i class="bi bi-patch-check-fill me-1"></i>Refleksi:</strong> ' + note + ' <span>Permainan ini untuk belajar dan berefleksi, bukan diagnosis psikologis.</span>';
            state.score += 150 + opened * 25 + (cfg.boss ? 80 : 0);
            updateHud(); sfx('win');
            const tid = window.setTimeout(() => { timers.delete(tid); if (state.running && !state.finished) finishGame('won', { message: 'Kasus “' + cfg.title + '” selesai dianalisis.' }); }, 800);
            timers.add(tid);
          } else {
            b.classList.add('is-wrong');
            if (detPortrait && art?.witnessPortrait) detPortrait.innerHTML = art.witnessPortrait('worry');
            feedback.textContent = 'Coba periksa kembali petunjuk. Pisahkan fakta yang diketahui dari dugaan.';
            state.score = Math.max(0, state.score - 10); updateHud(); sfx('error');
            loseLife('Pilihan itu belum selaras dengan petunjuk kasus');
          }
        }, { signal: sig });
        optGrid.append(b);
      });
    }

    boardEl.replaceChildren(
      createLevelWorldBanner(state.level, cfg.boss ? 'Boss · 2 tahap refleksi' : cfg.rule),
      wrap
    );
    addHintControl(() => {
      const unopened = clueButtons.find((btn) => !btn.classList.contains('is-open'));
      if (unopened) { unopened.click(); return true; }
      setStatus('Semua petunjuk terbuka. Pilih respons yang menyebut fakta tanpa menghakimi.');
      return true;
    });

    renderQuestion(false); updateHud();
    setStatus(cfg.worldName + ': buka petunjuk lalu pilih respons yang jernih.');
    return () => { ac.abort(); timers.forEach((id) => window.clearTimeout(id)); timers.clear(); };
  }
  function initStoryChoices() {
    const challenge = buildStoryChoiceLevel(state.level, state.difficulty);
    const controller = new AbortController(), previousPauseHandler = state.pauseHandler;
    let decision = 0, care = 0, awaitingNext = false;
    const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: controller.signal });
    const button = (label, action, className = 'btn btn-light rr-story-choice') => {
      const element = document.createElement('button');
      element.type = 'button'; element.className = className; element.textContent = label;
      listen(element, 'click', action); return element;
    };
    const worldNames = ['Ruang Mendengar', 'Ruang Batas', 'Ruang Menata Ulang'];
    const dialog = document.createElement('article'); dialog.className = 'rr-story-card rr-story-world-' + challenge.world + (challenge.boss ? ' is-boss' : '');
    const portrait = document.createElement('div'); portrait.className = 'rr-story-portrait';
    const syncPortrait = () => { if (art?.witnessPortrait) portrait.innerHTML = art.witnessPortrait(care >= 2 ? 'calm' : (care >= 0 ? 'thought' : 'worry')); }; syncPortrait();
    const header = document.createElement('small'); header.className = 'rr-story-chapter';
    const title = document.createElement('h3'); title.className = 'rr-story-title'; title.textContent = challenge.title;
    const text = document.createElement('p'); text.className = 'rr-story-dialogue';
    const question = document.createElement('p'); question.className = 'rr-story-question';
    const choices = document.createElement('div'); choices.className = 'rr-story-choices';
    dialog.append(portrait, header, title, text, question, choices);
    boardEl.replaceChildren(createLevelWorldBanner(state.level, challenge.boss ? 'Konvergensi puncak · pertimbangkan perasaan, batas, dan langkah berikutnya.' : 'Pilihan membentuk respons dan konsekuensi; jeda tetap tersedia.'), dialog);
    prompt.textContent = 'STORY CHOICES · ' + challenge.worldName + '. Cerita reflektif, tanpa diagnosis dan tanpa satu respons yang selalu benar.';
    const prompts = [
      'Bagaimana membuka percakapan dengan memperhatikan konteks?',
      'Setelah mendapat respons, langkah apa yang menjaga kebutuhan kedua pihak?',
      'Apa kesepakatan kecil yang bisa dicoba lebih dulu?',
      'Bagaimana mengecek dampak pilihan tanpa menekan siapa pun?',
      'Apa rencana cadangan jika keadaan berubah?',
      'Tantangan puncak: bagaimana menyatukan perasaan, batas, dan langkah praktis?',
    ];
    const responseSets = [
      [['Tanyakan apakah ia ingin didengar atau mencari pilihan bersama.', 2], ['Ceritakan kebutuhanmu lalu sepakati waktu bicara.', 1], ['Tebak maksudnya dan tutup obrolan tanpa mengecek.', -1]],
      [['Rangkum yang kamu dengar dan tanyakan apakah pemahamanmu tepat.', 2], ['Usulkan satu langkah yang dapat ditinjau bersama.', 1], ['Putuskan sendiri agar percakapan cepat selesai.', -1]],
      [['Berikan dua pilihan ringan dan biarkan ia menentukan kesiapan.', 2], ['Nyatakan batasmu sambil mendengar batasnya.', 1], ['Menjauh tanpa menjelaskan kapan bisa membahasnya lagi.', -1]],
      [['Tentukan waktu untuk mengecek apakah kesepakatan masih cocok.', 2], ['Tulis pembagian langkah agar tanggung jawab terlihat.', 1], ['Anggap satu percakapan cukup menyelesaikan semuanya.', -1]],
      [['Sepakati siapa yang dapat dihubungi jika rencana berubah.', 2], ['Simpan pilihan cadangan yang realistis untuk dicoba.', 1], ['Hindari membahas risiko agar suasana tetap nyaman.', -1]],
      [['Akui perasaan, sebut batas aman, lalu pilih langkah bersama.', 2], ['Pilih langkah sementara dan waktu untuk mengevaluasinya.', 1], ['Meminta satu pihak mengalah seluruhnya agar konflik berhenti.', -1]],
    ];
    const render = () => {
      choices.replaceChildren();
      syncPortrait();
      header.textContent = worldNames[challenge.world - 1] + ' · keputusan ' + Math.min(decision + 1, challenge.decisions) + '/' + challenge.decisions + (challenge.boss ? ' · KONVERGENSI PUNCAK' : '');
      if (awaitingNext) {
        const branch = care >= 3 ? 'Kalian merawat komunikasi sambil menjaga ruang pribadi.' : care >= 0 ? 'Kalian mencoba kesepakatan kecil dan membiarkan hasilnya dievaluasi.' : 'Kalian mengambil jeda dan dapat membuka percakapan lagi ketika siap.';
        text.textContent = decision === challenge.decisions ? 'Cerita “' + challenge.title + '” sampai pada titik pilihan. ' + branch : (care >= 2 ? 'Tokoh merasa didengar dan menyebut kebutuhannya.' : care >= 0 ? 'Kalian mulai menyebut kebutuhan masing-masing.' : 'Percakapan berhenti sejenak; ada hal yang belum sempat ditanyakan.');
        question.textContent = decision === challenge.decisions ? 'Apa pun hasilnya, refleksi dapat dimulai lagi dari langkah kecil.' : 'Jeda ini memberi ruang sebelum keputusan berikutnya.';
        choices.append(button(decision === challenge.decisions ? 'Tutup cerita' : 'Lanjutkan cerita', () => {
          if (decision === challenge.decisions) { finishGame('won', { message: 'Bab “' + challenge.title + '” selesai setelah ' + decision + ' keputusan dipertimbangkan.', stats: [{ label: 'Dunia', value: challenge.worldName }, { label: 'Keputusan', value: String(decision) }, { label: 'Refleksi', value: branch }] }); return; }
          awaitingNext = false; render();
        }, 'btn btn-primary'));
        return;
      }
      if (decision === 0) text.textContent = challenge.opening;
      question.textContent = prompts[Math.min(decision, prompts.length - 1)];
      responseSets[Math.min(decision, responseSets.length - 1)].forEach(([label, impact]) => {
        choices.append(button(label, () => {
          if (state.paused || state.finished || awaitingNext) return;
          care += impact; decision++; state.moves++; state.score += 28; updateHud(); awaitingNext = true;
          setStatus('Pilihanmu mengubah respons tokoh. Baca konsekuensinya sebelum melanjutkan.'); sfx('click'); render();
        }));
      });
    };
    state.pauseHandler = paused => { dialog.classList.toggle('is-paused', paused); };
    render();
    return () => { controller.abort(); state.pauseHandler = previousPauseHandler; };
  }

  function buildRuangRasaCampaignLevel(slug, level, difficulty) {
    level = Math.max(1, Math.min(60, Math.floor(Number(level) || 1)));
    const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[difficulty] ?? 1;
    const world = Math.ceil(level / 20), worldLevel = ((level - 1) % 20) + 1, boss = worldLevel === 20;
    const worlds = {
      'tile-tactician': ['Ruang Susun', 'Arsip Berputar', 'Menara Pola'],
      'signal-sleuth': ['Menara Radio', 'Lembah Gema', 'Frontier Aurora'],
      'logic-lock': ['Ruang Mekanik', 'Galeri Kombinasi', 'Brankas Krona'],
      'treasure-map': ['Pantai Peta', 'Rimba Kompas', 'Kepulauan Senja'],
      'wildlife-rescue': ['Taman Kota', 'Koridor Hutan', 'Muara Lestari'],
    };
    const base = { slug, level, world, worldLevel, boss, difficulty, rank, worldName: worlds[slug]?.[world - 1] || 'Dunia ' + world };
    if (slug === 'tile-tactician') {
      const targets = [[1,2,3,4,5,6,7,8,0],[1,2,3,8,0,4,7,6,5],[0,1,2,7,8,3,6,5,4]];
      const target = targets[world - 1].slice(), scramble = Math.min(70, 10 + worldLevel + world * 3 + rank * 4 + (boss ? 5 : 0));
      let seed = level * 9301 + difficulty.length * 977 + 49297; const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const neighbors = i => [i % 3 ? i - 1 : -1, i % 3 < 2 ? i + 1 : -1, i >= 3 ? i - 3 : -1, i < 6 ? i + 3 : -1].filter(n => n >= 0);
      const initial = target.slice(), reversePath = []; let empty = target.indexOf(0), previous = -1;
      for (let n = 0; n < scramble; n++) { const options = neighbors(empty).filter(i => i !== previous), pick = options[Math.floor(random() * options.length)]; reversePath.push(empty); [initial[empty], initial[pick]] = [initial[pick], initial[empty]]; previous = empty; empty = pick; }
      return { ...base, target, initial, solution: reversePath.reverse(), scramble, moveBudget: scramble + 10 - rank * 2, rule: ['susun angka berurutan','bentuk spiral pada arsip','pola menara dengan ruang kosong di puncak'][world - 1] };
    }
    if (slug === 'signal-sleuth') {
      const signalCount = 6 + (world - 1) + Math.floor(rank / 2) + (boss ? 2 : 0);
      // Difficulty changes how many live readings are available, not only the
      // score: Ahli requires narrowing the channel set from two scans.
      const scanBudget = Math.min(world === 1 ? 4 : 5, [5, 4, 3, 2][rank] + (world === 2 ? 1 : 0));
      const target = (level * 7 + rank * 3 + 2) % signalCount;
      const frequency = 2 + ((level + world + rank) % 5), direction = ['N','E','S','W'][(level + world * 2) % 4];
      const minStrength = 44 + ((level * 3 + rank * 7) % 29), phase = (level * 5 + world + rank) % 6;
      return { ...base, signalCount, scanBudget, target, frequency, direction, minStrength, phase, rule: ['cocokkan spektrum, arah, kekuatan, dan kestabilan', 'bedakan sinyal gema melalui fase transmisi', 'saring kanal berinterferensi dengan bukti lengkap'][world - 1] };
    }
    if (slug === 'logic-lock') {
      const digits = boss ? 4 : world === 3 ? 4 : 3;
      const cursor = (level * 271 + rank * 997 + 503) % 10000;let code = '';
      for (let offset = 0; code.length < digits && offset < 10; offset++) { const digit = String((cursor + offset * 7) % 10); if (!code.includes(digit)) code += digit; }
      return { ...base, digits, code, attempts: Math.max(3, [9, 7, 5, 4][rank] - (boss ? 1 : 0) - (world === 3 ? 1 : 0)), rule: ['roda klasik memberi petunjuk digit dan posisi', 'kombinasi tidak mengulang digit', 'brankas empat roda dengan toleransi sempit'][world - 1] };
    }
    if (slug === 'treasure-map') {
      const size = 5 + (world - 1), total = size * size;
      const treasure = (level * 11 + rank * 7 + 19) % total;
      const clueOne = (treasure + 1 + (level % (size - 1))) % total;
      let clueTwo = (treasure + size + 1 + (rank % 2)) % total;
      while (clueTwo === treasure || clueTwo === clueOne) clueTwo = (clueTwo + 1) % total;
      let clueThree = (treasure + size * 2 + 1) % total;
      while ([treasure, clueOne, clueTwo].includes(clueThree)) clueThree = (clueThree + 1) % total;
      return { ...base, size, treasure, clueCells: world === 1 && !boss ? [clueOne, clueTwo] : [clueOne, clueTwo, clueThree], limit: Math.max(7, size * size - [7, 9, 11, 13][rank] - (boss ? 2 : 0)), rule: ['fragmen menunjukkan baris dan kolom', 'peta berlapis menambah fragmen sektor', 'boss tiga fragmen wajib dibuka sebelum koordinat diverifikasi'][world - 1] };
    }
    if (slug === 'wildlife-rescue') {
      const animals = ['Burung kecil','Kura-kura','Landak','Burung air','Kucing hutan','Kukang','Rusa muda','Kelelawar','Bangau','Berang-berang','Trenggiling','Elang muda','Musang','Biawak','Lutung'];
      const places = ['Tepi taman','Jalur pejalan kaki','Halaman permukiman','Tepi kolam','Kebun warga','Koridor pepohonan','Bantaran sungai','Bangunan kosong','Muara bakau','Area semak','Kebun sekolah','Hutan pinggir kota'];
      const stress = 2 + ((level * 3 + rank + world) % 4) + Math.floor(rank / 2), quiet = 1 + ((level + world + rank) % (world + 1)) + (boss ? 1 : 0);
      const observe = world > 1 || boss, restore = world === 3 || (world === 2 && boss), bossActions = boss ? 2 : 0;
      return { ...base, animal: animals[(level * 7 + world * 3) % animals.length], place: places[(level * 5 + rank + world) % places.length], stress, quiet, observe, restore, budget: quiet + 7 - rank + bossActions + (observe ? 1 : 0) + (restore ? 1 : 0), rule: ['hubungi penolong, amankan area, redakan gangguan', 'amati dari jarak aman sebelum menata evakuasi', 'pulihkan jalur habitat sebelum melepas satwa'][world - 1] };
    }
    return base;
  }

  function initExpansionGame() {
    const mechanics = {
      'pattern-pulse':'sequence','cipher-cove':'code','word-forge':'word','memory-trail':'trail','maze-garden':'maze',
      'star-route':'route','light-weaver':'lights','quick-catch':'catch','echo-rhythm':'rhythm','story-choices':'story',
      'balance-bridge':'balance','number-riddle':'number','tile-tactician':'tactics','signal-sleuth':'signal',
      'breath-orbit':'orbit','treasure-map':'treasure','logic-lock':'lock','wildlife-rescue':'rescue','market-maker':'market'
    };
    const mechanic = mechanics[slug], cleanup = [], timeouts = new Set(), previousPauseHandler = state.pauseHandler;
    // Re-rendered game boards create and discard many short-lived buttons. Keep
    // their handlers owned by one session signal instead of retaining a cleanup
    // closure for every discarded DOM node until the level ends.
    const listenerController = new AbortController();
    cleanup.push(() => listenerController.abort());
    const listen = (node, type, fn) => node.addEventListener(type, fn, { signal: listenerController.signal });
    const later = (fn, delay) => { let id;id=window.setTimeout(()=>{timeouts.delete(id);if(state.paused){later(fn,160);return;}if(state.running&&!state.finished)fn();},delay);timeouts.add(id);return id; };
    const makeButton = (label, fn) => { const b=document.createElement('button');b.type='button';b.className='btn btn-light border m-1 px-3 py-2';b.textContent=label;listen(b,'click',fn);return b; };
    const buttonText = makeButton;
    const box=document.createElement('div');box.className='d-flex flex-wrap justify-content-center align-items-center gap-2 p-3';
    const prompt=document.createElement('p');prompt.className='text-center w-100 text-muted';
    const heading=document.createElement('h2');heading.className='rr-h h4 text-center w-100';heading.textContent=root.dataset.gameTitle+' · Tantangan '+state.level;
    boardEl.replaceChildren(heading,prompt,box);
    const win=(message,bonus,stats)=>{state.score+=bonus||Math.max(150,500-state.moves*15);updateHud();timeouts.forEach(id=>window.clearTimeout(id));timeouts.clear();cleanup.splice(0).forEach(fn=>fn());finishGame('won',{message,stats});};
    const miss=(message)=>{state.moves++;state.score=Math.max(0,state.score-12);updateHud();setStatus(message||'Belum tepat. Coba strategi lain.');sfx('hint');};
    const question=(text,choices,correct,message)=>{prompt.textContent=text;let done=false;choices.forEach((choice,index)=>box.append(makeButton(String(choice),function(){if(done)return;if(index===correct){done=true;state.moves++;updateHud();win(message);}else miss('Belum cocok dengan petunjuk. Coba lagi.');})));};

    if(mechanic==='sequence'){
      const cfg = batch5Config('pattern-pulse', state.level, state.difficulty);
      state.maxLives = cfg.lives; state.lives = cfg.lives; updateHud();
      const stage = document.createElement('div');
      stage.className = 'rr-pp-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const badge = document.createElement('div'); badge.className = 'rr-b5-mission';
      badge.innerHTML = '<span>' + (cfg.reverse ? 'Arah: <strong>TERBALIK</strong>' : 'Arah: <strong>MAJU</strong>') + '</span><span>Panjang: <strong>' + cfg.pattern.length + '</strong>' + (cfg.distractorCount ? ' · Abaikan kilat merah!' : '') + '</span>';
      const display = document.createElement('strong'); display.className = 'rr-sequence-display'; display.setAttribute('aria-live', 'polite'); display.textContent = '·';
      const padGrid = document.createElement('div'); padGrid.className = 'rr-pp-pads';
      const ctrlRow = document.createElement('div'); ctrlRow.className = 'd-flex justify-content-center gap-2 w-100';
      let pos = 0, input = [], accept = false, replays = cfg.replays;
      const playTone = (idx) => {
        const audioCtx = window.RRGameAudio;
        audioCtx?.sfx?.(idx % 2 === 0 ? 'click' : 'move');
      };
      const padButtons = cfg.symbols.map((sym, idx) => {
        const b = makeButton(sym, () => {
          if (!accept || state.paused || state.finished) return;
          b.classList.add('is-hit'); later(() => b.classList.remove('is-hit'), 160);
          playTone(idx);
          state.moves++;
          if (idx !== cfg.expected[input.length]) {
            input = []; updateHud();
            if (!loseLife('Urutan lentera belum cocok')) { accept = false; return; }
            setStatus('Urutan meleset. Tekan Lihat ulang atau ulangi dari awal.');
            return;
          }
          input.push(idx); updateHud();
          setStatus('Langkah ' + input.length + '/' + cfg.expected.length + ' tepat.');
          if (input.length === cfg.expected.length) {
            accept = false;
            win('Pola ' + cfg.worldName + (cfg.reverse ? ' (terbalik)' : '') + ' berhasil diingat!', cfg.pattern.length * 45 + (cfg.boss ? 80 : 0));
          }
        });
        b.className = 'rr-pp-pad'; b.dataset.sym = String(idx);
        padGrid.append(b);
        return b;
      });
      const replayBtn = makeButton('Lihat ulang (' + replays + ')', () => {
        if (state.paused || state.finished || replays <= 0) return;
        replays--; replayBtn.textContent = 'Lihat ulang (' + replays + ')';
        replayBtn.disabled = replays <= 0;
        accept = false; pos = 0; input = []; display.classList.remove('is-text'); show();
      });
      replayBtn.disabled = replays <= 0;
      ctrlRow.append(replayBtn);
      stage.append(badge, display, padGrid, ctrlRow);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Boss · panjang ' + cfg.pattern.length : cfg.rule), stage);
      prompt.textContent = 'PATTERN PULSE · ' + cfg.worldName + '. ' + (cfg.reverse ? 'Ulangi urutan simbol dari BELAKANG ke depan.' : 'Amati lalu ulangi urutan simbol.');
      const show = () => {
        if (!state.running || state.paused || state.finished) return;
        padButtons.forEach((b) => { b.disabled = true; });
        if (pos < cfg.displaySequence.length) {
          const item = cfg.displaySequence[pos++];
          display.classList.remove('is-text');
          display.textContent = cfg.symbols[item.symIdx];
          display.classList.toggle('is-distractor', item.isDistractor);
          if (!item.isDistractor) playTone(item.symIdx);
          later(() => {
            display.textContent = '·'; display.classList.remove('is-distractor');
            later(show, cfg.gapMs);
          }, cfg.showMs);
        } else {
          accept = true;
          padButtons.forEach((b) => { b.disabled = false; });
          display.classList.add('is-text');
          display.textContent = cfg.reverse ? 'BALIK!' : 'GILIRANMU';
        }
      };
      addHintControl(() => {
        const nextSym = cfg.expected[input.length];
        if (nextSym === undefined) return false;
        setStatus('Petunjuk: simbol berikutnya adalah ' + cfg.symbols[nextSym] + '.');
        padButtons[nextSym]?.classList.add('is-hint');
        scheduleHintClear(() => padButtons[nextSym]?.classList.remove('is-hint'), 1200);
        return true;
      });
      later(show, 420);
    } else if(mechanic==='trail'){
      const cfg = batch5Config('memory-trail', state.level, state.difficulty);
      state.maxLives = cfg.lives; state.lives = cfg.lives; updateHud();
      const rocks = new Set(cfg.rocks), cells = [];
      let input = [], accepting = false;
      const stage = document.createElement('div');
      stage.className = 'rr-mt-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const badge = document.createElement('div'); badge.className = 'rr-b5-mission';
      badge.innerHTML = '<span>' + (cfg.reverse ? 'Arah: <strong>MUNDUR</strong>' : 'Arah: <strong>MAJU</strong>') + '</span><span>Panjang: <strong>' + cfg.length + ' petak</strong>' + (cfg.decoys.length ? ' · Abaikan kilat pengalih' : '') + '</span>';
      const grid = document.createElement('div');
      grid.className = 'rr-trail-grid';
      grid.style.gridTemplateColumns = 'repeat(' + cfg.size + ', minmax(0, 1fr))';
      stage.append(badge, grid);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Boss · ' + cfg.length + ' petak' : cfg.rule), stage);
      prompt.textContent = 'MEMORY TRAIL · ' + cfg.worldName + '. ' + (cfg.reverse ? 'Setelah selesai, telusuri dari titik TERAKHIR ke awal.' : 'Amati jalur menyala lalu telusuri dari titik awal.');
      for (let i = 0; i < cfg.size * cfg.size; i++) {
        const b = makeButton(rocks.has(i) ? '◆' : '·', () => {
          if (!accepting || rocks.has(i) || state.paused || state.finished) return;
          state.moves++;
          if (i !== cfg.expected[input.length]) {
            input = [];
            cells.forEach((c, idx) => { if (!rocks.has(idx)) { c.disabled = false; c.textContent = '·'; c.classList.remove('is-recalled'); } });
            updateHud();
            if (!loseLife('Urutan jalur terputus')) { accepting = false; return; }
            setStatus('Keliru! Mulai ulang dari langkah pertama.');
            return;
          }
          input.push(i); b.disabled = true; b.textContent = String(input.length); b.classList.add('is-recalled');
          sfx('move'); updateHud();
          if (input.length === cfg.expected.length) {
            accepting = false;
            win('Seluruh ' + cfg.length + ' petak ' + cfg.worldName + ' berhasil ditelusuri!', cfg.length * 40 + (cfg.boss ? 80 : 0));
          }
        });
        b.className = 'rr-trail-cell' + (rocks.has(i) ? ' is-rock' : '');
        b.disabled = true;
        cells.push(b); grid.append(b);
      }
      const playPreview = () => {
        accepting = false; input = [];
        cells.forEach((c, idx) => { c.disabled = true; if (!rocks.has(idx)) { c.textContent = '·'; c.classList.remove('is-recalled', 'is-preview', 'is-decoy'); } });
        cfg.path.forEach((idx, n) => {
          later(() => {
            cells[idx].textContent = String(n + 1);
            cells[idx].classList.add('is-preview');
            sfx('click');
            later(() => { cells[idx].textContent = '·'; cells[idx].classList.remove('is-preview'); }, Math.round(cfg.stepMs * 0.78));
          }, 360 + n * cfg.stepMs);
        });
        cfg.decoys.forEach((dIdx, n) => {
          later(() => {
            cells[dIdx].textContent = '×'; cells[dIdx].classList.add('is-decoy');
            later(() => { cells[dIdx].textContent = '·'; cells[dIdx].classList.remove('is-decoy'); }, 320);
          }, 600 + n * cfg.stepMs * 2);
        });
        later(() => {
          accepting = true;
          cells.forEach((c, idx) => { if (!rocks.has(idx)) c.disabled = false; });
          setStatus(cfg.reverse ? 'Giliranmu! Telusuri dari petak TERAKHIR ke awal.' : 'Giliranmu! Telusuri dari petak pertama.');
        }, 420 + cfg.path.length * cfg.stepMs);
      };
      addHintControl(() => {
        const nextIdx = cfg.expected[input.length];
        if (nextIdx === undefined) return false;
        cells[nextIdx].classList.add('is-preview');
        setStatus('Petunjuk: petak berikutnya berada di baris ' + (Math.floor(nextIdx / cfg.size) + 1) + ', kolom ' + ((nextIdx % cfg.size) + 1) + '.');
        scheduleHintClear(() => cells[nextIdx].classList.remove('is-preview'), 1200);
        return true;
      });
      playPreview();
    } else if(mechanic==='rhythm'){
      const challenge=buildEchoRhythmLevel(state.level,state.difficulty),grade= document.createElement('strong');let mode='ready',playIndex=0,eventIndex=0,hits=0,misses=0,combo=0,bestCombo=0,epoch=0,echoStart=0,pauseAt=0,finished=false,startedOnce=false,replayRemaining=challenge.replays;
      const stage=document.createElement('div');stage.className='rr-rhythm-stage rr-rhythm-world-'+challenge.world;const ring=document.createElement('div');ring.className='rr-rhythm-ring';ring.innerHTML='<span></span>';grade.className='rr-rhythm-grade';const counter=document.createElement('small');counter.className='rr-rhythm-counter';const patternLabel=document.createElement('strong');patternLabel.className='rr-rhythm-pattern-label';patternLabel.textContent=challenge.worldName+' · '+challenge.rule;stage.append(patternLabel,ring,grade,counter);box.append(createLevelWorldBanner(state.level,challenge.boss?'Ulangi pola puncak dengan jeda, aksen, dan ketukan sela.':'Dengarkan pola sekali, lalu ulangi pada denyut yang sama.'),stage);
      prompt.textContent='ECHO RHYTHM · Dengarkan '+challenge.eventUnits.length+' ketukan pada pola '+challenge.rule+'. Setelah contoh selesai, ulangi jaraknya. '+(challenge.boss?'Tantangan puncak menggabungkan jeda dan aksen tak terduga.':'');
      const replayButton=makeButton('Dengarkan pola',()=>startPlayback());let inputButton;
      const noteAt=index=>challenge.eventUnits[index]*challenge.unitMs;
      const finishEcho=()=>{if(finished)return;finished=true;mode='done';clearInterval(timer);if(misses<=challenge.allowedMisses)win('Pola '+challenge.worldName+' berhasil diulang · '+hits+'/'+challenge.eventUnits.length+' ketukan tepat · combo terbaik '+bestCombo+'.',Math.max(160,150+hits*42-bestCombo));else finishGame('lost',{message:'Pola selesai dengan '+hits+' ketukan tepat dan '+misses+' miss. Dengarkan jeda sebelum mencoba lagi.'});};
      const countMiss=()=>{misses++;combo=0;state.moves++;state.score=Math.max(0,state.score-10);grade.textContent='MISS';grade.dataset.grade='miss';sfx('hint');updateHud();if(misses>challenge.allowedMisses){finishEcho();}};
      const timer=setInterval(()=>{
        if(!state.running||state.paused||state.finished||mode==='ready'||mode==='done')return;
        const now=performance.now();
        if(mode==='listen'){
          const elapsed=now-epoch;
          while(playIndex<challenge.eventUnits.length&&elapsed>=noteAt(playIndex)){ring.classList.remove('is-pulse');void ring.offsetWidth;ring.classList.add('is-pulse');grade.textContent=playIndex%3===0?'AKSEN':'DENGAR';sfx(playIndex%3===0?'rhythmAccent':'rhythmBeat');playIndex++;}
          if(playIndex>=challenge.eventUnits.length&&elapsed>=challenge.durationMs){mode='echo';echoStart=now+550;grade.textContent='Giliranmu';grade.dataset.grade='good';counter.textContent='Pola selesai · ketuk sendiri mengikuti jaraknya!';replayButton.disabled=replayRemaining<=0;replayButton.textContent=replayRemaining>0?'Dengarkan ulang · '+replayRemaining+' tersisa':'Contoh selesai';inputButton.disabled=false;}
        } else if(mode==='echo'){
          const elapsed=now-echoStart,until=eventIndex<challenge.eventUnits.length?noteAt(eventIndex):challenge.durationMs;
          ring.classList.toggle('is-pulse',eventIndex<challenge.eventUnits.length&&Math.abs(elapsed-until)<90);
          ring.style.setProperty('--pulse',String(.72+Math.max(0,1-Math.abs(elapsed-until)/challenge.unitMs)*.42));
          while(eventIndex<challenge.eventUnits.length&&elapsed>noteAt(eventIndex)+challenge.timingWindow){countMiss();eventIndex++;if(finished)return;}
          counter.textContent='Ketukan '+Math.min(eventIndex+1,challenge.eventUnits.length)+'/'+challenge.eventUnits.length+' · tepat '+hits+' · miss '+misses+'/'+challenge.allowedMisses+' · toleransi ±'+challenge.timingWindow+' ms';
          if(eventIndex>=challenge.eventUnits.length&&elapsed>challenge.durationMs)finishEcho();
        }
      },20);
      const startPlayback=()=>{if(state.paused||state.finished||mode==='listen'||mode==='done')return;if(startedOnce){if(replayRemaining<=0)return;replayRemaining--;}startedOnce=true;audio?.setMusicDuck?.(true);mode='listen';playIndex=0;eventIndex=0;hits=0;misses=0;combo=0;finished=false;epoch=performance.now();replayButton.disabled=true;inputButton.disabled=true;grade.textContent='DENGARKAN';counter.textContent='Musik diredam · '+challenge.eventUnits.length+' ketukan contoh';setStatus('Dengarkan jarak antar ketukan dengan jelas; tombol ketuk terbuka setelah contoh selesai.');};
      inputButton=makeButton('Ketuk pola',()=>{if(mode!=='echo'||state.paused||finished||eventIndex>=challenge.eventUnits.length)return;const now=performance.now(),elapsed=now-echoStart,target=noteAt(eventIndex),offset=Math.abs(elapsed-target);if(elapsed<target-challenge.timingWindow){grade.textContent='TERLALU AWAL';grade.dataset.grade='early';setStatus('Tunggu sampai ketukan pola mendekat.');return;}if(offset>challenge.timingWindow){countMiss();if(finished)return;eventIndex++;return;}eventIndex++;hits++;combo++;bestCombo=Math.max(bestCombo,combo);state.moves++;state.score+=offset<challenge.timingWindow*.4?100+combo*5:65+combo*3;grade.textContent=offset<challenge.timingWindow*.4?'PERFECT':'GREAT';grade.dataset.grade='good';sfx('rhythmTap');art?.burst?.(stage,'sparkle',5);updateHud();counter.textContent='Ketukan '+eventIndex+'/'+challenge.eventUnits.length+' · tepat '+hits+' · miss '+misses;setStatus('Ketukan masuk pada jarak yang tepat.');});
      replayButton.disabled=false;inputButton.disabled=true;box.append(replayButton,inputButton);
      state.pauseHandler=paused=>{if(paused){pauseAt=performance.now();audio?.setMusicDuck?.(true);}else if(pauseAt){if(mode==='listen')epoch+=performance.now()-pauseAt;if(mode==='echo')echoStart+=performance.now()-pauseAt;pauseAt=0;}};
      cleanup.push(()=>{clearInterval(timer);finished=true;audio?.setMusicDuck?.(false);});grade.textContent='Siap mendengarkan';counter.textContent='Pilih “Dengarkan pola” · musik diredam otomatis saat pola diputar';
    } else if(mechanic==='word'){
      const entries = [
        ['JEDA', 'Berhenti sejenak sebelum melanjutkan.'],
        ['RASA', 'Sinyal dari pengalaman dan tubuh.'],
        ['PEDULI', 'Memberi perhatian dengan hormat.'],
        ['TENANG', 'Keadaan nyaman tanpa terburu-buru.'],
        ['TUMBUH', 'Berkembang sedikit demi sedikit.'],
        ['HARAPAN', 'Keyakinan bahwa langkah baik masih mungkin.'],
        ['BERANI', 'Mencoba meski belum merasa yakin.'],
        ['SABAR', 'Memberi waktu pada proses.'],
        ['SYUKUR', 'Mengenali hal yang bermakna.'],
        ['DAMAI', 'Rasa tenteram dalam keadaan kini.'],
        ['KAWAN', 'Orang yang menjalin hubungan baik dan saling mendukung.'],
        ['CERMAT', 'Teliti memperhatikan detail sebelum bertindak.'],
        ['PELUANG', 'Keadaan yang memberi kemungkinan untuk mencoba.'],
        ['EMPATI', 'Usaha memahami perasaan dan sudut pandang orang lain.'],
        ['NALAR', 'Kemampuan menimbang alasan dan bukti.'],
        ['PILIHAN', 'Satu kemungkinan yang dapat diputuskan di antara beberapa jalan.'],
        ['BERTAHAP', 'Dilakukan sedikit demi sedikit dalam urutan.'],
        ['SEIMBANG', 'Keadaan dengan bagian-bagian yang terjaga proporsinya.'],
        ['FOKUS', 'Perhatian yang diarahkan pada satu hal penting.'],
        ['HADIR', 'Memberi perhatian pada keadaan saat ini.'],
        ['TANGGUH', 'Mampu berusaha kembali setelah menghadapi kesulitan.'],
        ['RENCANA', 'Susunan langkah untuk mencapai tujuan.'],
        ['PULIH', 'Berangsur kembali merasa lebih baik setelah masa sulit.'],
        ['JUJUR', 'Menyampaikan keadaan dan fakta dengan apa adanya.'],
        ['BATAS', 'Garis kebutuhan yang membantu menjaga kenyamanan.'],
        ['SANTUN', 'Bersikap hormat melalui kata dan tindakan.'],
        ['KREATIF', 'Mencoba menghasilkan gagasan atau cara yang baru.'],
        ['KOMPAK', 'Bekerja bersama dengan saling mendukung.'],
        ['TUJUAN', 'Keadaan atau hasil yang ingin dicapai.'],
        ['MAKNA', 'Arti atau nilai yang dirasakan dari suatu pengalaman.'],
        ['RINTIK', 'Tetes hujan kecil yang jatuh satu demi satu.'],
        ['RIMBA', 'Hutan lebat yang dipenuhi pepohonan.'],
        ['EMBUN', 'Titik air halus yang muncul pada pagi hari.'],
        ['PELITA', 'Lampu kecil yang menjadi sumber penerang.'],
        ['RINDANG', 'Keadaan teduh karena daun tumbuh lebat.'],
        ['MENYALA', 'Memancarkan cahaya atau api.'],
        ['PENDAR', 'Cahaya lembut yang tampak memancar.'],
        ['SULUH', 'Benda yang dipakai sebagai penerang saat gelap.'],
        ['ANYAMAN', 'Bahan yang terbentuk dari helai saling silang.'],
        ['LOKAKARYA', 'Pertemuan untuk belajar dan mencoba keterampilan.'],
        ['KALIGRAFI', 'Seni menulis indah dengan bentuk huruf terancang.'],
        ['SASTRA', 'Karya bahasa yang memiliki nilai seni dan makna.'],
        ['TERAJUT', 'Terbentuk dari benang yang dirangkai dengan kait.'],
        ['PERAJIN', 'Orang yang membuat benda dengan keterampilan tangan.'],
        ['UKIRAN', 'Hiasan yang dibentuk dengan mengurangi permukaan bahan.'],
        ['LUKISAN', 'Karya visual yang dibuat dengan warna pada bidang.'],
        ['CORAK', 'Ragam rupa yang membentuk ciri sebuah karya.'],
        ['MOTIF', 'Unsur bentuk atau gambar yang menjadi pola hias.'],
        ['SERAT', 'Untaian halus yang dapat dirangkai menjadi bahan.'],
        ['TENUNAN', 'Kain yang dibuat dengan menyilangkan benang.'],
        ['BUBUTAN', 'Bentuk benda yang dikerjakan dengan alat pemutar.'],
        ['PAKAR', 'Orang yang memiliki pengetahuan khusus mendalam.'],
        ['KETEKUNAN', 'Kesungguhan yang dijaga dalam waktu panjang.'],
        ['KEHANGATAN', 'Suasana akrab yang membuat orang merasa diterima.'],
        ['KETELITIAN', 'Kecermatan saat memperhatikan bagian kecil.'],
        ['KERAGAMAN', 'Keadaan yang memiliki banyak bentuk dan perbedaan.'],
        ['KESEPAKATAN', 'Keputusan bersama yang diterima oleh pihak terkait.'],
        ['KETERAMPILAN', 'Kecakapan yang tumbuh lewat latihan dan pengalaman.'],
        ['GEMILANG', 'Keadaan yang tampak sangat cemerlang dan berhasil.'],
        ['KEMAHIRAN', 'Kecakapan tinggi yang diperoleh melalui latihan.'],
      ];
      const challenge = buildWordForgeLevel(entries, state.level, state.difficulty);
      const { word, meaning, decoyCount, attemptLimit } = challenge;
      const wordRank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[state.difficulty] || 0;
      let failedForms = 0, shuffleCount = 0, answer = '', tiles = [], selected = [];
      prompt.textContent='WORD FORGE · Rangkai huruf sesuai makna. '+(decoyCount?'Pilih huruf jawaban di antara huruf pengalih.':'Semua huruf rak menjadi bagian jawaban.')+' Gunakan Undo untuk memperbaiki susunan.';const meaningCard=document.createElement('div');meaningCard.className='rr-word-clue';meaningCard.textContent=meaning;const output=document.createElement('strong');output.className='rr-word-answer';output.setAttribute('aria-live','polite');const rack=document.createElement('div');rack.className='rr-word-rack';const controls=document.createElement('div');controls.className='d-flex justify-content-center gap-2 w-100';box.append(createLevelWorldBanner(state.level,'Rangkai kata panjang dengan huruf pengalih'),meaningCard,output,rack,controls);
      const renderAnswer=()=>{const slots=Array.from({length:word.length},(_,i)=>answer[i]?'<span class="rr-word-slot is-filled">'+answer[i]+'</span>':'<span class="rr-word-slot">_</span>').join('');output.innerHTML=slots;};
      const render=()=>{renderAnswer();rack.replaceChildren();tiles.forEach((tile,index)=>{const pickOrder=selected.indexOf(index);const isPicked=pickOrder>=0;const b=makeButton(tile.letter,()=>{if(tile.used||answer.length>=word.length)return;selected.push(index);tile.used=true;answer=selected.map(i=>tiles[i].letter).join('');state.moves++;sfx('click');updateHud();render();if(answer.length===word.length){if(answer===word){art?.burst?.(rack,'sparkle',9);sfx('clear');win('Kata “'+word+'” berhasil dirangkai.',Math.max(180,420-state.moves*8));}else{failedForms++;sfx('error');rack.classList.remove('is-shake');void rack.offsetWidth;rack.classList.add('is-shake');if(failedForms>=attemptLimit)finishGame('lost',{message:'Batas susunan keliru tercapai. Kata yang dicari: “'+word+'”.'});else setStatus('Susunan belum cocok · '+failedForms+'/'+attemptLimit+' percobaan. Gunakan Undo lalu susun ulang.');}}});b.className='rr-word-tile'+(isPicked?' is-selected':'');b.disabled=tile.used;b.setAttribute('aria-pressed',String(isPicked));if(isPicked){const badge=document.createElement('small');badge.className='rr-word-pick-num';badge.textContent=String(pickOrder+1);b.append(badge);}rack.append(b);});};
      const shuffle=()=>{const alphabet='BCDFGHJKLMNPQRSTVWXYZ',decoys=[];for(let offset=0;decoys.length<decoyCount&&offset<alphabet.length*2;offset++){const letter=alphabet[(state.level*7+offset*11)%alphabet.length];if(!word.includes(letter)&&!decoys.includes(letter))decoys.push(letter);}tiles=word.split('').map(letter=>({letter,used:false})).concat(decoys.map(letter=>({letter,used:false})));selected=[];answer='';let seed=challenge.seed+failedForms*17+(shuffleCount++*65537);for(let i=tiles.length-1;i>0;i--){seed=(seed*16807)%2147483647;const j=Math.floor(seed/2147483647*(i+1));[tiles[i],tiles[j]]=[tiles[j],tiles[i]];}if(tiles.map(t=>t.letter).join('')===word)tiles.reverse();render();};
      controls.append(makeButton('Undo huruf',()=>{const index=selected.pop();if(index===undefined)return;tiles[index].used=false;answer=selected.map(i=>tiles[i].letter).join('');render();}),makeButton('Acak ulang',shuffle));
      addHintControl(()=>{setStatus('Petunjuk: kata ini terdiri dari '+word.length+' huruf dan diawali “'+word[0]+'”.');return true;});shuffle();
    } else if(mechanic==='lights'){
      const challenge=buildLightWeaverLevel(state.level,state.difficulty),size=challenge.size,cells=[],mirrorByIndex=new Map(challenge.mirrors.map(mirror=>[mirror.index,mirror])),blocked=new Set(challenge.obstacles),targetIndex=challenge.target;let solved=false;
      const worldNames=['Hutan Pantulan','Teluk Prisma','Observatorium Cahaya'];
      prompt.textContent='LIGHT WEAVER · '+worldNames[challenge.world-1]+'. Rute membutuhkan '+challenge.minTurns+' pantulan. Putar cermin hingga berkas cahaya mencapai prisma tujuan.'+(challenge.boss?' Tantangan puncak menggabungkan beberapa belokan dan penghalang.':'');
      const lwWrap=document.createElement('div');lwWrap.className='rr-lw-wrap';
      const beamSvg=document.createElementNS('http://www.w3.org/2000/svg','svg');beamSvg.setAttribute('class','rr-lw-beam');beamSvg.setAttribute('viewBox','0 0 '+(size*100)+' '+(size*100));beamSvg.setAttribute('aria-hidden','true');
      const board=document.createElement('div');board.className='rr-light-board';board.setAttribute('role','group');board.setAttribute('aria-label','Papan optik dunia '+challenge.world+', level '+challenge.worldLevel+(challenge.boss?', tantangan puncak':''));
      for(let i=0;i<size*size;i++){const cell=makeButton('',()=>{});cell.className='rr-light-cell';cell.dataset.index=String(i);cells.push(cell);board.append(cell);}
      const paintMirror=(cell)=>{const lit=cell.classList.contains('is-lit');cell.innerHTML=art?.mirrorSvg?art.mirrorSvg(cell.dataset.angle,lit):(cell.dataset.angle==='/'?'╱':'╲');cell.setAttribute('aria-label','Cermin putar '+cell.dataset.angle+'; ketuk untuk memutar');};
      cells.forEach((cell,index)=>{
        if(index===challenge.source){cell.innerHTML=art?.sunEmitterSvg?art.sunEmitterSvg():'◉';cell.classList.add('is-source');cell.setAttribute('aria-label','Sumber cahaya mengarah ke kanan');}
        else if(mirrorByIndex.has(index)){const mirror=mirrorByIndex.get(index);cell.classList.add('is-mirror');cell.dataset.angle=mirror.angle;paintMirror(cell);listen(cell,'click',()=>{if(solved||state.paused)return;cell.dataset.angle=cell.dataset.angle==='/'?'\\':'/';state.moves++;sfx('click');updateHud();trace();});}
        else if(blocked.has(index)){cell.innerHTML='<i class="bi bi-hexagon-fill" aria-hidden="true"></i>';cell.classList.add('is-obstacle');cell.setAttribute('aria-label','Batu penghalang cahaya');}
        else {cell.innerHTML='<span class="rr-lw-dot"></span>';cell.setAttribute('aria-label','Ruang optik');}
      });
      cells[targetIndex].innerHTML=art?.prismTargetSvg?art.prismTargetSvg(false):'◎';cells[targetIndex].classList.add('is-target');cells[targetIndex].setAttribute('aria-label','Prisma tujuan');
      const trace=()=>{cells.forEach(cell=>{cell.classList.remove('is-lit');if(cell.classList.contains('is-mirror'))paintMirror(cell);});let x=challenge.source%size,y=Math.floor(challenge.source/size),dir='E',steps=0;const seen=new Set(),pts=[];while(steps++<size*size*4){const key=x+','+y+','+dir;if(seen.has(key))break;seen.add(key);pts.push((x*100+50)+','+(y*100+50));const index=y*size+x;if(index===targetIndex){cells[index].classList.add('is-lit');cells[index].innerHTML=art?.prismTargetSvg?art.prismTargetSvg(true):'◎';if(!solved){solved=true;art?.burst?.(lwWrap,'sparkle',10);sfx('clear');cells.forEach(cell=>{if(cell.classList.contains('is-mirror'))cell.disabled=true;});later(()=>win('Sinar menempuh '+challenge.turns+' pantulan dan mencapai prisma.',Math.max(150,500-state.moves*12)),480);}break;}if(blocked.has(index))break;const mirror=mirrorByIndex.get(index);if(mirror){cells[index].classList.add('is-lit');paintMirror(cellRef(index));const slash=cells[index].dataset.angle;if(slash==='/')dir=dir==='E'?'N':dir==='W'?'S':dir==='N'?'E':'W';else dir=dir==='E'?'S':dir==='W'?'N':dir==='N'?'W':'E';}else cells[index].classList.add('is-lit');if(dir==='E')x++;else if(dir==='W')x--;else if(dir==='N')y--;else y++;if(x<0||x>=size||y<0||y>=size)break;}beamSvg.innerHTML=pts.length>1?'<polyline points="'+pts.join(' ')+'" fill="none" stroke="rgba(247,208,96,0.45)" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><polyline points="'+pts.join(' ')+'" fill="none" stroke="#fff2a8" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>':'';};
      const cellRef=(i)=>cells[i];
      addHintControl(()=>{const wrong=challenge.mirrors.find(m=>m.solution&&cells[m.index]?.dataset.angle!==m.solution);if(!wrong)return false;cells[wrong.index].classList.add('is-hint');setStatus('Petunjuk: ketuk cermin yang disorot untuk mengubah sudut pantulan cahayanya.');scheduleHintClear(()=>cells[wrong.index]?.classList.remove('is-hint'),2000);return true;});
      const legend=document.createElement('div');legend.className='rr-lw-legend';legend.innerHTML='<span><i class="bi bi-sun-fill text-warning"></i> Sumber</span><span><i class="bi bi-slash-lg"></i> Ketuk cermin untuk memutar</span><span><i class="bi bi-triangle-fill text-info"></i> Prisma tujuan</span>';
      lwWrap.append(board,beamSvg);
      box.append(createLevelWorldBanner(state.level,'Pantulkan cahaya · '+challenge.turns+' belokan'+(challenge.boss?' · konvergensi puncak':'')),legend,lwWrap);
      trace();
    } else if(mechanic==='catch'){
      const cfg = batch5Config('quick-catch', state.level, state.difficulty);
      state.maxLives = cfg.lives; state.lives = cfg.lives; updateHud();
      let hits = 0, attempts = 0, started = 0, mode = 'endless', ended = false, tick = null, moveTimer = null, round = 0, combo = 0, lives = cfg.lives;
      let targetIndex = -1, powerIndex = -1, activeSymbolIdx = 0;
      const stage = document.createElement('div');
      stage.className = 'rr-qc-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const header = document.createElement('div'); header.className = 'rr-catch-hud';
      const counter = document.createElement('strong');
      const reaction = document.createElement('span');
      const targetBadge = document.createElement('div'); targetBadge.className = 'rr-qc-target-badge';
      const legendBar = document.createElement('div'); legendBar.className = 'rr-qc-legend';
      legendBar.innerHTML = '<span class="is-ok">Tangkap target aktif</span><span class="is-bad">Hindari ◆▲◉■</span><span class="is-bonus">⚡ +1 nyawa</span>';
      header.append(counter, reaction);
      const arena = document.createElement('div'); arena.className = 'rr-catch-arena';
      arena.style.gridTemplateColumns = 'repeat(' + cfg.cols + ', minmax(2.8rem, 4.1rem))';
      const modes = document.createElement('div'); modes.className = 'd-flex justify-content-center gap-2 w-100';
      stage.append(header, targetBadge, legendBar, arena, modes);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Boss · target ' + cfg.goal + ' tangkapan' : cfg.rule), stage);
      prompt.textContent = 'QUICK CATCH · ' + cfg.worldName + '. Tangkap simbol target aktif sebelum berpindah; abaikan umpan.';

      const targets = Array.from({ length: cfg.cellCount }, () => {
        const b = makeButton('·', () => {});
        b.classList.add('rr-catch-tile');
        arena.append(b);
        return b;
      });
      const stopTimers = () => {
        if (moveTimer) { window.clearTimeout(moveTimer); moveTimer = null; }
        if (tick) { window.clearInterval(tick); tick = null; }
      };
      cleanup.push(() => { ended = true; stopTimers(); });

      const refreshHud = () => {
        state.lives = lives;
        const sym = cfg.targetSymbols[activeSymbolIdx];
        targetBadge.innerHTML = 'Target aktif: <strong>' + sym + '</strong>';
        counter.textContent = (mode === 'timed' ? hits + ' tertangkap · ' + Math.max(0, cfg.sessionSeconds - state.seconds) + ' dtk' : hits + '/' + cfg.goal + ' sasaran') + ' · combo ' + combo;
        updateHud();
      };
      const finish = (outcome = 'won') => {
        if (ended) return; ended = true; stopTimers();
        if (outcome === 'won') win('Target ' + cfg.worldName + ' tercapai: ' + hits + ' sasaran tertangkap!', state.score + hits * 15);
        else if (outcome === 'lost') finishGame('lost', { message: 'Nyawa habis setelah ' + hits + ' sasaran. Fokus pada simbol target aktif.' });
        else finishGame('completed', { message: 'Sesi ' + cfg.sessionSeconds + ' detik selesai: ' + hits + ' sasaran tertangkap.' });
      };
      const scheduleMove = () => {
        if (moveTimer) { window.clearTimeout(moveTimer); moveTimer = null; }
        if (!started || ended || state.paused) return;
        moveTimer = window.setTimeout(() => {
          if (ended || state.paused) return;
          lives--; combo = 0; reaction.textContent = 'Lolos · −1 nyawa';
          refreshHud();
          if (lives <= 0) { finish('lost'); return; }
          draw();
        }, cfg.windowMs);
      };
      state.pauseHandler = (paused) => { if (paused) { if (moveTimer) { window.clearTimeout(moveTimer); moveTimer = null; } } else scheduleMove(); };
      const draw = () => {
        if (ended) return;
        round++;
        if (cfg.switchEvery && round > 1 && (round - 1) % cfg.switchEvery === 0) activeSymbolIdx = (activeSymbolIdx + 1) % cfg.targetSymbols.length;
        const activeSym = cfg.targetSymbols[activeSymbolIdx];
        targetIndex = (cfg.level * 3 + round * 5 + Math.floor(Math.random() * cfg.cellCount)) % cfg.cellCount;
        powerIndex = round % 5 === 0 ? (targetIndex + 3) % cfg.cellCount : -1;
        const decoys = new Set();
        for (let k = 0; k < cfg.decoyCount; k++) {
          const idx = (targetIndex + 2 + k * 2 + round) % cfg.cellCount;
          if (idx !== targetIndex && idx !== powerIndex) decoys.add(idx);
        }
        const decoySyms = ['◆', '▲', '◉', '■'];
        targets.forEach((b, i) => {
          const isTarget = i === targetIndex, isPower = i === powerIndex, isDecoy = decoys.has(i);
          b.textContent = isTarget ? activeSym : (isPower ? '⚡' : (isDecoy ? decoySyms[i % decoySyms.length] : '·'));
          b.classList.toggle('is-target', isTarget);
          b.classList.toggle('is-power', isPower);
          b.classList.toggle('is-decoy', isDecoy);
          b.setAttribute('aria-label', isTarget ? 'Target aktif' : (isPower ? 'Bonus nyawa' : (isDecoy ? 'Umpan' : 'Kosong')));
          b.onclick = () => {
            if (ended || state.paused) return;
            if (!started) { start('endless'); }
            attempts++; state.moves++;
            if (isTarget) {
              hits++; combo++;
              state.score += 50 + combo * 10 + cfg.world * 10;
              reaction.textContent = 'Tepat! +' + (50 + combo * 10);
              art?.burst?.(arena, 'sparkle', 6);
              art?.floatText?.(stage, '+' + (50 + combo * 10), 'good');
              sfx('score');
            } else if (isPower) {
              lives = Math.min(cfg.lives, lives + 1); state.score += 35;
              reaction.textContent = 'Bonus · +1 nyawa'; sfx('hint');
            } else {
              lives--; combo = 0; state.score = Math.max(0, state.score - 15);
              reaction.textContent = isDecoy ? 'Umpan · −1 nyawa' : 'Luput · −1 nyawa';
              sfx('error');
            }
            refreshHud();
            if (mode === 'endless' && hits >= cfg.goal) { finish('won'); return; }
            if (lives <= 0) { finish('lost'); return; }
            draw();
          };
        });
        scheduleMove();
      };
      const start = (selected) => {
        mode = selected; started = performance.now(); modes.hidden = true;
        lives = cfg.lives; hits = 0; attempts = 0; combo = 0; round = 0; activeSymbolIdx = 0;
        refreshHud(); draw();
        if (selected === 'timed') {
          tick = window.setInterval(() => {
            if (state.running && !state.paused && !ended && state.seconds >= cfg.sessionSeconds) finish('completed');
          }, 200);
        }
      };
      modes.append(makeButton('Mode level (' + cfg.goal + ' target)', () => start('endless')), makeButton('Mode ' + cfg.sessionSeconds + ' detik', () => start('timed')));
      refreshHud();
      draw();
    } else if(mechanic==='signal'){
      const challenge=buildRuangRasaCampaignLevel(slug,state.level,state.difficulty),sourceCount=challenge.scanBudget,channels=Array.from({length:challenge.signalCount},(_,index)=>{const base=(state.level*13+index*17+31+challenge.rank*11)%31;return {index,frequency:2+(base%5),direction:['N','E','S','W'][(base+index)%4],strength:30+(base*7)%65,drift:(base*3+index)%4,phase:(base+index*2)%6};}),target=challenge.target;channels[target].frequency=challenge.frequency;channels[target].direction=challenge.direction;channels[target].strength=challenge.minStrength+5;channels[target].drift=0;channels[target].phase=challenge.phase;channels.forEach(channel=>{if(channel.index!==target&&channel.frequency===challenge.frequency&&channel.direction===challenge.direction&&channel.strength>=challenge.minStrength&&channel.drift===0&&(challenge.world===1||channel.phase===challenge.phase)){if(challenge.world===1)channel.drift=1;else channel.phase=(challenge.phase+1)%6;}});let scans=0,selected=-1,confirmed=false;
      prompt.textContent='SIGNAL SLEUTH · Analisis spektrum, arah, dan kestabilan beberapa kanal. Gunakan pemindaian untuk membuka bukti, lalu pilih sumber yang memenuhi semua syarat.';
      const caseCard=document.createElement('section');caseCard.className='rr-signal-case';caseCard.innerHTML='<div class="rr-signal-case-head"><span class="rr-signal-radar"><i class="rr-signal-sweep"></i></span><div><small>BERKAS SINYAL</small><strong>Stasiun '+String(state.level).padStart(2,'0')+'</strong><span>Sumber tidak dikenal · '+sourceCount+' pemindaian tersisa</span></div></div><div class="rr-signal-criteria"></div><div class="rr-signal-evidence"></div><div class="rr-signal-channels"></div><div class="rr-signal-actions"></div>';box.replaceChildren(createLevelWorldBanner(state.level,challenge.boss?'Boss \u00b7 validasi seluruh kanal dengan '+sourceCount+' pemindaian':'Dunia '+challenge.worldName+' \u00b7 '+challenge.rule),caseCard);
      const criteria=caseCard.querySelector('.rr-signal-criteria'),evidence=caseCard.querySelector('.rr-signal-evidence'),channelList=caseCard.querySelector('.rr-signal-channels'),actions=caseCard.querySelector('.rr-signal-actions'),cardButtons=[];const frequency=challenge.frequency,direction=challenge.direction,minStrength=challenge.minStrength;
      [['Spektrum',frequency+' MHz'],['Arah',direction],['Kekuatan','≥ '+minStrength],['Stabilitas','Drift 0']].forEach(([label,value])=>{const item=document.createElement('div');item.className='rr-signal-rule';item.innerHTML='<span>'+label+'</span><strong>'+value+'</strong>';criteria.append(item);});
      const properties=[['Spektrum','frequency',value=>value+' MHz'],['Arah','direction',value=>value],['Kekuatan','strength',value=>value+'%'],['Drift','drift',value=>'+'+value]];if(challenge.world>1)properties.push(['Fase','phase',value=>'F'+value]);
      const recordScan=()=>{if(scans>=sourceCount||confirmed)return;const [label,key,format]=properties[scans];scans++;state.moves++;updateHud();const rows=channels.map(c=>'<span>K'+String(c.index+1).padStart(2,'0')+' <strong>'+format(c[key])+'</strong></span>').join('');evidence.innerHTML='<div class="rr-signal-scan"><i class="bi bi-broadcast-pin"></i><span><strong>Scan '+scans+' · '+label+'</strong><small>'+rows+'</small></span></div>'+evidence.innerHTML;render();setStatus('Pindaian '+label.toLowerCase()+' membuka data untuk seluruh kanal. Cocokkan dengan kriteria sumber.');};
      const render=()=>{channelList.replaceChildren();cardButtons.length=0;channels.forEach(c=>{const button=makeButton('',()=>{selected=c.index;cardButtons.forEach(item=>{const active=Number(item.dataset.channel)===selected;item.classList.toggle('is-selected',active);item.querySelector('.rr-signal-channel-state').textContent=active?'Dipilih':'Tandai';});actions.querySelector('[data-confirm]').disabled=confirmed;});button.className='rr-signal-channel';button.dataset.channel=String(c.index);const known=properties.slice(0,scans).map(([,key,format])=>format(c[key])).join(' · ');const matches=(key)=>{if(key==='frequency')return c.frequency===frequency;if(key==='direction')return c.direction===direction;if(key==='strength')return c.strength>=minStrength;if(key==='drift')return c.drift===0;return c.phase===challenge.phase;};const chips=properties.slice(0,scans).map(([,key,format])=>'<em class="rr-sig-chip '+(matches(key)?'is-match':'is-miss')+'">'+(matches(key)?'✓ ':'× ')+format(c[key])+'</em>').join('');button.innerHTML='<span class="rr-signal-channel-icon"><i class="bi bi-reception-4"></i></span><span class="rr-signal-channel-copy"><strong>Kanal '+String(c.index+1).padStart(2,'0')+'</strong><small class="rr-sig-chips">'+(chips||'Data terkunci — tekan Pindai')+'</small></span><span class="rr-signal-channel-state">'+(selected===c.index?'Dipilih':'Tandai')+'</span>';if(selected===c.index)button.classList.add('is-selected');cardButtons.push(button);channelList.append(button);});const scanButton=actions.querySelector('[data-scan]'),confirmButton=actions.querySelector('[data-confirm]');scanButton.disabled=scans>=sourceCount||confirmed;scanButton.querySelector('span').textContent='Pindai data · '+Math.max(0,sourceCount-scans)+' tersisa';confirmButton.disabled=selected<0||confirmed;};
      const scan=makeButton('',recordScan);scan.className='btn btn-soft';scan.dataset.scan='1';scan.innerHTML='<i class="bi bi-radar me-1"></i><span></span>';const confirm=makeButton('Konfirmasi sumber',()=>{if(selected<0||confirmed)return;confirmed=true;state.moves++;updateHud();const c=channels[selected],valid=c.index===target&&c.frequency===frequency&&c.direction===direction&&c.strength>=minStrength&&c.drift===0&&(challenge.world===1||c.phase===challenge.phase);cardButtons[selected].classList.add(valid?'is-correct':'is-incorrect');if(valid){state.score+=Math.max(160,470-state.moves*22+scans*15);win('Sumber terverifikasi dari hasil pengukuran seluruh ciri.',state.score,[{label:'Kanal',value:'Kanal '+String(selected+1).padStart(2,'0')},{label:'Pemindaian',value:scans+'/'+sourceCount},{label:'Akurasi',value:(challenge.world>1?'5':'4')+' ciri cocok'}]);}else{const found=[c.frequency===frequency,c.direction===direction,c.strength>=minStrength,c.drift===0,challenge.world===1||c.phase===challenge.phase].filter(Boolean).length;finishGame('lost',{message:'Kanal itu hanya memenuhi '+found+'/4 ciri. Sumber tetap tersembunyi; gunakan data scan untuk menyaring kandidat sebelum konfirmasi.'});}});confirm.dataset.confirm='1';actions.append(scan,confirm);render();
    } else if(mechanic==='story'){
      const names=['Rani','Damar','Sita','Arga','Naya','Bima'],name=names[(state.level-1)%names.length],stories=[
        {open:name+' membatalkan rencana belajar bersama. Ia mengirim pesan: “Maaf, hari ini rasanya penuh sekali.” Apa yang kamu balas?',choices:[['Tanya hal kecil apa yang bisa membantu, lalu beri ruang.',2],['Katakan kamu kecewa dan ajak bicara saat ia siap.',1],['Balas singkat dengan sindiran agar ia tahu kamu kesal.',-1]],follow:{2:'Ia menjelaskan bahwa banyak hal datang bersamaan dan merasa didengarkan.',1:'Ia mengerti kamu kecewa. Kalian sepakat bicara lebih tenang besok.','-1':'Ia berhenti membalas. Kamu belum tahu apa yang sedang ia hadapi.'},ending:{2:'Kalian menyusun rencana baru yang terasa ringan bagi kalian berdua.',1:'Kalian membuat janji ulang dan menyampaikan kebutuhan masing-masing.','-1':'Percakapan merenggang. Kamu masih bisa membuka obrolan dengan jujur nanti.'}},
        {open:name+' terlihat murung setelah rapat kelompok, tetapi berkata, “Aku tidak apa-apa.” Bagaimana kamu menanggapi?',choices:[['Tawarkan menemani tanpa memaksa ia bercerita.',2],['Tanyakan langsung apakah ia ingin membahas rapat.',1],['Anggap ia baik-baik saja dan segera pergi.',-1]],follow:{2:'Ia belum ingin bercerita, tetapi menerima tawaran duduk sebentar.',1:'Ia bercerita sedikit tentang pendapatnya yang terlewat.','-1':'Ia pulang sendiri dan merasa tidak ada yang memperhatikan.'},ending:{2:'Ia merasa punya pilihan dan menghubungimu ketika sudah siap.',1:'Kalian berencana menyampaikan kebutuhan giliran bicara di rapat berikutnya.','-1':'Kamu menyadari ruang aman kadang dimulai dari tawaran sederhana.'}},
        {open:name+' salah memahami pesan singkatmu dan membalas dengan nada tegang. Apa langkah pertamamu?',choices:[['Klarifikasi maksud dengan tenang dan tanyakan sudut pandangnya.',2],['Ambil jeda, lalu ajak bicara ketika sama-sama lebih tenang.',1],['Membalas lebih tajam agar ia mengerti kamu tersinggung.',-1]],follow:{2:'Ia menjelaskan bagian pesan yang terdengar berbeda dari maksudmu.',1:'Setelah jeda, kalian siap melanjutkan obrolan tanpa terburu-buru.','-1':'Percakapan makin panas dan inti salah paham belum jelas.'},ending:{2:'Kalian menyepakati cara bertanya saat pesan terasa ambigu.',1:'Kalian kembali membahas maksud awal dengan lebih tenang.','-1':'Kamu memutuskan mengambil jeda dan mencoba memperbaiki percakapan nanti.'}},
      ];const scene=stories[(state.level-1)%stories.length];let chapter=0,care=0;const dialog=document.createElement('article');dialog.className='rr-story-card';const portrait=document.createElement('div');portrait.className='rr-story-portrait';portrait.innerHTML='<i class="bi bi-person-heart"></i>';const chapterLabel=document.createElement('small');chapterLabel.className='rr-story-chapter';const text=document.createElement('p');text.className='rr-story-dialogue';const choiceBox=document.createElement('div');choiceBox.className='rr-story-choices';dialog.append(portrait,chapterLabel,text,choiceBox);box.append(dialog);prompt.textContent='Sebuah cerita pendek tentang komunikasi dan pilihan. Tidak ada diagnosis atau satu respons yang selalu benar.';
      const render=()=>{choiceBox.replaceChildren();const branch=care>=2?2:care>=0?1:-1;chapterLabel.textContent='BAB '+(chapter+1)+' · '+name;text.textContent=chapter===0?scene.open:chapter===1?scene.follow[branch]:scene.ending[branch];if(chapter===2){const finish=makeButton('Tutup cerita',()=>win('Cerita selesai. Pilihanmu membentuk akhir yang berbeda.',Math.max(150,250+care*80)));finish.className='btn btn-primary';choiceBox.append(finish);return;}const choices=chapter===0?scene.choices:[['Tanyakan apa yang ia butuhkan selanjutnya.',2],['Sampaikan kebutuhanmu juga dan cari jalan tengah.',1],['Akhiri percakapan tanpa mengecek kembali.',-1]];choices.forEach(([label,impact])=>{const btn=makeButton(label,()=>{care+=impact;state.moves++;chapter++;state.score+=impact>0?30:0;updateHud();render();});btn.className='btn btn-light rr-story-choice';choiceBox.append(btn);});};render();
    } else if(mechanic==='number'){
      const challenge = buildNumberRiddleChallenge(state.level, state.difficulty);
      const options = challenge.options.slice().sort(() => Math.random() - 0.5);
      prompt.textContent = 'NUMBER RIDDLE · Baca perubahan antarangka, lalu pilih angka yang melanjutkan aturan.';
      const panel = document.createElement('div');
      panel.className = 'rr-number-panel rr-number-world-' + challenge.world + (challenge.boss ? ' is-world-boss' : '');
      panel.setAttribute('role', 'group');
      panel.setAttribute('aria-label', 'Dunia ' + challenge.world + ', ' + challenge.worldName + ', level ' + challenge.worldLevel + (challenge.boss ? ', tantangan puncak' : '') + ', pola ' + String(challenge.type + 1).padStart(2, '0') + ', mode ' + ({ mudah: 'Santai', sedang: 'Klasik', sulit: 'Tantangan', ahli: 'Ahli' }[state.difficulty] || 'Santai'));
      const worldLabel = document.createElement('span');
      worldLabel.className = 'rr-number-world-label';
      worldLabel.textContent = 'DUNIA ' + challenge.world + ' · ' + challenge.worldName + ' · ' + challenge.worldLevel + '/20';
      const ruleLabel = document.createElement('span');
      ruleLabel.className = 'rr-number-rule';
      ruleLabel.innerHTML = '<i class="bi ' + ['bi-plus-lg', 'bi-grid-3x3', 'bi-x-lg', 'bi-arrow-left-right', 'bi-triangle', 'bi-diagram-3', 'bi-arrow-repeat', 'bi-box', 'bi-bar-chart-steps', 'bi-bezier2', 'bi-graph-up-arrow'][(challenge.type)] + '" aria-hidden="true"></i> POLA ' + String(challenge.type + 1).padStart(2, '0');
      if (challenge.boss) {
        const bossLabel = document.createElement('strong');
        bossLabel.className = 'rr-number-boss-label';
        bossLabel.textContent = 'Tantangan puncak dunia';
        panel.append(worldLabel, bossLabel, ruleLabel);
      } else {
        panel.append(worldLabel, ruleLabel);
      }
      const difficultyLabel = document.createElement('small');
      difficultyLabel.className = 'rr-number-difficulty';
      difficultyLabel.textContent = ({ mudah: 'Santai', sedang: 'Klasik', sulit: 'Tantangan', ahli: 'Ahli' }[state.difficulty] || 'Santai');
      const sequenceDisplay = document.createElement('div');
      sequenceDisplay.className = 'rr-number-sequence';
      sequenceDisplay.setAttribute('aria-label', 'Angka yang diketahui dan satu jawaban kosong');
      challenge.sequence.forEach((value) => {
        const item = document.createElement('span');
        item.className = 'rr-number-item';
        item.textContent = String(value);
        sequenceDisplay.append(item);
      });
      const unknown = document.createElement('span');
      unknown.className = 'rr-number-item is-unknown';
      unknown.textContent = '?';
      sequenceDisplay.append(unknown);
      panel.append(difficultyLabel, sequenceDisplay);
      box.append(panel);
      question(prompt.textContent, options, options.indexOf(challenge.answer), 'Jawaban tepat. ' + challenge.rule);
      addHintControl(() => { setStatus('Petunjuk: ' + challenge.rule); return true; });
    } else if(mechanic==='code'){
      const entries = [
        ['JEDA', 'Berhenti sejenak sebelum melanjutkan.'], ['RASA', 'Sinyal dari pengalaman dan tubuh.'],
        ['TENANG', 'Keadaan nyaman tanpa terburu-buru.'], ['PEDULI', 'Memberi perhatian dengan hormat.'],
        ['TUMBUH', 'Berkembang sedikit demi sedikit.'], ['DAMAI', 'Rasa tenteram dalam keadaan kini.'],
        ['SABAR', 'Memberi waktu pada proses.'], ['BERANI', 'Mencoba meski belum merasa yakin.'],
        ['HARAPAN', 'Keyakinan bahwa langkah baik masih mungkin.'], ['SYUKUR', 'Mengenali hal yang bermakna.'],
        ['KAWAN', 'Orang yang menjalin hubungan baik dan saling mendukung.'],
        ['CERMAT', 'Teliti memperhatikan detail sebelum bertindak.'],
        ['PELUANG', 'Keadaan yang memberi kemungkinan untuk mencoba.'],
        ['EMPATI', 'Usaha memahami perasaan dan sudut pandang orang lain.'],
        ['NALAR', 'Kemampuan menimbang alasan dan bukti.'],
        ['PILIHAN', 'Satu kemungkinan yang dapat diputuskan di antara beberapa jalan.'],
        ['BERTAHAP', 'Dilakukan sedikit demi sedikit dalam urutan.'],
        ['SEIMBANG', 'Keadaan dengan bagian-bagian yang terjaga proporsinya.'],
        ['FOKUS', 'Perhatian yang diarahkan pada satu hal penting.'],
        ['HADIR', 'Memberi perhatian pada keadaan saat ini.'],
        ['TANGGUH', 'Mampu berusaha kembali setelah menghadapi kesulitan.'],
        ['RENCANA', 'Susunan langkah untuk mencapai tujuan.'],
        ['PULIH', 'Berangsur kembali merasa lebih baik setelah masa sulit.'],
        ['JUJUR', 'Menyampaikan keadaan dan fakta dengan apa adanya.'],
        ['BATAS', 'Garis kebutuhan yang membantu menjaga kenyamanan.'],
        ['SANTUN', 'Bersikap hormat melalui kata dan tindakan.'],
        ['KREATIF', 'Mencoba menghasilkan gagasan atau cara yang baru.'],
        ['KOMPAK', 'Bekerja bersama dengan saling mendukung.'],
        ['TUJUAN', 'Keadaan atau hasil yang ingin dicapai.'],
        ['MAKNA', 'Arti atau nilai yang dirasakan dari suatu pengalaman.'],
        ['JEJAK', 'Tanda yang tertinggal setelah seseorang melewati tempat.'],
        ['PETUNJUK', 'Informasi yang membantu menemukan jawaban.'],
        ['RAHASIA', 'Hal yang belum diketahui oleh banyak orang.'],
        ['LORONG', 'Jalan sempit yang menghubungkan beberapa ruang.'],
        ['BAYANG', 'Siluet gelap yang terbentuk saat cahaya terhalang.'],
        ['PELAUT', 'Orang yang bekerja atau berlayar di kapal.'],
        ['KOMANDAN', 'Pemimpin yang mengarahkan sebuah kelompok.'],
        ['KARANG', 'Batuan laut yang dapat menjadi tempat hidup biota.'],
        ['SAMUDRA', 'Laut sangat luas yang memisahkan wilayah dunia.'],
        ['NAKHODA', 'Orang yang memimpin perjalanan sebuah kapal.'],
        ['JANGKAR', 'Alat berat untuk menahan kapal agar tidak hanyut.'],
        ['MERCU', 'Menara bercahaya yang membantu kapal menemukan pantai.'],
        ['PULAU', 'Daratan yang dikelilingi air.'],
        ['GELORA', 'Gerakan ombak besar atau luapan perasaan.'],
        ['TANDA', 'Ciri yang digunakan untuk mengenali sesuatu.'],
        ['PANTAI', 'Wilayah pertemuan daratan dan laut.'],
        ['PERAHU', 'Kendaraan air yang lebih kecil dari kapal besar.'],
        ['KOMPAS', 'Alat penunjuk arah yang memakai medan magnet.'],
        ['PELABUHAN', 'Tempat kapal berlabuh dan menaikkan muatan.'],
        ['PENYELAM', 'Orang yang menjelajahi bagian bawah permukaan air.'],
        ['KARTOGRAFI', 'Ilmu dan seni membuat gambaran permukaan wilayah.'],
        ['PENJAGA', 'Orang yang bertugas melindungi sebuah tempat.'],
        ['PENGAMAT', 'Orang yang melihat dengan saksama untuk mengumpulkan fakta.'],
        ['PRASASTI', 'Tulisan bersejarah yang dipahat pada bahan keras.'],
        ['TINGGALAN', 'Benda atau jejak yang tersisa dari masa lampau.'],
        ['PENGARAH', 'Orang yang memberi petunjuk tentang langkah atau tujuan.'],
        ['PETUALANG', 'Orang yang menjelajahi tempat dan pengalaman baru.'],
        ['PEMETAAN', 'Proses menyusun gambaran lokasi dan hubungannya.'],
        ['TERSEMBUNYI', 'Berada di tempat yang tidak mudah terlihat.'],
        ['PENELUSURAN', 'Kegiatan mencari jejak secara bertahap dan teliti.'],
      ];
      const [plain, meaning] = entries[(state.level - 1) % entries.length];
      const world = Math.ceil(state.level / 20), worldLevel = ((state.level - 1) % 20) + 1;
      const rank = { mudah: 0, sedang: 1, sulit: 2, ahli: 3 }[state.difficulty] || 0;
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', key = buildCipherMapping(state.level, world);
      const cipherMap = Object.fromEntries(alphabet.split('').map((letter, index) => [letter, key[index]]));
      const plainMap = Object.fromEntries(key.map((cipherLetter, index) => [cipherLetter, alphabet[index]]));
      const cipher = plain.replace(/[A-Z]/g, ch => cipherMap[ch]);
      const triesMax = [9, 7, 5, 4][rank] - (worldLevel === 20 ? 1 : 0);
      let tries = triesMax, hints = 0, solved = false;
      const unique = [...new Set(cipher)], freePairs = [3, 2, 1, 0][rank];
      const revealed = new Set(unique.slice(0, freePairs));
      const worldCipherMode = ['pergeseran huruf', 'substitusi satu-ke-satu', 'pemetaan affine'][world - 1];
      prompt.textContent='CIPHER COVE · Dunia ini memakai '+worldCipherMode+'. Pecahkan pesan dari pola huruf dan petunjuk makna.';const card=document.createElement('div');card.className='rr-cipher-card rr-cipher-vault';const artRow=document.createElement('div');artRow.className='rr-cipher-art-row';artRow.innerHTML=(art?.compassRoseSvg?art.compassRoseSvg():'')+(art?.treasureChestSvg?art.treasureChestSvg(false):'');card.append(artRow);const label=document.createElement('small');label.className='rr-cipher-label';label.textContent='PESAN TERSANDI · '+worldCipherMode.toUpperCase();const encoded=document.createElement('strong');encoded.className='rr-cipher-encrypted';encoded.textContent=cipher;const clue=document.createElement('p');clue.className='rr-cipher-meaning';clue.textContent='Makna: '+meaning;const pattern=document.createElement('div');pattern.className='rr-cipher-pattern';pattern.setAttribute('aria-label','Pola huruf sandi');const mapping=document.createElement('div');mapping.className='rr-cipher-mapping';const input=document.createElement('input');input.className='form-control rr-cipher-input';input.maxLength=plain.length;input.autocomplete='off';input.spellcheck=false;input.placeholder='Ketik kata yang berhasil dipecahkan';input.setAttribute('aria-label','Jawaban kata sandi');const feedback=document.createElement('p');feedback.className='rr-cipher-feedback';const controls=document.createElement('div');controls.className='rr-cipher-controls';const render=()=>{pattern.replaceChildren();cipher.split('').forEach(letter=>{const slot=document.createElement('span');slot.innerHTML='<strong>'+letter+'</strong><small>'+(revealed.has(letter)?plainMap[letter]:'_')+'</small>';pattern.append(slot);});mapping.replaceChildren();unique.forEach(letter=>{const pair=document.createElement('span');pair.className='rr-cipher-pair'+(revealed.has(letter)?' is-known':'');pair.textContent=letter+' → '+(revealed.has(letter)?plainMap[letter]:'?');mapping.append(pair);});feedback.textContent='Percobaan '+tries+'/'+triesMax+' · Pasangan terbuka '+revealed.size+'/'+unique.length+' · Petunjuk dipakai '+hints;};const submit=makeButton('Buka pesan',()=>{if(solved)return;const guess=input.value.toLocaleUpperCase('id-ID').replace(/[^A-Z]/g,'');if(!guess){setStatus('Masukkan dugaan kata terlebih dahulu.');input.focus();return;}state.moves++;tries--;updateHud();if(guess===plain){solved=true;if(art?.treasureChestSvg)artRow.innerHTML=(art?.compassRoseSvg?art.compassRoseSvg():'')+art.treasureChestSvg(true);art?.burst?.(card,'coin',9);sfx('unlock');render();win('Substitusi berhasil dipecahkan: “'+plain+'”.',Math.max(160,440-state.moves*18-hints*25));return;}setStatus('Dugaan belum cocok. Bandingkan pola huruf yang berulang.');render();if(tries<=0){solved=true;finishGame('lost',{message:'Percobaan habis. Kata yang dicari adalah “'+plain+'”.'});}});const hint=makeButton('Buka satu pasangan',()=>{const next=unique.find(letter=>!revealed.has(letter));if(!next){setStatus('Semua pasangan huruf sudah terbuka.');return;}revealed.add(next);hints++;state.moves++;state.score=Math.max(0,state.score-20);updateHud();render();setStatus('Satu pasangan substitusi ditambahkan ke papan sandi.');});controls.append(submit,hint);card.append(label,encoded,clue,pattern,mapping,input,controls,feedback);box.append(createLevelWorldBanner(state.level,'Pecahkan pesan di bawah batas percobaan'),card);render();listen(input,'keydown',event=>{if(event.key==='Enter')submit.click();});
    } else if(mechanic==='lock'){
      const challenge=buildRuangRasaCampaignLevel(slug,state.level,state.difficulty),code=challenge.code,digits=challenge.digits;let guess='',attempt=0,locked=false;
      prompt.textContent='LOGIC LOCK \u00b7 '+challenge.rule+'. Cocokkan digit tepat posisi dan digit benar yang berpindah.';const vault=document.createElement('div');vault.className='rr-lock-vault rr-lock-world-'+challenge.world+(challenge.boss?' is-boss':'');const dial=document.createElement('div');dial.className='rr-lock-dial';dial.innerHTML=art?.vaultDialSvg?art.vaultDialSvg(false):'<i class="bi bi-lock-fill"></i>';const legend=document.createElement('div');legend.className='rr-lock-legend';legend.innerHTML='<span><i class="rr-dot is-ok"></i> Tepat posisi</span><span><i class="rr-dot is-near"></i> Beda posisi</span><span>Sisa uji: <strong class="rr-lock-tries">'+challenge.attempts+'</strong></span>';const display=document.createElement('strong');display.className='rr-lock-display';display.textContent='\u00b7'.repeat(digits);const helper=document.createElement('small');helper.className='rr-lock-helper text-muted';helper.textContent='Ketik '+digits+' angka lalu tekan "Uji kombinasi" untuk memeriksa petunjuk.';const keypad=document.createElement('div');keypad.className='rr-lock-keypad';const history=document.createElement('ol');history.className='rr-lock-history';const confirm=makeButton('Uji kombinasi',()=>{if(locked||guess.length!==digits){setStatus('Masukkan '+digits+' angka terlebih dahulu sebelum menekan Uji kombinasi.');return;}attempt++;const exact=guess.split('').filter((d,i)=>d===code[i]).length,unmatched=code.split('').filter((d,i)=>guess[i]!==d);let present=0;guess.split('').forEach((d,i)=>{if(d!==code[i]){const hit=unmatched.indexOf(d);if(hit>=0){present++;unmatched.splice(hit,1);}}});const line=document.createElement('li');line.innerHTML='<strong>'+guess+'</strong> <span class="rr-lock-pill is-ok">● '+exact+' tepat</span> <span class="rr-lock-pill is-near">◐ '+present+' geser</span>';history.prepend(line);const triesLeft=Math.max(0,challenge.attempts-attempt);const triesEl=legend.querySelector('.rr-lock-tries');if(triesEl)triesEl.textContent=String(triesLeft);state.moves++;updateHud();if(exact===digits){locked=true;dial.innerHTML=art?.vaultDialSvg?art.vaultDialSvg(true):'<i class="bi bi-unlock-fill"></i>';dial.classList.add('is-open');art?.burst?.(vault,'coin',10);sfx('unlock');win('Kunci terbuka setelah '+attempt+' percobaan.',Math.max(150,500-attempt*45));}else if(attempt>=challenge.attempts){locked=true;sfx('lose');finishGame('lost',{message:'Jatah '+challenge.attempts+' uji kombinasi habis. Susun kembali bukti posisi dan digit.'});}else{guess='';display.textContent='\u00b7'.repeat(digits);sfx('click');setStatus('Cek hasil pill ● tepat / ◐ geser untuk menyusun tebakan berikutnya.');}});vault.append(dial,legend,display,helper,keypad,confirm,history);box.append(createLevelWorldBanner(state.level,challenge.boss?'Boss \u00b7 '+digits+' roda, '+challenge.attempts+' uji':'Dunia '+challenge.worldName+' \u00b7 '+challenge.rule),vault);for(let d=0;d<10;d++)keypad.append(makeButton(String(d),()=>{if(locked||guess.length>=digits)return;guess+=String(d);display.textContent=guess.padEnd(digits,'\u00b7');}));keypad.append(makeButton('⌫',()=>{if(locked)return;guess=guess.slice(0,-1);display.textContent=guess.padEnd(digits,'\u00b7');}));
    } else if(mechanic==='balance'){
      const cfg = batch5Config('balance-bridge', state.level, state.difficulty);
      const count = cfg.spanCount, loads = cfg.loads, fragile = new Set(cfg.fragileIndices), supports = Array(count).fill(null);
      const costOf = { wood: 2, bamboo: 3, steel: 4 };
      const selfOf = { wood: 3, bamboo: 3, steel: 5 };
      const adjOf = { wood: 1, bamboo: 2, steel: 2 };
      let material = 'wood', spent = 0, testsLeft = cfg.maxTests;
      const stage = document.createElement('div');
      stage.className = 'rr-bb-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const construction = document.createElement('div'); construction.className = 'rr-bridge rr-bridge-world-' + cfg.world;
      construction.innerHTML =
        '<svg class="rr-bridge-bg" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">' +
        '<path d="M0 95 Q120 45 260 88 T600 72 V180 H0 Z" fill="rgba(96,128,99,0.28)"/>' +
        '<path d="M0 112 Q180 86 340 112 T600 105 V180 H0 Z" fill="rgba(70,115,122,0.42)"/>' +
        '<path d="M0 138 Q90 128 180 138 T360 138 T540 138 T600 138" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="2"/>' +
        '</svg>';
      const span = document.createElement('div'); span.className = 'rr-bridge-span';
      span.style.gridTemplateColumns = 'repeat(' + count + ', minmax(0, 1fr))';
      const bank = document.createElement('div'); bank.className = 'rr-bridge-bank';
      bank.innerHTML = '<span class="rr-bridge-flag is-start"><i class="bi bi-flag-fill"></i> Mulai</span><span class="rr-bridge-flag is-end"><i class="bi bi-flag-checkered"></i> Tujuan</span>';
      const truck = document.createElement('i'); truck.className = 'bi bi-truck rr-bridge-truck'; truck.setAttribute('aria-hidden', 'true');
      construction.append(span, bank, truck);
      const statusLine = document.createElement('strong'); statusLine.className = 'rr-bridge-status';
      const controls = document.createElement('div'); controls.className = 'rr-bridge-controls';
      stage.append(construction, statusLine, controls);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Boss · ' + count + ' bentang, ' + cfg.budget + ' koin' : cfg.rule), stage);
      prompt.textContent = 'BALANCE BRIDGE · ' + cfg.worldName + '. Rancang penyangga dalam anggaran agar kendaraan melintas aman.';

      const render = () => {
        span.replaceChildren();
        for (let i = 0; i < count; i++) {
          const section = document.createElement('button');
          section.type = 'button';
          section.className = 'rr-bridge-segment' + (fragile.has(i) ? ' is-fragile' : '');
          section.innerHTML = '<span class="rr-bridge-load"><i class="bi bi-box-seam"></i> ' + loads[i] + (fragile.has(i) ? ' !' : '') + '</span><span class="rr-bridge-support ' + (supports[i] || '') + '">' + (art?.bridgeMaterialSvg ? art.bridgeMaterialSvg(supports[i] || 'none') : (supports[i] ? '▥' : '＋')) + '</span>';
          section.setAttribute('aria-label', 'Bentang ' + (i + 1) + ', beban ' + loads[i] + (fragile.has(i) ? ', rapuh' : '') + ', ' + (supports[i] || 'kosong'));
          listen(section, 'click', () => {
            if (state.paused || state.finished) return;
            if (supports[i]) { spent -= costOf[supports[i]]; supports[i] = null; }
            else {
              const c = costOf[material];
              if (spent + c > cfg.budget) { setStatus('Anggaran tidak cukup. Pilih material lebih hemat atau lepas satu penyangga.'); sfx('error'); return; }
              supports[i] = material; spent += c;
            }
            state.moves++; sfx('click'); updateHud(); render();
          });
          span.append(section);
        }
        statusLine.textContent = 'Anggaran ' + spent + '/' + cfg.budget + ' koin · Sisa uji ' + testsLeft + '/' + cfg.maxTests + (cfg.fragileIndices.length ? ' · Ruas bertanda ! rapuh (−1 kapasitas)' : '');
      };
      const matSpec = document.createElement('div'); matSpec.className = 'rr-bridge-spec';
      matSpec.innerHTML = '<span><strong>Kayu</strong> 2 koin (kuat 3, +1 kiri/kanan)</span>' + (cfg.allowArch ? '<span><strong>Bambu</strong> 3 koin (kuat 3, +2 kiri/kanan)</span>' : '') + '<span><strong>Baja</strong> 4 koin (kuat 5, +2 kiri/kanan)</span>';
      stage.insertBefore(matSpec, controls);
      const syncMatButtons = () => {
        wood.classList.toggle('is-active-mat', material === 'wood');
        steel.classList.toggle('is-active-mat', material === 'steel');
        if (bambooBtn) bambooBtn.classList.toggle('is-active-mat', material === 'bamboo');
      };
      let bambooBtn = null;
      const wood = makeButton('Kayu · 2 koin', () => { material = 'wood'; syncMatButtons(); render(); }); wood.className = 'btn btn-soft btn-sm';
      const steel = makeButton('Baja · 4 koin', () => { material = 'steel'; syncMatButtons(); render(); }); steel.className = 'btn btn-soft btn-sm';
      controls.append(wood);
      if (cfg.allowArch) {
        bambooBtn = makeButton('Bambu · 3 koin', () => { material = 'bamboo'; syncMatButtons(); render(); }); bambooBtn.className = 'btn btn-soft btn-sm';
        controls.append(bambooBtn);
      }
      syncMatButtons();
      controls.append(steel, makeButton('Uji kendaraan', () => {
        if (state.paused || state.finished) return;
        state.moves++; testsLeft--;
        const caps = loads.map((_, i) => {
          let s = supports[i] ? selfOf[supports[i]] : 0;
          if (i > 0 && supports[i - 1]) s += adjOf[supports[i - 1]];
          if (i < count - 1 && supports[i + 1]) s += adjOf[supports[i + 1]];
          if (fragile.has(i)) s -= 1;
          return s;
        });
        const weak = caps.findIndex((v, i) => v < loads[i]);
        updateHud(); render();
        if (weak >= 0) {
          span.children[weak]?.classList.add('is-weak');
          sfx('error');
          if (testsLeft <= 0) {
            finishGame('lost', { message: 'Batas uji jembatan habis. Bentang ' + (weak + 1) + ' belum menahan beban ' + loads[weak] + '.' });
          } else {
            setStatus('Bentang ' + (weak + 1) + ' kurang kuat (' + caps[weak] + '/' + loads[weak] + '). Perkuat atau geser penyangga!');
          }
        } else {
          truck.classList.add('is-crossing'); sfx('win');
          later(() => win('Kendaraan melintas aman di ' + cfg.worldName + '! Biaya ' + spent + '/' + cfg.budget + ' koin.', Math.max(180, 560 - spent * 12 + testsLeft * 25)), 850);
        }
      }));
      state.pauseHandler = (paused) => truck.classList.toggle('is-paused', paused);
      addHintControl(() => {
        const idx = cfg.solution.findIndex((t, i) => t !== 'none' && supports[i] !== t);
        if (idx === -1) { setStatus('Rancangan sudah kuat! Tekan Uji kendaraan.'); return true; }
        setStatus('Petunjuk: bentang ' + (idx + 1) + ' disarankan memakai penyangga ' + ({ wood: 'Kayu', bamboo: 'Bambu', steel: 'Baja' }[cfg.solution[idx]]) + '.');
        return true;
      });
      render();
    } else if(mechanic==='market'){
      const cfg = batch5Config('market-maker', state.level, state.difficulty);
      const products = cfg.products.map((p) => ({ ...p }));
      const refPrices = products.map((p) => p.price);
      const sales = Array(products.length).fill(0);
      let cash = cfg.startingCash, revenue = 0, costs = cfg.upkeepCost, served = 0, satisfied = 0, queue = [], phaseTwo = false;

      const wrap = document.createElement('div'); wrap.className = 'rr-market rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const bannerHost = document.createElement('div'); bannerHost.style.gridColumn = '1 / -1';
      bannerHost.append(createLevelWorldBanner(state.level, cfg.boss ? 'Festival · laba ' + cfg.targetProfit + ' koin' : cfg.rule));
      const shop = document.createElement('div'); shop.className = 'rr-market-scene';
      shop.innerHTML = '<div class="rr-market-sign"><i class="bi bi-shop-window"></i><span>' + cfg.worldName + '</span><small>Simulasi koin virtual (tanpa uang nyata)</small></div><div class="rr-market-trend"></div><div class="rr-market-shelves"></div><div class="rr-market-customers" aria-live="polite"></div>';
      const kpis = document.createElement('div'); kpis.className = 'rr-market-kpis';
      const productsEl = document.createElement('section'); productsEl.className = 'rr-market-products';
      const side = document.createElement('aside'); side.className = 'rr-market-side';
      const orders = document.createElement('section'); orders.className = 'rr-market-orders';
      const supplier = document.createElement('section'); supplier.className = 'rr-market-supplier';
      const footer = document.createElement('div'); footer.className = 'rr-market-goal';
      wrap.append(bannerHost, shop, kpis, productsEl, side); side.append(orders, supplier, footer);
      box.replaceWith(wrap);
      prompt.textContent = cfg.worldName + ': kelola stok dari pemasok dan harga rak, lalu layani pelanggan di kasir hingga target laba koin tercapai.';

      const kpi = (label) => {
        const el = document.createElement('div'); el.className = 'rr-market-kpi';
        const a = document.createElement('span'); a.textContent = label;
        const b = document.createElement('strong'); el.append(a, b); kpis.append(el); return b;
      };
      const cashEl = kpi('Modal koin'), revEl = kpi('Omzet'), costEl = kpi(cfg.upkeepCost ? 'Biaya + sewa' : 'Biaya stok'), profitEl = kpi('Laba bersih');
      const shelf = shop.querySelector('.rr-market-shelves'), people = shop.querySelector('.rr-market-customers'), trendEl = shop.querySelector('.rr-market-trend');
      const currentEvent = () => (phaseTwo && cfg.eventTwo ? cfg.eventTwo : cfg.eventOne);

      productsEl.innerHTML = '<h3><i class="bi bi-box-seam"></i> Rak &amp; harga</h3><p class="small text-muted">Atur harga sebelum melayani. Harga terlalu tinggi dapat membuat pelanggan pergi.</p>';
      const cards = products.map((p) => {
        const card = document.createElement('article'); card.className = 'rr-market-product';
        const pSvg = art?.productSvg ? art.productSvg(p.name) : '<i class="bi ' + p.icon + '"></i>';
        card.innerHTML = '<div class="rr-market-product-art">' + pSvg + '</div><div class="rr-market-product-copy"><h4></h4><p></p><div class="rr-market-price"></div><input aria-label="Harga jual ' + p.name + '" type="range" min="' + (p.cost + 1) + '" max="' + (p.cost + 9) + '" value="' + p.price + '"><div class="rr-market-stock"></div><div class="rr-market-stock-bar"><i></i></div></div>';
        card.querySelector('h4').textContent = p.name; card.querySelector('p').textContent = 'Modal/unit: ' + p.cost + ' koin';
        const price = card.querySelector('.rr-market-price'), stock = card.querySelector('.rr-market-stock'), stockFill = card.querySelector('.rr-market-stock-bar i'), range = card.querySelector('input');
        listen(range, 'input', () => { p.price = Number(range.value); price.textContent = 'Harga jual · ' + p.price + ' koin'; });
        shelf.append(Object.assign(document.createElement('span'), { className: 'rr-market-shelf-item', innerHTML: '<span class="rr-shelf-svg">' + pSvg + '</span><small>' + p.name + '</small>' }));
        productsEl.append(card);
        return { card, price, stock, stockFill };
      });
      const update = () => {
        const profit = revenue - costs, ev = currentEvent();
        trendEl.innerHTML = '<i class="bi bi-cloud-sun"></i> <strong>' + ev.label + '</strong><small>' + ev.note + '</small>';
        cashEl.textContent = cash + ' koin'; revEl.textContent = revenue + ' koin'; costEl.textContent = costs + ' koin';
        profitEl.textContent = (profit >= 0 ? '+' : '') + profit + ' koin';
        products.forEach((p, i) => {
          cards[i].price.textContent = 'Harga jual · ' + p.price + ' koin';
          cards[i].stock.textContent = 'Stok: ' + p.stock + ' unit';
          if (cards[i].stockFill) cards[i].stockFill.style.width = Math.min(100, p.stock * 16) + '%';
          cards[i].card.classList.toggle('is-low', p.stock <= 1);
          cards[i].card.classList.toggle('is-trend', ev.boostIndex === i);
        });
        footer.innerHTML = 'Target <strong>' + cfg.targetProfit + ' koin laba</strong><span>' + served + '/' + cfg.customerGoal + ' pelanggan · ' + Math.max(0, cfg.timeLimit - state.seconds) + ' dtk</span><div class="rr-market-progress"><i style="width:' + Math.min(100, Math.max(0, (profit / cfg.targetProfit) * 100)) + '%"></i></div>';
      };
      const makeCustomers = () => {
        const ev = currentEvent(), count = Math.min(3, 2 + Math.floor(cfg.level / 12));
        return Array.from({ length: count }, (_, idx) => {
          const pi = ev.boostIndex >= 0 && idx === 0 ? ev.boostIndex : (cfg.level + served + idx) % products.length;
          const qty = 1 + ((cfg.level + served + idx) % 2);
          const budget = refPrices[pi] + (ev.boostIndex === pi ? ev.bonusBudget : 0) + cfg.budgetJitter + ((served + idx) % 2);
          return { product: pi, qty, budget: Math.max(products[pi].cost + 2, budget), name: ['Ayu', 'Bima', 'Nara', 'Dina', 'Raka'][((served + idx) % 5)] };
        });
      };
      const drawOrders = () => {
        orders.replaceChildren();
        const h = document.createElement('h3'); h.innerHTML = '<i class="bi bi-person-walking"></i> Pelanggan &amp; kasir'; orders.append(h);
        if (!queue.length) {
          const note = document.createElement('p'); note.className = 'rr-market-empty'; note.textContent = 'Antrean berikutnya sedang menuju toko…'; orders.append(note); return;
        }
        queue.forEach((o, index) => {
          const p = products[o.product], card = document.createElement('article'); card.className = 'rr-market-order';
          const mood = p.price <= o.budget ? 'happy' : 'sad';
          card.innerHTML = '<div class="rr-market-customer"><span class="rr-market-avatar">' + (art?.customerFigure ? art.customerFigure(index + served, mood) : '<i class="bi bi-person-fill"></i>') + '</span><div><strong></strong><span></span></div></div>';
          card.querySelector('.rr-market-customer > div > strong').textContent = o.name;
          card.querySelector('.rr-market-customer > div > span').textContent = o.qty + '× ' + p.name + ' · budget ' + o.budget + ' koin/unit';
          const serve = makeButton('Layani di kasir', () => checkout(index)); serve.className = 'btn btn-primary btn-sm';
          card.append(serve); orders.append(card);
        });
        if (people && art?.customerFigure) {
          people.innerHTML = queue.slice(0, 3).map((o, idx) => {
            const p = products[o.product];
            return '<div class="rr-shop-customer is-arriving"><span class="rr-shop-bubble">' + o.qty + '× ' + p.name + '</span>' + art.customerFigure(idx + served, p.price <= o.budget ? 'happy' : 'sad') + '<small>' + o.name + '</small></div>';
          }).join('');
        }
      };
      const checkout = (index) => {
        if (state.paused || state.finished) return;
        const o = queue[index], p = products[o.product];
        state.moves++;
        if (p.stock < o.qty) { setStatus('Stok ' + p.name + ' kurang. Pesan dari pemasok dulu.'); sfx('error'); updateHud(); return; }
        if (p.price > o.budget) {
          queue.splice(index, 1);
          art?.floatText?.(shop, o.name + ' batal (mahal)', 'error');
          setStatus(o.name + ' batal membeli karena harga di atas budget.'); sfx('error'); drawOrders(); updateHud(); return;
        }
        const saleTotal = o.qty * p.price;
        p.stock -= o.qty; cash += saleTotal; revenue += saleTotal; costs += o.qty * p.cost; sales[o.product] += o.qty;
        served++; satisfied++; state.score += o.qty * (p.price - p.cost) * 20 + 50;
        if (cfg.eventTwo && !phaseTwo && served >= Math.floor(cfg.customerGoal / 2)) { phaseTwo = true; setStatus('Tren berubah menjadi: ' + cfg.eventTwo.label + '!'); }
        art?.burst?.(shop, 'coin', 8);
        art?.floatText?.(shop, '+' + saleTotal + ' koin (' + o.name + ')', 'gold');
        sfx('coin'); queue.splice(index, 1);
        if (queue.length < 2) queue.push(...makeCustomers());
        update(); drawOrders(); updateHud();
        if (revenue - costs >= cfg.targetProfit && served >= cfg.customerGoal) {
          win(cfg.worldName + ' mencapai target laba koin dengan ' + satisfied + ' transaksi!', Math.round(state.score), [
            { label: 'Omzet', value: revenue + ' koin' },
            { label: 'Biaya', value: costs + ' koin' },
            { label: 'Laba bersih', value: (revenue - costs) + ' koin' },
          ]);
        }
      };
      supplier.innerHTML = '<h3><i class="bi bi-truck"></i> Pasokan barang</h3><p class="small text-muted">Pesan stok dari pemasok memakai modal koin toko.</p>';
      products.forEach((p) => {
        const row = document.createElement('div'); row.className = 'rr-market-supply-row';
        const name = document.createElement('span'); name.textContent = p.name + ' (' + p.cost + '/unit)';
        const order = makeButton('Terima 3 unit', () => {
          if (state.paused || state.finished) return;
          const bill = p.cost * 3;
          if (cash < bill) { setStatus('Modal koin belum cukup untuk stok ' + p.name + '.'); sfx('error'); return; }
          cash -= bill; p.stock += 3; state.moves++; sfx('click'); updateHud(); update();
        });
        order.className = 'btn btn-soft btn-sm'; row.append(name, order); supplier.append(row);
      });
      const settings = document.createElement('div'); settings.className = 'rr-market-controls';
      settings.append(makeButton('Undang pelanggan', () => { if (queue.length < 3) { queue.push(...makeCustomers().slice(0, 3 - queue.length)); drawOrders(); update(); } }));
      side.append(settings);
      queue = makeCustomers(); update(); drawOrders();
      const deadline = window.setInterval(() => {
        if (!state.running || state.paused || state.finished) return;
        update();
        if (state.seconds >= cfg.timeLimit && !state.finished) {
          cleanup.splice(0).forEach((fn) => fn());
          finishGame('lost', { message: 'Waktu toko hari ini berakhir. Laba bersih: ' + (revenue - costs) + ' koin.' });
        }
      }, 500);
      cleanup.push(() => window.clearInterval(deadline));
    } else if(mechanic==='maze'){
      const challenge=buildMazeGardenLevel(state.level,state.difficulty),size=challenge.size,goal=challenge.goal,passages=new Set(challenge.passages),keyCells=new Set(challenge.keyCells),collected=new Set();let pos=0;
      const edge=(a,b)=>a<b?a+':'+b:b+':'+a;
      const neighbors=index=>[index%size?index-1:-1,index%size<size-1?index+1:-1,index>=size?index-size:-1,index<size*(size-1)?index+size:-1].filter(n=>n>=0);
      prompt.textContent='MAZE GARDEN · Temukan semua kunci dalam urutan bebas, lalu kembali ke gerbang. Lorong tertutup tidak dapat dilewati; setiap dunia menambah ukuran dan jumlah penanda.';
      const map=document.createElement('div');map.className='rr-maze-grid rr-maze-world-'+challenge.world;map.style.gridTemplateColumns='repeat('+size+',minmax(0,1fr))';
      box.appendChild(createLevelWorldBanner(state.level,challenge.boss?'Tantangan puncak · kumpulkan '+challenge.keyCount+' kunci lalu buka gerbang':'Dunia '+challenge.worldName+' · '+challenge.keyCount+' kunci · '+challenge.rule));box.append(map);const grid=[];
      const render=()=>grid.forEach((button,i)=>{const row=Math.floor(i/size),col=i%size,up=i>=size&&passages.has(edge(i,i-size)),right=col<size-1&&passages.has(edge(i,i+1)),down=i<size*(size-1)&&passages.has(edge(i,i+size)),left=col>0&&passages.has(edge(i,i-1)),isKey=keyCells.has(i)&&!collected.has(i);button.innerHTML=i===pos?(art?.explorerFigure?art.explorerFigure():'<i class="bi bi-person-walking"></i>'):i===goal?'<i class="bi '+(collected.size===keyCells.size?'bi-door-open-fill':'bi-door-closed')+'"></i>':isKey?'<i class="bi bi-key-fill"></i>':collected.has(i)?'<i class="bi bi-check-lg"></i>':'';button.classList.toggle('is-player',i===pos);button.classList.toggle('is-key',isKey);button.classList.toggle('is-exit',i===goal);button.classList.toggle('is-visited',collected.has(i));button.classList.toggle('wall-top',!up);button.classList.toggle('wall-right',!right);button.classList.toggle('wall-bottom',!down);button.classList.toggle('wall-left',!left);button.dataset.cellIndex=String(i);button.dataset.links=neighbors(i).filter(next=>passages.has(edge(i,next))).join(',');button.setAttribute('aria-label',i===pos?'Penjelajah':i===goal?'Gerbang keluar':isKey?'Lentera kunci':collected.has(i)?'Kunci terkumpul':'Lorong taman, petak '+(row+1)+', '+(col+1));});
      for(let i=0;i<size*size;i++){const button=makeButton('',()=>{if(state.finished||state.paused)return;const links=(button.dataset.links||'').split(',');if(!links.includes(String(pos))){miss('Dinding menutup lorong itu. Cari sambungan yang terbuka dari petakmu.');return;}pos=i;state.moves++;if(keyCells.has(i))collected.add(i);state.score+=keyCells.has(i)?60:2;render();updateHud();if(i===goal){if(collected.size===keyCells.size)win('Semua lentera kunci terkumpul. Gerbang taman terbuka.',Math.max(160,520-state.moves*6),[{label:'Lentera',value:collected.size+'/'+keyCells.size},{label:'Dunia',value:challenge.worldName}]);else setStatus('Gerbang masih tertutup. Kunci terkumpul '+collected.size+'/'+keyCells.size+'. Jelajahi lorong lain lalu kembali.');}else if(keyCells.has(i))setStatus('Lentera kunci ditemukan · '+collected.size+'/'+keyCells.size+'.');else setStatus('Lorong terpetakan. Kunci '+collected.size+'/'+keyCells.size+' · gerbang di ujung taman.');});button.className='rr-maze-cell';grid.push(button);map.append(button);}
      addHintControl(()=>{const target=[...keyCells].find(cell=>!collected.has(cell))??goal;setStatus('Petunjuk: penanda berikutnya berada di petak '+(Math.floor(target/size)+1)+','+(target%size+1)+'. Bergerak hanya mengikuti lorong yang terbuka.');return true;});
      const onMazeKey=event=>{if(state.finished||state.paused||event.repeat)return;const at=pos,delta=event.key==='ArrowLeft'||event.key==='a'?-1:event.key==='ArrowRight'||event.key==='d'?1:event.key==='ArrowUp'||event.key==='w'?-size:event.key==='ArrowDown'||event.key==='s'?size:0;if(!delta)return;const next=at+delta;if(next<0||next>=size*size||Math.abs(next%size-at%size)>1)return;event.preventDefault();grid[next]?.click();};window.addEventListener('keydown',onMazeKey);cleanup.push(()=>window.removeEventListener('keydown',onMazeKey));render();
    } else if(mechanic==='treasure'){
      const challenge=buildRuangRasaCampaignLevel(slug,state.level,state.difficulty),size=challenge.size,treasure=challenge.treasure,clueOne=challenge.clueCells[0],clueTwo=challenge.clueCells[1],clueThree=challenge.clueCells[2],clueCells=new Set(challenge.clueCells),opened=new Set(),cells=[];let clues=0,foundTreasure=false,limit=challenge.limit;
      const row=Math.floor(treasure/size)+1,column=treasure%size+1;
      prompt.textContent='TREASURE MAP \u00b7 '+challenge.rule+'. Selidiki fragmen dan peti dengan giliran terbatas.';
      const map=document.createElement('div');map.className='rr-treasure-map';map.style.gridTemplateColumns='repeat('+size+',minmax(0,1fr))';
      const totalClues=clueCells.size;
      const fragBar=document.createElement('div');fragBar.className='rr-treasure-frags';
      const clue=document.createElement('div');clue.className='rr-treasure-clue';
      const status=document.createElement('strong');status.className='rr-treasure-status';
      box.append(createLevelWorldBanner(state.level,challenge.boss?'Boss \u00b7 buka seluruh '+totalClues+' fragmen sebelum verifikasi peti':'Dunia '+challenge.worldName+' \u00b7 '+challenge.rule),fragBar,clue,map,status);
      const updateClue=()=>{
        const hasA=opened.has(clueOne),hasB=opened.has(clueTwo),hasC=clueThree!==undefined&&opened.has(clueThree);
        const slots=[['A',hasA,'Baris '+row],['B',hasB,'Kolom '+column]];
        if(clueThree!==undefined)slots.push(['C',hasC,'Sektor '+(Math.floor(row/2)+1)]);
        fragBar.innerHTML=(art?.compassRoseSvg?art.compassRoseSvg():'')+slots.map(([id,ok,txt])=>'<span class="rr-frag-slot'+(ok?' is-found':'')+'"><strong>Fragmen '+id+'</strong><small>'+(ok?txt:'Belum terbuka')+'</small></span>').join('')+'<span class="rr-frag-chest">'+(art?.treasureChestSvg?art.treasureChestSvg(foundTreasure&&clues===totalClues):'')+'</span>';
        const allOpen=clues===totalClues;
        clue.innerHTML=allOpen?'<i class="bi bi-stars"></i> <strong>Peta lengkap!</strong> '+(foundTreasure?'Harta siap diverifikasi!':'Peti berada tepat di perpotongan <strong>Baris '+row+', Kolom '+column+'</strong>.'):'<i class="bi bi-compass"></i> Buka '+totalClues+' fragmen peta untuk melihat perpotongan baris dan kolom peti.';
      };
      const render=()=>{const allOpen=clues===totalClues;cells.forEach((button,i)=>{const isOpen=opened.has(i);const isClue=clueCells.has(i);const r=Math.floor(i/size)+1,c=(i%size)+1;button.textContent=!isOpen?'?':i===treasure?'▣':isClue?'✦':'·';button.disabled=isOpen;button.classList.toggle('is-open',isOpen);button.classList.toggle('is-clue',isOpen&&isClue);button.classList.toggle('is-treasure',isOpen&&i===treasure);button.classList.toggle('is-crosshair',allOpen&&!isOpen&&(r===row||c===column));button.setAttribute('aria-label',!isOpen?'Lokasi baris '+r+' kolom '+c:i===treasure?'Peti harta ditemukan':isClue?'Fragmen peta ditemukan':'Kosong');});updateClue();status.textContent='Fragmen '+clues+'/'+totalClues+' · Peti '+(foundTreasure?'ditemukan':'belum ditemukan')+' · Giliran '+Math.max(0,limit-state.moves)+'/'+limit;};
      const search=(i)=>{if(opened.has(i)||state.finished)return;opened.add(i);state.moves++;if(clueCells.has(i)){clues++;state.score+=60;sfx('score');art?.burst?.(fragBar,'sparkle',6);setStatus('Fragmen '+clues+'/'+totalClues+' ditemukan! Periksa kotak fragmen di atas peta.');}else if(i===treasure){foundTreasure=true;state.score+=100;sfx('unlock');art?.burst?.(map,'coin',9);setStatus(clues===totalClues?'Peti terverifikasi dengan peta lengkap!':'Peti harta ditemukan! Buka sisa fragmen untuk verifikasi.');}else{sfx('move');setStatus('Lokasi ini kosong. Gunakan petunjuk fragmen untuk memilih berikutnya.');}updateHud();render();if(clues===totalClues&&foundTreasure){win('Seluruh '+totalClues+' fragmen mengonfirmasi koordinat peti. Ekspedisi berhasil!',Math.max(150,500-state.moves*18));}else if(state.moves>=limit)finishGame('lost',{message:'Giliran habis sebelum koordinat peti terverifikasi. Coba baca fragmen peta lebih awal.'});};
      for(let i=0;i<size*size;i++){const button=makeButton('?',()=>search(i));button.className='rr-treasure-cell';cells.push(button);map.append(button);}
      addHintControl(()=>{const target=challenge.clueCells.find(cell=>!opened.has(cell))??treasure;if(opened.has(target))return false;search(target);return true;});
      render();
    } else if(mechanic==='rescue'){
      const challenge=buildRuangRasaCampaignLevel(slug,state.level,state.difficulty),incident={animal:challenge.animal,place:challenge.place,stress:challenge.stress,quiet:challenge.quiet,budget:challenge.budget,scene:challenge.rule+'; setiap pilihan harus menjaga jarak dan mengurangi risiko.'};let actions=incident.budget,stress=incident.stress,called=false,secured=false,quiet=0,carrier=false,observed=false,habitatReady=false,done=false;
      prompt.textContent='WILDLIFE RESCUE \u00b7 '+challenge.rule+'. Susun respons aman sesuai arahan penolong.';
      const scene=document.createElement('section');scene.className='rr-rescue-scene';
      const animalKind=/kura-kura/i.test(incident.animal)?'turtle':/burung|bangau|elang/i.test(incident.animal)?'bird':/air|berang-berang/i.test(incident.animal)?'water':/biawak|trenggiling/i.test(incident.animal)?'scaled':'mammal';
      const animalArt={
        bird:'<svg viewBox="0 0 64 64" focusable="false"><path d="M12 37c8-13 22-17 33-8l8 9-8 7H27l-9 6-3-9Z" fill="currentColor"/><circle cx="43" cy="25" r="9" fill="currentColor"/><path d="m50 24 10 4-10 4M18 40l-8-6 3 11m17 4-1 8m13-8 2 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="23" r="1.5" fill="#fffdf5"/></svg>',
        turtle:'<svg viewBox="0 0 64 64" focusable="false"><ellipse cx="30" cy="36" rx="19" ry="14" fill="currentColor"/><path d="M18 28c6-7 19-7 25 0v16c-7 7-19 7-25 0Zm7 0 6 7 7-7m-13 16 6-9 7 9M46 34c7-4 12 0 11 5-1 4-6 5-11 2M16 30l-7-5m7 20-7 5m12-25-1-7m16 7 2-7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        water:'<svg viewBox="0 0 64 64" focusable="false"><path d="M10 39c9-14 25-19 39-10l8 7-8 9H27l-8 7-4-9Z" fill="currentColor"/><circle cx="45" cy="27" r="9" fill="currentColor"/><path d="M12 40c-8 2-9 9-4 11m42-25 9 3-9 4M22 47l-2 8m16-8 1 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="25" r="1.5" fill="#fffdf5"/></svg>',
        scaled:'<svg viewBox="0 0 64 64" focusable="false"><path d="M11 39c7-13 22-18 36-10l7 8-8 9H27l-9 7-3-9Z" fill="currentColor"/><path d="m18 34 5-5m2 10 6-7m1 12 6-8m1 12 5-7m2-16 8-5 2 10m-35 19-3 7m15-8-1 8" fill="none" stroke="#fffdf5" stroke-opacity=".65" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="47" cy="27" r="1.5" fill="#fffdf5"/></svg>',
        mammal:'<svg viewBox="0 0 64 64" focusable="false"><path d="M13 39c7-14 22-18 36-9l5 8-8 9H27l-9 7-3-9Z" fill="currentColor"/><circle cx="45" cy="28" r="9" fill="currentColor"/><path d="m41 20 1-8 7 7m6 10 7 3-7 4M20 48l-2 8m17-8 1 8m8-10 4 8M13 39c-7 1-9 6-8 10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="26" r="1.5" fill="#fffdf5"/></svg>'
      }[animalKind];
      scene.innerHTML='<div class="rr-rescue-scene-top"><span class="rr-rescue-weather"><i class="bi bi-tree-fill"></i> '+incident.place+'</span><span class="rr-rescue-case">'+(art?.explorerFigure?art.explorerFigure():'')+' KASUS '+String(state.level).padStart(2,'0')+'</span></div><div class="rr-rescue-animal"><span class="rr-rescue-animal-art" aria-hidden="true">'+animalArt+'</span><div><small>Satwa ditemukan</small><strong>'+incident.animal+'</strong><span>'+incident.scene+'</span></div><span class="rr-rescue-stress" aria-live="polite"></span></div><div class="rr-rescue-gauges"></div><div class="rr-rescue-operations"></div><p class="rr-rescue-ethics">Jaga jarak, kurangi gangguan, dan hubungi penolong satwa yang kompeten. Simulasi ini tidak menggantikan arahan profesional.</p>';
      const gauges=scene.querySelector('.rr-rescue-gauges'),operations=scene.querySelector('.rr-rescue-operations'),stressLabel=scene.querySelector('.rr-rescue-stress'),cards=[];box.replaceChildren(createLevelWorldBanner(state.level,challenge.boss?'Boss \u00b7 rangkaian evakuasi khusus':'Dunia '+challenge.worldName+' \u00b7 '+challenge.rule),scene);
      const definitions=[
        {id:'call',icon:'bi-telephone-inbound',title:'Hubungi penolong',desc:'Minta arahan dari petugas atau organisasi satwa setempat.'},
        {id:'secure',icon:'bi-shield-check',title:'Amankan area',desc:'Minta orang menjaga jarak dan hentikan gangguan di sekitar.'},
        {id:'quiet',icon:'bi-volume-mute',title:'Redakan gangguan',desc:'Kurangi suara dan gerakan perlahan di area sekitar.'},
        {id:'carrier',icon:'bi-box2-heart',title:'Siapkan wadah aman',desc:'Siapkan tempat tenang hanya sesuai arahan penolong.'},
      ];if(challenge.observe)definitions.splice(3,0,{id:'observe',icon:'bi-binoculars',title:'Amati dari jauh',desc:'Periksa kondisi dan jalur tanpa mendekati satwa.'});if(challenge.restore)definitions.push({id:'restore',icon:'bi-tree',title:'Pulihkan jalur habitat',desc:'Singkirkan gangguan dari jalur sesuai arahan penolong.'});
      const render=()=>{
        gauges.replaceChildren();[['Waktu tersisa',actions+'/ '+incident.budget],['Area',secured?'Aman':'Perlu diamankan'],['Gangguan',quiet+'/'+incident.quiet],['Bantuan',called?'Dihubungi':'Belum dihubungi'],['Pengamatan',challenge.observe?(observed?'Selesai':'Diperlukan'):'Tidak diperlukan'],['Jalur habitat',challenge.restore?(habitatReady?'Pulih':'Perlu dipulihkan'):'Aman']].forEach(([label,value])=>{const item=document.createElement('div');item.className='rr-rescue-gauge';item.innerHTML='<span>'+label+'</span><strong>'+value+'</strong>';gauges.append(item);});
        stressLabel.textContent='Tekanan '+stress+'/'+incident.stress;
        cards.forEach(({button,definition})=>{const complete=definition.id==='call'?called:definition.id==='secure'?secured:definition.id==='quiet'?quiet>=incident.quiet:definition.id==='carrier'?carrier:definition.id==='observe'?observed:habitatReady;button.classList.toggle('is-complete',complete);button.disabled=done||complete||actions<=0;button.querySelector('.rr-rescue-action-state').textContent=complete?'Selesai':'Pakai 1 giliran';});
      };
      const spend=()=>{actions--;state.moves++;updateHud();};
      definitions.forEach(definition=>{const button=makeButton('',()=>{if(done||button.disabled)return;if(definition.id==='observe'){observed=true;spend();setStatus('Pengamatan jarak aman selesai. Jalur dan respons satwa lebih mudah dipahami.');}else if(definition.id==='restore'){habitatReady=true;spend();setStatus('Jalur habitat dipulihkan sesuai arahan; ruang aman untuk evakuasi tersedia.');}else if(definition.id==='call'){called=true;spend();setStatus('Bantuan dihubungi. Lanjutkan dengan menjaga area dan mengikuti arahan.');}else if(definition.id==='secure'){secured=true;spend();setStatus('Area diamankan. Jaga jarak dan hindari gerakan mendadak.');}else if(definition.id==='quiet'){if(!secured){spend();stress=Math.min(incident.stress,stress+1);setStatus('Amankan area terlebih dahulu. Gerakan di sekitar masih membuat satwa waspada.');}else{spend();quiet++;stress=Math.max(0,stress-1);setStatus('Gangguan berkurang. Amati kondisinya sebelum mengambil langkah berikutnya.');}}else if(definition.id==='carrier'){if(!called||!secured||quiet<incident.quiet||(challenge.observe&&!observed)||(challenge.restore&&!habitatReady)){spend();setStatus('Wadah baru dapat disiapkan setelah bantuan dihubungi, area aman, dan gangguan cukup reda.');}else{carrier=true;spend();setStatus('Wadah disiapkan mengikuti arahan penolong. Kamu dapat melanjutkan pemeriksaan.');}}render();if(actions<=0&&!carrier){done=true;finishGame('lost',{message:'Waktu respons habis sebelum kondisi evakuasi siap. Coba urutan tindakan yang lebih aman.'});}});button.className='rr-rescue-action';button.innerHTML='<span class="rr-rescue-action-icon"><i class="bi '+definition.icon+'"></i></span><span class="rr-rescue-action-copy"><strong>'+definition.title+'</strong><small>'+definition.desc+'</small><em class="rr-rescue-action-state"></em></span>';cards.push({button,definition});operations.append(button);});
      const evacuate=makeButton('Evakuasi sesuai arahan',()=>{if(done)return;if(!called||!secured||quiet<incident.quiet||!carrier||(challenge.observe&&!observed)||(challenge.restore&&!habitatReady)){setStatus('Evakuasi belum aman. Lengkapi bantuan, pengamanan area, kondisi tenang, dan wadah sesuai arahan.');sfx('hint');return;}done=true;win('Respons aman disusun dan satwa dievakuasi bersama penolong.',Math.max(160,420+actions*35-state.moves*12),[{label:'Satwa',value:incident.animal},{label:'Area diamankan',value:'Ya'},{label:'Gangguan dikurangi',value:quiet+'/'+incident.quiet},{label:'Giliran tersisa',value:String(actions)}]);});evacuate.className='btn btn-primary rr-rescue-evacuate';operations.append(evacuate);
      addHintControl(()=>{setStatus(!called?'Mulai dengan menghubungi penolong satwa.':challenge.observe&&!observed?'Amati satwa dari jarak aman sebelum menata evakuasi.':!secured?'Jaga jarak dan amankan area sebelum tindakan lain.':quiet<incident.quiet?'Kurangi gangguan '+incident.quiet+' kali setelah area aman.':challenge.restore&&!habitatReady?'Pulihkan jalur habitat setelah koordinasi dengan penolong.':!carrier?'Siapkan wadah mengikuti arahan penolong.':'Semua syarat terpenuhi; pilih Evakuasi sesuai arahan.');return true;});render();
    } else if(mechanic==='route'){
      const cfg = batch5Config('star-route', state.level, state.difficulty);
      const size = cfg.size, goal = cfg.goal, rocks = new Set(cfg.rocks), chargers = new Set(cfg.chargers);
      const stars = cfg.stars, starSet = new Set(stars), visited = [0], cells = [];
      let energy = cfg.startEnergy, collectedStars = [];
      const stage = document.createElement('div');
      stage.className = 'rr-sr-stage rr-b5-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const status = document.createElement('strong'); status.className = 'rr-star-status';
      const boardWrap = document.createElement('div'); boardWrap.className = 'rr-star-wrap';
      const lineSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      lineSvg.setAttribute('class', 'rr-star-lines');
      lineSvg.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
      lineSvg.setAttribute('aria-hidden', 'true');
      const board = document.createElement('div'); board.className = 'rr-star-board';
      board.style.gridTemplateColumns = 'repeat(' + size + ', minmax(0, 1fr))';
      boardWrap.append(lineSvg, board);
      const tools = document.createElement('div'); tools.className = 'd-flex justify-content-center gap-2 w-100';
      stage.append(status, boardWrap, tools);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Boss · ' + stars.length + ' bintang' : cfg.rule), stage);
      prompt.textContent = 'STAR ROUTE · ' + cfg.worldName + '. ' + (cfg.orderedMode ? 'Ambil bintang sesuai nomor 1→' + (stars.length - 1) + ' sebelum gerbang.' : 'Kumpulkan semua bintang lalu capai gerbang.');

      const renderLines = () => {
        if (visited.length < 2) { lineSvg.replaceChildren(); return; }
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        poly.setAttribute('points', visited.map((idx) => ((idx % size) + 0.5) + ',' + (Math.floor(idx / size) + 0.5)).join(' '));
        poly.setAttribute('fill', 'none'); poly.setAttribute('stroke', 'rgba(210,174,90,0.85)');
        poly.setAttribute('stroke-width', '0.12'); poly.setAttribute('stroke-linecap', 'round'); poly.setAttribute('stroke-linejoin', 'round');
        lineSvg.replaceChildren(poly);
      };
      const render = () => {
        cells.forEach((b, i) => {
          const v = visited.includes(i), sIdx = stars.indexOf(i), isHead = visited[visited.length - 1] === i;
          b.textContent = isHead ? '✦' : (v ? (i === goal ? '⚑' : '●') : (rocks.has(i) ? '◆' : (chargers.has(i) ? '⚡' : (i === goal ? '⚑' : (sIdx >= 0 ? (cfg.orderedMode ? String(sIdx + 1) : '★') : '·')))));
          b.disabled = rocks.has(i) || v;
          b.classList.toggle('is-visited', v);
          b.classList.toggle('is-head', isHead);
          b.classList.toggle('is-star', starSet.has(i) && !v);
          b.classList.toggle('is-rock', rocks.has(i));
          b.classList.toggle('is-charger', chargers.has(i) && !v);
          b.setAttribute('aria-label', rocks.has(i) ? 'Meteor' : (i === goal ? 'Gerbang tujuan' : (chargers.has(i) ? 'Pengisi energi' : (sIdx >= 0 ? 'Bintang ' + (sIdx + 1) : 'Petak ruang'))));
        });
        renderLines();
        const energyText = cfg.world === 3 ? ' · Energi ' + energy : '';
        status.textContent = 'Bintang ' + collectedStars.length + '/' + stars.length + ' · Sisa langkah ' + Math.max(0, cfg.limit - state.moves) + energyText;
      };
      for (let i = 0; i < size * size; i++) {
        const b = makeButton('', () => {
          if (state.paused || state.finished || state.moves >= cfg.limit) return;
          const last = visited[visited.length - 1];
          const dist = Math.abs((i % size) - (last % size)) + Math.abs(Math.floor(i / size) - Math.floor(last / size));
          if (dist !== 1 || rocks.has(i) || visited.includes(i)) { sfx('error'); setStatus('Pilih petak kosong yang bertetangga langsung.'); return; }
          if (cfg.orderedMode && starSet.has(i) && i !== goal && i !== stars[collectedStars.length]) {
            sfx('hint'); setStatus('Ambil bintang nomor ' + (collectedStars.length + 1) + ' terlebih dahulu.'); return;
          }
          if (i === goal && collectedStars.length < stars.length - 1) {
            sfx('hint'); setStatus('Gerbang terkunci. Kumpulkan semua bintang rute dulu.'); return;
          }
          visited.push(i); state.moves++;
          if (cfg.world === 3) { energy--; if (chargers.has(i)) { energy += cfg.chargerBoost; setStatus('Energi terisi +' + cfg.chargerBoost + '!'); } }
          if (starSet.has(i)) { collectedStars.push(i); state.score += 80; sfx('score'); } else sfx('move');
          updateHud(); render();
          if (i === goal && collectedStars.length === stars.length) {
            win('Rute bintang ' + cfg.worldName + ' berhasil terhubung!', Math.max(180, 520 - state.moves * 12));
          } else if (state.moves >= cfg.limit || (cfg.world === 3 && energy <= 0)) {
            finishGame('lost', { message: energy <= 0 ? 'Energi perjalanan habis. Lewati sel petir untuk mengisi ulang.' : 'Batas langkah tercapai sebelum gerbang bintang.' });
          }
        });
        b.className = 'rr-star-cell'; cells.push(b); board.append(b);
      }
      tools.append(makeButton('Undo langkah', () => {
        if (visited.length <= 1 || state.paused || state.finished) return;
        const removed = visited.pop();
        if (starSet.has(removed)) { collectedStars.pop(); state.score = Math.max(0, state.score - 80); }
        if (cfg.world === 3) { energy++; if (chargers.has(removed)) energy = Math.max(1, energy - cfg.chargerBoost); }
        state.moves = Math.max(0, state.moves - 1); updateHud(); render();
      }));
      addHintControl(() => {
        const nextCell = cfg.solution.find((c) => !visited.includes(c));
        if (nextCell === undefined) return false;
        setStatus('Petunjuk: langkah rute aman berikutnya ada di baris ' + (Math.floor(nextCell / size) + 1) + ', kolom ' + ((nextCell % size) + 1) + '.');
        return true;
      });
      render();
    } else if(mechanic==='tactics'){
      const challenge=buildRuangRasaCampaignLevel(slug,state.level,state.difficulty),target=challenge.target,tiles=challenge.initial.slice(),history=[],buttons=[],size=3;const neighbors=i=>[i%size?i-1:-1,i%size<size-1?i+1:-1,i>=size?i-size:-1,i<size*(size-1)?i+size:-1].filter(n=>n>=0);
      prompt.textContent='TILE TACTICIAN · Geser ubin bertetangga ke ruang kosong untuk menyusun angka 1–8. Rencanakan langkah dan gunakan Undo bila perlu.';const board=document.createElement('div');board.className='rr-tile-board';const targetGuide=document.createElement('div');targetGuide.className='rr-tile-preview';targetGuide.innerHTML='<small>Target susunan</small><div class="rr-tile-mini">'+target.map(v=>'<span class="'+(v===0?'is-empty':'')+'">'+(v||'·')+'</span>').join('')+'</div>';const layoutRow=document.createElement('div');layoutRow.className='rr-tile-layout';layoutRow.append(board,targetGuide);box.append(createLevelWorldBanner(state.level,challenge.boss?'Boss \u00b7 selesaikan dalam '+challenge.moveBudget+' gerakan':'Dunia '+challenge.worldName+' \u00b7 '+challenge.rule),layoutRow);const render=()=>{const blank=tiles.indexOf(0),mov=neighbors(blank);buttons.forEach((b,i)=>{b.textContent=tiles[i]||'·';b.disabled=tiles[i]===0;b.classList.toggle('is-empty',tiles[i]===0);b.classList.toggle('is-movable',mov.includes(i)&&tiles[i]!==0);});};
      for(let i=0;i<9;i++){const b=makeButton('',()=>{const blank=tiles.indexOf(0);if(!neighbors(blank).includes(i))return;history.push(tiles.slice());[tiles[i],tiles[blank]]=[tiles[blank],tiles[i]];state.moves++;state.score+=4;updateHud();render();if(state.moves>challenge.moveBudget){finishGame('lost',{message:'Batas '+challenge.moveBudget+' gerakan dunia '+challenge.worldName+' terlampaui.'});}else if(tiles.every((v,n)=>v===target[n]))win('Seluruh ubin kembali ke susunan target.',Math.max(150,500-state.moves*8));});b.className='rr-tile';buttons.push(b);board.append(b);}const controls=document.createElement('div');controls.className='d-flex justify-content-center gap-2 w-100';controls.append(makeButton('Undo',()=>{const old=history.pop();if(!old)return;tiles.splice(0,tiles.length,...old);state.moves=Math.max(0,state.moves-1);updateHud();render();}));box.append(controls);addHintControl(()=>{const mismatch=tiles.findIndex((v,i)=>v!==target[i]&&v!==0),tile=target[mismatch],at=tiles.indexOf(tile);setStatus('Petunjuk: ubin '+tile+' berada di posisi '+(Math.floor(at/3)+1)+','+(at%3+1)+'; targetnya posisi '+(Math.floor(mismatch/3)+1)+','+(mismatch%3+1)+'. Cari ubin itu yang bertetangga dengan ruang kosong.');return true;});render();
    } else if(mechanic==='orbit'){
      const cfg = batch5Config('breath-orbit', state.level, state.difficulty);
      let elapsed = 0, lastTick = performance.now(), pauseAt = 0;
      const stage = document.createElement('div');
      stage.className = 'rr-breath-stage rr-breath-world-' + cfg.world + (cfg.boss ? ' is-boss' : '');
      const sceneSvg = cfg.world === 1
        ? '<svg class="rr-breath-landscape" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 78 Q100 42 200 72 T400 66 V120 H0 Z" fill="#c7dbc1"/><path d="M0 95 Q130 70 280 96 T400 88 V120 H0 Z" fill="#9fb997"/></svg>'
        : (cfg.world === 2
          ? '<svg class="rr-breath-landscape" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><circle cx="315" cy="34" r="20" fill="#e9cfa0" opacity=".7"/><path d="M0 80 Q100 68 200 80 T400 78 V120 H0 Z" fill="#95b7b8"/><path d="M0 96 Q110 86 220 96 T400 94 V120 H0 Z" fill="#6f979a"/></svg>'
          : '<svg class="rr-breath-landscape" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><circle cx="320" cy="26" r="14" fill="#e7dfb8" opacity=".85"/><circle cx="70" cy="22" r="2" fill="#e7dfb8"/><circle cx="145" cy="35" r="1.5" fill="#e7dfb8"/><circle cx="230" cy="18" r="2" fill="#e7dfb8"/><path d="M0 86 Q120 58 260 84 T400 76 V120 H0 Z" fill="#4f6473"/><path d="M0 100 Q150 82 320 100 T400 96 V120 H0 Z" fill="#3a4c59"/></svg>');
      const orbitWrap = document.createElement('div'); orbitWrap.className = 'rr-breath-orbit-wrap';
      orbitWrap.innerHTML = '<svg class="rr-breath-svg" viewBox="0 0 180 180" aria-hidden="true"><circle cx="90" cy="90" r="76" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="2" stroke-dasharray="6 8"/><circle class="rr-breath-ring-outer" cx="90" cy="90" r="56" fill="currentColor" fill-opacity=".14" stroke="currentColor" stroke-width="2.5"/><circle class="rr-breath-ring-inner" cx="90" cy="90" r="24" fill="currentColor" fill-opacity=".28"/><circle cx="90" cy="90" r="8" fill="currentColor"/></svg>';
      const phase = document.createElement('strong'); phase.className = 'rr-breath-phase'; phase.textContent = 'Tarik napas nyaman';
      const patternNote = document.createElement('small'); patternNote.className = 'rr-breath-pattern'; patternNote.textContent = cfg.patternName + ' · ' + cfg.inhale + (cfg.hold ? '–' + cfg.hold : '') + '–' + cfg.exhale + (cfg.rest ? '–' + cfg.rest : '') + ' dtk · ' + cfg.intention;
      const timerText = document.createElement('small'); timerText.className = 'rr-breath-time';
      const stop = makeButton('Akhiri sesi', () => finishGame('completed', { message: 'Sesi napas diakhiri sesuai pilihanmu setelah ' + Math.floor(elapsed) + ' detik. Tidak ada pola wajib dan tidak ada penalti.' }));
      stop.className = 'btn btn-soft btn-sm';
      const note = document.createElement('small'); note.className = 'text-muted text-center'; note.textContent = 'Pengalaman reflektif non-medis; bernapaslah alami dan berhenti kapan saja.';
      stage.insertAdjacentHTML('beforeend', sceneSvg);
      stage.append(orbitWrap, phase, patternNote, timerText, stop, note);
      box.replaceChildren(createLevelWorldBanner(state.level, cfg.boss ? 'Sesi reflektif lengkap' : cfg.rule), stage);
      prompt.textContent = 'BREATH ORBIT · ' + cfg.worldName + '. Lingkaran mengembang saat menarik napas nyaman dan mengecil saat mengembuskan; tidak perlu menahan napas jika tidak nyaman.';

      const outerCircle = orbitWrap.querySelector('.rr-breath-ring-outer');
      state.pauseHandler = (paused) => { if (paused) pauseAt = performance.now(); else if (pauseAt) { lastTick = performance.now(); pauseAt = 0; } };
      const timer = window.setInterval(() => {
        if (!state.running || state.paused || state.finished) return;
        const now = performance.now();
        elapsed += (now - lastTick) / 1000; lastTick = now;
        const active = Math.min(cfg.sessionLength, Math.max(0, elapsed));
        const within = active % cfg.cycleSeconds;
        let label = 'Tarik napas nyaman', isInhale = true, scale = 1.18;
        if (within < cfg.inhale) {
          label = 'Tarik napas nyaman'; isInhale = true; scale = 0.78 + 0.44 * (within / cfg.inhale);
        } else if (within < cfg.inhale + cfg.hold) {
          label = 'Jeda lembut (opsional)'; isInhale = true; scale = 1.22;
        } else if (within < cfg.inhale + cfg.hold + cfg.exhale) {
          const ex = within - cfg.inhale - cfg.hold;
          label = 'Hembuskan perlahan'; isInhale = false; scale = 1.22 - 0.44 * (ex / cfg.exhale);
        } else {
          label = 'Rehat sejenak'; isInhale = false; scale = 0.78;
        }
        phase.textContent = label;
        orbitWrap.classList.toggle('is-inhale', isInhale);
        if (outerCircle) outerCircle.style.transform = 'scale(' + scale.toFixed(3) + ')';
        state.moves = Math.floor(active / cfg.cycleSeconds);
        state.score = Math.round(active * 5);
        timerText.textContent = Math.max(0, Math.ceil(cfg.sessionLength - active)) + ' dtk tersisa · putaran ' + Math.min(cfg.cycles, state.moves + 1) + '/' + cfg.cycles;
        updateHud();
        if (active >= cfg.sessionLength) {
          window.clearInterval(timer);
          win('Sesi ' + cfg.patternName + ' selesai dengan tenang.', cfg.cycles * 40);
        }
      }, 100);
      cleanup.push(() => window.clearInterval(timer));
    }
    return ()=>{timeouts.forEach(id=>window.clearTimeout(id));timeouts.clear();cleanup.forEach(fn=>fn());state.pauseHandler=previousPauseHandler;};
  }

  const GAMES = {
    'block-puzzle': initBlockPuzzle,
    'number-merge': initNumberMerge,
    'sudoku': initSudoku,
    'minesweeper': initMinesweeper,
    'memory-cards': initMemoryCards,
    'flow-connect': initFlowConnect,
    'unblock-puzzle': initUnblockPuzzle,
    'word-search': initWordSearch,
    'color-sort': initColorSort,
    'snake': initSnake,
    'detektif-emosi': initDetektifEmosi,
    'pattern-pulse':initExpansionGame,'cipher-cove':initExpansionGame,'word-forge':initExpansionGame,
    'memory-trail':initExpansionGame,'maze-garden':initExpansionGame,'star-route':initExpansionGame,
    'light-weaver':initExpansionGame,'quick-catch':initExpansionGame,'echo-rhythm':initExpansionGame,
    'story-choices':initStoryChoices,'balance-bridge':initExpansionGame,'number-riddle':initExpansionGame,
    'tile-tactician':initExpansionGame,'signal-sleuth':initExpansionGame,'breath-orbit':initExpansionGame,
    'treasure-map':initExpansionGame,'logic-lock':initExpansionGame,'wildlife-rescue':initExpansionGame,'market-maker':initExpansionGame,
  };
  window.RRMiniGameDestroy = function () {
    state.running = false;
    state.paused = false;
    state.finished = true;
    cleanupCurrent();
    audio?.stopAll?.();
    audio?.stopMusic?.();
  };
  }

  window.RRMiniGameBoot = bootMiniGame;
})();
