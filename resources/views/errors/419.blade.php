@extends('layouts.guest')
@section('title', 'Sesi sudah berakhir')
@section('content')
    <div class="rr-error-page">
        <x-logo :size="64" />
        <h1 class="rr-h display-6 mt-3">Sesi sudah berakhir</h1>
        <p class="rr-lead mx-auto">Halaman ini sudah kedaluwarsa. Muat ulang halaman lalu coba lagi.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke beranda</a>
    </div>
@endsection
