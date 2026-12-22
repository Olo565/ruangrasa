@extends('layouts.app')
@section('title', 'Pengaturan')
@section('content')
<header class="rr-page-heading">
    <div><span class="rr-eyebrow">Kendali akun</span><h1 class="rr-h h2 mb-1">Pengaturan</h1><p class="text-muted mb-0">Atur pengalaman, keamanan, dan data RuangRasa-mu.</p></div>
    <a class="btn btn-outline-primary" href="{{ route('profile') }}"><i class="bi bi-person me-1" aria-hidden="true"></i>Kembali ke profil</a>
</header>
<nav class="rr-settings-nav" aria-label="Bagian pengaturan">
    <a href="#privasi">Privasi</a><a href="#pengingat">Pengingat</a><a href="#profil">Profil</a><a href="#keamanan">Keamanan</a><a href="#data">Data</a><a href="#hapus-akun">Hapus akun</a>
</nav>
<section class="rr-panel rr-settings-card mb-4" aria-labelledby="locale-setting-title">
    <h2 class="rr-h h5" id="locale-setting-title">Bahasa aplikasi</h2>
    <p class="small text-muted">Pilihan ini disimpan pada akun dan sesi pengunjung. Terjemahan saat ini masih parsial di luar Bahasa Indonesia.</p>
    @include('partials.language-switcher')
