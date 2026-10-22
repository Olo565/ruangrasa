<div class="crisis-card" role="alert" id="crisis-card">
    <div class="d-flex gap-3">
        <i class="bi bi-heart-pulse fs-3"></i>
        <div>
            <strong>Kamu tidak sendirian, dan keselamatanmu penting.</strong>
            <p class="mt-1 mb-2">Jika kamu sedang ingin menyakiti dirimu atau berada dalam bahaya sekarang, tolong hubungi orang yang kamu percaya agar bisa menemanimu, dan gunakan bantuan berikut:</p>
            <ul class="mb-2">
                <li>Nomor darurat nasional: <a href="tel:112">{{ config('ruangrasa.emergency.national_number') }}</a></li>
                <li>Healing119 (layanan dukungan kesehatan jiwa Kemenkes): telepon <a href="tel:119">119</a> lalu pilih ekstensi 8, atau kunjungi <a href="{{ config('ruangrasa.emergency.healing119_url') }}" target="_blank" rel="noopener noreferrer">healing119.id</a></li>
                <li>Instalasi Gawat Darurat (IGD) rumah sakit terdekat</li>
            </ul>
            <p class="small mb-0">RuangRasa bukan layanan darurat dan tidak menggantikan psikolog, psikiater, atau tenaga kesehatan.</p>
        </div>
    </div>
</div>
