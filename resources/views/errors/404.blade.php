@extends('layouts.guest')
@section('title', 'Halaman tidak ditemukan')
@section('content')
    <div class="rr-error-page">
        <x-logo :size="64" />
        <h1 class="rr-h display-6 mt-3">Halaman tidak ditemukan</h1>
        <p class="rr-lead mx-auto">Halaman yang kamu cari tidak ada, atau memang bukan milikmu.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke beranda</a>
    </div>
@endsection
