@extends('layouts.app')
@section('title', 'Evaluasi Tantangan Harian')
@section('content')
<div class="container py-3" style="max-width: 760px">
    <a href="{{ route('exploration.index', ['bagian' => 'tantangan']) }}" class="small text-decoration-none"><i class="bi bi-arrow-left me-1"></i>Kembali ke tantangan</a>
    <section class="rr-panel mt-3">
        <span class="rr-eyebrow">Evaluasi aktivitas yang tersimpan</span>
        <h1 class="rr-h h3 mt-2">{{ $attempt->challenge->title }}</h1>
        <p class="text-muted">{{ $attempt->challenge_date->translatedFormat('d F Y') }} · {{ ucfirst(str_replace('-', ' ', $attempt->challenge->category)) }}</p>
        <div class="rr-exp-note mb-3"><i class="bi bi-check-circle" aria-hidden="true"></i><p class="small mb-0">Status selesai berdasarkan konfirmasi dan catatan yang kamu kirim. Aktivitas offline tidak diverifikasi sensor.</p></div>
        <h2 class="rr-h h5">Aktivitas yang kamu catat</h2>
        <p class="mb-4">{{ $attempt->evidence_encrypted }}</p>
        <h2 class="rr-h h5">Ringkasan</h2>
        <p class="mb-0">Kamu telah mengambil waktu untuk mencoba tantangan ini dan mencatat pengalamanmu. Pertahankan hanya bagian yang terasa membantu; kamu bebas menyesuaikan atau melewatkan aktivitas lain kali.</p>
    </section>
</div>
@endsection
