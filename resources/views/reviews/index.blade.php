@extends(auth()->check() ? 'layouts.app' : 'layouts.guest')
@section('title', 'Rating dan Ulasan RuangRasa: Suara Komunitas')
@section('meta_description', 'Baca dan bagikan pengalamanmu menggunakan RuangRasa. Ulasan ditampilkan tanpa membagikan identitas akun.')
@section('content')
<div class="rr-reviews">
    <a class="rr-review-back" href="{{ route('help') }}"><i class="bi bi-arrow-left" aria-hidden="true"></i> Kembali ke Bantuan</a>

    <header class="rr-page-heading rr-review-heading">
        <div>
            <span class="rr-eyebrow">Suara komunitas</span>
            <h1 class="rr-h h2 mb-2">Rating &amp; Ulasan</h1>
            <p class="rr-lead mb-0">Ceritakan pengalamanmu menggunakan RuangRasa. Masukanmu membantu kami bertumbuh.</p>
        </div>
        @can('moderate-reviews')
            <a class="btn btn-outline-primary" href="{{ route('reviews.moderation.index') }}"><i class="bi bi-shield-check me-1" aria-hidden="true"></i>Panel moderasi</a>
        @endcan
    </header>

    <section class="rr-panel rr-rating-summary" aria-labelledby="rating-summary-title">
        <div class="rr-rating-overview">
            <h2 class="rr-h h5 mb-2" id="rating-summary-title">Ringkasan rating</h2>
            @if ($count > 0)
                <strong class="rr-rating-average">{{ number_format($average, 1, ',', '.') }}</strong>
                <div class="rr-stars" aria-label="Rata-rata {{ number_format($average, 1, ',', '.') }} dari 5 bintang">
                    @for ($star = 1; $star <= 5; $star++)
                        <i class="bi {{ $star <= round($average) ? 'bi-star-fill' : 'bi-star' }}" aria-hidden="true"></i>
                    @endfor
                </div>
                <p class="text-muted mb-0">{{ number_format($count, 0, ',', '.') }} ulasan dipublikasikan</p>
            @else
                <p class="rr-rating-empty mb-1">Belum ada rating</p>
                <p class="text-muted mb-0">Jadilah yang pertama berbagi pengalaman.</p>
            @endif
        </div>

        <div class="rr-rating-distribution" aria-label="Distribusi rating">
            @for ($star = 5; $star >= 1; $star--)
                @php($percentage = $count > 0 ? ($distribution[$star] / $count) * 100 : 0)
                <div class="rr-rating-row">
                    <span>{{ $star }} <i class="bi bi-star-fill" aria-hidden="true"></i></span>
                    <div class="progress" role="progressbar" aria-label="{{ $star }} bintang" aria-valuenow="{{ $distribution[$star] }}" aria-valuemin="0" aria-valuemax="{{ max($count, 1) }}">
                        <div class="progress-bar" style="width: {{ $percentage }}%"></div>
                    </div>
                    <span class="rr-rating-count">{{ $distribution[$star] }}</span>
                </div>
            @endfor
        </div>
    </section>

    <section class="rr-panel rr-review-form-panel mt-4" aria-labelledby="review-form-title">
        <h2 class="rr-h h4 mb-2" id="review-form-title">{{ $userReview ? 'Perbarui ulasanmu' : 'Bagikan pengalamanmu' }}</h2>
        @auth
            @if ($userReview?->status === \App\Models\Review::STATUS_HIDDEN)
                <div class="rr-alert rr-alert-warn" role="status"><i class="bi bi-eye-slash" aria-hidden="true"></i><span>Ulasanmu sedang disembunyikan oleh moderator. Perubahan yang kamu simpan tidak akan menampilkannya kembali.</span></div>
            @endif
            <p class="text-muted">Ulasanmu akan tampil dengan nama anonim “Teman RuangRasa”. Jangan sertakan alamat email, informasi pribadi, atau cerita sensitif. Ulasan tidak digunakan untuk melatih AI.</p>
            <form method="POST" action="{{ route('reviews.store') }}" class="rr-review-form">
                @csrf
                <fieldset class="mb-3">
                    <legend class="form-label">Rating</legend>
                    <div class="rr-rating-picker">
                        @for ($star = 1; $star <= 5; $star++)
                            <label class="rr-rating-choice">
                                <input type="radio" name="rating" value="{{ $star }}" @checked((int) old('rating', $userReview?->rating ?? 5) === $star) required>
                                <span aria-label="{{ $star }} bintang">{{ $star }} <i class="bi bi-star-fill" aria-hidden="true"></i></span>
                            </label>
                        @endfor
                    </div>
                    @error('rating')<div class="text-danger small mt-1">{{ $message }}</div>@enderror
                </fieldset>
                <div class="mb-3">
                    <label class="form-label" for="review-content">Ulasan</label>
                    <textarea class="form-control @error('review') is-invalid @enderror" id="review-content" name="review" rows="5" minlength="5" maxlength="1500" required placeholder="Apa yang terasa bermanfaat atau bisa kami perbaiki?">{{ old('review', $userReview?->review) }}</textarea>
                    @error('review')<div class="invalid-feedback">{{ $message }}</div>@enderror
                    <div class="form-text">5–1.500 karakter. Kritik yang disampaikan dengan wajar tetap diterima.</div>
                </div>
                <button class="btn btn-primary" type="submit"><i class="bi bi-send me-1" aria-hidden="true"></i>{{ $userReview ? 'Simpan Perubahan' : 'Kirim Ulasan' }}</button>
            </form>
            @if ($userReview)
                <form method="POST" action="{{ route('reviews.destroy') }}" class="mt-3" data-confirm="Hapus ulasanmu secara permanen? Tindakan ini tidak bisa dibatalkan.">
                    @csrf
                    @method('DELETE')
                    <button class="btn btn-outline-danger btn-sm" type="submit"><i class="bi bi-trash3 me-1" aria-hidden="true"></i>Hapus ulasan saya</button>
                </form>
            @endif
        @else
            <p class="text-muted">Masuk ke akun terverifikasi untuk memberikan atau mengelola ulasan. Tidak perlu membagikan cerita pribadi.</p>
            <a class="btn btn-primary" href="{{ route('login') }}">Masuk untuk memberi ulasan</a>
        @endauth
    </section>

    <section class="mt-4" aria-labelledby="reviews-list-title">
        <div class="rr-review-list-heading">
            <h2 class="rr-h h4 mb-0" id="reviews-list-title">Ulasan pengguna</h2>
            <form method="GET" action="{{ route('reviews.index') }}" class="rr-review-sort">
                <label for="review-sort" class="form-label mb-0">Urutkan</label>
                <select class="form-select form-select-sm" id="review-sort" name="sort" onchange="this.form.submit()">
                    <option value="latest" @selected($sort === 'latest')>Terbaru</option>
                    <option value="highest" @selected($sort === 'highest')>Rating tertinggi</option>
                    <option value="lowest" @selected($sort === 'lowest')>Rating terendah</option>
                    <option value="popular" @selected($sort === 'popular')>Paling banyak disukai</option>
                </select>
                <noscript><button class="btn btn-outline-primary btn-sm" type="submit">Terapkan</button></noscript>
            </form>
        </div>

        @forelse ($reviews as $review)
            <article class="rr-panel rr-review-card mt-3" id="review-{{ $review->id }}">
                <header class="rr-review-card-heading">
                    <span class="rr-review-avatar" aria-hidden="true"><i class="bi bi-person-fill"></i></span>
                    <div>
                        <strong>Teman RuangRasa</strong>
                        <div class="rr-review-meta">
                            <span class="rr-stars" aria-label="{{ $review->rating }} dari 5 bintang">
                                @for ($star = 1; $star <= 5; $star++)
                                    <i class="bi {{ $star <= $review->rating ? 'bi-star-fill' : 'bi-star' }}" aria-hidden="true"></i>
                                @endfor
                            </span>
                            <time datetime="{{ $review->created_at->toIso8601String() }}">{{ $review->created_at->translatedFormat('d M Y') }}</time>
                        </div>
                    </div>
                </header>
                <div class="rr-review-body">{!! nl2br(e($review->review)) !!}</div>
                @if ($review->reply)
                    <aside class="rr-review-reply">
                        <strong><i class="bi bi-patch-check-fill me-1" aria-hidden="true"></i>Developer RuangRasa</strong>
                        <div>{!! nl2br(e($review->reply->reply)) !!}</div>
                    </aside>
                @endif
                <footer class="rr-review-actions">
                    @auth
                        @if ($review->user_id === auth()->id())
                            <span class="rr-review-own-label"><i class="bi bi-person-check" aria-hidden="true"></i> Ulasanmu</span>
                        @elseif ($review->liked_by_current_user ?? false)
                            <form method="POST" action="{{ route('reviews.unlike', $review) }}" class="rr-review-like-form">
                                @csrf
                                @method('DELETE')
                                <button class="rr-review-action is-liked" type="submit" aria-label="Batalkan suka">
                                    <i class="bi bi-heart-fill" aria-hidden="true"></i> <span>{{ $review->likes_count }}</span>
                                </button>
                            </form>
                        @else
                            <form method="POST" action="{{ route('reviews.like', $review) }}" class="rr-review-like-form">
                                @csrf
                                @method('PUT')
                                <button class="rr-review-action" type="submit" aria-label="Sukai ulasan">
                                    <i class="bi bi-heart" aria-hidden="true"></i> <span>{{ $review->likes_count }}</span>
                                </button>
                            </form>
                        @endif
                        @if ($review->user_id !== auth()->id())
                            <details class="rr-review-report">
                                <summary><i class="bi bi-flag" aria-hidden="true"></i> Laporkan</summary>
                                <div class="rr-report-backdrop" aria-hidden="true"></div>
                                <form method="POST" action="{{ route('reviews.report', $review) }}" class="rr-report-form">
                                    @csrf
                                    <div class="rr-report-form-header">
                                        <strong>Laporkan ulasan</strong>
                                        <button class="rr-report-close" type="button" data-report-close aria-label="Tutup formulir pelaporan"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
                                    </div>
                                    <div class="rr-report-form-fields">
                                        <label class="form-label" for="report-reason-{{ $review->id }}">Alasan</label>
                                        <select class="form-select" id="report-reason-{{ $review->id }}" name="reason" required>
                                            <option value="">Pilih alasan</option>
                                            <option value="spam">Spam</option>
                                            <option value="harassment">Pelecehan atau penghinaan</option>
                                            <option value="inappropriate">Konten tidak pantas</option>
                                            <option value="personal_information">Informasi pribadi</option>
                                            <option value="irrelevant">Konten tidak relevan</option>
                                            <option value="other">Alasan lainnya</option>
                                        </select>
                                        <label class="form-label mt-3" for="report-description-{{ $review->id }}">Keterangan (opsional)</label>
                                        <textarea class="form-control" id="report-description-{{ $review->id }}" name="description" rows="3" maxlength="1000"></textarea>
                                        <button class="btn btn-primary rr-report-submit" type="submit">Kirim laporan</button>
                                    </div>
                                </form>
                            </details>
                        @endif
                    @else
                        <span class="rr-review-action"><i class="bi bi-heart" aria-hidden="true"></i> {{ $review->likes_count }}</span>
                        <a class="rr-review-report-link" href="{{ route('login') }}">Masuk untuk menyukai atau melaporkan</a>
                    @endauth
                    <span class="visually-hidden rr-review-live" aria-live="polite"></span>
                </footer>
            </article>
        @empty
            <div class="rr-panel rr-review-empty mt-3">
                <span class="rr-feature-icon"><i class="bi bi-chat-heart" aria-hidden="true"></i></span>
                <h3 class="rr-h h5 mt-3">Belum ada ulasan</h3>
                <p class="text-muted mb-0">Ruang ini masih menunggu pengalaman pertamamu. Bagikan hanya hal yang nyaman untuk dibagikan.</p>
            </div>
        @endforelse

        @if ($reviews->hasPages())
            <div class="mt-4">{{ $reviews->links() }}</div>
        @endif
    </section>
