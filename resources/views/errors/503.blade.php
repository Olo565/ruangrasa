@extends('layouts.guest')
@section('title', 'Sedang dalam pemeliharaan')
@section('content')
    <div class="rr-error-page">
        <x-logo :size="64" />
        <h1 class="rr-h display-6 mt-3">Sedang dalam pemeliharaan</h1>
        <p class="rr-lead mx-auto">RuangRasa akan segera kembali.</p>
        <a class="btn btn-primary" href="{{ route('home') }}">Kembali ke beranda</a>
    </div>
@endsection
