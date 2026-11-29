@extends('layouts.guest')
@section('title', 'Daftar')
@section('content')
<div class="row justify-content-center py-4">
    <div class="col-md-7 col-lg-5">
        <h1 class="rr-h h2 mb-1">Mari mulai perjalanan mengenal dirimu.</h1>
        <p class="text-muted mb-4">Setiap cerita memiliki awal. Hari ini, kamu bisa memulainya di sini.</p>
        @error('google')
            <div class="rr-alert rr-alert-err" role="alert">{{ $message }}</div>
        @enderror
        <a class="btn btn-outline-secondary w-100 mb-2" href="{{ route('google.redirect') }}"><i class="bi bi-google me-2"></i>Daftar dengan Google</a>
        <p class="small text-muted mb-3">Google membuat akunmu otomatis saat pertama kali, lalu masuk langsung di penggunaan berikutnya.</p>
        <div class="d-flex align-items-center gap-3 mb-3 text-muted small"><hr class="flex-grow-1 m-0">atau daftar dengan email<hr class="flex-grow-1 m-0"></div>
        <form method="POST" action="{{ route('register.store') }}" class="rr-panel">
            @csrf
            <div class="mb-3">
                <label for="name" class="form-label">Nama panggilan</label>
                <input id="name" type="text" name="name" value="{{ old('name') }}" class="form-control @error('name') is-invalid @enderror" autocomplete="nickname" maxlength="100" required autofocus>
                <div class="form-text">Tidak perlu nama asli. Nama ini tidak dikirim ke layanan AI.</div>
                @error('name')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" class="form-control @error('email') is-invalid @enderror" autocomplete="email" required>
                @error('email')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Kata sandi</label>
                <input id="password" type="password" name="password" minlength="12" class="form-control @error('password') is-invalid @enderror" autocomplete="new-password" required>
                <div class="form-text">Minimal 12 karakter, mengandung huruf dan angka.</div>
                @error('password')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="password_confirmation" class="form-label">Ulangi kata sandi</label>
                <input id="password_confirmation" type="password" name="password_confirmation" minlength="12" class="form-control" autocomplete="new-password" required>
            </div>
            <p class="small text-muted">Dengan mendaftar, kamu menyetujui <a href="{{ route('privacy') }}">Kebijakan Privasi</a>. RuangRasa bukan pengganti tenaga kesehatan mental.</p>
            <button type="submit" class="btn btn-primary w-100">Daftar</button>
        </form>
        <p class="text-center mt-3">Sudah punya akun? <a href="{{ route('login') }}">Masuk</a></p>
    </div>
</div>
@endsection
