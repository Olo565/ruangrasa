@extends('layouts.guest')
@section('title', 'Lupa kata sandi')
@section('content')
<div class="row justify-content-center py-4">
    <div class="col-md-7 col-lg-5">
        <h1 class="rr-h h2 mb-1">Kata sandimu lupa? Tidak apa-apa.</h1>
        <p class="text-muted mb-4">Masukkan email akunmu. Kami akan mengirim jalan untuk membuat kata sandi baru.</p>
        <form method="POST" action="{{ route('password.email') }}" class="rr-panel">
            @csrf
            <div class="mb-3">
                <label for="email" class="form-label">Email</label>
                <input id="email" type="email" name="email" value="{{ old('email') }}" class="form-control @error('email') is-invalid @enderror" autocomplete="email" required autofocus>
                @error('email')<div class="invalid-feedback">{{ $message }}</div>@enderror
            </div>
            <button type="submit" class="btn btn-primary w-100">Kirim tautan reset</button>
        </form>
        <p class="text-center mt-3"><a href="{{ route('login') }}">Kembali ke halaman masuk</a></p>
    </div>
</div>
@endsection
