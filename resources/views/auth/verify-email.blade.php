@extends('layouts.guest')
@section('title', 'Verifikasi email')
@section('content')
<div class="row justify-content-center py-4">
    <div class="col-md-7 col-lg-5">
        <h1 class="rr-h h2 mb-1">Verifikasi emailmu</h1>
        <p class="text-muted mb-4">Sebelum menggunakan RuangRasa, klik tautan verifikasi yang kami kirim ke <strong>{{ auth()->user()?->email }}</strong>. Periksa juga folder Spam.</p>
        @if (session('status'))
            <div class="rr-alert rr-alert-ok mb-3" role="alert">{{ session('status') }}</div>
        @endif
        @error('email_delivery')
            <div class="rr-alert rr-alert-err" role="alert">{{ $message }}</div>
        @enderror
        <form method="POST" action="{{ route('verification.send') }}" class="rr-panel">
            @csrf
            <button type="submit" class="btn btn-primary w-100">Kirim ulang tautan verifikasi</button>
        </form>
        <form method="POST" action="{{ route('logout') }}" class="text-center mt-3">
            @csrf
            <button type="submit" class="btn btn-link">Keluar</button>
        </form>
    </div>
</div>
@endsection
