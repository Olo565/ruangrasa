@extends('layouts.guest')
@section('title', 'Terlalu banyak permintaan')
@section('content')
    <div class="rr-error-page">
        <x-logo :size="64" />
        <h1 class="rr-h display-6 mt-3">Terlalu banyak permintaan</h1>
        <p class="rr-lead mx-auto">Tunggu sebentar, lalu coba lagi.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke beranda</a>
    </div>
@endsection
