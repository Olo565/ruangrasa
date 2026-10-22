@extends('layouts.guest')
@section('title', 'Ada yang tidak beres')
@section('content')
    <div class="rr-error-page">
        <x-logo :size="64" />
        <h1 class="rr-h display-6 mt-3">Ada yang tidak beres</h1>
        <p class="rr-lead mx-auto">Maaf, terjadi kesalahan di sisi kami. Coba lagi sebentar lagi.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke beranda</a>
    </div>
@endsection
