<div class="rr-panel mb-4">
    <h2 class="rr-h h5"><i class="bi bi-shield-lock"></i> Sebelum bercerita</h2>
    <p>Agar Teman Curhat bisa membalas, pesanmu dan beberapa pesan sebelumnya dalam percakapan ini dikirim ke layanan AI eksternal (Google Gemini). Nama, email, dan ID akunmu tidak ikut dikirim.</p>
    <ul class="small">
        <li>Hindari menulis data pribadi seperti alamat atau nomor telepon.</li>
        <li>Pada paket gratis, Google dapat memakai konten untuk meningkatkan produknya. Tanyakan kepada pengelola paket yang dipakai.</li>
        <li>Kamu bisa mencabut persetujuan kapan saja di Pengaturan.</li>
    </ul>
    <form method="POST" action="{{ route('chat.consent') }}" class="d-flex flex-wrap align-items-center gap-3">
        @csrf
        <button type="submit" class="btn btn-primary">Saya mengerti dan setuju</button>
        <a href="{{ route('privacy') }}">Baca kebijakan privasi</a>
    </form>
</div>