</div>
<script>
    document.addEventListener('submit', async function (event) {
        const form = event.target.closest('form.rr-review-like-form');
        if (!form) return;

        event.preventDefault();
        const button = form.querySelector('button');
        const method = form.querySelector('[name="_method"]').value;
        const status = form.closest('.rr-review-card').querySelector('.rr-review-live');
        button.disabled = true;

        let response;
        try {
            response = await fetch(form.action, {
                method: method,
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': form.querySelector('[name="_token"]').value
                },
                credentials: 'same-origin'
            });
        } catch {
            form.submit();
            return;
        }

        if (response.redirected) {
            form.submit();
            return;
        }

        if (!response.ok) {
            status.textContent = response.status === 429
                ? 'Batas tindakan tercapai. Coba lagi beberapa saat.'
                : 'Suka belum berhasil diperbarui. Coba lagi.';
            button.disabled = false;
            return;
        }

        const result = await response.json().catch(() => null);
        if (!result || typeof result.liked !== 'boolean') {
            form.submit();
            return;
        }

        form.querySelector('[name="_method"]').value = result.liked ? 'DELETE' : 'PUT';
        button.classList.toggle('is-liked', result.liked);
        button.setAttribute('aria-label', result.liked ? 'Batalkan suka' : 'Sukai ulasan');
        button.querySelector('i').className = result.liked ? 'bi bi-heart-fill' : 'bi bi-heart';
        button.querySelector('span').textContent = result.likes_count;
        status.textContent = result.liked ? 'Ulasan disukai.' : 'Suka dibatalkan.';
        button.disabled = false;
    });
</script>
@endsection