</section>
<div class="row g-4 rr-settings-grid">
    <div class="col-lg-6">
        <form id="privasi" method="POST" action="{{ route('settings.privacy') }}" class="rr-panel rr-settings-card mb-4">
            @csrf
            @method('PATCH')
            <h2 class="rr-h h5">Privasi</h2>
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" role="switch" id="save_chat_history" name="save_chat_history" value="1" @checked($setting->save_chat_history)>
                <label class="form-check-label" for="save_chat_history"><strong>Simpan riwayat percakapan secara bawaan</strong><br><span class="small text-muted">Bila mati, tombol utama di Beranda memulai cerita sementara yang tidak disimpan di database. Kamu tetap bisa memilih per percakapan.</span></label>
            </div>
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" role="switch" id="ai_consent" name="ai_consent" value="1" @checked($setting->ai_consent)>
                <label class="form-check-label" for="ai_consent"><strong>Izinkan pesanku diproses layanan AI eksternal</strong><br><span class="small text-muted">Diperlukan agar Teman Curhat bisa membalas. Nama dan emailmu tidak ikut dikirim. Matikan untuk berhenti memakai Teman Curhat.</span></label>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Simpan</button>
        </form>

        <section id="pengingat" class="rr-panel rr-settings-card mb-4">
            <h2 class="rr-h h5">Pengingat Harian</h2>
            <p class="small text-muted">Aktifkan sekali untuk menerima pengingat otomatis ke perangkat ini. Pilihan tersimpan sendiri dan waktunya menyesuaikan kebiasaanmu selama 30 hari terakhir.</p>
            <div class="form-check form-switch mb-2">
                <input class="form-check-input" type="checkbox" role="switch" id="push_mood_reminders" name="push_mood_reminders" value="1" data-auto-reminder @checked($setting->push_mood_reminders)>
                <label class="form-check-label" for="push_mood_reminders">Check-in perasaan</label>
            </div>
            <div class="form-check form-switch mb-2">
                <input class="form-check-input" type="checkbox" role="switch" id="push_chat_reminders" name="push_chat_reminders" value="1" data-auto-reminder @checked($setting->push_chat_reminders)>
                <label class="form-check-label" for="push_chat_reminders">Curhat</label>
            </div>
            <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" role="switch" id="push_journal_reminders" name="push_journal_reminders" value="1" data-auto-reminder @checked($setting->push_journal_reminders)>
                <label class="form-check-label" for="push_journal_reminders">Menulis jurnal</label>
            </div>
            <hr class="rr-divider">
            @if ($pushConfigured)
                <div id="push-device-controls" data-public-key="{{ $pushPublicKey }}" data-store-url="{{ route('settings.push.store') }}" data-delete-url="{{ route('settings.push.destroy') }}" data-timezone-url="{{ route('settings.timezone') }}" data-reminders-url="{{ route('settings.reminders') }}" data-status-url="{{ route('settings.push.status') }}">
                    <p class="small text-muted">Di iPhone/iPad, tambahkan RuangRasa ke Layar Utama terlebih dulu (iOS/iPadOS 16.4+).</p>
                    <button type="button" class="btn btn-primary btn-sm" id="push-enable">Aktifkan Pengingat</button>
                    <button type="button" class="btn btn-outline-secondary btn-sm" id="push-disable" @if($pushSubscriptionCount === 0) hidden @endif>Nonaktifkan notifikasi di perangkat ini</button>
                    <p id="push-status" class="small mt-2 mb-0" aria-live="polite">{{ $pushSubscriptionCount > 0 ? 'Notifikasi aktif. RuangRasa akan mengingatkanmu secara otomatis.' : 'Aktifkan notifikasi agar kamu tidak melewatkan waktu untuk dirimu sendiri.' }}</p>
                </div>
                <script src="{{ asset('js/push-notifications.js') }}?v={{ filemtime(public_path('js/push-notifications.js')) }}" defer></script>
            @else
                <p class="small text-muted mb-0">Notifikasi perangkat belum disiapkan oleh pengelola situs (VAPID keys belum dikonfigurasi).</p>
            @endif
        </section>

        <form id="profil" method="POST" action="{{ route('settings.profile') }}" enctype="multipart/form-data" class="rr-panel rr-settings-card mb-4" data-preserve-scroll>
            @csrf
            @method('PATCH')
            <h2 class="rr-h h5">Profil</h2>
            <div class="rr-profile-photo-editor mb-3">
                @if ($user->profile_photo_path)
                    <img class="rr-profile-avatar" src="{{ route('profile.photo', ['v' => $user->updated_at?->timestamp]) }}" alt="Foto profil {{ $user->name }}">
                @else
                    <span class="rr-profile-avatar" aria-hidden="true">{{ \Illuminate\Support\Str::upper(\Illuminate\Support\Str::substr(trim($user->name), 0, 1)) }}</span>
                @endif
                <div class="flex-grow-1">
                    <label for="profile_photo" class="form-label mb-1">Foto profil</label>
                    <input id="profile_photo" type="file" name="profile_photo" class="form-control form-control-sm @error('profile_photo') is-invalid @enderror" accept="image/jpeg,image/png,image/webp">
                    <div class="form-text">JPG, PNG, atau WebP · Maksimal 2 MB.</div>
                    @error('profile_photo')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    @if ($user->profile_photo_path)
                        <div class="form-check mt-2">
                            <input class="form-check-input" type="checkbox" name="remove_profile_photo" id="remove_profile_photo" value="1">
                            <label class="form-check-label small" for="remove_profile_photo">Hapus foto profil</label>
                        </div>
                    @endif
                </div>
            </div>
            <div class="mb-3">
                <label for="name" class="form-label">Nama panggilan</label>
                <input id="name" type="text" name="name" maxlength="100" value="{{ old('name', $user->name) }}" class="form-control @error('name') is-invalid @enderror" required>
                @error('name')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
                <div class="form-text">Email: {{ $user->email }}</div>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Simpan profil</button>
        </form>

        <form id="keamanan" method="POST" action="{{ route('settings.password') }}" class="rr-panel rr-settings-card">
            @csrf
            @method('PUT')
            <h2 class="rr-h h5">Perbarui kata sandi</h2>
            <div class="mb-3">
                <label for="current_password" class="form-label">Kata sandi saat ini</label>
                <input id="current_password" type="password" name="current_password" autocomplete="current-password" class="form-control @error('current_password', 'updatePassword') is-invalid @enderror" required>
                @error('current_password', 'updatePassword')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="new_password" class="form-label">Kata sandi baru</label>
                <input id="new_password" type="password" name="password" minlength="12" autocomplete="new-password" class="form-control @error('password', 'updatePassword') is-invalid @enderror" required>
                <div class="form-text">Minimal 12 karakter, mengandung huruf dan angka.</div>
                @error('password', 'updatePassword')
                    <div class="invalid-feedback">{{ $message }}</div>
                @enderror
            </div>
            <div class="mb-3">
                <label for="new_password_confirmation" class="form-label">Ulangi kata sandi baru</label>
                <input id="new_password_confirmation" type="password" name="password_confirmation" minlength="12" autocomplete="new-password" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Simpan kata sandi baru</button>
        </form>
    </div>

    <div class="col-lg-6">
        <div id="data" class="rr-panel rr-settings-card mb-4">
            <h2 class="rr-h h5">Datamu</h2>
            <div class="row g-2 mb-3 text-center">
                <div class="col-6 col-sm-3">
                    <div class="p-2 border rounded-3 bg-light">
                        <span class="fs-4 rr-counter-number d-block text-primary">{{ $counts['perasaan'] }}</span>
                        <span class="small text-muted" style="font-size:0.75rem;">Perasaan</span>
                    </div>
                </div>
                <div class="col-6 col-sm-3">
                    <div class="p-2 border rounded-3 bg-light">
                        <span class="fs-4 rr-counter-number d-block text-primary">{{ $counts['jurnal'] }}</span>
                        <span class="small text-muted" style="font-size:0.75rem;">Jurnal</span>
                    </div>
                </div>
                <div class="col-6 col-sm-3">
                    <div class="p-2 border rounded-3 bg-light">
                        <span class="fs-4 rr-counter-number d-block text-primary">{{ $counts['curhat'] }}</span>
                        <span class="small text-muted" style="font-size:0.75rem;">Curhat</span>
                    </div>
                </div>
                <div class="col-6 col-sm-3">
                    <div class="p-2 border rounded-3 bg-light">
                        <span class="fs-4 rr-counter-number d-block text-primary">{{ $counts['musik'] }}</span>
                        <span class="small text-muted" style="font-size:0.75rem;">Playlist</span>
                    </div>
                </div>
            </div>
            <p class="small text-muted">Tersimpan: {{ $counts['perasaan'] }} catatan perasaan, {{ $counts['jurnal'] }} jurnal, {{ $counts['curhat'] }} percakapan, {{ $counts['musik'] }} lagu playlist.</p>
            <a class="btn btn-soft btn-sm mb-3" href="{{ route('settings.export') }}"><i class="bi bi-download"></i> Unduh semua datamu (JSON)</a>
            <hr class="rr-divider">
            <h3 class="rr-h h6">Hapus data</h3>
            <p class="small text-muted">Penghapusan bersifat permanen.</p>
            <div class="d-flex flex-wrap gap-2">
                @foreach (['curhat' => 'Semua percakapan', 'jurnal' => 'Semua jurnal', 'perasaan' => 'Semua catatan perasaan', 'playlist' => 'Semua lagu playlist', 'semua' => 'Semua data pribadi'] as $type => $label)
                    <form method="POST" action="{{ route('settings.data.destroy', $type) }}" data-confirm="Apakah kamu yakin ingin melepaskan {{ strtolower($label) }}? Tindakan ini tidak bisa dibatalkan.">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-danger-soft btn-sm">{{ $label }}</button>
                    </form>
                @endforeach
            </div>
        </div>

        <section id="hapus-akun" class="rr-panel rr-settings-card rr-settings-danger">
            <h2 class="rr-h h5">Hapus akun</h2>
            <p class="small text-muted">Akun beserta seluruh catatan, jurnal, percakapan, playlist, dan pengaturanmu akan dihapus permanen.</p>
            @error('google')
                <div class="rr-alert rr-alert-err mb-3" role="alert"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i><span>{{ $message }}</span></div>
            @enderror

            @if ($googleDeleteVerified)
                <div class="rr-alert rr-alert-err mb-3" role="alert">
                    <i class="bi bi-shield-check" aria-hidden="true"></i>
                    <span>Verifikasi Google berhasil. Tindakan ini permanen dan tidak dapat dibatalkan.</span>
                </div>
                <p>Yakin ingin menghapus akun dan seluruh data RuangRasa milikmu?</p>
                <div class="d-flex flex-wrap gap-2">
                    <form method="POST" action="{{ route('settings.account.google.cancel') }}">
                        @csrf
                        <button type="submit" class="btn btn-soft btn-sm">Batal</button>
                    </form>
                    <form method="POST" action="{{ route('settings.account.destroy') }}" data-native-navigation>
                        @csrf
                        @method('DELETE')
                        <input type="hidden" name="confirm_google_delete" value="1">
                        <input type="hidden" name="google_delete_nonce" value="{{ $googleDeleteNonce }}">
                        <button type="submit" class="btn btn-danger-soft btn-sm" data-delete-confirm>Ya, hapus akun saya</button>
                    </form>
                </div>
            @elseif ($user->google_id)
                @error('password', 'deleteAccount')
                    <div class="rr-alert rr-alert-err mb-3" role="alert"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i><span>Penghapusan belum dilakukan. {{ $message }}</span></div>
                @enderror
                @if ($user->password_set)
                    <form method="POST" action="{{ route('settings.account.destroy') }}" data-native-navigation>
                        @csrf
                        @method('DELETE')
                        <p class="small text-muted">Akun ini terhubung dengan Google dan memiliki kata sandi RuangRasa.</p>
                        <div class="mb-3">
                            <label for="delete_password" class="form-label">Kata sandi RuangRasa</label>
                            <input id="delete_password" type="password" name="password" autocomplete="current-password" class="form-control @error('password', 'deleteAccount') is-invalid @enderror" required>
                        </div>
                        <button type="submit" name="confirm_with_password" value="1" class="btn btn-danger-soft btn-sm mb-2">Hapus dengan kata sandi RuangRasa</button>
                    </form>
                @else
                    <p class="small text-muted">Akun ini menggunakan autentikasi Google dan tidak memiliki kata sandi RuangRasa. Kami tidak meminta kata sandi Google.</p>
                @endif
                <form method="POST" action="{{ route('settings.account.destroy') }}" data-google-delete-form data-native-navigation>
                    @csrf
                    @method('DELETE')
                    <button type="submit" name="confirm_with_google" value="1" class="btn btn-danger-soft btn-sm" data-google-delete-button>
                        <span data-google-delete-label>Verifikasi dengan Google dan hapus akun</span>
                    </button>
                </form>
            @else
                <form method="POST" action="{{ route('settings.account.destroy') }}" data-confirm="Hapus akun dan seluruh datamu secara permanen? Ini tidak bisa dibatalkan." data-native-navigation>
                    @csrf
                    @method('DELETE')
                    @error('password', 'deleteAccount')
                        <div class="rr-alert rr-alert-err mb-3" role="alert"><i class="bi bi-exclamation-triangle" aria-hidden="true"></i><span>Penghapusan belum dilakukan. {{ $message }}</span></div>
                    @enderror
                    <div class="mb-3">
                        <label for="delete_password" class="form-label">Masukkan kata sandi untuk konfirmasi</label>
                        <input id="delete_password" type="password" name="password" autocomplete="current-password" class="form-control @error('password', 'deleteAccount') is-invalid @enderror" required>
                    </div>
                    <button type="submit" class="btn btn-danger-soft btn-sm">Hapus akun saya</button>
                </form>
            @endif
        </section>
        <script>
            document.querySelectorAll('[data-google-delete-form]').forEach(function (form) {
                form.addEventListener('submit', function () {
                    var button = form.querySelector('[data-google-delete-button]');
                    var label = form.querySelector('[data-google-delete-label]');
                    if (button.disabled) return;
                    button.disabled = true;
                    if (label) label.textContent = 'Mengarahkan ke Google...';
                });
            });
        </script>
    </div>
</div>
@endsection
