@extends('layouts.app')
@section('title', 'Kenali Dirimu')
@section('content')
<div class="rr-panel rr-panel-sage mb-4">
    <span class="rr-eyebrow">Eksplorasi · Kenali Dirimu</span>
    <h1 class="rr-h h2 mt-2">Kenali dirimu lebih dalam</h1>
    <p class="mb-0">Kenali kepribadian, pahami emosimu, dan temukan hal baru tentang dirimu.</p>
</div>
<div class="row g-4">
    <div class="col-lg-7">
        <section class="rr-panel h-100">
            <span class="rr-eyebrow">Daily Self-Reflection · {{ $today->translatedFormat('d F Y') }} WIB</span>
            <h2 class="rr-h h4 mt-2">Refleksi harian</h2>
            <p class="small text-muted">{{ $prompt['category'] }} · {{ $prompt['goal'] }}</p>
            <p class="fs-5">{{ $prompt['text'] }}</p>
            <form method="POST" action="{{ route('kenali-dirimu.reflection.store') }}">@csrf
                <label for="reflection-answer" class="form-label">Catatanmu</label>
                <textarea id="reflection-answer" name="answer" class="form-control @error('answer') is-invalid @enderror" rows="5" maxlength="5000" required>{{ old('answer', $todayReflection?->answer_encrypted) }}</textarea>
                @error('answer')<div class="invalid-feedback">{{ $message }}</div>@enderror
                <p class="form-text">Jawaban dienkripsi dan hanya menjadi catatan refleksi. Jawaban ini tidak dinilai dan tidak mengubah hasil asesmen apa pun.</p>
                <button class="btn btn-primary" type="submit">{{ $todayReflection ? 'Perbarui catatan' : 'Simpan refleksi' }}</button>
            </form>
        </section>
    </div>
    <div class="col-lg-5"><section class="rr-panel h-100">
        <h2 class="rr-h h4">Asesmen dan status kesiapan</h2>
        <p class="small text-muted">Kami hanya akan mengaktifkan instrumen setelah versi, bahasa, izin, dan metode skornya ditinjau.</p>
        @foreach ([['Preferensi empat dimensi','Kerangka preferensi, bukan MBTI® resmi; belum tersedia untuk dikerjakan.'],['Big Five · IPIP','Butir IPIP berstatus public domain; adaptasi Bahasa Indonesia dan metode versi yang dipilih perlu ditetapkan serta ditinjau.'],['WHO-5','Versi WHO 2024 tersedia dengan lisensi CC BY-NC-SA 3.0; versi Bahasa Indonesia dan konteks penggunaan produk ini perlu diverifikasi.'],['DASS-21','Belum tersedia; versi dan adaptasi Bahasa Indonesia memerlukan verifikasi ahli sebelum aktivasi.'],['Kecerdasan emosional','Modul menunggu pemilihan instrumen, izin, dan validasi ahli.']] as [$title, $description])
            <div class="border-top py-3"><strong>{{ $title }}</strong><span class="badge text-bg-secondary ms-2">Belum tersedia</span><p class="small text-muted mb-0 mt-1">{{ $description }}</p></div>
        @endforeach
        <p class="small mb-0">Refleksi dan asesmen edukatif bukan diagnosis atau pengganti pemeriksaan profesional.</p>
    </section></div>
</div>
<div class="row g-4 mt-1">
    <div class="col-lg-6"><section class="rr-panel"><h2 class="rr-h h4">Riwayat asesmen lama</h2>
        @forelse($assessmentHistory as $item)<div class="border-top py-2"><strong>{{ $item->test?->title ?? $item->test_slug }}</strong><span class="small text-muted d-block">{{ $item->completed_at->timezone('Asia/Jakarta')->translatedFormat('d M Y, H:i') }}</span><span class="small">Catatan: hasil tersimpan dari modul tes terdahulu dan belum diverifikasi sebagai instrumen psikometrik.</span></div>@empty<p class="text-muted small mb-0">Belum ada hasil asesmen tersimpan.</p>@endforelse
    </section></div>
    <div class="col-lg-6"><section class="rr-panel"><h2 class="rr-h h4">Riwayat refleksi harian</h2>
        @forelse($history as $item)<details class="border-top py-2"><summary>{{ $item->reflection_date->translatedFormat('d M Y') }} · {{ $item->category }}</summary><p class="small mt-2 mb-0">{{ $item->answer_encrypted }}</p></details>@empty<p class="text-muted small mb-0">Refleksi yang kamu simpan akan muncul di sini.</p>@endforelse
    </section></div>
</div>
@endsection
