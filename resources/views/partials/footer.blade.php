<footer class="rr-footer">
    <div class="container">
        <div class="d-flex flex-wrap justify-content-between gap-3">
            <p class="mb-0 rr-prose">RuangRasa adalah teman refleksi, bukan pengganti psikolog, psikiater, atau tenaga kesehatan. Jika kamu dalam bahaya, hubungi <a href="tel:112">112</a> atau Healing119 (<a href="tel:119">119</a> ekstensi 8).@if (config('ruangrasa.support_email')) <span class="d-block mt-2">Dukungan RuangRasa: <a href="mailto:{{ config('ruangrasa.support_email') }}">{{ config('ruangrasa.support_email') }}</a></span>@endif</p>
            <nav class="d-flex flex-wrap gap-3" aria-label="Tautan bawah">
                <a href="{{ route('help') }}">Bantuan</a>
                <a href="{{ route('about') }}">Tentang RuangRasa</a>
                <a href="{{ route('guide.journal') }}">Panduan Jurnal Emosi</a>
                <a href="{{ route('privacy') }}">Kebijakan Privasi</a>
            </nav>
        </div>
        <div class="rr-footer-meta">
            <span>© {{ now()->year }} ruangrasa-app</span>
            <a href="{{ route('help') }}#laporkan-masalah">Laporkan masalah</a>
        </div>
    </div>
</footer>
