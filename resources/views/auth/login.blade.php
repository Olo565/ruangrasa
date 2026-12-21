@extends('layouts.guest')
@section('title', 'Masuk')
@section('content')
<div class="row justify-content-center py-4">
    <div class="col-md-7 col-lg-5">
        <h1 class="rr-h h2 mb-1">Senang melihatmu kembali.</h1>
        <p class="text-muted mb-4">Ruang kecil ini selalu punya tempat untukmu.</p>
        @error('google')
            <div class="rr-alert rr-alert-err" role="alert">{{ $message }}</div>
        @enderror
        <a class="btn btn-outline-secondary w-100 mb-3" href="{{ route('google.redirect', ['mode' => 'login']) }}"><i class="bi bi-google me-2"></i>Masuk dengan Google</a>
        <div class="d-flex align-items-center gap-3 mb-3 text-muted small"><hr class="flex-grow-1 m-0">atau masuk dengan email<hr class="flex-grow-1 m-0"></div>
        <form method="POST" action="{{ route('login.attempt') }}" class="rr-panel">
            @csrf
            <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" class="form-control @error('email') is-invalid @enderror" autocomplete="email" required autofocus>
                @error('email')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Kata sandi</label>
                <input id="password" type="password" name="password" class="form-control @error('password') is-invalid @enderror" autocomplete="current-password" required>
                @error('password')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="form-check mb-3">
                <input class="form-check-input" type="checkbox" name="remember" id="remember" value="1" @checked(old('remember'))>
                <label class="form-check-label" for="remember">Ingat saya di perangkat ini</label>
            </div>
            <button type="submit" class="btn btn-primary w-100">Masuk</button>
            <div class="text-end mt-2"><a href="{{ route('password.request') }}">Lupa kata sandi?</a></div>
        </form>
        <p class="text-center mt-3">Belum punya akun? <a href="{{ route('register') }}">Daftar</a></p>
    </div>
</div>
@endsection
