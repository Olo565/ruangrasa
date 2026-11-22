<div class="crisis-card" role="alert">
    <div class="d-flex gap-3">
        <i class="bi bi-heart-pulse fs-3"></i>
        <div>
            <strong>Kamu tidak sendirian, dan keselamatanmu penting.</strong>
            <p class="mt-1 mb-2">Jika kamu atau orang lain berada dalam bahaya sekarang, dekati orang yang bisa menemanimu dan cari bantuan langsung. Nomor 112 tersedia di sebagian wilayah Indonesia; bila tidak terhubung, hubungi layanan setempat atau pergi ke IGD terdekat.</p>
            <ul class="mb-2">
                <li>Panggilan darurat (jika tersedia di wilayahmu): <a href="tel:{{ preg_replace('/\D+/', '', config('ruangrasa.emergency.national_number')) }}">{{ config('ruangrasa.emergency.national_number') }}</a></li>
                <li>Healing119 dari Kementerian Kesehatan: telepon <a href="tel:119">119</a> ekstensi 8 atau buka <a href="{{ config('ruangrasa.emergency.healing119_url') }}" target="_blank" rel="noopener noreferrer">situs resmi Healing119</a>. Jika belum tersambung, coba kembali atau gunakan opsi chat yang tersedia di situs.</li>
                <li>Instalasi Gawat Darurat (IGD) rumah sakit terdekat</li>
            </ul>
            <p class="small mb-0">RuangRasa bukan layanan darurat dan tidak menggantikan psikolog, psikiater, atau tenaga kesehatan.</p>
        </div>
    </div>
</div>
