<div class="rr-panel mb-4">
    <h2 class="rr-h h5"><i class="bi bi-shield-lock"></i> Sebelum bercerita</h2>
    <p>Agar Teman Curhat bisa membalas, pesanmu dan hingga {{ config('ruangrasa.chat.history_limit') }} pesan sebelumnya dikirim ke layanan AI eksternal: <strong>{{ implode(' lalu ', $aiProviders ?? []) }}</strong>. Jika penyedia utama gagal, pesan dapat diteruskan ke penyedia cadangan yang tercantum. Nama, email, dan ID akunmu tidak dikirim otomatis; informasi pribadi yang kamu tulis di chat tetap ikut diproses.</p>
    <ul class="small">
        <li>Hindari menulis data pribadi seperti alamat atau nomor telepon.</li>
        <li>Pengelolaan dan retensi isi pesan mengikuti kebijakan penyedia serta jenis akun yang dipakai pengelola RuangRasa. <a href="https://ai.google.dev/gemini-api/docs/pricing" target="_blank" rel="noopener noreferrer">Info data Gemini</a> dan <a href="https://console.groq.com/docs/your-data" target="_blank" rel="noopener noreferrer">Info data Groq</a>.</li>
        <li>Kamu bisa mencabut persetujuan kapan saja di Pengaturan.</li>
    </ul>
    <form method="POST" action="{{ route('chat.consent') }}" class="d-flex flex-wrap align-items-center gap-3" data-preserve-player-navigation>
        @csrf
        <button type="submit" class="btn btn-primary">Saya mengerti dan setuju</button>
        <a href="{{ route('privacy') }}">Baca kebijakan privasi</a>
    </form>
</div>
