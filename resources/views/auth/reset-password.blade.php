@extends('layouts.guest')
@section('title', 'Buat password baru')
@section('content')
<div class="row justify-content-center py-4">
    <div class="col-md-7 col-lg-5">
        <h1 class="rr-h h2 mb-1">Buat password baru</h1>
        <p class="text-muted mb-4">Gunakan password minimal 12 karakter dengan huruf dan angka.</p>
        <form method="POST" action="{{ route('password.update') }}" class="rr-panel">
            @csrf
            <input type="hidden" name="token" value="{{ $token }}">
            <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" class="form-control @error('email') is-invalid @enderror" autocomplete="email" required autofocus>
                @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
            </div>
            <div class="mb-3">
                <label for="password" class="form-label">Password baru</label>
                <input id="password" type="password" name="password" minlength="12" class="form-control @error('password') is-invalid @enderror" autocomplete="new-password" required>
                @error('password')<div class="invalid-feedback">{{ $message }}</div>@enderror
            </div>
            <div class="mb-3">
                <label for="password_confirmation" class="form-label">Ulangi password baru</label>
                <input id="password_confirmation" type="password" name="password_confirmation" minlength="12" class="form-control" autocomplete="new-password" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Simpan password baru</button>
        </form>
        <p class="text-center mt-3"><a href="{{ route('login') }}">Kembali ke halaman masuk</a></p>
    </div>
</div>
@endsection
